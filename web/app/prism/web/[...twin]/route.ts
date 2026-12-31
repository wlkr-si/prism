import { WEB } from "@/lib/prism/links"
import { markdown } from "@/lib/prism/source"
import { readWebTwin, webTwinPaths } from "@/lib/web-twins"

export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  return (await webTwinPaths()).filter(path => path !== WEB).map(path => ({ twin: `${path.slice(WEB.length + 1)}.md`.split("/") }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ twin: string[] }> }) {
  const { twin } = await params
  return markdown(await readWebTwin(`${WEB}/${twin.join("/").replace(/\.md$/, "")}`))
}
