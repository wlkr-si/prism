import { chartTabs } from "../lib/charts.ts"
import { HOME, WEB } from "../lib/prism/links.ts"

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }

const freshness = "public, max-age=0, must-revalidate"

const moved: Record<string, string> = {
  "/favicon.ico": "/prism/favicon.ico",
  "/icon.svg": "/prism/icon.svg",
  "/apple-icon.png": "/prism/apple-icon.png",
  "/sitemap.xml": "/prism/sitemap.xml",
  "/templates": `${WEB}/blocks`,
  "/templates/dashboard": `${WEB}/blocks/dashboard`,
  "/templates/dashboard/preview": `${WEB}/blocks/dashboard/preview`,
  "/animation": `${WEB}/components/wlkr-loader`,
  ...Object.fromEntries(chartTabs.flatMap(tab => tab.slugs.map(slug => [`/components/${slug}`, `${WEB}/charts/${tab.id}`]))),
}

function rank(accept: string, type: string) {
  for (const part of accept.toLowerCase().split(",")) {
    const [name, ...settings] = part.split(";").map(text => text.trim())
    if (name !== type) continue
    const quality = settings.find(text => text.startsWith("q="))
    return quality ? Number(quality.slice(2)) || 0 : 1
  }
  return 0
}

function wantsMarkdown(accept: string) {
  const markdown = rank(accept, "text/markdown")
  return markdown > 0 && markdown >= rank(accept, "text/html")
}

const has = async (env: Env, address: URL) => (await env.ASSETS.fetch(new Request(address, { method: "HEAD" }))).status === 200

async function forward(request: Request, url: URL, env: Env) {
  const page = url.pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "").replace(/\.html$/, "").replace(/\/index$/, "")
  const target = page ? moved[page] ?? `${WEB}${page}` : url.searchParams.has("mask") ? `${WEB}/pixels` : "/prism"
  if (!(await has(env, new URL(target, url)))) {
    if (url.pathname.includes("//") && await has(env, new URL(page, url))) return new Response(null, { status: 307, headers: { Location: page + url.search } })
    const lost = await env.ASSETS.fetch(new Request(new URL("/404", url), { method: request.method }))
    return new Response(lost.body, { status: 404, headers: lost.headers })
  }
  return new Response(null, { status: 301, headers: { Location: `${HOME}${target}${url.search}`, "Cache-Control": freshness } })
}

const worker = {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    if (url.hostname === "www.wlkr.si") {
      return Response.redirect(`${HOME}${url.pathname}${url.search}`, 301)
    }
    if (!/^\/prism([./]|$)/.test(url.pathname)) return forward(request, url, env)

    const missing = url.pathname === "/prism/404"
    const twin = new URL(`${url.pathname}.md`, url)
    const twinned = !/\.\w+$|\/$/.test(url.pathname) && await has(env, twin)
    const response = await env.ASSETS.fetch(twinned && wantsMarkdown(request.headers.get("Accept") ?? "") ? new Request(twin, request) : request)

    const headers = new Headers(response.headers)
    const html = headers.get("Content-Type")?.startsWith("text/html")
    const markdown = headers.get("Content-Type")?.startsWith("text/markdown")
    if (html || markdown) headers.set("Cache-Control", `${freshness}, no-transform`)
    if (markdown) headers.set("Content-Type", "text/markdown; charset=utf-8")
    if (twinned) headers.append("Vary", "Accept")
    if (twinned && html && response.status === 200) headers.set("Link", `<${twin.pathname}>; rel="alternate"; type="text/markdown"`)
    return new Response(response.body, { status: missing ? 404 : response.status, headers })
  },
}

export default worker
