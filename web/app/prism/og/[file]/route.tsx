import { pages } from "@/lib/prism/pages"
import { PrismCard } from "@/lib/prism/card"
import { socialImage } from "@/lib/social-preview"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return pages.map(page => ({ file: `${page.file}.png` }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  return socialImage(<PrismCard page={pages.find(page => `${page.file}.png` === file)!} />)
}
