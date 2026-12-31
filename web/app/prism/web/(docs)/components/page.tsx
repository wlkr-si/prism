import type { Metadata } from "next"
import { WEB } from "@/lib/prism/links"
import { homeShareImage } from "@/lib/share-image"
import { getComponents, getGroups, latestVersion, SITE } from "@/lib/catalog"
import { CatalogGrid } from "@/components/docs/catalog-grid"
import { DocPageHeader, DocPager } from "@/components/docs/page-header"

const description = "Every wlkr/ui component, grouped by what it does. Copy the source into your project with the shadcn CLI."
export const metadata: Metadata = {
  title: "Components",
  description,
  alternates: { canonical: `${SITE}/components` },
  openGraph: { type: "website", url: `${SITE}/components`, siteName: "wlkr/ui", title: "Components", description, images: [homeShareImage] },
}

export default async function Components() {
  const [components, groups, fresh] = await Promise.all([getComponents(), getGroups(), latestVersion()])
  return <div className="doc"><div className="doc-article">
    <DocPageHeader href={`${WEB}/components`} title="Components" lede={description} eyebrow={<span>{components.length} components</span>} />
    <CatalogGrid groups={groups} fresh={fresh} />
    <DocPager href={`${WEB}/components`} />
  </div></div>
}
