import { Fragment, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import type { Block } from "@/components/docs/markdown"
import { CopyText } from "@/components/prism/copy"
import { Icon, Scenes, Sheets } from "@/components/prism/pictures"
import { rich } from "@/components/prism/rich"
import { Ramp, ramp } from "@/components/prism/specimens"
import type { Section } from "@/lib/prism/outline"
import { pictureAt, scenesIn } from "@/lib/prism/pictures"
import { CopyCommand } from "@/registry/wlkr/copy-command"
import { color, focus, font, media, radius, space, text, weight } from "../../registry/wlkr/tokens.stylex"

const local = {
  measure: "44rem",
  wide: "60rem",
  leading: 1.65,
  close: 1.5,
  head: "-.035em",
  sub: "-.02em",
}

const styles = stylex.create({
  measure: { maxWidth: local.measure },
  wide: { maxWidth: local.wide },
  text: { margin: 0, fontSize: text.lg, lineHeight: local.leading, textWrap: "pretty" },
  after: { marginBlockStart: space[5] },
  far: { marginBlockStart: space[8] },
  quiet: { color: color.contentSecondary },
  caption: { margin: 0, color: color.contentSecondary, fontSize: text.md, lineHeight: local.close, textWrap: "pretty" },
  h2: { margin: 0, marginBlockStart: space[20], fontSize: { default: text["3xl"], [media.railDown]: "26px" }, fontWeight: weight.semibold, lineHeight: 1.2, letterSpacing: local.head, textWrap: "balance", scrollMarginTop: space[6] },
  top: { marginBlockStart: 0 },
  h3: { margin: 0, marginBlockStart: space[12], fontSize: text.xl, fontWeight: weight.semibold, lineHeight: 1.35, letterSpacing: local.sub, textWrap: "balance", scrollMarginTop: space[6] },
  list: { display: "grid", gap: space[3], margin: 0, paddingInlineStart: space[5], fontSize: text.lg, lineHeight: local.leading },
  item: { paddingInlineStart: space[1], textWrap: "pretty", "::marker": { color: color.contentSecondary, fontVariantNumeric: "tabular-nums" } },
  bullets: { listStyle: "disc" },
  numbers: { listStyle: "decimal" },
  gallery: { display: "grid", gap: space[10], margin: 0, padding: 0, listStyle: "none" },
  pre: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "start",
    borderRadius: radius.xl,
    backgroundColor: color.surfaceSunken,
  },
  lines: {
    margin: 0,
    padding: space[5],
    paddingInlineEnd: space[2],
    overflowX: "auto",
    fontFamily: font.mono,
    fontSize: text.sm,
    lineHeight: local.close,
    tabSize: 2,
    borderRadius: radius.xl,
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
  },
  copy: { padding: space[2] },
  table: { display: { default: "table", [media.sidebarDown]: "block" }, width: "100%", borderCollapse: "collapse", fontSize: { default: text.md, [media.sidebarDown]: text.lg }, lineHeight: local.close },
  head: { display: { default: "table-header-group", [media.sidebarDown]: "none" } },
  body: { display: { default: "table-row-group", [media.sidebarDown]: "grid" }, gap: space[8] },
  row: { display: { default: "table-row", [media.sidebarDown]: "grid" }, gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: space[2] },
  th: { paddingBlock: 0, paddingBlockEnd: space[2], paddingInline: 0, paddingInlineEnd: space[6], color: color.contentSecondary, fontWeight: weight.regular, textAlign: "start", whiteSpace: "nowrap" },
  td: { gridColumn: { default: null, [media.sidebarDown]: "1 / -1" }, paddingBlock: { default: space[3], [media.sidebarDown]: 0 }, paddingInline: 0, paddingInlineEnd: { default: space[6], [media.sidebarDown]: 0 }, textAlign: "start", verticalAlign: "top", fontWeight: weight.regular, overflowWrap: "break-word" },
  fixed: { tableLayout: "fixed" },
  column: (width: string) => ({ width }),
  middle: { verticalAlign: { default: "middle", [media.sidebarDown]: "top" } },
  token: { whiteSpace: { default: "nowrap", [media.sidebarDown]: "normal" } },
  half: { gridColumn: { default: null, [media.sidebarDown]: "auto" } },
  name: { fontWeight: weight.medium },
  empty: { display: { default: null, [media.sidebarDown]: "none" } },
  split: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) minmax(0, 1fr)", [media.railDown]: "minmax(0, 1fr)" },
    gridTemplateRows: { default: "auto 1fr", [media.railDown]: "none" },
    columnGap: space[12],
    maxWidth: local.wide,
    marginBlockStart: space[16],
  },
  splitHead: { gridColumn: { default: "2", [media.railDown]: "auto" }, marginBlockStart: 0 },
  splitArt: { gridColumn: { default: "1", [media.railDown]: "auto" }, gridRow: { default: "1 / 3", [media.railDown]: "auto" }, marginBlockStart: { default: 0, [media.railDown]: space[5] } },
  splitText: { gridColumn: { default: "2", [media.railDown]: "auto" } },
})

