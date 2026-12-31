import { createHash, randomUUID } from "node:crypto"
import { spawnSync } from "node:child_process"
import { open, readFile, unlink } from "node:fs/promises"
import { isDeepStrictEqual } from "node:util"
import { fileURLToPath, pathToFileURL } from "node:url"
import { HOME as HOME_URL, REGISTRY as GALLERY_URL, WEB } from "../lib/prism/links.ts"
import { forwards, pages, prismHosts, twinOf } from "../lib/prism/pages.ts"
import { SOURCE_COMMIT } from "./source.mjs"
import { fileOf, webFiles } from "./web-files.mjs"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const sha = bytes => createHash("sha256").update(bytes).digest("hex")
const neededWeb = ["", ".md", "/pixels", "/pixels.md", "/contrast", "/contrast.md", "/opengraph-image", "/pixels/opengraph-image", "/contrast/opengraph-image"].map(path => WEB + path)
export class ConflictError extends Error {}

export function processAdapter(command, args, spawn = spawnSync) {
  try {
    const result = spawn(command, args, { env: process.env, encoding: "utf8", timeout: command === "pnpm" && (args[0] === "release:check" || args.includes("upload")) ? 600_000 : 120_000, maxBuffer: 10 * 1024 * 1024 })
    return { status: result.status, stdout: result.stdout || "", stderr: result.error?.message || result.stderr || "" }
  } catch (error) { return { status: null, stdout: "", stderr: error.message } }
}
function required(result, label) {
  if (result.status !== 0) throw new Error(`${label} failed (${result.status ?? "interrupted"}): ${(result.stderr + "\n" + result.stdout).trim().slice(-4000)}`)
  return result.stdout
}
export function validateReceipt(receipt) {
  const hashes = receipt?.registrySha256
  if (!/^[0-9a-f]{40}$/.test(receipt?.sourceCommit || "") || !Number.isFinite(Date.parse(receipt?.builtAt)) || !hashes || Object.keys(hashes).length < 15 || !hashes["/registry.json"] || !hashes["/r/registry.json"] || Object.entries(hashes).some(([path, hash]) => !/^\/(?:registry|r\/[a-z0-9-]+)\.json$/.test(path) || !/^[0-9a-f]{64}$/.test(hash))) {
    throw new Error("Invalid build receipt: expected a source commit, build time and at least 15 registry hashes.")
  }
  const pages = receipt.pageSha256
  const legacyPages = ["/pixels"]
  const currentPages = ["/contrast", "/pixels"]
  const galleryPages = ["/", "/contrast", "/pixels"]
  const newPages = ["/", "/animation", "/contrast", "/pixels"]
  if (pages !== undefined && (![legacyPages, currentPages, galleryPages, newPages].some(paths => isDeepStrictEqual(Object.keys(pages).sort(), paths)) || Object.values(pages).some(hash => !/^[0-9a-f]{64}$/.test(hash)))) throw new Error("Invalid page receipt: expected the known page SHA-256 path set.")
  const images = receipt.imageSha256
  const expectedImages = ["/contrast/opengraph-image", "/opengraph-image", "/pixels/opengraph-image"]
  if (images !== undefined && (!isDeepStrictEqual(Object.keys(images).sort(), expectedImages) || Object.values(images).some(hash => !/^[0-9a-f]{64}$/.test(hash)))) throw new Error("Invalid image receipt: expected the three social preview SHA-256 values.")
  const prism = receipt.prismSha256, hosts = receipt.prismHosts
  if ((prism !== undefined || hosts !== undefined) && (
    !prism?.["/prism"] || Object.entries(prism).some(([path, hash]) => !/^\/prism(\/[a-z0-9-]+)*(\.md)?$/.test(path) || !/^[0-9a-f]{64}$/.test(hash) || !prism[path.endsWith(".md") ? path.slice(0, -3) : `${path}.md`])
    || ![[GALLERY_URL], [GALLERY_URL, HOME_URL]].some(known => isDeepStrictEqual(hosts, known))
  )) throw new Error("Invalid Prism receipt: expected a SHA-256 for every /prism page and its Markdown twin, and the hosts that serve them.")
  const kept = receipt.keptSha256, web = receipt.webSha256, moved = receipt.forwards
  const hashed = (files, pattern, needed) => files && needed.every(path => files[path]) && Object.entries(files).every(([path, hash]) => pattern.test(path) && /^[0-9a-f]{64}$/.test(hash))
  if ([kept, web, moved].some(part => part !== undefined) && (
    !hosts?.includes(HOME_URL) || !hashed(kept, /^\/(llms\.txt|site-footer\.js|cut-glass\.js|fonts\/[\w.-]+)$/, ["/llms.txt", "/site-footer.js", "/cut-glass.js", "/fonts/geist-latin-wght-normal.woff2"])
    || !hashed(web, /^\/prism\/[\w./-]+$/, neededWeb)
    || !moved?.["/"] || Object.entries(moved).some(([from, to]) => !/^\/(?!prism)/.test(from) || !/^\/prism(\/|$)/.test(to))
  )) throw new Error("Invalid Prism Web receipt: expected a SHA-256 for the kept files and every /prism/web page, image and Markdown twin, and the addresses that forward.")
  return receipt
}
export function latestDeployment(raw) {
  const deployments = JSON.parse(raw)
  if (!Array.isArray(deployments) || !deployments.length || deployments.some(d => !UUID.test(d.id) || !Number.isFinite(Date.parse(d.created_on)) || !Array.isArray(d.versions))) throw new Error("Wrangler returned an invalid/empty deployment list; inspect deployments manually.")
  deployments.sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on))
  if (deployments[1] && Date.parse(deployments[1].created_on) === Date.parse(deployments[0].created_on)) throw new Error("Latest deployment is ambiguous; inspect deployments manually.")
  return deployments[0]
}
function stableVersion(deployment) {
  if (deployment.versions.length !== 1 || deployment.versions[0].percentage !== 100 || !UUID.test(deployment.versions[0].version_id)) throw new Error("Release requires a single version at 100%; gradual/unknown deployments are not changed.")
  return deployment.versions[0].version_id
}
function owned(deployment, version, message) {
  return deployment.versions.length === 1 && deployment.versions[0].percentage === 100 && deployment.versions[0].version_id === version && deployment.annotations?.["workers/message"] === message
}

