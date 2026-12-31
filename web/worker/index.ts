type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }

const freshness = "public, max-age=0, must-revalidate, no-transform"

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

const worker = {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    if (url.hostname === "www.wlkr.si") {
      return Response.redirect(`https://wlkr.si${url.pathname}${url.search}`, 301)
    }
    const missing = url.pathname === "/prism/404"
    const page = !missing && !/\.\w+$|\/$/.test(url.pathname)
    const twin = `${url.pathname}.md`
    let response = page && wantsMarkdown(request.headers.get("Accept") ?? "")
      ? await env.ASSETS.fetch(new Request(new URL(twin, url), request))
      : await env.ASSETS.fetch(request)
    if (page && response.status === 404) response = await env.ASSETS.fetch(request)

    const headers = new Headers(response.headers)
    const html = headers.get("Content-Type")?.startsWith("text/html")
    const markdown = headers.get("Content-Type")?.startsWith("text/markdown")
    if (html || markdown) headers.set("Cache-Control", freshness)
    if (markdown) headers.set("Content-Type", "text/markdown; charset=utf-8")
    if (page) headers.append("Vary", "Accept")
    if (page && html && response.status === 200) headers.set("Link", `<${twin}>; rel="alternate"; type="text/markdown"`)
    return new Response(response.body, { status: missing ? 404 : response.status, headers })
  },
}

export default worker
