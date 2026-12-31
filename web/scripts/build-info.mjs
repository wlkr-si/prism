import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { readFile, writeFile } from "node:fs/promises"
import { pages, prismHosts, twinOf } from "../lib/prism/pages.ts"
import { SOURCE_COMMIT } from "./source.mjs"

const catalog = JSON.parse(await readFile("out/registry.json", "utf8"))
const paths = ["registry.json", "r/registry.json", ...catalog.items.map(item => `r/${item.name}.json`)]
const registrySha256 = Object.fromEntries(await Promise.all(paths.map(async path => [`/${path}`, createHash("sha256").update(await readFile(`out/${path}`)).digest("hex")])))
const info = {
  sourceCommit: execFileSync("git", SOURCE_COMMIT, { encoding: "utf8" }).trim(),
  builtAt: new Date().toISOString(),
  registrySha256,
  pageSha256: {
    "/": createHash("sha256").update(await readFile("out/index.html")).digest("hex"),
    "/pixels": createHash("sha256").update(await readFile("out/pixels.html")).digest("hex"),
    "/contrast": createHash("sha256").update(await readFile("out/contrast.html")).digest("hex"),
  },
  imageSha256: Object.fromEntries(await Promise.all([
    "/opengraph-image", "/pixels/opengraph-image", "/contrast/opengraph-image",
  ].map(async path => [path, createHash("sha256").update(await readFile(`out${path}`)).digest("hex")]))),
  prismHosts,
  prismSha256: Object.fromEntries(await Promise.all(pages.flatMap(({ path }) => [[path, `out${path}.html`], [twinOf(path), `out${twinOf(path)}`]]).map(async ([path, file]) => [path, createHash("sha256").update(await readFile(file)).digest("hex")]))),
}
await writeFile("out/build-info.json", JSON.stringify(info, null, 2) + "\n")