export async function localReceipt(run = processAdapter, read = readFile, list = webFiles) {
  const receipt = validateReceipt(JSON.parse(await read("out/build-info.json", "utf8")))
  const revision = required(await run("git", SOURCE_COMMIT), "Read source revision").trim()
  if (receipt.sourceCommit !== revision) throw new Error("Build receipt does not match the last commit of web/ or values/; rebuild before deployment.")
  const catalog = JSON.parse(await read("out/registry.json", "utf8"))
  const paths = ["/registry.json", "/r/registry.json", ...catalog.items.map(item => `/r/${item.name}.json`)].sort()
  if (!isDeepStrictEqual(paths, Object.keys(receipt.registrySha256).sort())) throw new Error("Build receipt does not match the complete registry catalog.")
  const { kept, web } = await list()
  if (![[receipt.keptSha256, kept], [receipt.webSha256, web]].every(([files, paths]) => isDeepStrictEqual(Object.keys(files || {}).sort(), paths.sort())) || !isDeepStrictEqual(receipt.forwards, forwards)) throw new Error("Candidate receipt does not match the Prism Web files in out/ and the forwards in lib/prism/pages.ts; rebuild before deployment.")
  if (!isDeepStrictEqual(Object.keys(receipt.prismSha256 || {}).sort(), pages.flatMap(({ path }) => [path, twinOf(path)]).sort()) || !isDeepStrictEqual(receipt.prismHosts, prismHosts)) throw new Error("Candidate receipt does not match the Prism pages and hosts in lib/prism/pages.ts; rebuild before deployment.")
  const assetHashes = { ...receipt.registrySha256, ...receipt.keptSha256, ...receipt.prismSha256, ...receipt.webSha256 }
  for (const [path, hash] of Object.entries(assetHashes)) if (sha(await read(fileOf(path))) !== hash) throw new Error(`Local asset differs from receipt: ${path}`)
  return receipt
}

