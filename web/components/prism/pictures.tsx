import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import type { Picture, Scene } from "@/lib/prism/pictures"
import { color, focus, media, radius, space } from "../../registry/wlkr/tokens.stylex"

const heights = { large: 520, art: 460, row: 250, gallery: 260, cell: 180 }

const local = { icon: "80px", drawn: "136px", pull: "-28px", sheet: "60rem" }

const styles = stylex.create({
  row: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", columnGap: space[4], rowGap: space[10], margin: 0, padding: 0, listStyle: "none" },
  after: { marginBlockStart: space[6] },
  below: { marginBlockEnd: space[3] },
  item: (grow: number, basis: string, most: string) => ({ flexGrow: grow, flexShrink: 1, flexBasis: basis, maxWidth: most, minWidth: 0, margin: 0 }),
  caption: { marginBlockStart: space[3] },
  picture: { width: "100%", height: "auto", borderRadius: radius.sm, backgroundColor: color.surfaceSunken },
  day: { display: { default: "block", ":is(.dark *)": "none" } },
  night: { display: { default: "none", ":is(.dark *)": "block" } },
  always: { display: "block" },
  sheets: { display: "grid", gap: space[10], maxWidth: local.sheet, marginBlockStart: space[8] },
  pair: { gridTemplateColumns: { default: "minmax(0, 1fr) minmax(0, 1fr)", [media.sidebarDown]: "minmax(0, 1fr)" }, columnGap: space[4], maxWidth: "none" },
  sheet: {
    display: "block",
    paddingBlockEnd: space[4],
    paddingInlineEnd: { default: 0, [media.railDown]: space[3] },
    backgroundColor: color.surfacePage,
    borderRadius: radius.sm,
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
    outlineOffset: { default: null, ":focus-visible": focus.offset },
  },
  crop: { display: "block", overflow: "hidden", borderRadius: "inherit" },
  cut: (wide: string, phone: string) => ({ aspectRatio: { default: wide, [media.railDown]: phone } }),
  whole: { display: "block", width: { default: "100%", [media.railDown]: "200%" }, maxWidth: "none", height: "auto" },
  icon: { display: "flex", alignItems: "center", gap: space[4] },
  window: { flexShrink: 0, width: local.icon, height: local.icon, overflow: "hidden" },
  drawn: { width: local.drawn, maxWidth: "none", margin: local.pull, borderRadius: 0, backgroundColor: "transparent" },
  cell: { marginBlockEnd: { default: space[2], [media.sidebarDown]: space[3] } },
})

function Shot({ picture, shown, icon = false }: { picture: Picture; shown: keyof Pick<typeof styles, "day" | "night" | "always">; icon?: boolean }) {
  return <img src={picture.src} width={picture.width} height={picture.height} alt={picture.alt} loading="lazy" decoding="async" {...stylex.props(styles.picture, icon && styles.drawn, styles[shown])} />
}

export function Sheets({ sheets }: { sheets: Picture[] }) {
  return <div {...stylex.props(styles.sheets, sheets.length === 2 && styles.pair)}>
    {sheets.map(({ src, width, height, alt, sheet }) => <span key={src} className={sheet!.night ? "wlkr-dark" : "wlkr-light"}><a href={src} {...stylex.props(styles.sheet)}><span {...stylex.props(styles.crop, styles.cut(`${width} / ${sheet!.wide}`, `${width / 2} / ${sheet!.phone}`))}>
      <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" {...stylex.props(styles.whole)} />
    </span></a></span>)}
  </div>
}

export function Icon({ scene: { day, night }, children }: { scene: Scene; children: ReactNode }) {
  return <div {...stylex.props(styles.icon)}>
    <div {...stylex.props(styles.window)}>
      <Shot icon picture={day} shown={night ? "day" : "always"} />
      {night && <Shot icon picture={night} shown="night" />}
    </div>
    <div>{children}</div>
  </div>
}

export function Scenes({ scenes, size, captions, after = false }: { scenes: Scene[]; size: keyof typeof heights; captions?: ReactNode[]; after?: boolean }) {
  const many = size === "gallery"
  const Row = many ? "ul" : "div"
  const Item = many ? "li" : captions ? "figure" : "div"
  return <Row {...stylex.props(styles.row, after && styles.after, size === "cell" ? styles.cell : !captions && styles.below)}>
    {scenes.map(({ day, night }, index) => {
      const ratio = day.width / day.height
      const height = heights[size]
      return <Item key={day.src} {...stylex.props(styles.item(ratio, `${Math.round(ratio * height)}px`, `${Math.round(ratio * height * (scenes.length > 1 ? 1.5 : 1))}px`))}>
        <Shot picture={day} shown={night ? "day" : "always"} />
        {night && <Shot picture={night} shown="night" />}
        {captions && (many ? <div {...stylex.props(styles.caption)}>{captions[index]}</div> : <figcaption {...stylex.props(styles.caption)}>{captions[index]}</figcaption>)}
      </Item>
    })}
  </Row>
}
