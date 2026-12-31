import { copyFile, cp, rename } from "node:fs/promises"

await rename("out/_next", "out/prism/_next")
await cp("out/prism/fonts", "out/fonts", { recursive: true })
await copyFile("out/prism/404.html", "out/404.html")
