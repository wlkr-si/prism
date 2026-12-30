import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const tokenFiles = new Set(["pkg/wlkr_ui/tokens.blood", "pkg/wlkr_ui/native.blood"])

const lengths = new Set(["pt", "w", "h", "gap", "size_pt", "pt_size", "line_height", "border_w", "min_w", "max_w", "min_h", "max_h", "shadow_blur", "shadow_dy", "enter_dy", "letter_spacing", "scroll_fade_top"])
const corners = new Set(["radius", "radii"])
const fades = new Set(["opacity", "alpha", "scale", "frost", "shadow_alpha", "hover_opacity", "pressed_opacity", "disabled_opacity", "press_scale"])
const insets = new Set(["left", "top", "right", "bottom"])
const cornerFields = new Set(["tl", "tr", "br", "bl"])
const presets = new Set(["INSTANT", "SNAP", "SETTLE", "REFLOW", "GLIDE", "MORPH", "POP", "DRIFT", "SWIFT", "LEAD", "TRAIL", "CAMERA"])
const timers = new Set(["nanos", "micros", "millis", "seconds"])
const themedKit = new Set([
  "accordion", "accordion_section", "badge", "button", "callout", "card", "card_titled", "card_toned", "checkbox",
  "dialog", "divider_h", "divider_oriented", "divider_v", "drawer", "empty_state", "field", "from_theme", "icon_button",
  "kbd", "menu", "menu_with", "meter", "panel", "popover", "progress_bar", "radio_group", "radio_row", "section_heading",
  "segments", "segments_of", "select", "skeleton", "skeleton_lines", "slider", "switch", "switch_compact", "tabs",
  "toast", "toast_stack", "tooltip", "tooltip_with",
])

const calls = {
  vstack: { at: [0] }, hstack: { at: [0] },
  system_symbol: { at: [2, 3], receiver: ["View"] }, system_symbol_styled: { at: [2, 3], receiver: ["View"] },
  with_radius: { at: [0], kind: "radius", receiver: ["Style"] },
  with_border: { at: [0], receiver: ["Style"] },
  with_pad_all: { at: [0], receiver: ["Style", "Box"] },
  with_pad_xy: { at: [0, 1], receiver: ["Style", "Box"] },
  with_gap: { at: [0], receiver: ["Box"] },
  with_min: { at: [0, 1], receiver: ["Box"] },
  with_max: { at: [0, 1], receiver: ["Box"] },
  with_opacity: { at: [0], kind: "fade", receiver: ["Style"] },
  with_hover_opacity: { at: [0], kind: "fade", receiver: ["Style"] },
  with_pressed_opacity: { at: [0], kind: "fade", receiver: ["Style"] },
  with_alpha: { at: [0], kind: "fade", receiver: ["Color"] },
  scale_alpha: { at: [0], kind: "fade", receiver: ["Color"] },
  over_srgb: { at: [2], kind: "fade", owner: ["Color"] },
  fixed: { at: [0, 1], owner: ["Sizing", "Box", "GridTrack"] },
  gap: { at: [0], owner: ["Box"] }, row: { at: [0], owner: ["Box"] }, col: { at: [0], owner: ["Box"] },
  all: { at: [0], owner: ["Insets"] }, xy: { at: [0, 1], owner: ["Insets"] },
  new: { at: [0, 1, 2, 3], owner: ["Size", "CornerRadii"] },
  from_array: { at: [0], kind: "radius", owner: ["CornerRadii"] },
  sized: { at: [0], owner: ["Font"] }, aligned: { at: [0], owner: ["Font"] },
}

const advice = {
  colour: "use a wlkr_ui.Prism colour, such as content_primary or fill_hover",
  size: "use a wlkr_ui.Prism token, such as space_*, control_*, text_*, layout_*, press_scale or disabled_opacity",
  radius: "use a wlkr_ui.Prism radius_* token",
  duration: "use a wlkr_ui.Prism duration_* or ease_* token",
}

