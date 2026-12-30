---
version: alpha
name: WLKR.SI Mac window
description: The base window for WLKR.SI Mac apps. Prism's look on the structure of Anomaly's Hex and Spaceman.
---

## Overview

Every WLKR.SI Mac app starts from this window: a rail with search and tabs, one page of settings, and the app's name at the foot. It should feel like the same interface as WLKR.SI's sites, moved into a Mac window.

- Prism decides how it looks. Hex and Spaceman decide how it is laid out and how it behaves. Where they clash, Prism wins. (Shane, on the plan: keep the Prism style, with the interface reduced)
- Light is designed first, and dark is finished before anything ships. (Prism)
- Each rule names its source in brackets. "Ours" marks a choice made here that Shane has not ruled on, so it can still change.

Values live in two files and nowhere else. `pkg/wlkr_ui/tokens.blood` is generated from Prism's `tokens.ts`, so change Prism there and generate it again. `pkg/wlkr_ui/native.blood` holds the sizes only a Mac window needs. This file uses their names and leaves the numbers to them. (Hex and Spaceman, asked for by Shane)

## Colors

- Use one ink and one green. The green means focus, and in the knobs a changed token or the part about to be picked. Nothing is green for decoration. (Prism)
- Tell the rail and the page apart by surface alone. In light the rail is `surface_sunken` and the page is `surface_page`. In dark the rail is `surface_page` and the page is `surface_raised`. (Hex and Spaceman for the darker rail, Prism for the surfaces)
- The open tab is lighter than the rail: the page's own surface in light, a `fill_active` wash in dark. (Shane, first brief, liked this in Hex and Spaceman)
- Every hover in the rail uses `fill_hover`. A fainter one was too hard to see. (Shane, 2026-12-30)
- Text is `content_primary` for what a person reads first, `content_secondary` for support and `content_tertiary` for quiet marks such as the version. Where a quiet ink would miss AA contrast on its surface, the next stronger one takes over. (Prism for the roles, ours for the switch)
- Mix a wash over its surface before you draw it, with `wash` or `washed`. The window blends light differently from a browser, so a see-through fill comes out far too weak. (Ours, found by experiment)

## Typography

- Geist, in regular, medium and semibold. (Prism)
- The page title is `text_xl` semibold and a section heading is `text_md` semibold. (Prism's scale, in Spaceman's proportions)
- A row's label is `text_md` regular and its detail is `text_sm` in `content_secondary`. Tabs and control text are `text_sm` medium. (Prism)
- Make rank with size or ink, never with two styles of the same size side by side. (Spaceman)
- Text boxes hug their line, so letters such as p and g are never cut. Look for them in every picture. (Ours)

## Layout

