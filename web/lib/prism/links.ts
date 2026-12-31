export const HOME = "https://wlkr.si"
export const WEB = "/prism/web"
export const SITE = `${HOME}${WEB}`
export const REGISTRY = "https://ui.wlkr.si"
export const REPOSITORY = "https://github.com/wlkr-si/prism"

export const slots: Record<string, string> = {
  web: SITE,
  webguide: `${SITE}.md`,
  desktop: "https://github.com/wlkr-si/wlkr-blood-ui",
  package: "pkg/wlkr_ui",
  module: "wlkr_ui",
}

export function fill(text: string, name: string) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, slot: string) => {
    if (!slots[slot]) throw new Error(`${name} uses {{${slot}}}, which lib/prism/links.ts does not have.`)
    return slots[slot]
  })
}
