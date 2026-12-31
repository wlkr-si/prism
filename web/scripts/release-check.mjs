import { execFileSync, spawnSync } from "node:child_process"
import { access, readdir, readFile, rm } from "node:fs/promises"
import { chartTabs, isChart } from "../lib/charts.ts"
import { SITE } from "../lib/prism/links.ts"
import { cardOf, forwards, pages as prismPages, twinOf } from "../lib/prism/pages.ts"
import { SOURCE_COMMIT, SOURCE_PATHS } from "./source.mjs"
import { fileOf, webFiles } from "./web-files.mjs"

function requireClean() {
  const status = execFileSync("git", ["status", "--porcelain", "--", ...SOURCE_PATHS], { encoding: "utf8" })
  if (status.trim()) throw new Error("Release requires committed source and registry outputs. Commit or preserve outstanding changes before retrying.")
}
function run(...args) {
  const result = spawnSync("pnpm", args, { stdio: "inherit" })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

requireClean()
const revision = execFileSync("git", SOURCE_COMMIT, { encoding: "utf8" }).trim()
for (const entry of await readdir(".next").catch(() => [])) if (entry !== "dev") await rm(`.next/${entry}`, { recursive: true, force: true })
await rm("out", { recursive: true, force: true })
run("build")
run("lint")
run("typecheck")
requireClean()
const catalog = JSON.parse(await readFile("out/registry.json", "utf8"))
const pages = (await readdir("registry/meta")).filter(file => file.endsWith(".ts")).map(file => file.slice(0, -3))
for (const path of ["build-info.json", "llms.txt", "404.html", "site-footer.js", "cut-glass.js", "fonts/geist-latin-wght-normal.woff2", "fonts/OFL.txt", "registry.json", "r/registry.json", ...catalog.items.map(item => `r/${item.name}.json`)]) await access(`out/${path}`)
for (const path of ["prism/404.html", "prism/sitemap.xml", "prism/favicon.ico", "prism/icon.svg", "prism/apple-icon.png", "prism/_next/static", "prism/web.html", "prism/web.md"]) await access(`out/${path}`)
for (const path of ["docs", "docs/changelog", "docs/agents", "installation", "system", "pixels", "contrast", "components", ...pages.filter(slug => !isChart(slug)).map(slug => `components/${slug}`)]) await Promise.all([`${path}.html`, `${path}.md`].map(file => access(`out/prism/web/${file}`)))
for (const path of ["blocks", "charts", ...chartTabs.map(tab => `charts/${tab.id}`), "typeset", "create", "create/preview"]) await access(`out/prism/web/${path}.html`)
for (const path of ["opengraph-image", "pixels/opengraph-image", "contrast/opengraph-image", "og/blocks.png", ...pages.map(slug => `og/${slug}.png`)]) await access(`out/prism/web/${path}`)
for (const [from, to] of Object.entries(forwards)) await access(fileOf(to.replace(/\?.*/, ""))).catch(() => { throw new Error(`${from} forwards to ${to}, which this build does not have.`) })
for (const page of prismPages) await Promise.all([twinOf(page.path), cardOf(page)].map(path => access(`out${path}`)))
for (const path of [...prismPages.map(page => page.path), ...(await webFiles()).web.filter(path => fileOf(path).endsWith(".html"))]) {
  const html = await readFile(fileOf(path), "utf8")
  const signIn = /\/blocks\/(login|signup)/.test(path)
  const outside = [...html.matchAll(/(?:href="|src="|url\()(\/[^")]*)/g)].map(([, address]) => address).filter(address => !/^\/prism([/#?]|$)/.test(address) && !(signIn && address === "/"))
  if (outside.length) throw new Error(`${path} points outside /prism, which another Worker serves on wlkr.si: ${[...new Set(outside)].join(", ")}`)
}
const templates = (await readdir("registry/templates", { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name)
const [sitemap, llms] = await Promise.all(["out/prism/sitemap.xml", "out/llms.txt"].map(path => readFile(path, "utf8")))
for (const slug of templates) {
  const item = catalog.items.find(item => item.name === slug)
  if (item?.type !== "registry:block" || !item.files.some(file => file.type === "registry:page" && file.target)) {
    throw new Error(`Block "${slug}" needs a registry block with a page target.`)
  }
  const { kind } = (await import(`../registry/templates/${slug}/meta.ts`)).meta
  if (!sitemap.includes(`/blocks/${kind}</loc>`) || !llms.includes(`](${SITE}/blocks/${kind}#${slug})`)) {
    throw new Error(`Block "${slug}" is missing from sitemap.xml or llms.txt.`)
  }
  for (const path of [`blocks/${kind}.html`, `blocks/${slug}/preview.html`, `og/blocks-${kind}.png`]) await access(`out/prism/web/${path}`)
}
console.log(`Static release verified from ${revision}.`)
