import type { MetadataRoute } from "next"
import { HOME } from "@/lib/prism/links"
import { pages } from "@/lib/prism/pages"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(page => ({ url: `${HOME}${page.path}` }))
}
