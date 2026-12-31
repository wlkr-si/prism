# Values

Every colour, size, corner and timing in Prism. They are all written in one file, [values/tokens.ts](https://github.com/wlkr-si/prism/blob/main/values/tokens.ts), and this page is made from it.

**These belong to the studio look.** They don't bind a project with its own world: its own `DESIGN.md` says which colours and type it uses.

**Pick by role, never by eye.** Take the name that says what the thing is for, such as page, secondary text or focus. Light and dark then follow by themselves.

## Get them as files

- **For the web,** install the theme: `npx shadcn@latest add https://ui.wlkr.si/r/theme.json`. Every name below becomes a CSS variable, and `class="dark"` on `<html>` switches to dark. Any Prism component you install brings it along.
- **For a Mac app,** they come inside [the package](https://wlkr.si/prism/macos.md), as `{{package}}/tokens.blood`. After a value changes, run `node tools/tokens.mjs <path to values/tokens.ts>` in [its repository]({{desktop}}) to write it again.
- **For anything else,** read [the raw file](https://raw.githubusercontent.com/wlkr-si/prism/main/values/tokens.ts). It is plain TypeScript with no imports.

The typeface is Geist: [one variable font file](https://ui.wlkr.si/fonts/geist-latin-wght-normal.woff2), free under the [SIL Open Font License](https://ui.wlkr.si/fonts/OFL.txt).

{{values}}