export type Decorate = (cell: string, column: string, row: string[]) => ReactNode

function gapFor(index: number) {
  return index > 0 && styles.after
}

function Paragraph({ source, name, index }: { source: string; name: string; index: number }) {
  const scenes = scenesIn(source, name)
  if (!scenes.length) return <p {...stylex.props(styles.text, styles.measure, gapFor(index))}>{rich(source)}</p>
  if (scenes.every(({ day }) => day.sheet)) return <div {...stylex.props(gapFor(index))}>
    <p {...stylex.props(styles.text, styles.measure)}>{rich(source)}</p>
    <Sheets sheets={scenes.map(({ day }) => day)} />
  </div>
  if (source.startsWith("[")) return <div {...stylex.props(gapFor(index))}>
    <Scenes scenes={scenes} size="large" />
    <p {...stylex.props(styles.caption, styles.measure)}>{rich(source)}</p>
  </div>
  return <div {...stylex.props(gapFor(index))}>
    <p {...stylex.props(styles.text, styles.measure)}>{rich(source)}</p>
    <Scenes scenes={scenes} size={scenes.length > 1 ? "row" : "large"} after />
  </div>
}

function List({ items, ordered, name, index }: { items: string[]; ordered: boolean; name: string; index: number }) {
  const scenes = items.map(item => scenesIn(item, item.match(/\*\*([^*]+?)[.:]?\*\*/)?.[1] ?? name))
  if (items.every(item => ramp.test(item))) return <ul {...stylex.props(styles.gallery, styles.wide, gapFor(index))}>{items.map((item, at) => <li key={at}><Ramp source={item} /></li>)}</ul>
  if (scenes.every(found => found.length)) return <Scenes size="gallery" after scenes={scenes.map(found => found[0])} captions={items.map((item, at) => <p key={at} {...stylex.props(styles.caption)}>{rich(item)}</p>)} />
  const Tag = ordered ? "ol" : "ul"
  return <Tag {...stylex.props(styles.list, styles.measure, ordered ? styles.numbers : styles.bullets, gapFor(index))}>
    {items.map((item, at) => <li key={at} {...stylex.props(styles.item)}>{rich(item)}</li>)}
  </Tag>
}

function Code({ language, code, index }: { language: string; code: string; index: number }) {
  if (language === "sh" && !code.includes("\n")) return <div {...stylex.props(styles.measure, gapFor(index))}><CopyCommand command={code} /></div>
  return <div {...stylex.props(styles.pre, code.split("\n").some(line => line.length > 81) ? styles.wide : styles.measure, gapFor(index))}>
    <pre tabIndex={0} {...stylex.props(styles.lines)}><code>{code}</code></pre>
    <div {...stylex.props(styles.copy)}><CopyText bare text={code} label="Copy code" done="Code copied." /></div>
  </div>
}

const widths: Record<string, string> = { Name: "232px", Light: "200px", Dark: "200px", Value: "264px" }

