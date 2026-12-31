import { HOME, REGISTRY, WEB } from "./links.ts"

export type PrismPage = { path: string; file: string; name: string; title: string; description: string; contents?: boolean }

export const pages: PrismPage[] = [
  { path: "/prism", file: "index", name: "Prism", title: "Prism", description: "The WLKR.SI design system: the few things every project keeps, and the studio look most of them wear." },
  { path: "/prism/rules", file: "rules", name: "Rules", title: "The rules", description: "What every WLKR.SI project keeps, whatever it looks like.", contents: true },
  { path: "/prism/look", file: "look", name: "Look", title: "The studio look", description: "Take away until the light gets in. How the studio look feels, in pictures and in the interface.", contents: true },
  { path: "/prism/look/light", file: "light", name: "Light", title: "Light", description: "Six ways to let the light in, when each one fits, and art that is ready to use.", contents: true },
  { path: "/prism/look/pictures", file: "pictures", name: "Pictures", title: "Pictures", description: "Every picture in Prism: what we made, what we learn from, and who made it." },
  { path: "/prism/logos", file: "logos", name: "Logos", title: "Logos", description: "The WLKR.SI name and symbol, the files, and the few rules for using them." },
  { path: "/prism/values", file: "values", name: "Values", title: "Values", description: "Every colour, size, corner and timing in Prism, in light and dark, and how to get them as files.", contents: true },
  { path: "/prism/macos", file: "macos", name: "macOS", title: "Prism macOS", description: "The window every WLKR.SI Mac app starts from. An alpha, written in Blood.", contents: true },
]

export const prismHosts = [REGISTRY, HOME]

const drawing = "v2.8.33f282.183c7effff7e3c18"

export const forwards: Record<string, string> = {
  "/": "/prism",
  "/docs": `${WEB}/docs`,
  "/docs/": `${WEB}/docs`,
  "/docs.html": `${WEB}/docs`,
  "/installation": `${WEB}/installation`,
  "/components": `${WEB}/components`,
  "/components/button": `${WEB}/components/button`,
  "/components/bar-chart": `${WEB}/charts/bar`,
  "/components/bar-chart.html": `${WEB}/charts/bar`,
  "/blocks": `${WEB}/blocks`,
  "/templates": `${WEB}/blocks`,
  "/templates/dashboard/preview": `${WEB}/blocks/dashboard/preview`,
  "/charts/line": `${WEB}/charts/line`,
  "/animation": `${WEB}/components/wlkr-loader`,
  "/typeset": `${WEB}/typeset`,
  "/create": `${WEB}/create`,
  "/contrast?bg=%23171717": `${WEB}/contrast?bg=%23171717`,
  "/pixels": `${WEB}/pixels`,
  [`/?mask=${drawing}`]: `${WEB}/pixels?mask=${drawing}`,
  "/opengraph-image": `${WEB}/opengraph-image`,
  "/og/button.png": `${WEB}/og/button.png`,
  "/icon.svg": "/prism/icon.svg",
  "/wlkr-mark.svg": `${WEB}/wlkr-mark.svg`,
  "/sitemap.xml": "/prism/sitemap.xml",
}

export const twinOf = (path: string) => `${path}.md`
export const cardOf = (page: PrismPage) => `/prism/og/${page.file}.png`
