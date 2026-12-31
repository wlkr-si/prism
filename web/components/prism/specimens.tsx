import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { rich } from "@/components/prism/rich"
import { color, duration, ease, focus, font, media, radius, space, text } from "../../registry/wlkr/tokens.stylex"

const local = { swatch: "36px", swatchWidth: "64px", strip: "56px", corner: "40px", figure: "40px", track: "168px", dot: "12px", travel: "156px", edge: `inset 0 0 0 1px ${color.borderSubtle}` }

const styles = stylex.create({
  line: { display: "flex", alignItems: "center", gap: space[3] },
  stack: { flexWrap: "wrap", rowGap: 0 },
  mode: { display: { default: "none", [media.sidebarDown]: "block" }, color: color.contentSecondary, fontSize: text.sm, lineHeight: 1.4 },
  figure: { minWidth: local.figure },
  frame: { flexShrink: 0, display: "block", borderRadius: radius.md },
  swatch: { display: "block", width: local.swatchWidth, height: local.swatch, borderRadius: radius.md, overflow: "hidden", backgroundColor: color.surfacePage },
  edge: { position: "relative", "::after": { content: "''", position: "absolute", inset: 0, borderRadius: "inherit", boxShadow: local.edge } },
  fill: { display: "block", width: "100%", height: "100%" },
  paint: (value: string) => ({ backgroundColor: value }),
  number: { fontFamily: font.mono, fontSize: text.sm, whiteSpace: { default: "nowrap", [media.sidebarDown]: "normal" } },
  wrapped: { whiteSpace: "normal" },
  sized: (name: string) => ({ fontSize: name }),
  large: { display: "block", lineHeight: 1.1, letterSpacing: "-.035em", textWrap: "balance" },
  small: { display: "block", lineHeight: 1.5, textWrap: "pretty" },
  heavy: (name: string) => ({ fontWeight: name }),
  mono: { fontFamily: font.mono },
  bar: (width: string) => ({ width }),
  length: { display: "block", height: space[4], borderRadius: radius.xs, backgroundColor: color.contentPrimary },
  corner: (round: string) => ({ borderRadius: round }),
  shape: { display: "block", width: local.corner, height: local.corner, backgroundColor: color.contentPrimary },
  control: (height: string) => ({ height }),
  block: { display: "block", width: local.corner, borderRadius: radius.md, backgroundColor: color.contentPrimary },
  play: {
    display: "block",
    flexShrink: 0,
    width: local.track,
    height: space[6],
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.full,
    backgroundColor: "transparent",
    cursor: "default",
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
    outlineOffset: { default: null, ":focus-visible": focus.offset },
  },
  dot: {
    display: "block",
    width: local.dot,
    height: local.dot,
    borderRadius: radius.full,
    backgroundColor: color.contentPrimary,
    transform: { default: "none", [stylex.when.ancestor(":hover")]: `translateX(${local.travel})`, [stylex.when.ancestor(":focus-within")]: `translateX(${local.travel})` },
    transitionProperty: { default: "transform", [media.reducedMotion]: "none" },
  },
  timing: (time: string, curve: string) => ({ transitionDuration: time, transitionTimingFunction: curve }),
  strip: { display: "flex", height: local.strip, marginBlockEnd: space[3], borderRadius: radius.md, overflow: "hidden" },
  step: { flex: 1 },
  steps: { fontFamily: font.mono, fontSize: text.sm, lineHeight: 1.7, color: color.contentSecondary },
})

export const ramp = /(#[0-9a-f]{6}.*){5}/i

export function Ramp({ source }: { source: string }) {
  return <>
    <span aria-hidden="true" {...stylex.props(styles.strip, styles.edge)}>{[...source.matchAll(/#[0-9a-f]{6}/gi)].map(([hex], index) => <span key={index} {...stylex.props(styles.step, styles.paint(hex))} />)}</span>
    <span {...stylex.props(styles.steps)}>{rich(source)}</span>
  </>
}

const token = (row: string[]) => row[0].match(/^`(--wlkr-[\w-]+)`$/)?.[1]

export function specimen(cell: string, column: string, row: string[]): ReactNode {
  const colour = cell.match(/^(#[0-9a-f]{6})(?: at ([\d.]+)%)?$/i)
  if (colour && (column === "Light" || column === "Dark")) {
    const paint = colour[2] ? `color-mix(in srgb, ${colour[1]} ${colour[2]}%, transparent)` : colour[1]
    return <span {...stylex.props(styles.line)}>
      <span {...stylex.props(styles.frame, styles.edge)}><span className={column === "Light" ? "wlkr-light" : "wlkr-dark"}><span {...stylex.props(styles.swatch)}><span {...stylex.props(styles.fill, styles.paint(paint))} /></span></span></span>
      <span><span aria-hidden="true" {...stylex.props(styles.mode)}>{column}</span>{number(cell)}</span>
    </span>
  }
  const name = token(row)
  if (/^control-h-\*/.test(row[0].replace("`--wlkr-", "")) && /^\d+px$/.test(cell)) return <span {...stylex.props(styles.line)}><span {...stylex.props(styles.block, styles.control(cell))} />{number(cell)}</span>
  if (/^\d+px/.test(cell) && !name) return number(cell)
  if (!name) return
  const value = `var(${name})`
  if (column === "For") {
    if (/^--wlkr-text-/.test(name) && cell) return <span {...stylex.props(parseInt(row[1]) > 20 ? styles.large : styles.small, styles.sized(value))}>{rich(cell)}</span>
    if (/^--wlkr-weight-/.test(name)) return <span {...stylex.props(styles.heavy(value))}>{rich(cell)}</span>
    if (name === "--wlkr-font-mono") return <span {...stylex.props(styles.mono)}>{rich(cell)}</span>
    return
  }
  if (column !== "Value") return
  if (/^--wlkr-space-/.test(name)) return <span {...stylex.props(styles.line)}><span {...stylex.props(styles.figure)}>{number(cell)}</span><span {...stylex.props(styles.length, styles.bar(value))} /></span>
  if (/^--wlkr-radius-/.test(name)) return <span {...stylex.props(styles.line)}><span {...stylex.props(styles.shape, styles.corner(value))} />{number(cell)}</span>
  if (/^--wlkr-(duration|ease)-/.test(name)) return <span {...stylex.props(styles.line, styles.stack)}>
    <button type="button" aria-label={`Play ${name}`} {...stylex.props(styles.play)}><span {...stylex.props(styles.dot, /duration/.test(name) ? styles.timing(value, ease.out) : styles.timing(duration.slower, value))} /></button>
    {number(cell)}
  </span>
  return number(cell)
}

const number = (cell: string) => <span {...stylex.props(styles.number, cell.length > 30 && styles.wrapped)}>{cell}</span>
