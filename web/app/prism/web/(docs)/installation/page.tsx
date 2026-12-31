import type { Metadata } from "next"
import { REGISTRY, WEB } from "@/lib/prism/links"
import { homeShareImage } from "@/lib/share-image"
import Link from "next/link"
import { SITE, REPOSITORY } from "@/lib/catalog"
import { highlightCode } from "@/lib/highlight-code"
import { registryConfig, stylexAstroConfig, stylexAstroHead, stylexAstroInstall, stylexNextBabel, stylexNextCss, stylexNextInstall, stylexNextPostcss, viteComponents, viteConfig, viteCss, viteTsconfig, viteUsage } from "@/lib/code-samples"
import { CodePanel } from "@/components/code-panel"
import { InstallCommand } from "@/components/docs/install-command"
import { CopyCommand } from "@/registry/wlkr/copy-command"
import { emptyCssError } from "@/lib/web-twins"
import { DocPageHeader, DocPager } from "@/components/docs/page-header"

const description = "Copy wlkr/ui components into a React project with the shadcn CLI and compile their styles with StyleX. No runtime package, no account."
export const metadata: Metadata = {
  title: "Installation",
  description,
  alternates: { canonical: `${SITE}/installation` },
  openGraph: { type: "article", url: `${SITE}/installation`, siteName: "wlkr/ui", title: "Installation — wlkr/ui", description, images: [homeShareImage] },
}

