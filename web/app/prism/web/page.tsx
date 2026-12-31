import { Home } from "@/components/home/home"
import { SiteHeader, SiteFooter } from "@/components/site-chrome"

export default function HomePage() {
  return <>
    <a href="#home" className="sr-only focus:not-sr-only">Skip to content</a>
    <SiteHeader />
    <Home />
    <SiteFooter />
  </>
}
