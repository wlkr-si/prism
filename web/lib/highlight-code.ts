/** Server/build-only highlighting. Client code receives escaped HTML, never a highlighter engine. */
import { createHighlighterCore, type ThemeRegistration } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import { colourOf } from "../../values/tokens"

function theme(name: string, type: "light" | "dark", string: string): ThemeRegistration {
  const foreground = colourOf("content-primary", type), muted = colourOf("content-secondary", type)
  return {
    name, type, colors: { "editor.background": colourOf("surface-page", type), "editor.foreground": foreground },
    tokenColors: [
      { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: muted, fontStyle: "italic" } },
      { scope: ["keyword", "storage", "entity.name.function"], settings: { foreground, fontStyle: "bold" } },
      { scope: ["string", "constant.other.symbol"], settings: { foreground: string } },
      { scope: ["constant.numeric", "constant.language", "punctuation", "keyword.operator"], settings: { foreground: muted } },
    ],
  }
}
const highlighter = createHighlighterCore({
  themes: [theme("wlkr-light", "light", colourOf("green-700")), theme("wlkr-dark", "dark", colourOf("green-300"))],
  langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/css.mjs"), import("shiki/langs/json.mjs")],
  engine: createJavaScriptRegexEngine(),
})
export async function highlightCode(code: string, language: "tsx" | "css" | "json" | "text" = "tsx") {
  return (await highlighter).codeToHtml(code, { lang: language, themes: { light: "wlkr-light", dark: "wlkr-dark" }, defaultColor: false })
}
