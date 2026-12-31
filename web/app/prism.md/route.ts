import { pages } from "@/lib/prism/pages"
import { markdown, readTwin } from "@/lib/prism/source"

export const dynamic = "force-static"

export async function GET() {
  return markdown(await readTwin(pages[0]))
}
