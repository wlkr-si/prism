import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { readFile, writeFile } from "node:fs/promises"
import { forwards, pages, prismHosts, twinOf } from "../lib/prism/pages.ts"
import { SOURCE_COMMIT } from "./source.mjs"
import { fileOf, webFiles } from "./web-files.mjs"

const hashes = async paths => Object.fromEntries(await Promise.all(paths.map(async path => [path, createHash("sha256").update(await readFile(fileOf(path))).digest("hex")])))
const catalog = JSON.parse(await readFile("out/registry.json", "utf8"))
const { kept, web } = await webFiles()
const info = {
  sourceCommit: execFileSync("git", SOURCE_COMMIT, { encoding: "utf8" }).trim(),
  builtAt: new Date().toISOString(),
  registrySha256: await hashes(["/registry.json", "/r/registry.json", ...catalog.items.map(item => `/r/${item.name}.json`)]),
  keptSha256: await hashes(kept),
  prismHosts,
  prismSha256: await hashes(pages.flatMap(({ path }) => [path, twinOf(path)])),
  webSha256: await hashes(web),
  forwards,
}
await writeFile("out/build-info.json", JSON.stringify(info, null, 2) + "\n")
