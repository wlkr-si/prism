import type { Metadata } from "next"
import { WEB } from "@/lib/prism/links"
import { homeShareImage } from "@/lib/share-image"
import { SITE } from "@/lib/catalog"
import { readDoc } from "@/lib/docs-content"
import { DocPageHeader, DocPager } from "@/components/docs/page-header"
import { Markdown } from "@/components/docs/markdown"

const description = "What wlkr/ui is, how the site is organised and where to start."
export const metadata: Metadata = {
  title: "Introduction",
  description,
  alternates: { canonical: `${SITE}/docs` },
  openGraph: { type: "article", url: `${SITE}/docs`, siteName: "wlkr/ui", title: "Introduction — wlkr/ui", description, images: [homeShareImage] },
}

export default async function Page() {
  const doc = await readDoc("introduction")
  return <div className="doc">
    <article className="doc-article doc-prose">
      <DocPageHeader href={`${WEB}/docs`} title={doc.title} lede={doc.lede} />
      <Markdown source={doc.body} />
      <DocPager href={`${WEB}/docs`} />
    </article>
  </div>
}
