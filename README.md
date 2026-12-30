# Prism

Prism is the WLKR.SI design system. "wlkr/ui", said "Walker UI", means the same thing.

To point an agent at it: "Use the Prism design system at wlkr.si/prism." That address is coming. Until it is live, start at [board.wlkr.si/guide.md](https://board.wlkr.si/guide.md) for the rules and the taste, and [ui.wlkr.si](https://ui.wlkr.si) for web components.

## What are you building?

| You are building | Go to |
| --- | --- |
| A website or web app | Install from [ui.wlkr.si](https://ui.wlkr.si). To change what it serves, [web/](web/README.md) |
| A Mac app | Prism macOS, in alpha, at [wlkr-si/wlkr-blood-ui](https://github.com/wlkr-si/wlkr-blood-ui) |
| An app for Linux, Windows, iOS or Android | Not built. Follow [the guide](https://board.wlkr.si/guide.md) |
| A change to a colour, size or motion value | [values/tokens.ts](values/tokens.ts), then `pnpm registry:build` in `web/` |

## Folders

- `values/`: every token value, written once.
- `web/`: the React components, the registry and the site at ui.wlkr.si.
- `desktop/`: not here yet, it is still written in [wlkr-si/wlkr-blood-ui](https://github.com/wlkr-si/wlkr-blood-ui).
- `mobile/`: not built.

## Licence

Original code is MIT, see [LICENSE](LICENSE). Brand assets and fonts have their own terms, set out in [web/README.md](web/README.md#attribution-and-licenses).