- The window opens at Spaceman's size and shrinks to Spaceman's smallest. The rail stays `layout_sidebar_w` wide at every size. (Spaceman for the window, Prism for the rail)
- The page sits `space_2` inside the window at the top, right and bottom, and meets the rail with no line. (Hex and Spaceman)
- The title and the traffic lights share one centre line, `lights_center`. (Spaceman)
- Nothing a person presses sits higher than `space_12`. macOS treats that band as the handle that moves the window, so a press there never arrives. (Ours, from Blood 0.0.28's window)
- The column stops growing at `column_w` and then centres. Labels start on one line and controls end on one line, on every row. (Spaceman)
- Rows are `row_h` tall, or `row_detail_h` with a detail line. Only space separates them. (Spaceman for the heights, Prism for the space)
- Between sections, count the heading as part of the gap. Leaving it out made the page too loose once. (Spaceman)
- A line shows under the header only once the page has scrolled beneath it. (Prism: space, then surface, then line. Spaceman also draws none at rest.)
- When a tool sits beside the window, the window grows by the tool's width. Nothing inside it moves or changes size. (Ours)

## Elevation & Depth

- No shadows and no outlines, floating or not. Menus and the search card are `surface_overlay` and nothing else. (Prism)
- Search dims the page with `surface_scrim`. A menu does not. (Hex and Spaceman for search as a card, Prism for the scrim)

## Shapes

- A shape inside another has the outer corner less the gap between them, while the gap is smaller than the outer corner. With a wider gap the inner shape is free and keeps its own token. (Hex and Spaceman, "Concentric radius system", chosen by Shane on 2026-12-30)
- On their own, controls and rail rows are `radius_md`, menus and the search card are `radius_lg`, and the page is `radius_xl`. These are tighter than Hex's and Spaceman's on purpose. (Prism)
- Work a nested corner out with `wlkr_ui.nested(outer, gap, own)` and never write the answer down, so a changed token keeps it true. That gives a menu row, a search result and a segmented option a smaller corner than the controls. When the two gaps differ, give it the wider one. (Ours)
- A ring around a shape goes the other way: its corner is the shape's plus the gap, as the focus ring and the knobs' picking line do. (Ours)
- A switch is a capsule, so its thumb and ring nest by themselves. (Ours)
- A corner counts only when it sits within the outer corner's reach both across and down. Rows further on take the first row's corner. (Shane's brief, 2026-12-30)
- What slides past a corner while a list scrolls is judged only at the end it rests against. (Ours)
- macOS draws the window's own corner, so the page inside it keeps its token. (Ours)

## Components

Use the piece that already does the job. If none does, add it to the package with a rule here, never to one app.

| Job | Piece |
|---|---|
| The whole window | `wlkr_ui.Window` |
| A place in the rail | `wlkr_ui.Tab` |
| A titled group, or an untitled one | `wlkr_ui.Section` |
| On or off | `Row.switch` |
| One of a few short words | `Row.choice` |
| One of many, or of longer words | `Row.picker` |
| Something a person types | `Row.field`, with `with_hint` for the words shown while it is empty |
| A shortcut to read | `Row.keys` |
| A line under a label | `with_detail` |
| Other words that should find the row in search | `with_also` |

**Search row.** It opens search and must not read as another tab. It has no box. Its glass is smaller than the tab icons and its row is shorter. (Shane, 2026-12-30. Spaceman for the smaller glass.)

- ⌘K sits on a soft fill with no outline. (Shane, 2026-12-30)
- Everywhere else, such as the Shortcuts tab, a shortcut is plain letters. (Prism: a key is a letter. Ours for keeping the fill to search.)

**Tabs.** A familiar symbol and one word each, General first and Labs last. ⌘1 to ⌘9 open them. (Hex and Spaceman)

**Foot.** The app's icon, then its name and version on one line, with the WLKR.SI wordmark beneath. The name is semibold ink, the version smaller and quieter, and the wordmark quieter too. There is no "made by". (Shane, 2026-12-30, for the layout. Spaceman for the proportions.)

**Settings row.** One label, one control, and at most one line of detail. A row never paints a hover. Only its control reacts. (Spaceman)

- A switch is ink when on and a quiet track when off. (Prism)
- A segmented choice is for a few short words. Use a picker for more, or for longer ones. (Spaceman for the few, ours for the picker)
- A field is its words. It takes a wash under the pointer and a stronger one while typing, with a green caret. (Prism)

**Search card.** ⌘K or ⌘F opens it over the window. Every word typed has to match, in any order, and labels rank first. Return goes to the row, scrolls it into view and washes it for `landing_s`. (Prism for the matching, Spaceman for the landing)

**Focus.** One `focus_ring` line, `focus_width` thick, shown for the keyboard only. Tab reaches everything, scrolled away or not. Arrows move inside a group, and Escape lets go. (Prism for the ring, ours for the order)

**Motion.** Hover, press and switches take `duration_fast`. A landing takes `duration_slow`. Tabs change at once. Reduced motion turns all of it off. (Prism for the timings, Hex and Spaceman for the instant tabs)

**Knobs.** The panel beside the window that changes tokens while it runs. It is in the knobs build only. (Shane for having them. Anomaly's rune-knobs for the behaviour.)

- The whole row of a number or a colour is the slider. It moves with the pointer, never jumps when grabbed, and stays where it is let go. One drag is one undo. (rune-knobs)
- The panel lists the tokens it finds in the token structs. Never write a second list. (Ours)
- The panel is drawn with the untouched tokens, so tuning cannot break the tool. (Ours)
- What Copy gives for a Prism token is a proposal to wlkr/ui. Never write to that repository from here. (Shane's brief, 2026-12-30)

## Do's and Don'ts

- Do look at every change as a picture, in light and dark, at the smallest, the opening and a large size. (Spaceman)
- Do give each new control a name a command can press. (Shane's rules for agent-operable apps)
- Don't write a raw colour, size, corner or timing. `node tools/check.mjs` fails on one. Name it in `native.blood` if Prism has no word for it. (Spaceman)
- Don't bring over Hex's red, Spaceman's blue, raised keycaps or card borders. (Shane's brief, 2026-12-30)
- Don't put a box or a line around a group. Give it more space. (Prism)
- Don't use Blood's own `ui.kit` controls. Their colours cannot be changed. (Ours, on Blood 0.0.28)
- Don't bring a window forward unless the person asks for it. (Shane's rules for agent-operable apps)

## Words

- Short, plain and true, with some wit. Cut any line that repeats what the layout shows. (Prism)
- Sentence case for every tab, heading, label and option. Names keep their capitals, such as Dock and WLKR.SI. (Hex and Spaceman)
- A detail is one short sentence that adds something the label does not say. It keeps its full stop. (Hex and Spaceman for the one line. They leave the full stop off, and keeping it is ours.)
- No introduction above a group, and no "on" or "off" beside a switch. (Hex and Spaceman)
- Use "…", one character, for something in progress and for a button that asks for more before it acts. (Hex and Spaceman)

## Check your work

```sh
node tools/check.mjs                                        # raw colours, sizes, corners and timings
node tools/tokens.mjs --check                               # Prism's values have not drifted
tools/corners                                               # corners nest and every press has a name
tools/demo shot small.png --size 700x540 system:light       # the smallest window
tools/demo shot open.png system:dark                        # as it opens
tools/demo shot large.png --size 1200x900 system:dark
```

Take the same pictures before and after a change, then look at each one at full size. A picture proves layout. It does not prove the real window, the trackpad or VoiceOver, so say when nobody has tried those.
