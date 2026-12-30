import { rename } from "node:fs/promises"

await rename("out/_next", "out/prism/_next")