function Table({ head, rows, index, decorate }: { head: string[]; rows: string[][]; index: number; decorate?: Decorate }) {
  const fixed = rows.every(row => row[0].startsWith("`--"))
  return <table role="table" {...stylex.props(styles.table, head.length > 2 ? styles.wide : styles.measure, fixed && styles.fixed, gapFor(index))}>
    <thead role="rowgroup" {...stylex.props(styles.head)}><tr role="row">{head.map((cell, at) => <th key={at} role="columnheader" scope="col" {...stylex.props(styles.th, fixed && !!widths[cell] && styles.column(widths[cell]))}>{rich(cell)}</th>)}</tr></thead>
    <tbody role="rowgroup" {...stylex.props(styles.body)}>{rows.map((row, line) => <tr key={line} role="row" {...stylex.props(styles.row, stylex.defaultMarker())}>
      {row.map((cell, at) => {
        const Tag = at ? "td" : "th"
        const scenes = scenesIn(cell, row[0].replace(/\*\*|\[|\]\(.*\)/g, ""))
        const icon = scenes.length === 1 && scenes[0].day.src.includes("/icons/")
        return <Tag key={at} role={at ? "cell" : "rowheader"} scope={at ? undefined : "row"} {...stylex.props(styles.td, !at && styles.name, !at && (cell.startsWith("`--") || row[0].replace(/\]\(.*\)/, "").length < 20) && styles.token, /^#[0-9a-f]{6}/i.test(cell) && styles.half, (decorate || row.some(text => text.includes("/icons/"))) && styles.middle, !cell && styles.empty)}>
          {icon ? <Icon scene={scenes[0]}>{rich(cell)}</Icon> : <>
            {scenes.length > 0 && <Scenes scenes={scenes} size="cell" />}
            {decorate?.(cell, head[at], row) ?? rich(cell)}
          </>}
        </Tag>
      })}
    </tr>)}</tbody>
  </table>
}

export function Blocks({ blocks, name, decorate }: { blocks: Block[]; name: string; decorate?: Decorate }) {
  const nodes: ReactNode[] = []
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index]
    if (block.kind === "paragraph") nodes.push(<Paragraph key={index} index={index} source={block.text} name={name} />)
    if (block.kind === "list") nodes.push(<List key={index} index={index} items={block.items} ordered={block.ordered} name={name} />)
    if (block.kind === "code") nodes.push(<Code key={index} index={index} language={block.language} code={block.code} />)
    if (block.kind === "table") nodes.push(<Table key={index} index={index} head={block.head} rows={block.rows} decorate={decorate} />)
    if (block.kind === "image") {
      const run = []
      while (blocks[index]?.kind === "image") run.push(blocks[index++] as Extract<Block, { kind: "image" }>)
      index--
      nodes.push(<Scenes key={index} size={run.length > 1 ? "row" : "art"} scenes={run.map(({ src, alt }) => {
        const day = pictureAt(src, alt.includes(": ") ? alt.slice(alt.indexOf(": ") + 2) : alt)
        if (!day) throw new Error(`lib/prism/pictures.ts does not know ${src}.`)
        return { day }
      })} captions={run.map(({ alt }) => <p key={alt} {...stylex.props(styles.caption)}>{alt}</p>)} />)
    }
  }
  return <>{nodes}</>
}

export function Part({ section, decorate }: { section: Section; decorate?: Decorate }) {
  const heading = <h3 id={section.id} {...stylex.props(styles.h3, styles.measure)}>{rich(section.title)}</h3>
  const art = section.blocks.findIndex(block => block.kind !== "image")
  if (art < 1) return <Fragment>
    {heading}
    <div {...stylex.props(styles.after)}><Blocks blocks={section.blocks} name={section.title} decorate={decorate} /></div>
  </Fragment>
  return <div {...stylex.props(styles.split)}>
    <h3 id={section.id} {...stylex.props(styles.h3, styles.splitHead)}>{rich(section.title)}</h3>
    <div {...stylex.props(styles.splitArt)}><Blocks blocks={section.blocks.slice(0, art)} name={section.title} /></div>
    <div {...stylex.props(styles.splitText, styles.after)}><Blocks blocks={section.blocks.slice(art)} name={section.title} /></div>
  </div>
}

export function Sections({ sections, decorate, flush = false }: { sections: Section[]; decorate?: Decorate; flush?: boolean }) {
  return <>{sections.map((section, index) => <section key={section.id} aria-labelledby={section.id}>
    <h2 id={section.id} {...stylex.props(styles.h2, styles.measure, flush && !index && styles.top)}>{rich(section.title)}</h2>
    {section.blocks.length > 0 && <div {...stylex.props(styles.after)}><Blocks blocks={section.blocks} name={section.title} decorate={decorate} /></div>}
    {section.parts.map(part => <Part key={part.id} section={part} decorate={decorate} />)}
  </section>)}</>
}
