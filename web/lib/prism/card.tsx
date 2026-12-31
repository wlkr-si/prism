import { colourOf } from "../../../values/tokens"
import type { PrismPage } from "./pages"
import { spectrumStops } from "./values"

const page = colourOf("surface-page", "dark"), ink = colourOf("content-primary", "dark"), quiet = colourOf("content-secondary", "dark")
const width = 1200, height = 630, middle = 368, turn = 590, reach = 700

function light() {
  const hues = spectrumStops.slice(0, 5)
  const beams = [{ spread: 2.6, blur: "wide", strength: 0.5 }, { spread: 0.5, blur: "fine", strength: 0.95 }].flatMap(({ spread, blur, strength }) => hues.map((_, index) => {
    const aim = ((index - 2) * 22) / 1.55
    const edge = (side: number) => `${turn + reach} ${middle + Math.tan(((aim + side * spread) * Math.PI) / 180) * reach}`
    return `<path d="M${turn} ${middle}L${edge(-1)}L${edge(1)}Z" fill="url(#g${index})" opacity="${strength}" filter="url(#${blur})"/>`
  }))
  const blurs = [["wide", 11], ["fine", 1.6]].map(([name, blur]) => `<filter id="${name}" filterUnits="userSpaceOnUse" x="0" y="-200" width="${width + 200}" height="${height + 400}"><feGaussianBlur stdDeviation="${blur}"/></filter>`)
  const ramps = hues.map((hue, index) => `<linearGradient id="g${index}" gradientUnits="userSpaceOnUse" x1="${turn}" y1="0" x2="${width}" y2="0"><stop offset="0" stop-color="${ink}"/><stop offset=".16" stop-color="${hue}"/><stop offset=".55" stop-color="${hue}" stop-opacity=".7"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></linearGradient>`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs>${ramps.join("")}${blurs.join("")}</defs>${beams.join("")}<path d="M0 ${middle}H${turn}" stroke="${ink}" stroke-width="2.5"/></svg>`
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64")
}

export function PrismCard({ page: { path, title } }: { page: PrismPage }) {
  const home = path === "/prism" || title.startsWith("Prism")
  return <div style={{ position: "relative", display: "flex", width, height, background: page, color: ink, fontFamily: "Geist" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={light()} alt="" width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }} />
    <span style={{ position: "absolute", left: 76, top: 72, fontSize: title.length > 14 ? 104 : 124, fontWeight: 600, lineHeight: 1, letterSpacing: -7 }}>{title}</span>
    <span style={{ position: "absolute", left: 80, top: 410, fontSize: 34, color: quiet, letterSpacing: -0.6 }}>{home ? "The WLKR.SI design system" : "Prism"}</span>
  </div>
}
