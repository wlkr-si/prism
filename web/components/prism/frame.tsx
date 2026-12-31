import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { REPOSITORY, WEB } from "@/lib/prism/links"
import { pages } from "@/lib/prism/pages"
import { CopyText } from "@/components/prism/copy"
import { Button } from "@/registry/wlkr/button"
import { SiteFooter } from "@/registry/wlkr/site-footer"
import { ThemeToggle } from "@/registry/wlkr/theme-toggle"
import { color, control, duration, ease, focus, layout, media, radius, space, text, weight, z } from "../../registry/wlkr/tokens.stylex"

const local = {
  page: "1512px",
  side: "max(24px, 6.2%)",
  header: "64px",
  screen: "calc(100svh - 64px)",
  tight: "-.02em",
  pull: "calc(-1 * var(--wlkr-control-px-md))",
}

const styles = stylex.create({
  column: { boxSizing: "border-box", width: "100%", maxWidth: local.page, marginInline: "auto", paddingInline: local.side },
  header: { position: "sticky", top: 0, zIndex: z.sticky, backgroundColor: color.surfacePage },
  bar: { display: "flex", alignItems: "center", gap: space[6], height: local.header },
  home: { color: color.contentPrimary, fontSize: text.lg, fontWeight: weight.semibold, letterSpacing: local.tight, textDecoration: "none" },
  words: { display: { default: "flex", [media.sidebarDown]: "none" }, alignItems: "center", gap: space[6], margin: 0, padding: 0, listStyle: "none" },
  word: {
    color: { default: color.contentSecondary, ":is([aria-current=page])": color.contentPrimary, [media.hover]: { default: color.contentSecondary, ":is([aria-current=page])": color.contentPrimary, ":hover": color.contentPrimary } },
    fontSize: text.md,
    lineHeight: control.hMd,
    textDecoration: "none",
    transitionProperty: "color",
    transitionDuration: duration.fast,
    transitionTimingFunction: ease.out,
  },
  ring: {
    borderRadius: radius.xs,
    outlineWidth: { default: null, ":focus-visible": focus.width },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": color.focusRing },
    outlineOffset: { default: null, ":focus-visible": space[1] },
  },
  tools: { display: "flex", alignItems: "center", gap: space[1], marginInlineStart: "auto", marginInlineEnd: local.pull },
  menuButton: { display: { default: "none", [media.sidebarDown]: "flex" } },
  menu: {
    position: "fixed",
    inset: 0,
    top: local.header,
    boxSizing: "border-box",
    width: "100%",
    maxWidth: "none",
    height: "auto",
    maxHeight: "none",
    margin: 0,
    paddingBlock: space[6],
    paddingInline: local.side,
    borderWidth: 0,
    backgroundColor: color.surfacePage,
    color: color.contentPrimary,
    overflowY: "auto",
    overscrollBehavior: "contain",
  },
  menuList: { display: "grid", gap: space[1], margin: 0, padding: 0, listStyle: "none" },
  menuWord: {
    display: "block",
    color: { default: color.contentPrimary, ":is([aria-current=page])": color.contentSecondary },
    fontSize: text["3xl"],
    fontWeight: weight.semibold,
    letterSpacing: "-.035em",
    lineHeight: control.hit,
    textDecoration: "none",
  },
  skip: {
    position: "absolute",
    top: space[4],
    insetInlineStart: space[4],
    zIndex: z.modal,
    paddingBlock: space[2],
    paddingInline: space[3],
    borderRadius: radius.md,
    backgroundColor: color.actionPrimary,
    color: color.actionPrimaryInk,
    fontSize: text.md,
    textDecoration: "none",
    transform: { default: "translateY(-200%)", ":focus": "none" },
  },
  main: { minHeight: local.screen, paddingBlockEnd: layout.gutter, outline: "none", overflowX: "clip" },
})

const places: { path: string; name: string }[] = [...pages.slice(0, -1), { path: WEB, name: "Web" }, ...pages.slice(-1)]

const here = (path: string, current?: string) => (path === current ? "page" as const : undefined)

export function Frame({ path, markdown, children }: { path?: string; markdown?: string; children: ReactNode }) {
  return <>
    <a href="#content" {...stylex.props(styles.skip)}>Skip to content</a>
    <header {...stylex.props(styles.header)}>
      <nav aria-label="Prism" {...stylex.props(styles.column, styles.bar)}>
        <a href={pages[0].path} aria-current={here(pages[0].path, path)} {...stylex.props(styles.home, styles.ring)}>Prism</a>
        <ul {...stylex.props(styles.words)}>
          {places.slice(1).map(page => <li key={page.path}><a href={page.path} aria-current={here(page.path, path)} {...stylex.props(styles.word, styles.ring)}>{page.name}</a></li>)}
        </ul>
        <div {...stylex.props(styles.tools)}>
          {markdown && <CopyText text={markdown} label="Copy as Markdown" done="Page copied as Markdown." />}
          <ThemeToggle />
          <div {...stylex.props(styles.menuButton)}><Button variant="ghost" popoverTarget="menu">Menu</Button></div>
        </div>
        <div id="menu" popover="auto" {...stylex.props(styles.menu)}>
          <ul {...stylex.props(styles.menuList)}>
            {places.map(page => <li key={page.path}><a href={page.path} aria-current={here(page.path, path)} {...stylex.props(styles.menuWord, styles.ring)}>{page.name}</a></li>)}
          </ul>
        </div>
      </nav>
    </header>
    <main id="content" tabIndex={-1} {...stylex.props(styles.main)}>{children}</main>
    <SiteFooter github={REPOSITORY} />
  </>
}

export function Column({ children }: { children: ReactNode }) {
  return <div {...stylex.props(styles.column)}>{children}</div>
}
