import { WEB } from "./prism/links.ts"

export const chartTabs: { id: string; name: string; slugs: string[]; wide?: boolean }[] = [
  { id: "bar", name: "Bar", slugs: ["bar-chart"], wide: true },
  { id: "line", name: "Line", slugs: ["line-chart"], wide: true },
  { id: "donut", name: "Donut", slugs: ["donut-chart"] },
  { id: "stacked-bar", name: "Stacked bar", slugs: ["stacked-bar"] },
  { id: "sparkline", name: "Sparkline", slugs: ["sparkline"] },
  { id: "gauge", name: "Gauge", slugs: ["gauge"] },
  { id: "ring-meter", name: "Ring meter", slugs: ["ring-meter"] },
  { id: "heat-grid", name: "Heat grid", slugs: ["heat-grid"] },
  { id: "ranked-bars", name: "Ranked bars", slugs: ["ranked-bars"] },
  { id: "parts", name: "Card and legend", slugs: ["chart-card", "chart-legend"] },
]

export const chartSlugs: string[] = chartTabs.flatMap(tab => tab.slugs)

export function isChart(slug: string) {
  return chartSlugs.includes(slug)
}

export function chartTabOf(slug: string) {
  return chartTabs.find(tab => tab.slugs.includes(slug))
}

/** Where a chart part is documented: its tab, at the part's own section when the tab holds more than one. */
export function chartHref(slug: string) {
  const tab = chartTabOf(slug)
  if (!tab) return `${WEB}/components/${slug}`
  return `${WEB}/charts/${tab.id}#${tab.slugs.length > 1 ? slug : "charts"}`
}
