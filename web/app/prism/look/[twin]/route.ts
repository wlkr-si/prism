import { pages } from "@/lib/prism/pages"
import { markdown, readTwin } from "@/lib/prism/source"

export const dynamic = "force-static"
export const dynamicParams = false

const folder = "/prism/look/"

export function generateStaticParams() {
  return pages.filter(page => page.path.startsWith(folder) && !page.path.slice(folder.length).includes("/")).map(page => ({ twin: `${page.path.slice(folder.length)}.md` }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ twin: string }> }) {
  const { twin } = await params
  return markdown(await readTwin(pages.find(page => `${page.path}.md` === folder + twin)!))
}
