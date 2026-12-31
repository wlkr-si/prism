import type { Metadata } from "next"
import { SITE, WEB } from "@/lib/prism/links"
import { shareImage } from "@/lib/share-image"
import { PixelPlayground } from "@/components/pixel-playground"

const image = shareImage(`${WEB}/pixels/opengraph-image`, "Pixels, a wlkr/ui tool for drawing pixel masks")

export const metadata: Metadata = {
  title: "Pixels",
  description: "Draw, resize, colour, share and download a pixel mask.",
  alternates: { canonical: `${SITE}/pixels` },
  openGraph: {
    type: "website",
    url: `${SITE}/pixels`,
    siteName: "wlkr/ui",
    title: "Pixels",
    description: "Draw, resize, colour, share and download a pixel mask.",
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixels",
    description: "Draw, resize, colour, share and download a pixel mask.",
    images: [image],
  },
}

import { DocPageHeader, DocPager } from "@/components/docs/page-header"

export default function Pixels() {
  return <div className="doc">
    <article className="doc-article">
      <DocPageHeader href={`${WEB}/pixels`} title="Pixels" lede={<>Draw a pixel mask, resize it, colour it, then share a link or download it as SVG or PNG. <a className="text-link" href="https://github.com/wlkr-si/prism/blob/main/web/README.md#pixels-cli">Use the CLI</a>.</>} />
      <div id="pixels" className="doc-tool" tabIndex={-1}><PixelPlayground focused /></div>
      <DocPager href={`${WEB}/pixels`} />
    </article>
  </div>
}
