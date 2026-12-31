import { WEB } from "@/lib/prism/links"
import { markdown } from "@/lib/prism/source"
import { readWebTwin } from "@/lib/web-twins"

export const dynamic = "force-static"

export async function GET() {
  return markdown(await readWebTwin(WEB))
}
