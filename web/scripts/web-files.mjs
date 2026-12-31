import { readdir } from "node:fs/promises"

const kept = /^(llms\.txt|site-footer\.js|cut-glass\.js|fonts\/.+)$/
const checked = /^prism\/(web(\.html|\.md|\/.+\.(html|md|png|svg)|\/(.+\/)?opengraph-image)|fonts\/.+|sitemap\.xml|favicon\.ico|icon\.svg|apple-icon\.png)$/

export const fileOf = path => `out${path}${/\.\w+$|\/opengraph-image$/.test(path) ? "" : ".html"}`

export async function webFiles() {
  const files = (await readdir("out", { recursive: true })).map(file => file.replaceAll("\\", "/")).sort()
  const addresses = pattern => files.filter(file => pattern.test(file)).map(file => `/${file.replace(/\.html$/, "")}`)
  return { kept: addresses(kept), web: addresses(checked) }
}
