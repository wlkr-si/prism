# wlkr/ui

React components for interfaces with a little more character: pixel objects, animated text, accessible actions and a public shadcn-compatible registry. This folder is the web side of [Prism](../README.md), the WLKR.SI design system; wlkr/ui is a second name for the same thing. Run every command below from `web/`.

[wlkr.si/prism/web](https://wlkr.si/prism/web) · [Docs](https://wlkr.si/prism/web/docs) · [Components](https://wlkr.si/prism/web/components) · [Blocks](https://wlkr.si/prism/web/blocks) · [Charts](https://wlkr.si/prism/web/charts) · [Typeset](https://wlkr.si/prism/web/typeset) · [Create](https://wlkr.si/prism/web/create) · [Component API](docs/page-components.md) · [Motion API](docs/motion-components.md) · [Contribute](https://github.com/wlkr-si/.github/blob/main/CONTRIBUTING.md)

<a href="https://wlkr.si/prism/web/components/pixel-object"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/gallery-dark.png"><img src="docs/images/gallery-light.png" alt="Actual Pixel object component in the wlkr/ui gallery, with preview, export and customization controls." width="1280"></picture></a>

## Try a component

In a React/TypeScript project configured for Tailwind and shadcn:

```sh
pnpm dlx shadcn@latest add https://ui.wlkr.si/r/pixel-object.json
```

```tsx
import { PixelObject } from "@/components/wlkr/pixel-object"

<PixelObject label="A rotating pixel sphere" />
```

Use your project's configured import alias. Components are copied into your source; there is no WLKR runtime service or account. The collection contains 131 original components styled with StyleX (11 of them charts), four blocks, optional typography and a light/dark theme. Original component code is MIT; brand assets and fonts have separate terms.

The gallery and focused tools use primary-domain canonical and social metadata with static, page-specific 1200×630 previews. Next.js renders these previews during the static build from the approved local mark and Geist font; no image service is called.

The site is at **wlkr.si/prism/web**, and the files projects install are at **ui.wlkr.si**. The focused [contrast checker](https://wlkr.si/prism/web/contrast) previews opaque colour pairs, checks WCAG text thresholds, and shares pairs by URL. Optional AA text mixes never change the selected colour until applied. The current source is [wlkr-si/prism](https://github.com/wlkr-si/prism/tree/main/web). Dated release and consumer-installation evidence is kept in [verification](docs/verification.md); a source or documentation commit does not itself deploy the gallery.

The package is private and its version is in `package.json`. See [the changelog](CHANGELOG.md) for what each release changed; distribution remains GitHub source and the public registry, not an npm package.

## Pixels CLI

Pixels offers Flat SVG for the exact editable bitmap: transparent unit rectangles at 16 pixels per cell. Explicit ink stays exact; Theme freezes the current rendered opaque foreground in the file without changing the editor ink or share link. The existing SVG and PNG buttons still download projected preview snapshots; Download grid remains the strict editable text format. Source releases and live deployment receipts are qualified separately.

In the Pixels editor, Examples starts an editable Spark 8, Robot 16 or Orbit 32 mask. Selection keeps the ink and replaces the grid in one Undo/Redo step. The robot reproduces the [original portable-pixels grid](https://wlkr.si/media/portable-pixels/robot-16.txt); the other two masks are original geometric artwork. The live [release receipt](https://ui.wlkr.si/build-info.json) identifies the deployed source.

[Download the v0.12.0 CLI kit](https://github.com/wlkr-si/ui/releases/download/v0.12.0/wlkr-cli-v0.12.0.zip) for Node 24+ without Git or npm. Maintainers can [reproduce the minimal offline CLI kit](docs/cli-kit.md) from the pinned public release without packaging the gallery or installing dependencies.

Use Node 24 or newer from this source checkout; no dependency installation is needed:

```sh
node scripts/pixels.mjs --grid ./mask.txt
node scripts/pixels.mjs --grid ./mask.txt --ink '#33f282' --format svg
node scripts/pixels.mjs --mask v1.0000000000000000 --format json
node scripts/pixels.mjs --help
```

In the browser, **Transform** offers horizontal/vertical flips and clockwise 90° rotation for every supported size. Each operation keeps ink and size and is reversible with Undo/Redo.

In the browser, **Open grid** reads a user-selected UTF-8 text grid locally (at most 4 KiB), using the same format below. It replaces the grid in one undo step and keeps the chosen ink. Invalid or cancelled selections leave artwork unchanged; newer editor actions or file selections discard pending reads. Nothing is uploaded or stored.

In the browser, **Download grid** saves the current mask as `pixels-8x8.txt`, `pixels-16x16.txt` or `pixels-32x32.txt`. The file contains only exact dot/hash rows and one final LF newline. Pass it directly to `--grid`; ink stays in share links or an explicit `--ink` flag. Browser SVG/PNG actions continue to capture the projected preview.

Choose exactly one `--grid <file>` or `--mask <canonical-v1/v2-token>`. A grid has exactly 8, 16 or 32 square rows of `.`/`#`, with LF/CRLF, an optional UTF-8 BOM and one optional final newline. Spaces, comments and blank rows are rejected. `--ink` accepts six hex digits with optional `#`, normalizes case and overrides token ink.

`--format url` is the default and uses the same canonical Pixels URL as the browser. JSON contains `size`, exact `mask` rows, `ink`, `token` and `url`; URL/JSON preserve theme-relative `null` ink without an override. SVG requires explicit ink from the token or `--ink`. It is a **flat regular grid** of unit rectangles, with 16 display pixels per cell and a transparent background, separate from the gallery's projected/animated snapshot exports. CLI formats are URL, JSON and SVG; PNG remains a browser snapshot action.

The CLI makes no network requests, reads no credentials and writes no files; it prints to stdout for callers to use or redirect. Errors go to stderr without input paths or contents. Exit 0 means success; exit 1 means invalid arguments/input or a read failure. Grid files are bounded to 4 KiB before decoding and during reading. Directories, FIFOs, devices and final-component symlinks are refused; symlinked parent directories resolve normally. The file guard needs native nonblocking/no-follow flags and fails closed when unavailable. A stalled network filesystem has no promised deadline; keep inputs unchanged while converting. Dash-leading filenames can be prefixed with `./`.

With project dependencies already installed, `pnpm pixels --grid ./mask.txt` is a shortcut.

## Contrast CLI

The Contrast tool’s optional CSS disclosure exports the selected opaque pair as normalized six-digit --foreground and --background variables in a :root block. It copies the selected colours without adjusting them or claiming they pass a contrast threshold. Output stays keyboard-focusable and selectable if clipboard access fails. Source releases and live deployment receipts are qualified separately.

Use Node 24 or newer from this source checkout, without dependency installation. Foreground comes first, then background; hashes are optional:

```sh
node scripts/contrast.mjs 000000 ffffff
node scripts/contrast.mjs '#81737a' '#ffffff' --json
node scripts/contrast.mjs 777777 767676 --suggest --json
node scripts/contrast.mjs --help
```

Supply exactly two opaque six-digit sRGB hex colours. The CLI uses the unchanged browser math and AA text-option helper. JSON contains normalized `foreground`/`background`, the exact unrounded `ratio`, and explicit `normalText.AA`, `normalText.AAA`, `largeText.AA`, `largeText.AAA` booleans. Thresholds are 4.5/7 for normal text and 3/4.5 for large text. Human output rounds only displayed ratios to two decimals; pass decisions use the unrounded number, so a displayed 4.50 can still fail AA.

`--suggest` adds `aaTextOptions`, keeping the background fixed and returning the same deterministic options as the browser: 5% RGB mixes toward black or white, up to two passing choices per direction, plus current text once when it already passes. Options retain exact ratios and direction labels; duplicates are removed by the shared helper and every option meets unrounded 4.5:1 normal-text AA. Suggestions never change the selected input pair.

There are no network requests, credentials, file inputs or output files; output goes to stdout. Invalid, duplicate or unknown arguments produce a generic error without echoing input. Exit 0 means a valid result, including failing pairs; exit 1 means invalid arguments. With existing project dependencies installed, `pnpm contrast 000000 ffffff` is a shortcut.

## AA text options

The optional chooser keeps the background fixed and evaluates text mixed toward black or white in 5% RGB steps, up to 20 steps per direction. It lists up to two distinct passing choices per direction, plus the current text when it already passes. Every listed choice meets the unrounded 4.5:1 normal-text threshold. Selecting a choice leaves the current pair unchanged until **Apply**.

## Develop and verify

```sh
pnpm install --frozen-lockfile
pnpm registry:build
pnpm lint
pnpm typecheck
pnpm build
pnpm start --port 3100
```

`pnpm build` rebuilds the registry before Next.js and exports the entire site to `out/`. `pnpm dev --port 3100` runs Next.js development mode. `pnpm start --port 3100` previews the exported assets through the local Cloudflare runtime; build first. The `public/r/` files and `public/registry.json` are generated and committed for static hosting. Rebuild whenever registry sources change. Source preview reads the same original files at build time; there is no component renderer or installer service.

Public pull requests and `main` pushes that touch `web/`, `values/` or the workflow use the [public release-check workflow](docs/ci.md), with read-only contents permission, exact tool versions and an explicit public-repository gate. It runs the existing checks without deployment, Actions caches or artifact uploads. Local validation does not establish a hosted GitHub result.

## Install into another React project

Use a React/TypeScript app configured for Tailwind and shadcn. For a new consumer, run `pnpm dlx shadcn@latest init` in that app first. No Tailwind? See [Vite without Tailwind](#vite-without-tailwind).

The CSS file named in `components.json` can't be empty. On an empty file the shadcn CLI (4.22.1 and 4.24.1) stops with `Cannot read properties of undefined (reading 'proxyOf')`, whichever registry the theme comes from.

Components are styled with [StyleX](https://stylexjs.com), so the app also needs the StyleX compiler once: a Babel config and the StyleX PostCSS plugin for Next.js, or `@stylexjs/unplugin` for Astro and Vite. The exact files are on the [installation page](https://wlkr.si/prism/web/installation). Each component installs the `theme` and `stylex` items it reads.

Merge this into **that app’s** `components.json`:

```json
{
  "registries": {
    "@wlkr": "https://ui.wlkr.si/r/{name}.json"
  }
}
```

Install from the public registry:

```sh
pnpm dlx shadcn@latest add @wlkr/copy-command
pnpm dlx shadcn@latest add @wlkr/async-action
pnpm dlx shadcn@latest add @wlkr/filter-list
pnpm dlx shadcn@latest add @wlkr/pixel-object
pnpm dlx shadcn@latest add @wlkr/wlkr-loader
pnpm dlx shadcn@latest add @wlkr/page-intro @wlkr/index-row @wlkr/text-link
pnpm dlx shadcn@latest add @wlkr/theme-toggle @wlkr/footer-controls @wlkr/github-star
pnpm dlx shadcn@latest add @wlkr/dot-field @wlkr/liquid-tabs @wlkr/rolling-number
# …and any other name from the component list below.
pnpm dlx shadcn@latest add @wlkr/typography
# Optional; review and merge any existing theme tokens before applying.
pnpm dlx shadcn@latest add @wlkr/theme
```

For local acceptance use `http://localhost:3100/r/{name}.json` instead. Direct URLs also work: `pnpm dlx shadcn@latest add http://localhost:3100/r/copy-command.json`.

Original source lands in your configured components directory under `wlkr/`. The CLI resolves your aliases and installs npm and official shadcn dependencies. Import using your own alias:

```tsx
import { CopyCommand } from "@/components/wlkr/copy-command"
import { AsyncAction } from "@/components/wlkr/async-action"
import { FilterList } from "@/components/wlkr/filter-list"
import { PixelObject } from "@/components/wlkr/pixel-object"

<CopyCommand command="pnpm build" />
<AsyncAction action={async () => {
  const response = await fetch("/api/settings", { method: "POST" })
  if (!response.ok) throw new Error("Save failed")
}}>Save changes</AsyncAction>
<FilterList label="Search projects" items={[
  { id: "studio", label: "Brand Studio", description: "Design assets", keywords: ["identity"] },
]} />
<PixelObject label="Pixel sphere" />
```

The [WLKR.SI website](https://wlkr.si) uses Astro and this registry. Other Astro projects can use the official `@astrojs/react` integration, compatible Tailwind/shadcn setup, and interactive React islands (for example `<CopyCommand client:load command="pnpm build" />` in an `.astro` page). Apply the registry setup in the separate website checkout and verify its React islands before publishing. Review generated files, existing token conflicts, and imports before committing. No runtime component package, custom installer, renderer, or additional MCP server is required.

### Vite without Tailwind

None of the components uses Tailwind. A Vite app needs StyleX, a `@` alias and a `components.json` written by hand, because `shadcn init` asks for Tailwind. Start from the `react-ts` template.

```sh
pnpm add @stylexjs/stylex && pnpm add -D @stylexjs/unplugin
```

`vite.config.ts`:

```ts
import { fileURLToPath } from "node:url"
import { unplugin as stylex } from "@stylexjs/unplugin"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    stylex.vite({ unstable_moduleResolution: { type: "commonJS", rootDir: process.cwd() } }),
    react(),
    {
      name: "stylex-dev-css",
      apply: "serve",
      transformIndexHtml: () => [
        { tag: "link", attrs: { rel: "stylesheet", href: "/virtual:stylex.css" } },
        { tag: "script", attrs: { type: "module", src: "/@id/virtual:stylex:runtime" } },
      ],
    },
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
```

Add the alias to both `tsconfig.json`, which shadcn reads, and `tsconfig.app.json`, which TypeScript builds from:

```json
"compilerOptions": {
  "paths": { "@/*": ["./src/*"] }
}
```

`components.json`:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" }
}
```

Replace `src/index.css`. It must not be empty.

```css
body {
  margin: 0;
  background: var(--wlkr-surface-page);
  color: var(--wlkr-content-primary);
  color-scheme: var(--wlkr-color-scheme);
  font-family: system-ui, sans-serif;
}
```

Add a component:

```sh
pnpm dlx shadcn@latest add https://ui.wlkr.si/r/button.json
```

Use it in `src/App.tsx`:

```tsx
import { Button } from "@/components/wlkr/button"

export default function App() {
  return <Button>Save changes</Button>
}
```

shadcn also writes `@theme` and `@custom-variant` blocks that only Tailwind reads, so `vite build` warns about two unknown at-rules. Put `class="dark"` on `<html>` for the dark theme.

## Collection and behavior

Every component has its own page with a live preview, an install line, usage, the full API and its source. Start at [wlkr.si/prism/web/components](https://wlkr.si/prism/web/components). Charts are documented on [wlkr.si/prism/web/charts](https://wlkr.si/prism/web/charts), one tab per chart type. Whole pages built from the components (Dashboard, Login, Signup and Sidebar shell) are on [wlkr.si/prism/web/blocks](https://wlkr.si/prism/web/blocks) and install with the same shadcn command.

| Group | Components |
| --- | --- |
| Basics | [Accordion](https://wlkr.si/prism/web/components/accordion), [Separator](https://wlkr.si/prism/web/components/separator), [Button](https://wlkr.si/prism/web/components/button), [Icon button](https://wlkr.si/prism/web/components/icon-button), [Segmented](https://wlkr.si/prism/web/components/segmented), [Select](https://wlkr.si/prism/web/components/select), [Input](https://wlkr.si/prism/web/components/input), [Combobox](https://wlkr.si/prism/web/components/combobox), [Password input](https://wlkr.si/prism/web/components/password-input), [Checkbox](https://wlkr.si/prism/web/components/checkbox), [Chip](https://wlkr.si/prism/web/components/chip), [Menu](https://wlkr.si/prism/web/components/menu), [Radio Group](https://wlkr.si/prism/web/components/radio-group), [Card](https://wlkr.si/prism/web/components/card), [Switch](https://wlkr.si/prism/web/components/switch), [Stat](https://wlkr.si/prism/web/components/stat), [Textarea](https://wlkr.si/prism/web/components/textarea), [Field](https://wlkr.si/prism/web/components/field), [Dialog](https://wlkr.si/prism/web/components/dialog), [Popover](https://wlkr.si/prism/web/components/popover), [Tooltip](https://wlkr.si/prism/web/components/tooltip), [Sheet](https://wlkr.si/prism/web/components/sheet) |
| Actions | [Action list](https://wlkr.si/prism/web/components/action-list), [Pixel button](https://wlkr.si/prism/web/components/pixel-button), [Toggle](https://wlkr.si/prism/web/components/toggle), [Copy command](https://wlkr.si/prism/web/components/copy-command), [Async action](https://wlkr.si/prism/web/components/async-action), [Hold action](https://wlkr.si/prism/web/components/hold-action), [Shortcut](https://wlkr.si/prism/web/components/shortcut), [GitHub star](https://wlkr.si/prism/web/components/github-star) |
| Inputs | [Dial](https://wlkr.si/prism/web/components/dial), [Dropzone](https://wlkr.si/prism/web/components/dropzone), [Number Input](https://wlkr.si/prism/web/components/number-input), [Picker](https://wlkr.si/prism/web/components/picker), [Pixel calendar](https://wlkr.si/prism/web/components/pixel-calendar), [Pixel canvas](https://wlkr.si/prism/web/components/pixel-canvas), [Pixel checkbox](https://wlkr.si/prism/web/components/pixel-checkbox), [Pixel rating](https://wlkr.si/prism/web/components/pixel-rating), [Rating](https://wlkr.si/prism/web/components/rating), [Slider](https://wlkr.si/prism/web/components/slider), [Level range](https://wlkr.si/prism/web/components/level-range), [Tag input](https://wlkr.si/prism/web/components/tag-input), [Filter list](https://wlkr.si/prism/web/components/filter-list), [Scrub input](https://wlkr.si/prism/web/components/scrub-input), [Code input](https://wlkr.si/prism/web/components/code-input), [Pixel slider](https://wlkr.si/prism/web/components/pixel-slider), [Liquid switch](https://wlkr.si/prism/web/components/liquid-switch) |
| Navigation | [Command menu](https://wlkr.si/prism/web/components/command-menu), [Crumbs](https://wlkr.si/prism/web/components/crumbs), [Pop menu](https://wlkr.si/prism/web/components/pop-menu), [Split Pane](https://wlkr.si/prism/web/components/split-pane), [Tabs](https://wlkr.si/prism/web/components/tabs), [Liquid tabs](https://wlkr.si/prism/web/components/liquid-tabs), [Index row](https://wlkr.si/prism/web/components/index-row), [Text link](https://wlkr.si/prism/web/components/text-link), [App shell](https://wlkr.si/prism/web/components/app-shell), [Dock](https://wlkr.si/prism/web/components/dock), [App header](https://wlkr.si/prism/web/components/app-header), [Nav rail](https://wlkr.si/prism/web/components/nav-rail), [Sidebar](https://wlkr.si/prism/web/components/sidebar), [Side panel](https://wlkr.si/prism/web/components/side-panel), [Status bar](https://wlkr.si/prism/web/components/status-bar), [Page layout](https://wlkr.si/prism/web/components/page-layout), [Scroll spy](https://wlkr.si/prism/web/components/scroll-spy), [Steps](https://wlkr.si/prism/web/components/steps), [Pager](https://wlkr.si/prism/web/components/pager), [File tree](https://wlkr.si/prism/web/components/file-tree), [Scroll progress](https://wlkr.si/prism/web/components/scroll-progress), [Site footer](https://wlkr.si/prism/web/components/site-footer) |
| Feedback | [Alert](https://wlkr.si/prism/web/components/alert), [Dither dialog](https://wlkr.si/prism/web/components/dither-dialog), [Empty State](https://wlkr.si/prism/web/components/empty-state), [Hint](https://wlkr.si/prism/web/components/hint), [Pixel spinner](https://wlkr.si/prism/web/components/pixel-spinner), [Progress](https://wlkr.si/prism/web/components/progress), [Skeleton](https://wlkr.si/prism/web/components/skeleton), [Pixel progress](https://wlkr.si/prism/web/components/pixel-progress), [WLKR loader](https://wlkr.si/prism/web/components/wlkr-loader), [Toaster](https://wlkr.si/prism/web/components/toaster), [Status dot](https://wlkr.si/prism/web/components/status-dot), [Pixel skeleton](https://wlkr.si/prism/web/components/pixel-skeleton), [Shimmer text](https://wlkr.si/prism/web/components/shimmer-text) |
| Data | [Badge](https://wlkr.si/prism/web/components/badge), [Checklist](https://wlkr.si/prism/web/components/checklist), [Data list](https://wlkr.si/prism/web/components/data-list), [Diff view](https://wlkr.si/prism/web/components/diff-view), [Feed](https://wlkr.si/prism/web/components/feed), [Table](https://wlkr.si/prism/web/components/table), [Timeline](https://wlkr.si/prism/web/components/timeline), [Rolling number](https://wlkr.si/prism/web/components/rolling-number), [Dot matrix](https://wlkr.si/prism/web/components/dot-matrix), [Countdown](https://wlkr.si/prism/web/components/countdown), [Pixel bars](https://wlkr.si/prism/web/components/pixel-bars), [Pixel avatar](https://wlkr.si/prism/web/components/pixel-avatar), [Secret field](https://wlkr.si/prism/web/components/secret-field) |
| Text | [Segment display](https://wlkr.si/prism/web/components/segment-display), [Split flap](https://wlkr.si/prism/web/components/split-flap), [Page intro](https://wlkr.si/prism/web/components/page-intro), [Decode text](https://wlkr.si/prism/web/components/decode-text), [Typewriter](https://wlkr.si/prism/web/components/typewriter), [Marker](https://wlkr.si/prism/web/components/marker), [Terminal](https://wlkr.si/prism/web/components/terminal), [Ticker](https://wlkr.si/prism/web/components/ticker) |
| Media | [Avatar](https://wlkr.si/prism/web/components/avatar), [QR code](https://wlkr.si/prism/web/components/qr-code), [Pixel object](https://wlkr.si/prism/web/components/pixel-object), [Pixel image](https://wlkr.si/prism/web/components/pixel-image), [Compare](https://wlkr.si/prism/web/components/compare), [Pixel wave](https://wlkr.si/prism/web/components/pixel-wave) |
| Effects | [Binary rain](https://wlkr.si/prism/web/components/binary-rain), [Pixel burst](https://wlkr.si/prism/web/components/pixel-burst), [Spotlight Card](https://wlkr.si/prism/web/components/spotlight-card), [Tilt card](https://wlkr.si/prism/web/components/tilt-card), [Dot field](https://wlkr.si/prism/web/components/dot-field), [Dither field](https://wlkr.si/prism/web/components/dither-field), [Pixel trail](https://wlkr.si/prism/web/components/pixel-trail), [Dissolve](https://wlkr.si/prism/web/components/dissolve), [Magnetic](https://wlkr.si/prism/web/components/magnetic) |
| System | [Theme toggle](https://wlkr.si/prism/web/components/theme-toggle), [Footer controls](https://wlkr.si/prism/web/components/footer-controls), [Typography](https://wlkr.si/prism/web/components/typography), [Theme](https://wlkr.si/prism/web/components/theme), [Primitives](https://wlkr.si/prism/web/components/primitives) |
| Charts | [Bar Chart](https://wlkr.si/prism/web/charts/bar), [Line Chart](https://wlkr.si/prism/web/charts/line), [Donut Chart](https://wlkr.si/prism/web/charts/donut), [Stacked bar](https://wlkr.si/prism/web/charts/stacked-bar), [Sparkline](https://wlkr.si/prism/web/charts/sparkline), [Gauge](https://wlkr.si/prism/web/charts/gauge), [Ring meter](https://wlkr.si/prism/web/charts/ring-meter), [Heat grid](https://wlkr.si/prism/web/charts/heat-grid), [Ranked Bars](https://wlkr.si/prism/web/charts/ranked-bars), [Chart Card](https://wlkr.si/prism/web/charts/parts#chart-card), [Chart Legend](https://wlkr.si/prism/web/charts/parts#chart-legend) |

The public collection has 131 original components, four blocks, typography styles, the theme and the StyleX tokens (137 registry items). Each component is described once, in `registry/meta/<name>.ts`; that file drives its gallery page, the sidebar and its registry entry. `pnpm registry:build` regenerates `registry.json` and the site index from those files.

Clipboard requires a secure context (HTTPS or localhost). On failure the selectable command remains available. Async actions require rejected promises for failures: throw when a fetch response is not OK. The preview’s “Simulate a failed save” switch exercises retry. Filter item IDs must be unique; results preserve input ordering.

Animation pause controls live directly on the pixel canvas: click, tap, Enter, or Space toggles pause without a separate transport. FooterControls uses the compact 104×24 px reference layout, exact reference SVG paths, stock hover/focus tooltips, system/light/dark, and a real app-owned plain-text destination; this site uses `/prism/web.md`.

Copy feedback stays in the same 44 px icon slot; screen-reader status remains off-screen. Failure leaves the command selectable. Async labels share one grid slot sized to the widest concise state, so the control does not resize. Its pending label remains fully readable under a slowly moving pixel mask. The failure label stays concise while `errorLabel` announces the reason without another visible line. Success uses `--success` (`#087d3d` on white, `#33f282` in dark mode), with local fallbacks when the optional theme is absent.

Filter inputs use the browser’s native text editing and a short focus marker by the search icon. Native `caret-shape: block` is enabled where supported; other browsers retain their native caret. Selection, IME, touch editing, and browser caret behavior remain native.

`PixelObject` accepts `points` with x/y/z coordinates normalized to [-1, 1], or a flat `mask` array where `#` means filled and spaces/dots mean empty. `mask` takes precedence over `points`. Set `rotating={false}` for static logos, symbols, or masks. The default sphere uses `spherePoints(420)`; you can supply another point cloud. Point clouds are capped at 2,000 points; mask rows and columns at 80, legacy resolution at 8–80, and display size at 64–1,000 px. Explicit `dotSize`/`gap` derive density from their pixel pitch instead of resolution; see the motion API for details. Give every object a meaningful `label`.

Rotation pauses off-screen and in hidden browser tabs. Click/tap or Enter/Space on the animation toggles pause without a separate transport. Reduced-motion preferences keep the object static and disable copy/text animation. Pending pixel motion is a 2.8-second, low-amplitude reconstruction; it has no hard flashing. The object rotates slowly (about 42 seconds per revolution), sampled around 12 fps. Effects clean up animation frames and observers on unmount. The interaction reference is [Magic UI’s flickering grid](https://magicui.design/docs/components/flickering-grid); the text mask and object projection here are original WLKR implementations.

The site uses installed, unchanged stock `Button`, `Input`, `Switch`, `Tabs`, `Slider`, `Command`, `Popover`, `Collapsible`, `Field`, `HoverCard`, `Toggle`, `ToggleGroup`, and `Tooltip` (plus their upstream helper components). Those files are **not** registry entries. Original components declare stock dependencies by official shadcn item name; consumers receive them directly from upstream. The site presentation layer removes visual chrome without altering upstream source. Installed components inherit the consumer’s stock primitives and local styling, so appearance can differ from this showcase. WLKR theme changes tokens, not stock source or font imports.

## Gallery controls and source panels

[Pixels](https://wlkr.si/prism/web/pixels) is the focused drawing page, with the same editor, state, codec and export implementation as the gallery. React code opens only when requested; studio navigation and display controls remain available. New Share links point to `/prism/web/pixels`; older v1/v2 links at `ui.wlkr.si` and `ui.wlkr.si/pixels` forward there with the same artwork.

The Pixel object playground offers 8×8, 16×16 and 32×32 masks with theme-relative or explicit six-digit hex ink. Grid changes centre the artwork; shrinking crops it. Undo/redo tracks 32 strokes or artwork edits and restores cropped pixels, size and ink together. Clear keeps the current size and ink; Reset returns to the original 8×8 theme-relative starter and is undoable. Switching to Object preserves mask state and the existing object settings.

Large grids use a scrollable detail view with at least 24px cells. Draw, Erase and Pan work with pointers; arrow keys reveal focused cells, Home/End move within a row, and Control/Command Home/End reach the grid ends. There is one grid tab stop even for 1,024 cells. Keyboard Undo preserves grid focus across size changes. Anchor navigation and focus reveal are immediate, including on first load.

Ink controls remain in the page theme. Only the editable artwork and rendered preview receive chosen ink, with a contrasting view backdrop. SVG/PNG exports retain transparency and the exact rendered colour; the backdrop is excluded. The Usage panel copies a React example with the actual mask, adequate projection resolution and a typed colour/backdrop wrapper when needed. Larger masks use resolution 19 or 38 so the unchanged PixelObject projection does not merge distinct edited cells.

Share explicitly copies a canonical URL. Legacy `v1` links remain unchanged: 8×8 and theme-relative. Bounded `v2` links carry size, explicit RGB ink (or Theme), and exact bitmap data. Explicit colours survive recipient display-theme changes; Theme intentionally follows the recipient. Tokens are at most 269 characters and query parsing is capped at 2,048 characters. Invalid or ambiguous links show feedback and valid recipients start with clean undo history. Clipboard failure leaves a selectable URL; unrelated query parameters are excluded and edits never copy or update a URL automatically. Artwork is not saved through a backend or browser storage. The public `PixelObject.mask` contract and registry item are unchanged.

All gallery choice controls use the approved Soft combobox, composed from unchanged stock Command and Radix Popover. Its rounded rectangular popup shares `--control-surface` with the code panels: `#fafafa` in light mode and `#090909` in dark mode. Search, keyboard selection, empty states, and focus return stay accessible. These gallery controls are not additional registry items.

Source panels provide line numbers, exact raw-text copy, and wrapping. Static syntax highlighting runs at build time with Shiki; the client receives highlighted markup without a highlighter engine. Dynamic examples remain readable plain code as their values change. Stock Collapsible powers quiet disclosure motion and respects reduced motion. The archived `/prism/web/prototypes/controls` comparison route is marked `noindex, nofollow`.

## Design

Paper white `#ffffff`, ink `#010101`, neutral secondary text, and WLKR green `#33f282`. Oversized Geist typography anchors a quiet editorial layout. Open specimens replace bordered cards. Focus indicators remain explicit; motion respects reduced-motion preferences. Theme is selected from system preferences on first load, then persists an explicit selection when storage is available. Light and dark semantic values live in `app/globals.css`; registry theme tokens must stay synchronized.

## Attribution and licenses

- Official starter and stock component source: [shadcn/ui](https://ui.shadcn.com), MIT. Stock files were installed with CLI 4.22.1 and remain unchanged.
- Accessible primitives: [Radix UI](https://www.radix-ui.com), MIT.
- Icons: [Lucide](https://lucide.dev), ISC.
- Typeface: [Geist](https://vercel.com/font), SIL Open Font License, bundled with `public/prism/fonts/OFL.txt`.
- The WLKR.SI name, symbol, favicon, and licensed Geist font come from the [WLKR.SI brand suite](https://wlkr.si/brand). Branding remains WLKR.SI property; no rights to its marks are granted by the source license.
- Original component code: MIT, see [`LICENSE`](../LICENSE).

One Cloudflare Worker, `wlkr-ui`, serves the pages at `wlkr.si/prism` and `wlkr.si/prism/web`, and the installable files at `ui.wlkr.si`. Old page addresses at `ui.wlkr.si` forward to the new ones. The main website and its Worker serve the rest of `wlkr.si`. See [release verification](docs/verification.md) for the exact published source revision and acceptance evidence. Source is published in the public [wlkr-si/prism repository](https://github.com/wlkr-si/prism).

## Static Cloudflare release

See [the deployment runbook](docs/deployment.md). `pnpm deploy:check` builds and validates the upload without publishing. `pnpm run deploy` requires `web/` and `values/` to be committed, rebuilds and checks it, then activates the separate `wlkr-ui` static Worker and verifies the exact receipt, the installable files and the forwards on `ui.wlkr.si`, and every page on both hosts. Failed releases restore and verify the previous version when deployment ownership is certain; observed conflicts stop further writes. See the runbook for the local lock and non-atomic provider concurrency limitation.

## GitHub star

`GithubStar` links to a repository with a count supplied by the application. It does not fetch or mutate GitHub stars. Rolling tabular digits, a bottom-up WLKR-green fill, and twelve bounded particles replay on hover/focus after the initial visible reveal; reduced motion renders the final count and star. Pass `count={null}` when the count is unavailable. See [API and attribution](docs/github-star.md). Published source: `5d31d9d4c70c20700ff08c3ac140b6496eae0d6d`.

## Upstream provenance

Created from the official [shadcn registry starter](https://github.com/shadcn-ui/registry-template) at commit `906f859db0125965cba71c51da1707c0a4c6d045`. The full upstream history and attribution remain in Git. Project-specific licensing and the terms above apply.
