import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = resolve(root, "pkg/prism/tokens.blood")
const args = process.argv.slice(2)
const check = args.includes("--check")
const source = resolve(args.find(a => a !== "--check") ?? resolve(root, "../values/tokens.ts"))

const omitted = new Set([
  "font-mono", "spectrum", "color-scheme", "text-2xs",
  "shadow-raised", "shadow-overlay", "shadow-dialog",
  "z-raised", "z-sticky", "z-overlay", "z-modal", "z-toast",
  "layout-break-panel", "layout-break-sidebar", "layout-break-rail",
])

const { ramps, colour, chartColour, flat } = await import(pathToFileURL(source).href)

const primitives = new Map(ramps.flatMap(r => r.steps.map(([step, hex]) => [`${r.name}-${step}`, hex])))
const tokens = [...colour.flatMap(g => g.tokens), ...chartColour.tokens, ...flat]
const byName = new Map()
for (const t of tokens) {
  if (byName.has(t.name)) fail(t.name, "is defined twice")
  byName.set(t.name, t)
}

function fail(name, why) {
  console.error(`tokens: ${name} ${why}`)
  process.exit(1)
}

const pick = (t, theme) => typeof t.value === "string" ? t.value : t.value?.[theme]

function parse(name, text, theme, seen = []) {
  if (typeof text !== "string") fail(name, `has no ${theme} value`)
  let m
  if ((m = /^var\(--wlkr-([\w-]+)\)$/.exec(text))) {
    const ref = m[1]
    if (seen.includes(ref)) fail(name, `references itself through ${ref}`)
    if (primitives.has(ref)) return parse(name, primitives.get(ref), theme, seen)
    if (!byName.has(ref)) fail(name, `references unknown token ${ref}`)
    return parse(name, pick(byName.get(ref), theme), theme, [...seen, ref])
  }
  if ((m = /^#([0-9a-fA-F]{6})$/.exec(text))) return { type: "ui.Color", rgb: m[1].toLowerCase(), alpha: 1 }
  if (text === "transparent") return { type: "ui.Color", clear: true }
  if ((m = /^color-mix\(in srgb, (var\(--wlkr-[\w-]+\)|#[0-9a-fA-F]{6}) (\d*\.?\d+)%, transparent\)$/.exec(text))) {
    const colour = parse(name, m[1], theme, seen)
    if (colour.type !== "ui.Color" || colour.clear) fail(name, `mixes something that is not a colour: ${text}`)
    return { ...colour, alpha: colour.alpha * Number(m[2]) / 100 }
  }
  if ((m = /^(\d*\.?\d+)(px|ms)?$/.exec(text))) return { type: "f32", number: Number(m[1]) / (m[2] === "ms" ? 1000 : 1) }
  if ((m = /^cubic-bezier\(([^)]*)\)$/.exec(text))) {
    const points = m[1].split(",").map(p => /^\s*-?\d*\.?\d+\s*$/.test(p) ? Number(p) : NaN)
    if (points.length === 4 && points.every(Number.isFinite)) return { type: "motion.Ease", points }
  }
  fail(name, `has a value this script cannot carry over: ${text}`)
}

const float = n => {
  const s = String(+n.toFixed(6))
  return s.includes(".") ? s : `${s}.0`
}

function literal(v) {
  if (v.type === "f32") return float(v.number)
  if (v.type === "motion.Ease") {
    const [x1, y1, x2, y2] = v.points.map(float)
    return `.Bezier { x1: ${x1}, y1: ${y1}, x2: ${x2}, y2: ${y2} }`
  }
  return v.clear ? "ui.Color.clear()" : `ui.Color.from_rgb(0x${v.rgb}u32, ${float(v.alpha)})`
}

const fields = tokens.filter(t => !omitted.has(t.name)).map(t => {
  const light = parse(t.name, pick(t, "light"), "light", [t.name])
  const dark = parse(t.name, pick(t, "dark"), "dark", [t.name])
  if (light.type !== dark.type) fail(t.name, "is a different kind of value in each theme")
  const name = t.name.replaceAll("-", "_")
  if (!/^[a-z][a-z0-9_]*$/.test(name)) fail(t.name, "is not a name Blood can use")
  return { name, type: light.type, light: literal(light), dark: literal(dark) }
})

const themed = fields.filter(f => f.light !== f.dark)
const theme = name => [
  `pub fn Values.${name}() -> prism.Values {`,
  "    prism.Values {",
  ...themed.map(f => `        ${f.name}: ${f[name]},`),
  "    }",
  "}",
]

const text = [
  "namespace prism",
  "",
  `pub const PRISM_SOURCE: str = "${createHash("sha256").update(readFileSync(source)).digest("hex")}"`,
  "",
  "@derive(prism.Tokens)",
  "pub struct Values {",
  ...fields.map(f => `    pub ${f.name}: ${f.type}${f.light === f.dark ? ` = ${f.light}` : ""},`),
  "}",
  "",
  ...theme("light"),
  "",
  ...theme("dark"),
  "",
].join("\n")

let current = null
try {
  current = readFileSync(out, "utf8")
} catch (e) {
  if (e.code !== "ENOENT") throw e
}
const label = relative(root, out)
if (current === text) console.log(`tokens: no difference, ${label} is up to date (${fields.length} fields)`)
else if (check) {
  console.error(`tokens: ${label} differs from values/tokens.ts, run node desktop/tools/tokens.mjs`)
  process.exit(1)
} else {
  writeFileSync(out, text)
  console.log(`tokens: wrote ${label} (${fields.length} fields)`)
}
