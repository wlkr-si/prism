import { LegacyLinks } from "@/components/docs/legacy-links"
import { describe, PrismPage } from "@/components/prism/page"
import { getCatalog } from "@/lib/catalog"

export const metadata = describe("/prism")

export default async function Page() {
  return <>
    <LegacyLinks slugs={(await getCatalog()).map(entry => entry.slug)} />
    <PrismPage path="/prism" />
  </>
}