export default async function Installation() {
  const [config, nextBabel, nextPostcss, nextCss, astroConfig, astroHead, appConfig, appTsconfig, appComponents, appCss, appUsage] = await Promise.all([
    highlightCode(registryConfig, "json"),
    highlightCode(stylexNextBabel, "json"),
    highlightCode(stylexNextPostcss, "tsx"),
    highlightCode(stylexNextCss, "css"),
    highlightCode(stylexAstroConfig, "tsx"),
    highlightCode(stylexAstroHead, "tsx"),
    highlightCode(viteConfig, "tsx"),
    highlightCode(viteTsconfig, "json"),
    highlightCode(viteComponents, "json"),
    highlightCode(viteCss, "css"),
    highlightCode(viteUsage, "tsx"),
  ])
  return <div className="doc">
    <article className="doc-article doc-prose">
      <DocPageHeader href={`${WEB}/installation`} title="Installation" lede="Copy the source into your project with the shadcn CLI. Keep what you need. Change what you like." />

      <section id="start" aria-labelledby="start-title">
        <h2 id="start-title">Start with shadcn</h2>
        <p>Use a React, TypeScript and Tailwind project. New project? Set it up first. No Tailwind? Follow <a className="text-link" href="#vite">Vite without Tailwind</a>.</p>
        <CopyCommand size="sm" command="pnpm dlx shadcn@latest init" />
        <p>The CSS file named in <code>components.json</code> can’t be empty. On an empty file the shadcn CLI stops with <code>{emptyCssError}</code>, whichever registry the theme comes from.</p>
      </section>

      <section id="stylex" aria-labelledby="stylex-title">
        <h2 id="stylex-title">Add the StyleX compiler</h2>
        <p>Components are written with <a className="text-link" href="https://stylexjs.com">StyleX</a>, which turns their styles into plain CSS when your app builds. Nothing styles anything in the browser. Set it up once per app.</p>
        <h3>Next.js</h3>
        <CopyCommand size="sm" command={stylexNextInstall} />
        <CodePanel code={stylexNextBabel} highlightedCode={nextBabel} filename="babel.config.json" language="json" />
        <CodePanel code={stylexNextPostcss} highlightedCode={nextPostcss} filename="postcss.config.mjs" language="js" />
        <CodePanel code={stylexNextCss} highlightedCode={nextCss} filename="app/stylex.css" language="css" />
        <p>Turbopack reruns PostCSS only when a CSS file changes, so restart <code>next dev</code> after adding a component, or change <code>app/stylex.css</code> to refresh it.</p>
        <h3>Astro and Vite</h3>
        <CopyCommand size="sm" command={stylexAstroInstall} />
        <CodePanel code={stylexAstroConfig} highlightedCode={astroConfig} filename="astro.config.mjs" language="js" />
        <CodePanel code={stylexAstroHead} highlightedCode={astroHead} filename="src/layouts/Layout.astro" language="astro" />
        <p>Components render as plain HTML with no JavaScript unless you give them a <code>client:</code> directive.</p>
      </section>

      <section id="vite" aria-labelledby="vite-title">
        <h2 id="vite-title">Vite without Tailwind</h2>
        <p>None of the components uses Tailwind. A Vite app needs StyleX, a <code>@</code> alias and a <code>components.json</code> written by hand, because <code>shadcn init</code> asks for Tailwind. Start from the <code>react-ts</code> template.</p>
        <CopyCommand size="sm" command={stylexAstroInstall} />
        <CodePanel code={viteConfig} highlightedCode={appConfig} filename="vite.config.ts" language="ts" />
        <p>Add the alias to both <code>tsconfig.json</code>, which shadcn reads, and <code>tsconfig.app.json</code>, which TypeScript builds from.</p>
        <CodePanel code={viteTsconfig} highlightedCode={appTsconfig} filename="tsconfig.app.json" language="json" />
        <CodePanel code={viteComponents} highlightedCode={appComponents} filename="components.json" language="json" />
        <p>Replace <code>src/index.css</code>. It must not be empty.</p>
        <CodePanel code={viteCss} highlightedCode={appCss} filename="src/index.css" language="css" />
        <p>Add a component and use it.</p>
        <CopyCommand size="sm" command={`pnpm dlx shadcn@latest add ${REGISTRY}/r/button.json`} />
        <CodePanel code={viteUsage} highlightedCode={appUsage} filename="src/App.tsx" language="tsx" />
        <p>shadcn also writes <code>@theme</code> and <code>@custom-variant</code> blocks that only Tailwind reads, so <code>vite build</code> warns about two unknown at-rules. Put <code>class=&quot;dark&quot;</code> on <code>&lt;html&gt;</code> for the dark theme.</p>
      </section>

      <section id="add" aria-labelledby="add-title">
        <h2 id="add-title">Bring a component home</h2>
        <p>Every component page has this line. It also installs the tokens the component reads.</p>
        <InstallCommand target={`${REGISTRY}/r/copy-command.json`} />
        <p>Originals land in <code>components/wlkr</code>. Stock primitives they need come straight from shadcn.</p>
      </section>

      <section id="namespace" aria-labelledby="namespace-title">
        <h2 id="namespace-title">Shorter names</h2>
        <p>Add the registry to your project’s <code>components.json</code>, then install by name: <code>@wlkr/copy-command</code>.</p>
        <CodePanel code={registryConfig} highlightedCode={config} filename="components.json" language="json" />
      </section>

      <section id="theme" aria-labelledby="theme-title">
        <h2 id="theme-title">Theme</h2>
        <p>Every component brings the <Link className="text-link" href={`${WEB}/components/theme`} prefetch={false}>theme</Link> with it: the light and dark tokens as CSS variables, plus their typed StyleX twins in <code>components/wlkr/tokens.stylex.ts</code>. Components read them with no fallbacks, so a theme switch is one class on the root. Add the theme on its own to use the WLKR tokens in the rest of your app.</p>
      </section>

      <p className="doc-credits">Source on <a className="text-link" href={REPOSITORY}>GitHub</a>. Built with <a className="text-link" href="https://stylexjs.com">StyleX</a>, <a className="text-link" href="https://ui.shadcn.com">shadcn/ui</a>, <a className="text-link" href="https://www.radix-ui.com">Radix</a>, <a className="text-link" href="https://lucide.dev">Lucide</a> and <a className="text-link" href="https://vercel.com/font">Geist</a>. WLKR originals are MIT licensed.</p>
      <DocPager href={`${WEB}/installation`} />
    </article>
  </div>
}
