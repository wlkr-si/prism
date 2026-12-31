import { chartColour, chartSize, colour, colourOf, control, elevation, layout, motion, radius, ramps, space, spectrum, type, type Token } from "../../../values/tokens"

type Paint = { hex: string; percent: number }
type Role = { name: string; role: string; light: Paint; dark: Paint }
type Value = { name: string; value: string; role: string }
type Mode = "light" | "dark"

const retired = (token: Token) => /Kept so |\bAs (shadow|chart)-/.test(token.role ?? "")
const variable = (name: string) => `--wlkr-${name}`

function paint(name: string, mode: Mode): Paint {
  const value = colourOf(name, mode)
  if (/^#[0-9a-f]{6}$/i.test(value)) return { hex: value, percent: 100 }
  const mix = value.match(/^color-mix\(in srgb, var\(--wlkr-([\w-]+)\) ([\d.]+)%, transparent\)$/)
  if (!mix) throw new Error(`The values page cannot read ${name}: ${value}`)
  const base = paint(mix[1], mode)
  return { hex: base.hex, percent: (base.percent * Number(mix[2])) / 100 }
}

const written = ({ hex, percent }: Paint) => (percent === 100 ? hex : `${hex} at ${percent}%`)

const roles = [...colour, chartColour].map(group => ({
  id: group.id,
  title: group.title,
  description: group.description,
  tokens: group.tokens.filter(token => !retired(token)).map((token): Role => ({ name: variable(token.name), role: token.role ?? "", light: paint(token.name, "light"), dark: paint(token.name, "dark") })),
}))

const byName = new Map([...space, ...radius, ...type, ...control, ...elevation, ...motion, ...layout, ...chartSize].map(token => [variable(token.name), token]))

function settle(value: string): string {
  const target = value.match(/^var\((--wlkr-[\w-]+)\)$/)?.[1]
  return target ? settle(String(byName.get(target)?.value)) : value
}

const plain = (tokens: Token[]): Value[] => tokens.filter(token => !retired(token)).map(token => ({
  name: variable(token.name),
  value: settle(String(token.value)) + (token.coarse ? `, ${settle(token.coarse)} on touch` : ""),
  role: token.role ?? "",
}))

const controlSizes = ["xs", "sm", "md", "lg"]
const sized = /-(xs|sm|md|lg)$/

const values = {
  type: plain(type),
  space: plain(space),
  radius: plain(radius),
  motion: plain(motion),
  layout: plain(layout),
  layers: plain(elevation),
  chart: plain(chartSize),
  control: plain(control.filter(token => !sized.test(token.name))),
}

const controls = [...new Set(control.filter(token => sized.test(token.name)).map(token => token.name.replace(sized, "")))].map(name => ({
  name: variable(name),
  values: controlSizes.map(size => plain([control.find(token => token.name === `${name}-${size}`)!])[0].value),
}))

export const spectrumStops = [...spectrum.matchAll(/#[0-9a-f]{6}/gi)].map(([hex]) => hex)

const older = [...colour, chartColour].flatMap(group => group.tokens).concat(type, elevation).filter(retired).map(token => `\`${variable(token.name)}\``)

const table = (head: string[], rows: string[][]) => [head, head.map(() => "---"), ...rows].map(row => `| ${row.join(" | ")} |`).join("\n")
const code = (text: string) => `\`${text}\``
const list = (rows: Value[]) => rows.some(row => row.role)
  ? table(["Name", "Value", "For"], rows.map(row => [code(row.name), row.value, row.role]))
  : table(["Name", "Value"], rows.map(row => [code(row.name), row.value]))

export function valuesMarkdown() {
  return [
    "## Colour",
    "A value such as \"#010101 at 7%\" is a see-through wash. It tints whatever it lies on, so it works on any surface.",
    ...roles.flatMap(group => [`### ${group.title}`, group.description, table(["Name", "Light", "Dark", "For"], group.tokens.map(token => [code(token.name), written(token.light), written(token.dark), token.role]))]),
    "### Ramps",
    "What most roles are made from. Use a role where one fits. The names are `--wlkr-gray-0` and so on.",
    ramps.map(ramp => `- **${ramp.name[0].toUpperCase()}${ramp.name.slice(1)}:** ${ramp.steps.map(([step, hex]) => `${step} ${hex}`).join(", ")}`).concat(`- **Spectrum:** ${spectrumStops.join(", ")}. Split light, as one gradient in \`--wlkr-spectrum\`.`).join("\n"),
    "`--wlkr-color-scheme` is `light` or `dark`: the browser's theme for native controls and pickers.",
    "## Type",
    list(values.type),
    "## Space",
    "Steps on a 4px grid. Leave at least twice the space between groups that there is inside them.",
    list(values.space),
    "## Corners",
    list(values.radius),
    "When one rounded shape sits close inside another, its corner is the outer corner minus the gap.",
    "## Motion",
    list(values.motion),
    "When a person asks for reduced motion, nothing moves.",
    "## Controls",
    "Every button, field and tab uses this one scale, so equal sizes line up.",
    table(["Name", ...controlSizes], controls.map(row => [code(`${row.name}-*`), ...row.values])),
    list(values.control),
    "## Layout",
    list(values.layout),
    `Layers, from the page up: ${values.layers.map(row => `${code(row.name)} ${row.value}`).join(", ")}.`,
    "## Chart sizes",
    list(values.chart),
    "## Older names",
    `These still resolve so older code keeps working. Don't use them in anything new: ${older.join(", ")}.`,
  ].join("\n\n")
}
