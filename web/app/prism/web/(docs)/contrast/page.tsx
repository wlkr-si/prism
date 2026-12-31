import type { Metadata } from "next"
import { SITE, WEB } from "@/lib/prism/links"
import { shareImage } from "@/lib/share-image"
import { ContrastTool } from "@/components/contrast-tool"

const image = shareImage(`${WEB}/contrast/opengraph-image`, "Contrast, a wlkr/ui tool for checking colour contrast")

export const metadata: Metadata = {
  title: "Contrast",
  description: "Check text and background colour contrast against WCAG 2.2 thresholds.",
  alternates: { canonical: `${SITE}/contrast` },
  openGraph: {
    type: "website",
    url: `${SITE}/contrast`,
    siteName: "wlkr/ui",
    title: "Contrast",
    description: "Check text and background colour contrast against WCAG 2.2 thresholds.",
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contrast",
    description: "Check text and background colour contrast against WCAG 2.2 thresholds.",
    images: [image],
  },
}

import { DocPageHeader, DocPager } from "@/components/docs/page-header"

export default function ContrastPage() {
  return <div className="doc">
    <article className="doc-article">
      <DocPageHeader href={`${WEB}/contrast`} title="Contrast" lede={<>Check a text colour against its background with the WCAG 2.2 thresholds, and pick a nearby text colour that passes AA. <a className="text-link" href="https://github.com/wlkr-si/prism/blob/main/web/README.md#contrast-cli">Use the CLI</a>.</>} />
      <div id="contrast" className="doc-tool" tabIndex={-1}><ContrastTool /></div>
      <DocPager href={`${WEB}/contrast`} />
    </article>
  </div>
}
