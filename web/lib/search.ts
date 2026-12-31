/** Everything the header search finds: the site's pages, components, charts and blocks, each with where it opens. */
import { getBlockKinds, getBlocks, getCatalog } from "./catalog"
import { chartHref, isChart } from "./charts"
import { sections, toolLinks } from "./docs-nav"
import { WEB } from "@/lib/prism/links"

export type SearchItem = { id: string; label: string; group: string; href: string }

const pages = [
  ...sections.map(page => ({ href: page.href, name: page.name })),
  ...toolLinks.map(page => ({ href: page.href, name: page.name })),
  { href: `${WEB}/components`, name: "Components" },
  { href: `${WEB}/blocks`, name: "Blocks" },
  { href: `${WEB}/charts`, name: "Charts" },
  { href: `${WEB}/typeset`, name: "Typeset" },
  { href: `${WEB}/create`, name: "Create" },
]

export async function getSearchItems(): Promise<SearchItem[]> {
  const catalog = await getCatalog()
  const kinds = new Set(getBlockKinds().map(kind => kind.id))
  return [
    ...pages.map(page => ({ id: `page:${page.href}`, label: page.name, group: "Pages", href: page.href })),
    ...catalog.filter(entry => !isChart(entry.slug)).map(entry => ({ id: entry.slug, label: entry.name, group: "Components", href: `${WEB}/components/${entry.slug}` })),
    ...catalog.filter(entry => isChart(entry.slug)).map(entry => ({ id: entry.slug, label: entry.name, group: "Charts", href: chartHref(entry.slug) })),
    ...getBlocks().filter(block => kinds.has(block.kind)).map(block => ({ id: `block:${block.slug}`, label: block.name, group: "Blocks", href: `${WEB}/blocks/${block.kind}#${block.slug}` })),
  ]
}