const pattern = /(\/\/[^\n]*)|(b?r(#*)"[\s\S]*?"\3)|(b?")|(b?'(?:\\[^']+|[^'\\\n])')|(0[xXbBoO][0-9a-fA-F_]+(?:[iu](?:8|16|32|64|size))?|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:[iuf](?:8|16|32|64|size))?|(?<![\w)\]])\.\d+)|([A-Za-z_]\w*)|(\.\.=?|=>|->|==|!=|<=|>=|&&|\|\||[+\-*/]=|[^\s])|(\s+)/y

function lex(text) {
  const tokens = []
  let at = 0
  const push = (type, value, start) => tokens.push({ type, value, start })
  function string() {
    const start = at
    let body = ""
    while (at < text.length && text[at] !== '"') {
      if (text[at] === "\\") at += 2
      else if (text[at] === "$" && text[at + 1] === "{") {
        at += 2
        body += "$"
        code(true)
      } else body += text[at++]
    }
    at++
    push("string", body, start - 1)
  }
  function code(nested) {
    let depth = 0
    while (at < text.length) {
      if (nested && text[at] === "}" && depth === 0) {
        at++
        return
      }
      pattern.lastIndex = at
      const m = pattern.exec(text)
      const start = at
      at = pattern.lastIndex
      if (m[1] || m[9]) continue
      if (m[2]) push("string", m[2].slice(m[2].indexOf('"') + 1, m[2].lastIndexOf('"')), start)
      else if (m[4]) string()
      else if (m[5]) push("char", m[5], start)
      else if (m[6]) push("number", m[6], start)
      else if (m[7]) push("name", m[7], start)
      else {
        if (m[8] === "{") depth++
        if (m[8] === "}") depth--
        push("punct", m[8], start)
      }
    }
  }
  code(false)
  return tokens
}

function number(token) {
  const raw = token.value.replaceAll("_", "")
  const radix = /^0[xXbBoO]/.test(raw)
  const suffix = (radix ? /[iu](?:8|16|32|64|size)$/ : /[iuf](?:8|16|32|64|size)$/).exec(raw)?.[0] ?? ""
  const digits = raw.slice(0, raw.length - suffix.length)
  return { value: Number(digits), digits, suffix, radix, float: !radix && (/[.eE]/.test(digits) || suffix[0] === "f") }
}

function scan(text) {
  const t = lex(text)
  const is = (i, ...values) => t[i]?.type === "punct" && values.includes(t[i].value)
  const word = (i, ...values) => t[i]?.type === "name" && (!values.length || values.includes(t[i].value))
  const pair = []
  const parent = []
  const stack = []
  t.forEach((token, i) => {
    if (is(i, ")", "]", "}")) {
      const open = stack.pop()
      if (open !== undefined) pair[open] = i
    }
    parent[i] = stack.at(-1)
    if (is(i, "(", "[", "{")) stack.push(i)
  })
  const end = i => pair[i] ?? t.length
  const newline = i => text.slice(t[i - 1].start, t[i].start).includes("\n")
  const found = new Map()
  const rank = { colour: 0, duration: 1, radius: 2, size: 3 }
  const report = (i, kind, offending) => {
    const old = found.get(i)
    if (!old || rank[kind] < rank[old.kind]) found.set(i, { kind, offending: offending ?? t[i].value, start: t[i].start })
  }
  const quiet = new Set()
  const mixes = new Set()

  function operand(i) {
    let before = i - 1
    let after = i + 1
    while (is(before, "(") && !word(before - 1) && is(after, ")")) {
      before--
      after++
    }
    if (is(after, ".") && word(after + 1) && is(after + 2, "(")) after = end(after + 2) + 1
    return { before, after }
  }

  function exempt(i, n) {
    const { before, after } = operand(i)
    if (is(after, "=>") || is(before, "==", "!=", "<", ">", "<=", ">=", "%", "..", "..=") || is(after, "==", "!=", "<", ">", "<=", ">=", "%", "..", "..=")) return true
    const open = parent[i]
    if (is(open, "[") && (is(i - 1, ";") || (is(i - 1, "[") && (word(open - 1) || is(open - 1, "]", ")"))))) return true
    if (!n.float && n.value === 1 && (is(before, "+", "-") || is(after, "+", "-"))) return true
    if ([0.5, 1, 2].includes(n.value)) {
      if (is(before, "*", "/", "*=", "/=") || is(after, "*", "/")) return true
      if (n.value === 1 && is(after, "+", "-")) return true
    }
    return false
  }

  function flag(i, kind, strict) {
    if (t[i]?.type !== "number" || quiet.has(i) || mixes.has(i)) return
    const n = number(t[i])
    if (n.value === 0) return
    if (kind === "fade") {
      if (n.value !== 1) report(i, "size")
      return
    }
    if (kind !== "duration") {
      if (strict !== "typed" && !n.float && n.suffix && !(is(i + 1, ".") && word(i + 2, "to_f32"))) return
      if (!strict && exempt(i, n)) return
    }
    report(i, kind)
  }

  function expression(from) {
    const out = []
    let i = from
    while (i < t.length) {
      if (is(i, ",", ";", ")", "]", "}")) break
      if (i > from && newline(i) && !is(i, ".", "+", "-", "*", "/", "&&", "||", "{") && !is(i - 1, "+", "-", "*", "/", "&&", "||", ".", "=", ":") && !word(i, "else")) break
      if (is(i, "(", "[", "{")) {
        for (let j = i; j <= end(i) && j < t.length; j++) out.push(j)
        i = end(i) + 1
      } else out.push(i++)
    }
    return out
  }

  function argumentsOf(open) {
    const list = []
    let from = open + 1
    for (let i = open + 1; i <= end(open) && i < t.length; i++) {
      if (i === end(open) || (is(i, ",") && parent[i] === open)) {
        if (i > from) list.push(Array.from({ length: i - from }, (_, k) => from + k))
        from = i + 1
      }
    }
    return list
  }

  const kindOfField = (name, i) => {
    if (corners.has(name)) return "radius"
    if (name === "duration") return "duration"
    if (fades.has(name)) return "fade"
    if (lengths.has(name)) return "size"
    const owner = parent[i] !== undefined && is(parent[i], "{") ? t[parent[i] - 1]?.value : undefined
    if (insets.has(name) && owner === "Insets") return "size"
    if (cornerFields.has(name) && owner === "CornerRadii") return "radius"
  }

  const kindOfBinding = name => {
    if (/(^|_)(ms|duration|delay)(_|$)/i.test(name)) return "duration"
    if (/(^|_)(radius|radii)(_|$)/i.test(name)) return "radius"
    if (/(^|_)(opacity|alpha)(_|$)/i.test(name)) return "fade"
    if (/(^|_)(gap|pad|padding|w|h|width|height|size|inset|margin|border|icon|pt)(_|$)/i.test(name)) return "size"
  }

  for (let i = 0; i < t.length; i++) {
    if (!word(i)) continue
    const name = t[i].value
    const owner = is(i - 1, ".") ? t[i - 2]?.value : undefined

    if (is(i + 1, "(") && owner === "Color" && name === "mix_srgb") {
      for (const j of argumentsOf(i + 1).at(-1) ?? []) mixes.add(j)
    }

    const dotted = is(i - 1, ".") && !is(i - 2, ")", "]") && !word(i - 2)
    if (is(i + 1, "(") && (name === "from_rgb" || name === "srgb") && (owner === "Color" || dotted) && argumentsOf(i + 1)[0]?.some(j => ["number", "string"].includes(t[j].type))) {
      report(i, "colour", owner ? `Color.${name}` : `.${name}`)
      for (let j = i + 2; j < end(i + 1) && j < t.length; j++) quiet.add(j)
    }

    if (name === "Color" && is(i + 1, "{") && !is(i - 1, "->") && !is(i - 3, "->")) {
      for (let j = i + 2; j < end(i + 1) && j < t.length; j++) {
        if (parent[j] === i + 1 && word(j, "r") && is(j + 1, ":")) {
          report(i, "colour", "Color { r: ... }")
          for (let k = i + 2; k < end(i + 1); k++) quiet.add(k)
          break
        }
      }
    }

    if (name === "Size" && owner === "wlkr_ui" && is(i + 1, "{")) {
      for (let j = i + 2; j < end(i + 1) && j < t.length; j++) quiet.add(j)
    }

    if (name === "Theme" && is(i + 1, ".") && word(i + 2, "dark", "light") && (!owner || owner === "ui")) {
      report(i, "colour", `ui.Theme.${t[i + 2].value}`)
    }

    if (name === "ui" && is(i + 1, ".") && word(i + 2, "kit")) {
      let j = i + 2
      while (is(j + 1, ".") && word(j + 2)) j += 2
      if (themedKit.has(t[j].value) && !is(i - 1, ".")) {
        report(i, "colour", t.slice(i, j + 1).map(x => x.value).join(""))
      }
    }

    if (name === "motion" && is(i + 1, ".") && word(i + 2) && presets.has(t[i + 2].value)) {
      report(i, "duration", `motion.${t[i + 2].value}`)
    }

    if (timers.has(name) && owner === "time" && is(i + 1, "(")) {
      for (let j = i + 2; j < end(i + 1) && j < t.length; j++) flag(j, "duration")
    }

    const call = Object.hasOwn(calls, name) ? calls[name] : undefined
    if (call && is(i + 1, "(") && is(i - 1, ".") && (!call.owner || call.owner.includes(owner))) {
      const list = argumentsOf(i + 1)
      const shift = call.receiver?.includes(owner) ? 1 : 0
      const kind = call.kind ?? (owner === "CornerRadii" ? "radius" : "size")
      for (const at of call.at) for (const j of list[at + shift] ?? []) flag(j, kind)
    }

    const constant = word(i - 1, "const")
    if (constant || word(i - 1, "let")) {
      let j = i + 1
      let type
      if (is(j, ":")) {
        type = t[j + 1]?.value
        while (j < t.length && !is(j, "=", ";")) j++
      }
      if (is(j, "=")) {
        const kind = kindOfBinding(name)
        const named = constant && parent[i] === undefined && (type === "f32" || type === undefined)
        if (named || kind) for (const k of expression(j + 1)) flag(k, kind ?? "size", named)
      }
      continue
    }

    const kind = kindOfField(name, i)
    if (kind && is(i + 1, ":", "=")) {
      let from = i + 2
      if (is(i + 1, ":") && word(from, "f32", "f64")) {
        while (from < t.length && !is(from, "=", ",", ")", "}")) from++
        if (!is(from, "=")) continue
        from++
      }
      for (const j of expression(from)) flag(j, kind, name === "scroll_fade_top" && "typed")
    }
  }

  t.forEach((token, i) => {
    if (token.type === "string" && /^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(token.value)) report(i, "colour", `"${token.value}"`)
    if (token.type !== "number" || quiet.has(i)) return
    const n = number(token)
    if (n.radix && /^0[xX][0-9a-fA-F]{6}$/.test(n.digits) && (n.suffix === "" || n.suffix === "u32")) report(i, "colour")
    if (n.float && ![0, 1].includes(n.value) && !mixes.has(i) && !exempt(i, n)) report(i, "size")
  })

  return [...found.values()].sort((a, b) => a.start - b.start).map(f => {
    const before = text.slice(0, f.start)
    return { ...f, line: before.split("\n").length, column: f.start - before.lastIndexOf("\n") }
  })
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const path = join(dir, e.name)
    if (e.name.startsWith(".")) return []
    if (e.isDirectory()) return walk(path)
    return e.name.endsWith(".blood") ? [path] : []
  })
}

