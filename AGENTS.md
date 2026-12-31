# Prism

Prism is the WLKR.SI design system; wlkr/ui means the same. [README.md](README.md) says where each kind of work goes.

- **A value** (colour, size, space, radius, shadow, motion): edit `values/tokens.ts`, then run `pnpm registry:build` and `pnpm lint` in `web/`. Values are written nowhere else.
- **The words at wlkr.si/prism**: edit the page's file in `web/content/prism/`. The web page and the Markdown that agents read are both made from it. Addresses that will change are in `web/lib/prism/links.ts`.
- **The web**: read [web/AGENTS.md](web/AGENTS.md) and run commands from `web/`.
- **Desktop**: read [desktop/AGENTS.md](desktop/AGENTS.md) and run commands from `desktop/`. A changed value reaches it with `node tools/tokens.mjs` there. `workspace.blood` and `package.lock` at the root belong to it.
- **Using Prism in another project**: change nothing here. Start from the addresses in README.md.
- This repository is public: no home folder paths, private names or secrets.
