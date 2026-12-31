import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HOME, slots } from "@/lib/prism/links"
import { color, control, duration, ease, focus, font, media, radius, weight } from "../../registry/wlkr/tokens.stylex"

const local = { ring: "3px", under: ".2em" }

const styles = stylex.create({
  strong: { color: color.contentPrimary, fontWeight: weight.semibold },
  link: {
    color: "inherit",
    pointerEvents: "auto",
    textDecorationLine: "underline",
    textDecorationThickness: control.border,
    textUnderlineOffset: local.under,
    textDecorationColor: { default: `color-mix(in srgb, currentColor 45%, transparent)`, ":hover": "currentColor" },
    borderRadius: radius.xs,
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
    outlineOffset: { default: null, ":focus-visible": local.ring },
    transitionProperty: { default: "text-decoration-color", [media.reducedMotion]: "none" },
    transitionDuration: duration.fast,
    transitionTimingFunction: ease.out,
  },
  whole: { whiteSpace: "nowrap" },
  code: { fontFamily: font.mono, fontSize: ".875em", overflowWrap: "anywhere" },
})

export function hrefOf(url: string) {
  if (!url.startsWith(`${HOME}/prism`)) return url
  if (url === slots.webguide) return url.slice(HOME.length)
  return url.slice(HOME.length).replace(/\.md(?=#|$)/, "")
}

export function rich(source: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of source.matchAll(/`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (match.index > last) out.push(source.slice(last, match.index))
    const key = out.length
    if (match[1] !== undefined) out.push(<code key={key} {...stylex.props(styles.code, match[1].length < 32 && styles.whole)}>{match[1]}</code>)
    else if (match[2] !== undefined) out.push(<strong key={key} {...stylex.props(styles.strong)}>{rich(match[2])}</strong>)
    else out.push(<a key={key} href={hrefOf(match[4])} {...stylex.props(styles.link)}>{rich(match[3])}</a>)
    last = match.index + match[0].length
  }
  if (last < source.length) out.push(source.slice(last))
  return out
}
