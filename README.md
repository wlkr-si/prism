# Prism

Prism is the WLKR.SI design system. "wlkr/ui", said "Walker UI", means the same thing.

To point an agent at it: "Use the Prism design system at [wlkr.si/prism](https://wlkr.si/prism)." Every page there is also Markdown: add `.md` to its address, or ask for `text/markdown`.

## What are you building?

| You are building | Go to |
| --- | --- |
| A website or web app | Start at [wlkr.si/prism/web](https://wlkr.si/prism/web) and install from `ui.wlkr.si`. To change either, [web/](web/README.md) |
| A Mac app | Start at [Prism macOS](https://wlkr.si/prism/macos), in alpha. To change it, [desktop/](desktop/README.md) |
| An app for Linux, Windows, iOS or Android | Not built. Follow [the look](https://wlkr.si/prism/look) and [the values](https://wlkr.si/prism/values) |
| A change to the rules, the look or any other page at wlkr.si/prism | [web/content/prism/](web/content/prism), one Markdown file for each page |
| A change to a colour, size or motion value | [values/tokens.ts](values/tokens.ts), then `pnpm registry:build` in `web/` and `node tools/tokens.mjs` in `desktop/` |

## Folders

- `values/`: every token value, written once.
- `web/`: the React components, the registry at ui.wlkr.si, and every page at wlkr.si/prism.
- `desktop/`: the window for Mac apps, in Blood, with its knobs, its check and a demo. Linux and Windows are not built. Blood needs `workspace.blood` and `package.lock` at the root.
- `mobile/`: not built.

## Licence

Original code is MIT, see [LICENSE](LICENSE). Brand assets and fonts have their own terms, set out in [web/README.md](web/README.md#attribution-and-licenses) and [desktop/THIRD_PARTY_NOTICES.md](desktop/THIRD_PARTY_NOTICES.md).
