import * as stylex from "@stylexjs/stylex"
import type { ReactNode } from "react"
import { Column } from "@/components/prism/frame"
import { Blocks, Sections, type Decorate } from "@/components/prism/prose"
import { rich } from "@/components/prism/rich"
import type { Outline } from "@/lib/prism/outline"
import { ScrollSpy } from "@/registry/wlkr/scroll-spy"
import { color, media, space, text, weight } from "../../registry/wlkr/tokens.stylex"

const local = {
  display: "clamp(44px, 6.4vw, 104px)",
  tight: "-.065em",
  lede: "42rem",
  contents: "184px",
  top: "96px",
}

const styles = stylex.create({
  grid: { display: "grid", gridTemplateColumns: { default: "minmax(0, 1fr)", [media.panelUp]: `minmax(0, 1fr) ${local.contents}` }, columnGap: space[16] },
  title: { gridColumn: "1 / -1", margin: 0, paddingBlockStart: { default: space[8], [media.railDown]: space[3] }, marginInlineStart: "-.045em", fontSize: local.display, fontWeight: weight.semibold, lineHeight: 0.96, letterSpacing: local.tight, textWrap: "balance" },
  lede: { gridColumn: "1 / -1", margin: 0, marginBlockStart: { default: space[8], [media.railDown]: space[5] }, marginBlockEnd: space[10], maxWidth: local.lede, color: color.contentPrimary, fontSize: { default: text["2xl"], [media.railDown]: "20px" }, lineHeight: 1.4, letterSpacing: "-.02em", textWrap: "pretty" },
  text: { minWidth: 0 },
  contents: { display: { default: "none", [media.panelUp]: "block" } },
  spy: { position: "sticky", top: local.top },
})

export function Article({ title, page, contents, decorate, before }: { title: string; page: Outline; contents?: boolean; decorate?: Decorate; before?: ReactNode }) {
  const [lede, ...intro] = page.intro
  return <Column>
    <div {...stylex.props(contents && styles.grid)}>
      <h1 {...stylex.props(styles.title)}>{title}</h1>
      {lede?.kind === "paragraph" && <p {...stylex.props(styles.lede)}>{rich(lede.text)}</p>}
      <div {...stylex.props(styles.text)}>
        {before}
        <Blocks blocks={intro} name={title} decorate={decorate} />
        <Sections sections={page.sections} decorate={decorate} flush={!intro.length && !before} />
      </div>
      {contents && <div {...stylex.props(styles.contents)}><div {...stylex.props(styles.spy)}><ScrollSpy compact label="On this page" items={page.sections.map(section => ({ id: section.id, label: section.title }))} /></div></div>}
    </div>
  </Column>
}
