import type { Metadata } from "next"
import * as stylex from "@stylexjs/stylex"
import { Column, Frame } from "@/components/prism/frame"
import { rich } from "@/components/prism/rich"
import { HOME } from "@/lib/prism/links"
import { color, space, text, weight } from "../../../registry/wlkr/tokens.stylex"

export const metadata: Metadata = { title: { absolute: "Not here · Prism" }, description: "This address has no page.", robots: { index: false }, alternates: { canonical: null }, openGraph: null, twitter: null }

const styles = stylex.create({
  title: { margin: 0, marginInlineStart: "-.045em", paddingBlockStart: space[8], fontSize: "clamp(44px, 6.4vw, 104px)", fontWeight: weight.semibold, lineHeight: 0.96, letterSpacing: "-.065em" },
  text: { marginBlockStart: space[8], color: color.contentPrimary, fontSize: text["2xl"], lineHeight: 1.4, letterSpacing: "-.02em" },
})

export default function Missing() {
  return <Frame><Column>
    <h1 {...stylex.props(styles.title)}>Not here.</h1>
    <p {...stylex.props(styles.text)}>{rich(`Prism has no page at this address. [Start at the beginning](${HOME}/prism).`)}</p>
  </Column></Frame>
}
