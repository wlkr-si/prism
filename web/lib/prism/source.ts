import { readFile } from "node:fs/promises"
import { HOME, slots } from "./links"
import type { PrismPage } from "./pages"
import { valuesMarkdown } from "./values"

const people = /<!-- people -->\n([\s\S]*?)<!-- \/people -->\n\n?/g

async function read(page: PrismPage) {
  const text = await readFile(`${process.cwd()}/content/prism/${page.file}.md`, "utf8")
  return text.replace("{{values}}", () => valuesMarkdown()).replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!slots[name]) throw new Error(`content/prism/${page.file}.md uses {{${name}}}, which lib/prism/links.ts does not have.`)
    return slots[name]
  }).trim() + "\n"
}

export async function readPage(page: PrismPage) {
  return (await read(page)).replace(people, "$1\n")
}

export async function readTwin(page: PrismPage) {
  const text = (await read(page)).replace(people, "")
  if (page.path === "/prism") return text
  return text.replace(/^(# .+\n)/, (_, title: string) => `${title}\nOne page of [Prism](${HOME}/prism.md), the WLKR.SI design system.\n`)
}

export function markdown(text: string) {
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8" } })
}
