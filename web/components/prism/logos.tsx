import { readFileSync } from "node:fs"
import type { ReactNode } from "react"
import type { StyleXStyles } from "@stylexjs/stylex"
import * as stylex from "@stylexjs/stylex"
import { color, media, radius, space } from "../../registry/wlkr/tokens.stylex"

const drawing = (name: string) => readFileSync(`${process.cwd()}/content/prism/${name}.svg`, "utf8").replace(/ (role|aria-label)="[^"]*"/g, "").replace(/<title>.*?<\/title>/, "").replace(/ width="\d+" height="\d+"/, ' width="100%" height="100%" aria-hidden="true"')
const logos = { Name: drawing("wlkr-si-name"), Symbol: drawing("wlkr-si-symbol") }

const styles = stylex.create({
  pair: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: space[20], rowGap: space[10], marginBlock: space[16] },
  name: { flexGrow: 0, flexShrink: 1, flexBasis: "640px", aspectRatio: "439 / 109" },
  symbol: { width: { default: "188px", [media.railDown]: "104px" }, aspectRatio: "128 / 105" },
  ground: { display: "grid", placeItems: "center", width: "168px", height: "72px", borderRadius: radius.md, color: color.contentPrimary },
  page: { backgroundColor: color.surfacePage, boxShadow: `inset 0 0 0 1px ${color.borderSubtle}` },
  small: { height: "28px", display: "block" },
  wideMark: { width: "113px" },
  squareMark: { width: "34px" },
  picture: { display: "block", borderRadius: radius.full },
  entry: { display: "flex", alignItems: "center", gap: space[5] },
})

const Drawing = ({ svg, xstyle }: { svg: string; xstyle: StyleXStyles }) => <span {...stylex.props(xstyle)} dangerouslySetInnerHTML={{ __html: svg }} />

export function LogoPair() {
  return <div role="img" aria-label="The WLKR.SI name and symbol" {...stylex.props(styles.pair)}>
    <Drawing svg={logos.Name} xstyle={styles.name} />
    <Drawing svg={logos.Symbol} xstyle={styles.symbol} />
  </div>
}

export function logoCell(cell: string, column: string, row: string[]): ReactNode {
  if (column !== "Logo") return
  if (cell === "Profile picture") return <span {...stylex.props(styles.entry)}><span {...stylex.props(styles.ground)}><img src="/prism/wlkr-si-picture.png" width={72} height={72} alt="" loading="lazy" {...stylex.props(styles.picture)} /></span>{cell}</span>
  if (cell !== "Name" && cell !== "Symbol") return
  const ground = /light/.test(row[1]) ? "wlkr-light" : /dark/.test(row[1]) ? "wlkr-dark" : undefined
  return <span {...stylex.props(styles.entry)}>
    <span className={ground}><span aria-hidden="true" {...stylex.props(styles.ground, ground ? styles.page : null)}><Drawing svg={logos[cell]} xstyle={[styles.small, cell === "Name" ? styles.wideMark : styles.squareMark]} /></span></span>
    {cell}
  </span>
}
