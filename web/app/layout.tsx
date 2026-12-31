import type { Viewport } from "next"
import localFont from "next/font/local"
import { colourOf } from "../../values/tokens"
import "./globals.css"
import "./stylex.css"
const geist = localFont({ src: "../public/prism/fonts/geist-latin-wght-normal.woff2", variable: "--font-geist-sans", display: "swap" })
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: colourOf("surface-page", "light") },
    { media: "(prefers-color-scheme: dark)", color: colourOf("surface-page", "dark") },
  ],
}
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{const t=localStorage.getItem('wlkr-theme');document.documentElement.classList.toggle('dark',t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches));const n=navigator;document.documentElement.dataset.wlkrPlatform=/mac|iphone|ipad|ipod/i.test(n.userAgentData?.platform||n.platform||n.userAgent)?'apple':'other'}catch{}`}} /></head><body className={`${geist.variable} antialiased`}>{children}</body></html>
}