export async function verifyGallery(expected, { fetchImpl = fetch, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), attempts = 20, delayMs = 3000, timeoutMs = 5000, nonce = randomUUID() } = {}) {
  let failure
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const request = (path, host, options) => fetchImpl(`${host}${path}${path.includes("?") ? "&" : "?"}release=${nonce}-${attempt}`, { credentials: "omit", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(timeoutMs), ...options, headers: { "Cache-Control": "no-cache", ...options?.headers } })
      async function get(path, host = GALLERY_URL, accept) {
        const response = await request(path, host, accept && { headers: { Accept: accept } })
        if (!response.ok) throw new Error(`${host}${path}: HTTP ${response.status}`)
        return Buffer.from(await response.arrayBuffer())
      }
      async function checkForward(path, to) {
        const response = await request(path, GALLERY_URL, { redirect: "manual" })
        const expected = `${HOME_URL}${to}${to.includes("?") ? "&" : "?"}release=${nonce}-${attempt}`
        if (response.status !== 301 || response.headers.get("location") !== expected) throw new Error(`${GALLERY_URL}${path}: expected a 301 to ${expected}, got ${response.status} to ${response.headers.get("location")}`)
      }
      const receipt = validateReceipt(JSON.parse((await get("/build-info.json")).toString("utf8")))
      const target = expected || receipt
      if (!isDeepStrictEqual(receipt, target)) throw new Error(`Public build receipt differs from the exact expected receipt: expected ${target.sourceCommit}@${target.builtAt}; ${GALLERY_URL} reported ${receipt.sourceCommit}@${receipt.builtAt}`)
      const files = (hashes, host) => Object.entries(hashes || {}).map(([path, hash]) => [path, hash, host])
      const asMarkdown = (hashes, host) => Object.entries(hashes).filter(([path]) => path.endsWith(".md")).map(([path, hash]) => [path.slice(0, -3), hash, host, "text/markdown"])
      const checks = [
        ...files({ ...target.registrySha256, ...target.keptSha256, ...target.pageSha256, ...target.imageSha256 }, GALLERY_URL),
        ...(target.prismHosts || []).flatMap(host => [files, asMarkdown].flatMap(list => list({ ...target.prismSha256, ...target.webSha256 }, host))),
      ].map(([path, hash, host, accept]) => async () => {
        if (sha(await get(path, host, accept)) !== hash) throw new Error(`${host}${path}${accept ? ` as ${accept}` : ""}: asset SHA-256 mismatch`)
      }).concat(Object.entries(target.forwards || {}).map(([path, to]) => () => checkForward(path, to)))
      for (let offset = 0; offset < checks.length; offset += 4) {
        const batch = await Promise.allSettled(checks.slice(offset, offset + 4).map(check => check()))
        const rejected = batch.find(result => result.status === "rejected")
        if (rejected) throw rejected.reason
      }
      const finalReceipt = JSON.parse((await get("/build-info.json")).toString("utf8"))
      if (!isDeepStrictEqual(finalReceipt, target)) throw new Error("Public receipt changed during asset verification.")
      return target
    } catch (error) { failure = error }
    if (attempt + 1 < attempts) await sleep(delayMs)
  }
  throw new Error(`Public verification failed after ${attempts} attempts: ${failure?.message || "no attempts configured"}`)
}

