# The rules

What every WLKR.SI project keeps, whatever it looks like.

## Every project keeps

1. **One subject on the first screen.** One thing to look at, and the main action obvious.
2. **Short, plain words with some wit.** "Kumo means cloud."
3. **Nothing extra.** Before adding, try taking something away.
4. **Proper finishing.** Phone, keyboard, readable text, calm motion.
5. **The WLKR.SI footer,** in the project's own colours.

Only Shane approves an exception, or a change to [the logo](https://wlkr.si/prism/logos.md).

## Choosing a look

Would it lose something important if it looked like the studio?

**No, or not sure: the studio look.** Black and white, Geist and green. Light at most once, when it says something true about the product. Read [the look](https://wlkr.si/prism/look.md).

**Yes: its own world.** Its own colours, type and art. Moo has a cow and warm paper. Farm Skills is pixel art. Both still keep the five things.

Two projects should look related and never look the same. They share the care. Each has its own mark, its own voice and one thing to look at.

## The project's DESIGN.md

One file at the root of the repository says what makes the project itself. Write or update it the next time you touch the project, with ibelick's [create-design-md](https://github.com/ibelick/skills/blob/main/skills/create-design-md/SKILL.md) skill. Use its format and no other.

| What to say | Where it goes |
| --- | --- |
| Look, world and star (the one thing to look at) | Overview |
| How it talks | Voice & Content Strategy |
| What it must never do, and any break Shane approved | Do's and Don'ts |
| Its own colours, type and spacing | The values at the top |

A project in the studio look leaves the values out, because [Prism holds them](https://wlkr.si/prism/values.md). Longer details go under the section they belong to.

Gary is a desktop prank with a world of its own:

```md
---
version: alpha
name: Gary
description: A desktop prank with a sunny face.
colors:
  primary: '<hex>'
  surface: '<hex>'
  muted: '<hex>'
typography:
  body:
    fontFamily: Geist Variable
  sign:
    fontFamily: Kalam
omitted: [rounded, spacing, motion, components]
---

## Overview

Own world, unsigned. A sunny cartoon field. The star is Gary, holding his sign.

## Voice & Content Strategy

"OH. HI." Gary does the talking.

## Do's and Don'ts

- Don't disguise the download or hide the warning.
- Approved break: no footer, logo or studio name.
```

## What wins

When files disagree, the higher one wins:

1. Shane
2. The project's `DESIGN.md`
3. These rules
4. [The look](https://wlkr.si/prism/look.md), [Prism Web]({{web}}) and [Prism macOS](https://wlkr.si/prism/macos.md)
5. Any skill

A `DESIGN.md` beats the five things and the logo only where Shane approved the break. Write the approval in the file, so nobody "fixes" it.

## The footer

Every web page ends with it: the name, then ©year WLKR.SI · GitHub · X, and nothing else. Docs, privacy and support links belong in the page or its navigation.

- The words and their order never change. The colours are the project's.
- GitHub goes to the project's repository when it is public, otherwise to the studio.
- It sits below the fold. The app or page fills the first screen, and people scroll to reach the footer.

In React, install [the component]({{web}}/components/site-footer):

```sh
npx shadcn@latest add https://ui.wlkr.si/r/site-footer.json
```

```tsx
import { SiteFooter } from "@/components/wlkr/site-footer"

<main style={{ minHeight: "100svh" }}>…</main>
<SiteFooter github="https://github.com/wlkr-si/example" />
```

Anywhere else, save [site-footer.js](https://ui.wlkr.si/site-footer.js) with the site. It makes no outside requests and keeps itself below the fold.

```html
<script type="module" src="/site-footer.js"></script>
<wlkr-footer github="https://github.com/wlkr-si/example"></wlkr-footer>
```

Leave `github` out while the repository is private. A Mac app has no page to end, so its window signs at the foot of the rail. [Prism macOS](https://wlkr.si/prism/macos.md) draws that for you.

Never write "Part of WLKR.SI" anywhere, and put no studio badge in a README.

## Words

Short, plain and true. Write the way you would tell a friend.

- Say what the thing does in one line.
- Write "and" in full.
- Cut any sentence that repeats what the layout already shows.
- Show real examples. Never present mock data or a planned feature as a working product.
- Write the studio's name as WLKR.SI, in capitals with the full stop.
- Name a new product with one short, happy word that is easy to say.

## App icons

Give each app an icon that suits it.

1. Ask what the name means or what the product gives you. Pick a silhouette a child could draw.
2. Choose the material that suits the product. Start without glass. Every icon was coming out as glass, and Shane stopped it.
3. Use glass only when the product gives a reason. Dapple is about light in glass, so its icon is glass. Body is a head over three bars, and it is just as much Prism.
4. Check that it still reads at 32 pixels, by day and by night.

[See every product's icon](https://wlkr.si/prism/look/pictures.md#product-icons).

## Before you show it

Look at real screenshots in light, dark and phone sizes, then use the thing yourself.

- Is there one subject on the first screen, and one obvious thing to do?
- What could you still take away?
- Light, dark, phone, keyboard and reduced motion: is each one finished?
- Is all text at 4.5 to 1 or better, with nothing moving or shining behind it?
- Does the page end with the footer, below the fold?
- Is every sentence true today?

In the studio look, also ask [its own questions](https://wlkr.si/prism/look.md#before-you-show-it).

## Skills that help

The project decides how it looks. Skills help finish it. Use the one that fits, or none.

| When | Use |
| --- | --- |
| The project's look needs writing down | ibelick: `create-design-md` |
| A new own world has no direction yet | ibelick: `find-references` |
| Keyboard, contrast or forms changed | ibelick: `fixing-accessibility` |
| Something moves or is dragged | Emil: `animate` or `gestures` |
| Real content or a phone might break it | Emil: `break-ui` or `mobile-native` |
| It feels off and nothing above fits | Emil: `emil-design-eng` |

## Make Prism better

Every project should leave Prism better than it found it. When a project turns up a picture that belongs, a missing part, a finished icon or a lesson worth keeping, show Shane what you would add and why. Add it once Shane says yes.

Words, values and parts live in [wlkr-si/prism](https://github.com/wlkr-si/prism). Pictures and the tools for light live in [wlkr-si/board](https://github.com/wlkr-si/board). Fixing a typo, a broken link or a credit needs no approval. Anyone outside the studio can open an issue on either.
