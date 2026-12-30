"use client"

import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { Check, Copy, X } from "lucide-react"
import { Button } from "@/registry/wlkr/button"
import type { LayoutStyles } from "@/registry/wlkr/layout"
import { media } from "../../registry/wlkr/tokens.stylex"

const styles = stylex.create({
  hidden: { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
  narrow: {
    position: { default: "static", [media.sidebarDown]: "absolute" },
    width: { default: "auto", [media.sidebarDown]: "1px" },
    height: { default: "auto", [media.sidebarDown]: "1px" },
    overflow: { default: "visible", [media.sidebarDown]: "hidden" },
    clipPath: { default: "none", [media.sidebarDown]: "inset(50%)" },
  },
})

export function CopyText({ text, label, done, bare = false, xstyle }: { text: string; label: string; done: string; bare?: boolean; xstyle?: LayoutStyles }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try { await navigator.clipboard.writeText(text); setState("copied") } catch { setState("failed") }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), 2000)
  }
  const Icon = state === "copied" ? Check : state === "failed" ? X : Copy
  return <>
    {bare
      ? <Button variant="ghost" size="icon-sm" quiet aria-label={label} onClick={copy} xstyle={xstyle}><Icon aria-hidden="true" /></Button>
      : <Button variant="ghost" quiet onClick={copy} xstyle={xstyle}><Icon aria-hidden="true" /><span {...stylex.props(styles.narrow)}>{label}</span></Button>}
    <span {...stylex.props(styles.hidden)} role="status">{state === "copied" ? done : state === "failed" ? "Copy failed." : ""}</span>
  </>
}
