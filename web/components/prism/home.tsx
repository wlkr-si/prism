import * as stylex from "@stylexjs/stylex"
import type { Block } from "@/components/docs/markdown"
import { Column } from "@/components/prism/frame"
import { Light } from "@/components/prism/light"
import { Blocks } from "@/components/prism/prose"
import { hrefOf, rich } from "@/components/prism/rich"
import type { Outline } from "@/lib/prism/outline"
import { color, focus, media, radius, space, text, weight, z } from "../../registry/wlkr/tokens.stylex"

const local = {
  display: "clamp(44px, 6.4vw, 104px)",
  tight: "-.065em",
  screen: "max(calc(100svh - 64px), 620px)",
  measure: "34rem",
  beside: "min(15rem, 42% - 24px)",
  intro: "min(23rem, 80%)",
}

const styles = stylex.create({
  stage: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) minmax(0, 1fr)", [media.sidebarDown]: "minmax(0, 1fr)" },
    gridTemplateRows: { default: "minmax(0, 1fr) minmax(0, 1fr)", [media.sidebarDown]: "none" },
    minHeight: { default: local.screen, [media.sidebarDown]: 0 },
    paddingBlockEnd: { default: space[8], [media.sidebarDown]: 0 },
  },
  question: { margin: 0, paddingBlockStart: { default: space[8], [media.sidebarDown]: space[3] }, fontSize: local.display, fontWeight: weight.semibold, lineHeight: 0.96, letterSpacing: local.tight, marginInlineStart: "-.045em" },
  above: { position: "relative", zIndex: z.raised },
  first: { gridColumn: "1", gridRow: "1", display: { default: "block", [media.sidebarDown]: "contents" } },
  answers: { position: "relative", gridColumn: { default: "2", [media.sidebarDown]: "1" }, gridRow: { default: "1 / 3", [media.sidebarDown]: "auto" }, marginBlockStart: { default: 0, [media.sidebarDown]: "124px" } },
  list: { display: "grid", gridAutoRows: { default: "1fr", [media.sidebarDown]: "auto" }, rowGap: { default: 0, [media.sidebarDown]: space[5] }, height: "100%", margin: 0, padding: 0, paddingInlineStart: { default: space[10], [media.sidebarDown]: 0 }, listStyle: "none" },
  answer: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  label: {
    color: "inherit",
    fontSize: { default: text["2xl"], [media.sidebarDown]: "20px" },
    fontWeight: weight.semibold,
    lineHeight: 1.3,
    letterSpacing: "-.025em",
    alignSelf: "start",
    textDecoration: "none",
    "::after": { content: "''", position: "absolute", inset: 0 },
    borderRadius: radius.xs,
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
    outlineOffset: { default: null, ":focus-visible": space[1] },
  },
  detail: { margin: 0, marginBlockStart: space[1], maxWidth: local.measure, color: color.contentSecondary, fontSize: text.md, lineHeight: 1.5, textWrap: "pretty" },
  over: { position: "relative", pointerEvents: "none" },
  note: { margin: 0, color: color.contentSecondary, fontSize: text.md, lineHeight: 1.5, textWrap: "pretty" },
  under: { maxWidth: { default: "46%", [media.sidebarDown]: local.measure }, order: { default: 0, [media.sidebarDown]: 1 }, marginBlockStart: { default: space[4], [media.sidebarDown]: space[12] } },
  truth: { gridColumn: "1", gridRow: { default: "2", [media.sidebarDown]: "auto" }, maxWidth: { default: local.beside, [media.sidebarDown]: local.measure }, order: { default: 0, [media.sidebarDown]: 1 }, marginBlockStart: { default: space[4], [media.sidebarDown]: space[3] } },
  intro: { order: { default: 0, [media.sidebarDown]: 1 }, gridColumn: "1", gridRow: { default: "2", [media.sidebarDown]: "auto" }, alignSelf: "end", maxWidth: { default: local.intro, [media.sidebarDown]: local.measure }, marginBlockStart: { default: 0, [media.sidebarDown]: space[3] } },
  chapter: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) minmax(0, 1fr)", [media.sidebarDown]: "minmax(0, 1fr)" },
    rowGap: space[5],
    marginBlockStart: space[20],
  },
  title: { margin: 0, fontSize: { default: "40px", [media.sidebarDown]: text["3xl"] }, fontWeight: weight.semibold, lineHeight: 1.1, letterSpacing: "-.045em", textWrap: "balance" },
  body: { maxWidth: local.measure, paddingInlineStart: { default: space[10], [media.sidebarDown]: 0 } },
})

const paragraph = (block: Block | undefined) => (block?.kind === "paragraph" ? block.text : "")
const words = (source: string) => source.replace(/^\*\*([^*]+)\*\*\s*/, "")
const lead = (source: string) => source.match(/^\*\*([^*]+)\*\*/)?.[1] ?? ""
const link = /\[([^\]]+)\]\(([^)\s]+)\)/

function Answer({ source }: { source: string }) {
  const first = source.match(link)
  if (!first) throw new Error(`An answer on /prism needs a link: ${source}`)
  const [before, after] = words(source).split(first[0])
  return <li {...stylex.props(styles.answer)}>
    <a href={hrefOf(first[2])} {...stylex.props(styles.label)}>{lead(source)}</a>
    <p {...stylex.props(styles.detail)}>{rich(before)}{first[1]}<span {...stylex.props(styles.over)}>{rich(after)}</span></p>
  </li>
}

export function Home({ page }: { page: Outline }) {
  const [question, ...chapters] = page.sections
  const answers = question.blocks.find(block => block.kind === "list")
  if (answers?.kind !== "list") throw new Error("content/prism/index.md needs a list of answers.")
  const [note, , next] = question.blocks
  const [intro, promise, truth] = page.intro
  return <Column>
    <div data-stage="" {...stylex.props(styles.stage)}>
      <div {...stylex.props(styles.first, styles.above)}>
        <h1 {...stylex.props(styles.question)}>{question.title}</h1>
        <p {...stylex.props(styles.note, styles.under)}>{rich(paragraph(note))}</p>
      </div>
      <div {...stylex.props(styles.answers)}>
        <Light />
        <ul {...stylex.props(styles.list)}>{answers.items.map(item => <Answer key={item} source={item} />)}</ul>
      </div>
      <p {...stylex.props(styles.note, styles.above, styles.truth)}>{rich(paragraph(truth))}</p>
      <p {...stylex.props(styles.note, styles.above, styles.intro)}>{rich(paragraph(intro))}</p>
    </div>
    <section {...stylex.props(styles.chapter)}>
      <h2 {...stylex.props(styles.title)}>{lead(paragraph(promise))}</h2>
      <div {...stylex.props(styles.body)}><Blocks name="" blocks={[{ kind: "paragraph", text: words(paragraph(promise)) }, next]} /></div>
    </section>
    {chapters.map(chapter => <section key={chapter.id} aria-labelledby={chapter.id} {...stylex.props(styles.chapter)}>
      <h2 id={chapter.id} {...stylex.props(styles.title)}>{chapter.title}</h2>
      <div {...stylex.props(styles.body)}><Blocks blocks={chapter.blocks} name={chapter.title} /></div>
    </section>)}
  </Column>
}
