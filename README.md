# Prism

Prism is the WLKR.SI design system. "wlkr/ui", said "Walker UI", means the same thing.

To point an agent at it: "Use the Prism design system at [wlkr.si/prism](https://wlkr.si/prism)." Every page there is also Markdown: add `.md` to its address, or ask for `text/markdown`.

## What are you building?

| You are building | Go to |
| --- | --- |
| A website or web app | Start at [wlkr.si/prism/web](https://wlkr.si/prism/web) and install from `ui.wlkr.si`. To change either, [web/](web/README.md) |
| A Mac app | [Prism macOS](https://wlkr.si/prism/macos), in alpha, written in [wlkr-si/wlkr-blood-ui](https://github.com/wlkr-si/wlkr-blood-ui) |
| An app for Linux, Windows, iOS or Android | Not built. Follow [the look](https://wlkr.si/prism/look) and [the values](https://wlkr.si/prism/values) |
| A change to the rules, the look or any other page at wlkr.si/prism | [web/content/prism/](web/content/prism), one Markdown file for each page |
| A change to a colour, size or motion value | [values/tokens.ts](values/tokens.ts), then `pnpm registry:build` in `web/` |

## Folders

- `values/`: every token value, written once.
- `web/`: the React components, the registry at ui.wlkr.si, and every page at wlkr.si/prism.
- `desktop/`: not here yet, it is still written in [wlkr-si/wlkr-blood-ui](https://github.com/wlkr-si/wlkr-blood-ui).
- `mobile/`: not built.

## Licence

Original code is MIT, see [LICENSE](LICENSE). Brand assets and fonts have their own terms, set out in [web/README.md](web/README.md#attribution-and-licenses).
