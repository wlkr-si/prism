import { parseMarkdown, slugify, type Block } from "@/components/docs/markdown"

export type Section = { title: string; id: string; blocks: Block[]; parts: Section[] }
export type Outline = { intro: Block[]; sections: Section[] }

export function outline(source: string): Outline {
  const page: Outline = { intro: [], sections: [] }
  let into = page.intro
  for (const block of parseMarkdown(source)) {
    if (block.kind !== "heading") { into.push(block); continue }
    const section: Section = { title: block.text, id: slugify(block.text), blocks: [], parts: [] }
    if (block.level === 2) page.sections.push(section)
    else page.sections.at(-1)!.parts.push(section)
    into = section.blocks
  }
  return page
}
