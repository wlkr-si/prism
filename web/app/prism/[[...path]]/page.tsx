import type { Metadata } from "next"
import { Article } from "@/components/prism/article"
import { Frame } from "@/components/prism/frame"
import { Home } from "@/components/prism/home"
import { LogoPair, logoCell } from "@/components/prism/logos"
import { specimen } from "@/components/prism/specimens"
import { HOME } from "@/lib/prism/links"
import { outline } from "@/lib/prism/outline"
import { cardOf, pages, twinOf } from "@/lib/prism/pages"
import { readPage, readTwin } from "@/lib/prism/source"
import { shareImage } from "@/lib/share-image"

export const dynamicParams = false

type Props = { params: Promise<{ path?: string[] }> }

const find = async ({ params }: Props) => {
  const path = ["/prism", ...((await params).path ?? [])].join("/")
  return pages.find(page => page.path === path)!
}

export function generateStaticParams() {
  return pages.map(page => ({ path: page.path.split("/").slice(2) }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await find(props)
  const { title, description, path } = page
  const card = shareImage(cardOf(page), path === "/prism" ? "Prism: What are you building?" : `Prism: ${title}`)
  return {
    title: path === "/prism" || title.startsWith("Prism") ? { absolute: title } : title,
    description,
    alternates: { canonical: `${HOME}${path}`, types: { "text/markdown": `${HOME}${twinOf(path)}` } },
    openGraph: { type: path === "/prism" ? "website" : "article", url: `${HOME}${path}`, siteName: "WLKR.SI", title, description, images: [card] },
    twitter: { card: "summary_large_image", title, description, images: [card] },
  }
}

export default async function PrismPage(props: Props) {
  const page = await find(props)
  const [source, twin] = await Promise.all([readPage(page), readTwin(page)])
  const text = outline(source)
  if (page.file === "logos") text.intro = text.intro.filter(block => block.kind !== "image")
  return <Frame path={page.path} markdown={twin}>
    {page.file === "index"
      ? <Home page={text} />
      : <Article title={page.title} page={text} contents={page.contents} decorate={page.file === "values" ? specimen : page.file === "logos" ? logoCell : undefined} before={page.file === "logos" && <LogoPair />} />}
  </Frame>
}
