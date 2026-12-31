import type { Metadata } from "next"
import { SITE } from "@/lib/prism/links"
import { homeShareImage } from "@/lib/share-image"

const description = "React components, a shadcn registry, pixel art and colour contrast tools."

export const metadata: Metadata = {
  title: { absolute: "wlkr/ui", template: "%s — wlkr/ui" },
  description,
  alternates: { canonical: SITE },
  icons: { icon: [{ url: "/prism/favicon.ico", sizes: "48x48", type: "image/x-icon" }, { url: "/prism/icon.svg", sizes: "any", type: "image/svg+xml" }], apple: { url: "/prism/apple-icon.png", sizes: "180x180", type: "image/png" } },
  openGraph: { type: "website", url: SITE, siteName: "wlkr/ui", title: "wlkr/ui", description, images: [homeShareImage] },
  twitter: { card: "summary_large_image", images: [homeShareImage] },
}

export default function WebLayout({ children }: { children: React.ReactNode }) {
  return children
}
