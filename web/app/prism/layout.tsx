import type { Metadata } from "next"
import { HOME } from "@/lib/prism/links"

export const metadata: Metadata = {
  metadataBase: new URL(HOME),
  title: { default: "Prism", template: "%s · Prism" },
  icons: { icon: { url: "/prism/icon.svg", type: "image/svg+xml" }, apple: "/prism/apple-icon.png" },
}

export default function PrismLayout({ children }: { children: React.ReactNode }) {
  return children
}
