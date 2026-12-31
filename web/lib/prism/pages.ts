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

export const prismHosts = ["https://ui.wlkr.si", "https://wlkr.si"]

export const twinOf = (path: string) => `${path}.md`
export const cardOf = (page: PrismPage) => `/prism/og/${page.file}.png`
