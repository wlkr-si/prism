import type { MetadataRoute } from "next"
import { getBlockKinds, getComponents } from "@/lib/catalog"
import { chartTabs } from "@/lib/charts"
import { HOME, SITE } from "@/lib/prism/links"
import { pages } from "@/lib/prism/pages"

export const dynamic = "force-static"

const web = ["", "/docs", "/docs/changelog", "/docs/agents", "/components", "/blocks", "/installation", "/system", "/pixels", "/contrast", "/typeset", "/charts", "/create"]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    ...pages.map(page => `${HOME}${page.path}`),
    ...web.map(path => `${SITE}${path}`),
    ...(await getComponents()).map(entry => `${SITE}/components/${entry.slug}`),
    ...chartTabs.slice(1).map(tab => `${SITE}/charts/${tab.id}`),
    ...getBlockKinds().map(kind => `${SITE}/blocks/${kind.id}`),
  ].map(url => ({ url }))
}
