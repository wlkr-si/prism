import { readFile } from "node:fs/promises"
import { exampleSource } from "@/components/docs/component-sections"
import { getCatalog, getComponents, getGroups, installTarget } from "@/lib/catalog"
import { registryConfig, stylexAstroInstall, viteComponents, viteConfig, viteCss, viteTsconfig, viteUsage } from "@/lib/code-samples"
import type { CatalogEntry } from "@/lib/component-meta"
import { readChangelog, readDoc } from "@/lib/docs-content"
import { REGISTRY, SITE, WEB } from "@/lib/prism/links"
import { chartColour, chartSize, colour, control, elevation, layout, layoutSize, motion, radius, ramps, space, type, type Token } from "../../values/tokens"

async function componentsMarkdown() {
  return [
    "# Components",
    "Every wlkr/ui component, grouped by what it does. Copy the source into your project with the shadcn CLI.",
    ...(await getGroups()).map(group => `## ${group.name}\n\n${group.items.map(entry => `- [${entry.name}](${SITE}/components/${entry.slug}): ${entry.description}`).join("\n")}`),
  ].join("\n\n") + "\n"
}

async function componentMarkdown(entry: CatalogEntry) {
  const examples = await Promise.all((entry.examples ?? []).map(async example => ({ ...example, code: (await exampleSource(`components/examples/${entry.slug}/${example.id}.tsx`)).code })))
  const fence = (code: string, language: string) => "```" + language + "\n" + code.trimEnd() + "\n```"
  const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ")
  return [
    `# ${entry.name}`,
    entry.description,
    "## Installation",
    fence(`pnpm dlx shadcn@latest add ${installTarget(entry)}`, "sh"),
    "## Usage",
    fence(entry.usage, "tsx"),
    ...(examples.length ? ["## Examples", ...examples.map(example => `### ${example.title}\n\n${example.description}\n\n${fence(example.code, "tsx")}`)] : []),
    ...(entry.api.some(table => table.props.length) ? ["## API", ...entry.api.filter(table => table.props.length).map(table => [
      ...(table.title ? [`### ${table.title}`] : []),
      `| ${table.columns?.name ?? "Prop"} | ${table.columns?.type ?? "Type"} | Default | Description |\n| --- | --- | --- | --- |\n` +
        table.props.map(prop => `| \`${prop.name}\` | \`${cell(prop.type)}\` | ${prop.default ? `\`${cell(prop.default)}\`` : ""} | ${cell(prop.description)} |`).join("\n"),
    ].join("\n\n"))] : []),
    ...(entry.notes.length ? ["## Behaviour", entry.notes.map(note => `- ${note}`).join("\n")] : []),
  ].join("\n\n") + "\n"
}

const contrastMarkdown = `# Contrast

Check a text colour against its background with the WCAG 2.2 thresholds, and pick a nearby text colour that passes AA.

Open it at ${SITE}/contrast. The page address carries both colours, so a check can be shared.

The Contrast CLI gives the same ratios in a terminal: https://github.com/wlkr-si/prism/blob/main/web/README.md#contrast-cli
`

const pixelsMarkdown = `# Pixels

Draw a pixel mask, resize it, colour it, then share a link or download it as SVG or PNG.

Open it at ${SITE}/pixels. A share link has the form \`${SITE}/pixels?mask=<token>#pixels\`; nothing is saved to a server.

The Pixels CLI turns a dot and hash grid file into a link, JSON or SVG: https://github.com/wlkr-si/prism/blob/main/web/README.md#pixels-cli
`

export const emptyCssError = "Cannot read properties of undefined (reading 'proxyOf')"

const installationMarkdown = `# Installation

Copy the source into your project with the shadcn CLI. Keep what you need. Change what you like.

## Start with shadcn

Use a React, TypeScript and Tailwind project. New project? Set it up first. No Tailwind? Follow Vite without Tailwind below.

\`\`\`sh
pnpm dlx shadcn@latest init
\`\`\`

The CSS file named in \`components.json\` can't be empty. On an empty file the shadcn CLI stops with \`${emptyCssError}\`, whichever registry the theme comes from.

## Bring a component home

Every component page has this line. It works in any shadcn project, with nothing to configure.

\`\`\`sh
pnpm dlx shadcn@latest add ${REGISTRY}/r/copy-command.json
\`\`\`

Originals land in \`components/wlkr\`. Stock primitives they need come straight from shadcn.

## Shorter names

Add the registry to your project's \`components.json\`, then install by name: \`@wlkr/copy-command\`.

\`\`\`json
${registryConfig}
\`\`\`

## Theme

Components built on the foundations bring the theme with them. Add it on its own to use the WLKR light and dark tokens in the rest of your app: ${REGISTRY}/r/theme.json

## Astro

Use the official \`@astrojs/react\` integration with a compatible Tailwind and shadcn setup, and load interactive components with \`client:load\`.

## Vite without Tailwind

None of the components uses Tailwind. A Vite app needs StyleX, a \`@\` alias and a \`components.json\` written by hand, because \`shadcn init\` asks for Tailwind. Start from the \`react-ts\` template.

\`\`\`sh
${stylexAstroInstall}
\`\`\`

\`vite.config.ts\`:

\`\`\`ts
${viteConfig}
\`\`\`

Add the alias to both \`tsconfig.json\`, which shadcn reads, and \`tsconfig.app.json\`, which TypeScript builds from:

\`\`\`json
${viteTsconfig}
\`\`\`

\`components.json\`:

\`\`\`json
${viteComponents}
\`\`\`

Replace \`src/index.css\`. It must not be empty.

\`\`\`css
${viteCss}
\`\`\`

Add a component and use it in \`src/App.tsx\`:

\`\`\`sh
pnpm dlx shadcn@latest add ${REGISTRY}/r/button.json
\`\`\`

\`\`\`tsx
${viteUsage}
\`\`\`

shadcn also writes \`@theme\` and \`@custom-variant\` blocks that only Tailwind reads, so \`vite build\` warns about two unknown at-rules. Put \`class="dark"\` on \`<html>\` for the dark theme.
`

const valueOf = (token: Token, mode: "light" | "dark") => typeof token.value === "string" ? token.value : token.value[mode]

async function systemMarkdown() {
  const catalog = await getCatalog()
  const onSystem = catalog.filter(entry => entry.system)
  const list = (tokens: Token[]) => tokens.map(token => {
    const light = valueOf(token, "light"), dark = valueOf(token, "dark")
    return `- \`--wlkr-${token.name}\`: ${light === dark ? light : `${light} (light), ${dark} (dark)`}${token.role ? `. ${token.role}` : ""}`
  }).join("\n")
  return [
    "# Foundations",
    "Every value a component may use, from values/tokens.ts. Components use the roles, never the palette.",
    "## Palette",
    ramps.map(ramp => `- ${ramp.name}: ${ramp.steps.map(([step, hex]) => `${step} ${hex}`).join(", ")}`).join("\n"),
    "## Colour roles",
    colour.map(group => `### ${group.title}\n\n${group.description}\n\n${list(group.tokens)}`).join("\n\n"),
    "## Type", list(type),
    "## Space", list(space),
    "## Radius", list(radius),
    "## Elevation", list(elevation),
    "## Motion", list(motion),
    "## Layout", list([...layoutSize, ...layout.filter(token => token.name.startsWith("layout-break-"))]),
    "## Charts", list([...chartColour.tokens, ...chartSize]),
    "## Controls", list(control),
    "## Coverage",
    `${onSystem.length} of ${catalog.length} components are built on the foundations: ${onSystem.map(entry => entry.name).join(", ")}.`,
  ].join("\n\n") + "\n"
}

const pages: Record<string, () => string | Promise<string>> = {
  "": () => readFile(`${process.cwd()}/public/llms.txt`, "utf8"),
  "/docs": async () => (await readDoc("introduction")).markdown,
  "/docs/agents": async () => (await readDoc("agents")).markdown,
  "/docs/changelog": async () => (await readChangelog()).markdown,
  "/installation": () => installationMarkdown,
  "/system": systemMarkdown,
  "/pixels": () => pixelsMarkdown,
  "/contrast": () => contrastMarkdown,
  "/components": componentsMarkdown,
}

export async function webTwinPaths() {
  return [...Object.keys(pages), ...(await getComponents()).map(entry => `/components/${entry.slug}`)].map(path => `${WEB}${path}`)
}

export async function readWebTwin(path: string) {
  const page = path.slice(WEB.length)
  if (pages[page]) return pages[page]()
  const entry = (await getComponents()).find(item => `/components/${item.slug}` === page)
  if (!entry) throw new Error(`${path} has no Markdown.`)
  return componentMarkdown(entry)
}
