import { readFile, readdir } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import ts from "typescript"
import { breakpoints, colourOf } from "../../values/tokens.ts"

const THEME = "https://ui.wlkr.si/r/theme.json"
const slugs = (await readdir("registry/meta")).filter(file => file.endsWith(".ts")).map(file => file.slice(0, -3))
const problems = []
let checked = 0
const widths = Object.values(breakpoints)
const widthQuery = /(?:(min-width|max-width|width)\s*(?::|[<>]=?)\s*(\d*\.?\d+)(px|r?em))|(?:(\d*\.?\d+)(px|r?em)\s*[<>]=?\s*width)/g
function strayWidths(prelude) {
  return [...prelude.matchAll(widthQuery)].flatMap(match => {
    const [, feature, number = match[4], unit = match[5]] = match
    const px = Number(number) * (unit === "px" ? 1 : 16)
    return widths.includes(px) || (feature === "min-width" && widths.includes(px - 1)) ? [] : [`${number}${unit}`]
  })
}

for (const slug of slugs) {
  const { meta } = await import(pathToFileURL(`registry/meta/${slug}.ts`).href)
  const file = `registry/wlkr/${slug}.tsx`
  const source = await readFile(file, "utf8").catch(error => { if (meta.system) throw error; return "" })
  const report = (line, message) => problems.push(`${file}:${line}  ${message}`)
  lintFields(file, source, report)
  if (!meta.system) continue
  checked++
  if (!meta.registryDependencies?.includes(THEME)) report(1, `meta must list ${THEME} in registryDependencies, so the tokens install with it.`)
  if (!meta.examples?.length) report(1, "meta needs examples: one section per variant, size or state.")

  if (source.includes("stylex.create(")) { lintStylex(file, source, report); continue }
  const start = source.indexOf("const styles = `")
  if (start < 0) { report(1, "expected the component's CSS in `const styles = \\`...\\``."); continue }
  const end = source.indexOf("`", start + 16)
  const firstLine = source.slice(0, start).split("\n").length
  const css = source.slice(start + 16, end).replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, " "))
  const own = new RegExp(`^--wlkr-${slug}-[a-z0-9-]+$`)

  css.split("\n").forEach((text, index) => {
    const line = firstLine + index
    for (const [prelude] of text.matchAll(/@media[^{]*/g)) {
      for (const width of strayWidths(prelude)) report(line, `@media: screen width ${width} is not a layout break (${widths.join("px, ")}px); use one of the --wlkr-layout-break-* values.`)
    }
    for (const declaration of text.split(/[;{}]/)) {
      const colon = declaration.indexOf(":")
      const property = colon > 0 ? declaration.slice(0, colon).trim() : ""
      const value = colon > 0 ? declaration.slice(colon + 1) : ""
      if (!value.trim() || !/^(--)?[a-z-][a-z0-9-]*$/i.test(property)) continue
      const ownKnob = own.test(property)
      const say = message => report(line, `${property}: ${message}`)
      if (/#[0-9a-f]{3,8}\b/i.test(value)) say("raw hex colour; use a semantic colour token.")
      if (/\b(rgba?|hsla?|oklch|oklab)\(/i.test(value)) say("raw colour function; use a semantic colour token.")
      if (/var\(--(?!wlkr-)/.test(value)) say("non-WLKR variable; use --wlkr-* tokens (shadcn names are aliases for other code, not for components).")
      if (/var\(--wlkr-(gray|green|red|amber)-\d/.test(value)) say("primitive colour; use the semantic role instead.")
      if (/var\(--wlkr-[a-z0-9-]+\s*,/.test(value)) say("token fallback; tokens always install with the component.")
      if (ownKnob) continue
      if (/cubic-bezier\(/.test(value)) say("raw easing; use --wlkr-ease-*.")
      if (property === "stroke-width" && !/^\s*(0|inherit|none|var\(--wlkr-.+\)|calc\(.*var\(--wlkr-.+\))\s*(!important)?\s*$/.test(value)) say("raw stroke width; use --wlkr-chart-*-width or a component knob.")
      if (/(^|[\s(,])-?\d*\.?\d+m?s\b/.test(value)) say("raw duration; use --wlkr-duration-* or a component knob.")
      for (const match of value.matchAll(/(^|[\s(,])(-?\d*\.?\d+)px\b/g)) {
        if (Math.abs(Number(match[2])) > 2) say(`raw ${match[2]}px; use a space, control, radius, type, layout or chart token.`)
      }
      if (/^font-size$/.test(property) && !/var\(--wlkr-/.test(value) && !/inherit/.test(value)) say("font size must come from --wlkr-text-* or --wlkr-control-text-*.")
    }
  })
}
function lintStylex(file, source, report) {
  if (/<style[\s>]/.test(source)) report(1, "a StyleX component must not render a <style> tag; put the styles in stylex.create.")
  if (/from "@\/lib\/utils"/.test(source)) report(1, "StyleX components merge with stylex.props, not cn().")
  if (!/from "\.\/tokens\.stylex"/.test(source)) report(1, "import tokens from \"./tokens.stylex\" (relative, so StyleX can resolve them).")
  const lineAt = offset => source.slice(0, offset).split("\n").length
  for (const call of source.matchAll(/stylex\.(create|keyframes)\(/g)) {
    let depth = 0, end = call.index + call[0].length - 1
    for (; end < source.length; end++) {
      if (source[end] === "(") depth++
      else if (source[end] === ")" && --depth === 0) break
    }
    const body = source.slice(call.index, end)
    for (const literal of body.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
      const raw = (literal[1] ?? literal[2] ?? literal[3] ?? "").replace(/\$\{[^}]*\}/g, "")
      const line = lineAt(call.index + literal.index)
      const property = (body.slice(Math.max(0, literal.index - 60), literal.index).match(/([a-zA-Z-]+)\s*:\s*[^:]*$/) || [])[1] || "value"
      const say = message => report(line, `${property}: ${message}`)
      if (/^--wlkr-/.test(raw) || /^[:@]/.test(raw) && !/^@media/.test(raw)) continue
      if (/^@media/.test(raw)) { say("raw media query; use the media tokens."); continue }
      if (/#[0-9a-f]{3,8}\b/i.test(raw)) say("raw hex colour; use a semantic colour token.")
      if (/\b(rgba?|hsla?|oklch|oklab)\(/i.test(raw)) say("raw colour function; use a semantic colour token.")
      if (/var\(--(?!wlkr-)/.test(raw)) say("non-WLKR variable; use the tokens.")
      if (/var\(--wlkr-(gray|green|red|amber)-\d/.test(raw)) say("primitive colour; use the semantic role instead.")
      if (/cubic-bezier\(/.test(raw)) say("raw easing; use ease.*.")
      if (/(^|[\s(,])-?\d*\.?\d+m?s\b/.test(raw)) say("raw duration; use duration.* or the component's local object.")
      for (const match of raw.matchAll(/(^|[\s(,])(-?\d*\.?\d+)px\b/g)) {
        if (Math.abs(Number(match[2])) > 2) say(`raw ${match[2]}px; use a token or the component's local object.`)
      }
    }
    for (const size of body.matchAll(/fontSize:\s*([^,\n}]+)/g)) {
      if (!/^(text|control)[.[]|^"inherit"|^\{|^`[^`]*\$\{(text|control)[.[]|^"var\(--wlkr-[a-z0-9-]+\)"/.test(size[1].trim())) report(lineAt(call.index + size.index), "fontSize must come from text.* or control.text*.")
    }
  }
}

function lintFields(file, source, report) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const declared = new Map()
  const sheets = new Map()
  const fields = []
  const nameOf = node => node && (ts.isIdentifier(node) || ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) ? node.text : undefined
  const entries = node => new Map(node.properties.filter(ts.isPropertyAssignment).map(property => [nameOf(property.name), property.initializer]))
  const unwrap = node => ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node) ? unwrap(node.expression) : node
  const isCall = (node, name) => ts.isCallExpression(node) && node.expression.getText(tree) === name

  ;(function walk(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const value = unwrap(node.initializer)
      if (isCall(value, "stylex.create") && ts.isObjectLiteralExpression(value.arguments[0])) sheets.set(node.name.text, entries(value.arguments[0]))
      else declared.set(node.name.text, value)
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && /^(input|textarea|select)$|\.(Input|Textarea)$/.test(node.tagName.getText(tree))) fields.push(node)
    ts.forEachChild(node, walk)
  })(tree)

  const knob = new RegExp(`^"var\\((--wlkr-${file.match(/([^/]+)\.tsx$/)[1]}-[a-z0-9-]+)\\)"$`)
  const readable = value => {
    const text = value.getText(tree)
    if (/^control\.fieldText(Xs|Sm|Md|Lg)$/.test(text) || /^text(\.(lg|xl)|\["[2-5]xl"\])$/.test(text)) return true
    const own = text.match(knob)?.[1]
    const set = own ? [...source.matchAll(new RegExp(`"${own}":\\s*([^,\\n}]+)`, "g"))] : []
    return set.length > 0 && set.every(match => /^control\.fieldText(Xs|Sm|Md|Lg)$/.test(match[1].trim()))
  }

  function values(node, seen = new Set()) {
    node = unwrap(node)
    if (ts.isIdentifier(node) && declared.has(node.text) && !seen.has(node.text)) return values(declared.get(node.text), new Set(seen).add(node.text))
    if (ts.isElementAccessExpression(node)) return values(node.expression, seen).flatMap(value => ts.isObjectLiteralExpression(value) ? [...entries(value).values()].flatMap(entry => values(entry, seen)) : [value])
    if (ts.isPropertyAccessExpression(node) && !sheets.has(node.expression.getText(tree))) {
      return values(node.expression, seen).flatMap(value => ts.isObjectLiteralExpression(value) && entries(value).has(node.name.text) ? values(entries(value).get(node.name.text), seen) : [])
    }
    return [node]
  }

  function sizeOf(node, seen = new Set()) {
    const none = { sized: false, wrong: [] }
    node = unwrap(node)
    const merge = parts => ({ sized: parts.some(part => part.sized), wrong: parts.flatMap(part => part.wrong) })
    const either = parts => ({ sized: parts.length > 0 && parts.every(part => part.sized), wrong: parts.flatMap(part => part.wrong) })
    if (isCall(node, "stylex.props")) return merge(node.arguments.map(argument => sizeOf(argument, seen)))
    if (ts.isArrayLiteralExpression(node)) return merge(node.elements.map(element => sizeOf(element, seen)))
    if (ts.isConditionalExpression(node)) return either([sizeOf(node.whenTrue, seen), sizeOf(node.whenFalse, seen)])
    if (ts.isBinaryExpression(node)) return { sized: false, wrong: sizeOf(node.right, seen).wrong }
    const member = ts.isCallExpression(node) ? node.expression : node
    if (ts.isPropertyAccessExpression(member) && sheets.has(member.expression.getText(tree))) {
      let style = sheets.get(member.expression.getText(tree)).get(member.name.text)
      if (style && ts.isArrowFunction(style)) style = unwrap(style.body)
      const size = style && ts.isObjectLiteralExpression(style) ? entries(style).get("fontSize") : undefined
      if (!size) return none
      return readable(size) ? { sized: true, wrong: [] } : { sized: false, wrong: [`${member.getText(tree)} sets fontSize: ${size.getText(tree)}`] }
    }
    const found = values(node, seen)
    if (found.length === 1 && found[0] === node) return none
    return either(found.map(value => sizeOf(value, new Set(seen).add(node.getText(tree)))))
  }

  const untyped = /^"(checkbox|radio|range|file|hidden|color|button|submit|reset|image)"$/
  for (const field of fields) {
    const attributes = field.attributes.properties
    const type = attributes.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText(tree) === "type")
    if (type?.initializer && untyped.test(type.initializer.getText(tree))) continue
    const parts = attributes.filter(ts.isJsxSpreadAttribute).map(attribute => sizeOf(attribute.expression))
    const wrong = [...new Set(parts.flatMap(part => part.wrong))]
    if (parts.some(part => part.sized) && !wrong.length) continue
    const line = tree.getLineAndCharacterOfPosition(field.getStart(tree)).line + 1
    report(line, `<${field.tagName.getText(tree)}>: a field needs control.fieldText* (or text.lg and up) for every size, so iOS does not zoom into it.${wrong.length ? ` ${wrong.join("; ")}.` : ""}`)
  }
}

const standIns = { "muted #f3f3f3": "color-mix(in srgb, var(--wlkr-content-primary) 6%, transparent)", "muted-foreground #6b6b6b": "#696969" }
const literals = {
  "components/demos/pixel-image-demo.tsx": { "#010101": "gray-1000", "#33f282": "brand", "#ffffff": "gray-0" },
  "registry/wlkr/pixel-trail.tsx": { "#010101": "gray-1000", "#33f282": "brand" },
  "registry/wlkr/toaster.tsx": { "#087d3d": "green-700", "#ff938a": "red-300", "#b42318": "red-700" },
}
const marks = ["public/prism/icon.svg", "public/prism/web/wlkr-mark.svg", "public/prism/web/wlkr-mark-dark.svg", "public/prism/web/brand/wlkr-si-name-dark.svg"]
const source = "values/tokens.ts"
const long = hex => (hex.length === 4 ? "#" + [...hex.slice(1)].map(digit => digit + digit).join("") : hex).toLowerCase()
let matched = 0

async function lintColours(file, strict) {
  const text = (await readFile(file, "utf8")).replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, " ")).replace(/^\s*\/\/.*$/gm, "")
  const seen = new Set()
  const check = (match, name, hex, say) => {
    seen.add(match.index + match[0].lastIndexOf(hex))
    const mode = /\.dark\b[^#\n]*$/.test(text.slice(Math.max(0, match.index - 40), match.index)) ? "dark" : "light"
    const value = colourOf(name, mode)
    if (value === (standIns[`${name} ${long(hex)}`] ?? long(hex))) return matched++
    problems.push(`${file}:${text.slice(0, match.index).split("\n").length}  ${say}: ${source} now gives ${name} as ${value}. Change the colour in web/${file}.`)
  }
  for (const match of text.matchAll(/var\(--(?:wlkr-)?([a-z0-9-]+),\s*(#[0-9a-f]{3,8})\b/gi)) check(match, match[1], match[2], `var(--${match[1]}, ${match[2]})`)
  for (const match of text.matchAll(/"--([a-z0-9-]+)"(?:(?!"--)[^#\n])*?"(#[0-9a-f]{3,8})"/gi)) {
    if (!/^#000[0-9a-f]?$|^#000000$/i.test(match[2])) check(match, match[1], match[2], `default ${match[2]} for --${match[1]}`)
  }
  for (const match of text.matchAll(/#[0-9a-f]{3,8}\b/gi)) {
    const [hex] = match
    if (seen.has(match.index) || /^#000[0-9a-f]?$|^#000000$/i.test(hex)) continue
    const name = literals[file]?.[long(hex)]
    if (name) check(match, name, hex, hex)
    else if (strict) problems.push(`${file}:${text.slice(0, match.index).split("\n").length}  ${hex}: a colour written by hand must be the fallback of its token, or be listed under literals in web/scripts/tokens-lint.mjs.`)
  }
}

for (const file of await readdir("registry/wlkr")) if (/\.(tsx?|css)$/.test(file) && !file.startsWith("tokens.")) await lintColours(`registry/wlkr/${file}`, true)
for (const file of await readdir("components/demos")) await lintColours(`components/demos/${file}`, false)
const black = colourOf("gray-1000"), white = colourOf("gray-0")
for (const file of marks) {
  for (const [hex] of (await readFile(file, "utf8")).matchAll(/#[0-9a-f]{6}\b/gi)) {
    if ([black, white].includes(hex.toLowerCase())) matched++
    else problems.push(`${file}  ${hex}: ${source} now gives black as ${black} and white as ${white}. Change the colour in web/${file}.`)
  }
}

const hatches = (await readFile("registry/wlkr/slots.css", "utf8")).split("\n").filter(line => /\{/.test(line) && !line.trim().startsWith("/*"))
console.log(`Escape hatches: ${hatches.length} plain CSS rule${hatches.length === 1 ? "" : "s"} outside StyleX, in registry/wlkr/slots.css:\n${hatches.map(rule => "  " + rule.trim()).join("\n")}`)

if (problems.length) {
  console.error(`Token lint: ${problems.length} problem${problems.length === 1 ? "" : "s"}.\n\n${problems.join("\n")}\n\nSee docs/design-system.md.`)
  process.exit(1)
}
console.log(`Token lint: ${checked} system component${checked === 1 ? "" : "s"} use only WLKR tokens.`)
console.log(`Colour lint: ${matched} colours written by hand match ${source}.`)