export async function checkHosts(hosts, { fetchImpl = fetch, timeoutMs = 5000, nonce = randomUUID() } = {}) {
  const answers = await Promise.all(hosts.map(async host => {
    const response = await fetchImpl(`${host}/prism.md?release=${nonce}`, { credentials: "omit", redirect: "manual", cache: "no-store", headers: { "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(timeoutMs) })
    return `${response.status} ${sha(Buffer.from(await response.arrayBuffer()))}`
  }))
  if (new Set(answers).size > 1) throw new Error(`${hosts.join(" and ")} do not answer /prism.md alike, so a host has no route to wlkr-ui. Every old address would forward to nothing. Add the route first; nothing was uploaded.`)
}

export async function release({ run = processAdapter, readCandidate = () => localReceipt(run), fetchImpl = fetch, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), id = randomUUID(), log = console.log, verifyOptions = {} } = {}) {
  const wrangler = async args => run("pnpm", ["exec", "wrangler", ...args, "--config", "wrangler.jsonc", "--name", "wlkr-ui"])
  const current = async () => latestDeployment(required(await wrangler(["deployments", "list", "--json"]), "Read current deployment"))
  const assertCurrent = async deployment => {
    const observed = await current()
    if (observed.id !== deployment.id) throw new ConflictError(`Deployment changed from ${deployment.id} to ${observed.id}. No further writes: inspect wlkr-ui deployments before retrying.`)
    return observed
  }
  const verify = receipt => verifyGallery(receipt, { fetchImpl, sleep, ...verifyOptions })
  log("Checking committed source and static assets…")
  required(await run("pnpm", ["release:check"]), "Release check")
  const candidate = validateReceipt(await readCandidate())
  const previous = await current()
  const priorVersion = stableVersion(previous)
  log(`Captured deployment ${previous.id}; prior version ${priorVersion}.`)
  const baseline = await verify(null)
  await checkHosts(candidate.prismHosts, { fetchImpl, ...verifyOptions })
  await assertCurrent(previous)
  const message = `ui-release:${id}`
  const rollbackMessage = `ui-restore:${id}`
  let version
  let activationAttempted = false
  log(`Previous deployment ${previous.id}; version ${priorVersion}; source ${baseline.sourceCommit}.`)
  try {
    const upload = required(await wrangler(["versions", "upload", "--message", message]), "Upload candidate version")
    const matches = [...upload.matchAll(/Worker Version ID:\s*([0-9a-f-]{36})/gi)]
    if (matches.length !== 1 || !UUID.test(matches[0][1])) throw new Error("Candidate version ID could not be read from pinned Wrangler output. Upload does not activate traffic; inspect versions manually.")
    version = matches[0][1]
    log(`Uploaded candidate ${version}; activation marker ${message}.`)
    await assertCurrent(previous)
    activationAttempted = true
    required(await wrangler(["versions", "deploy", `${version}@100`, "--yes", "--message", message]), "Activate candidate")
    const active = await current()
    if (!owned(active, version, message)) throw new ConflictError(`Candidate ownership cannot be established at deployment ${active.id}. No rollback: inspect wlkr-ui deployments.`)
    await verify(candidate)
    await assertCurrent(active)
    log(`Verified source ${candidate.sourceCommit}, all ${Object.keys(candidate.registrySha256).length} registry hashes, the kept files and ${Object.keys(candidate.forwards).length} forwards at ${GALLERY_URL}, and every Prism and Prism Web page, image and twin at ${candidate.prismHosts.join(" and ")}.`)
    return { sourceCommit: candidate.sourceCommit, version, deployment: active.id, previousVersion: priorVersion, previousDeployment: previous.id, hosts: [GALLERY_URL], prismHosts: candidate.prismHosts }
  } catch (failure) {
    if (failure instanceof ConflictError) throw failure
    let active
    for (let attempt = 0; attempt < (activationAttempted ? 3 : 1); attempt++) {
      try { active = await current() }
      catch (error) { throw new Error(`${failure.message}\nCannot reconcile deployment state: ${error.message}. No rollback attempted; inspect prior ${priorVersion}, candidate ${version || "unknown"}, marker ${message}.`) }
      if (active.id !== previous.id) break
      if (activationAttempted && attempt < 2) await sleep(2000)
    }
    if (active.id === previous.id) {
      await verify(baseline)
      await assertCurrent(previous)
      throw new Error(`${failure.message}\nPrior release is still observed and verified (${priorVersion}). ${activationAttempted ? `Activation outcome may be delayed; inspect marker ${message} before retrying.` : "No traffic activation occurred."}`)
    }
    if (!version || !owned(active, version, message)) throw new ConflictError(`${failure.message}\nCurrent deployment ${active.id} is not owned by this run. No rollback; inspect candidate ${version || "unknown"} and prior version ${priorVersion}.`)
    await assertCurrent(active)
    let rollback
    try { rollback = await wrangler(["versions", "deploy", `${priorVersion}@100`, "--yes", "--message", rollbackMessage]) }
    catch (error) { rollback = { status: null, stderr: error.message } }
    let restored
    for (let attempt = 0; attempt < 3; attempt++) {
      try { restored = await current() }
      catch (error) { throw new Error(`${failure.message}\nRollback outcome unknown: ${error.message}. No further writes; inspect prior ${priorVersion}, candidate ${version}, restore marker ${rollbackMessage}.`) }
      if (owned(restored, priorVersion, rollbackMessage)) break
      if (restored.id !== active.id) throw new ConflictError(`Rollback encountered deployment ${restored.id}, not this run's restore. No further writes; inspect wlkr-ui.`)
      if (attempt < 2) await sleep(2000)
    }
    if (!owned(restored, priorVersion, rollbackMessage)) throw new Error(`${failure.message}\nRollback was not confirmed (CLI status ${rollback.status}). Inspect active deployment ${restored.id}; prior version ${priorVersion}, candidate ${version}. Do not redeploy blindly.`)
    try {
      await verify(baseline)
      await assertCurrent(restored)
    } catch (error) { throw new Error(`${failure.message}\nRollback deployment ${restored.id} exists but restoration verification failed: ${error.message}. Inspect ${GALLERY_URL} and the deployment before retrying.`) }
    throw new Error(`${failure.message}\nPrevious version ${priorVersion} restored and verified at ${GALLERY_URL} (deployment ${restored.id}). Release failed; candidate was not accepted.`)
  }
}

export async function withReleaseLock(path, action) {
  let handle
  try { handle = await open(path, "wx", 0o600) }
  catch (error) {
    if (error.code === "EEXIST") throw new Error(`Release lock exists at ${path}. Another release may be running. Inspect its process; remove only a confirmed stale lock.`)
    throw error
  }
  try { await handle.writeFile(JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() })); return await action() }
  finally { await handle.close(); await unlink(path) }
}

async function main() {
  if (process.argv.length > 2) throw new Error("Usage: pnpm run deploy (uses existing Wrangler environment; no command arguments).")
  process.chdir(fileURLToPath(new URL("../", import.meta.url)))
  if (required(processAdapter("git", ["rev-parse", "--is-shallow-repository"]), "Read clone depth").trim() !== "false") throw new Error("Release needs the full Git history to name its source commit. Run git fetch --unshallow first.")
  const path = required(processAdapter("git", ["rev-parse", "--git-path", "wlkr-ui-release.lock"]), "Resolve release lock").trim()
  const result = await withReleaseLock(path, () => release())
  console.log(JSON.stringify(result, null, 2))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await main() } catch (error) { console.error(error.message); process.exitCode = 1 }
}