function unreadable(path, error) {
  console.error(`check: cannot read ${path}: ${error.code ?? error.message}`)
  process.exit(2)
}

function defaults() {
  return ["pkg", "demo"].flatMap(dir => {
    try {
      return walk(resolve(root, dir))
    } catch (e) {
      unreadable(dir, e)
    }
  }).map(path => relative(root, path)).filter(path => !tokenFiles.has(path)).sort()
}

function within(path) {
  try {
    return statSync(path).isDirectory() ? walk(path).sort() : [path]
  } catch (e) {
    unreadable(path, e)
  }
}

const given = process.argv.slice(2).flatMap(within)
if (process.argv.length > 2 && !given.length) {
  console.error("check: no .blood files there")
  process.exit(2)
}
const files = given.length ? given : defaults()
let findings = 0
for (const file of files) {
  let text
  try {
    text = readFileSync(given.length ? file : resolve(root, file), "utf8")
  } catch (e) {
    unreadable(file, e)
  }
  for (const f of scan(text)) {
    findings++
    console.log(`${file}:${f.line}:${f.column}: ${f.kind}: ${f.offending.replace(/\s+/g, " ")} - ${advice[f.kind]}`)
  }
}
if (findings) process.exit(1)
console.log(`check: ${files.length} files, no raw values`)
