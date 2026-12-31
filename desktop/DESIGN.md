---
version: alpha
name: WLKR.SI Mac window
description: The base window for WLKR.SI Mac apps. Prism's look on the structure of Anomaly's Hex and Spaceman.
---

## Overview

Every WLKR.SI Mac app starts from this window: a rail with search and tabs, one page at a time, and the app's name at the foot. It should feel like the same interface as WLKR.SI's sites, moved into a Mac window.

- Prism decides how it looks. Hex and Spaceman decide how it is laid out and how it behaves. Where they clash, Prism wins. (Shane, on the plan: keep the Prism style, with the interface reduced)
- Light is designed first, and dark is finished before anything ships. (Prism)
- Each rule names its source in brackets. "Ours" marks a choice made here that Shane has not ruled on, so it can still change.

Values live in two files and nowhere else. `pkg/prism/tokens.blood` is generated from `values/tokens.ts` at the root of this repository, so change Prism there and generate it again. `pkg/prism/native.blood` holds the sizes only a Mac window needs. This file uses their names and leaves the numbers to them. (Hex and Spaceman, asked for by Shane)

## Colors

- Use one ink and one green. The green means focus, and in the knobs a changed token or the part about to be picked. Nothing is green for decoration. (Prism)
- Tell the rail and the page apart by surface alone. In light the rail is `surface_sunken` and the page is `surface_page`. In dark the rail is `surface_page` and the page is `surface_raised`. (Hex and Spaceman for the darker rail, Prism for the surfaces)
- The open tab is lighter than the rail: the page's own surface in light, a `fill_active` wash in dark. (Shane, first brief, liked this in Hex and Spaceman)
- Every hover in the rail uses `fill_hover`. A fainter one was too hard to see. (Shane, 2026-12-30)
- Text is `content_primary` for what a person reads first, `content_secondary` for support and `content_tertiary` for quiet marks such as the version. Where a quiet ink would miss AA contrast on its surface, the next stronger one takes over. (Prism for the roles, ours for the switch)
- Mix a wash over its surface before you draw it, with `wash` or `washed`. The window blends light differently from a browser, so a see-through fill comes out far too weak. (Ours, found by experiment)

## Typography

- Geist, in regular, medium and semibold. Geist Mono for what a person would type or paste, and `FIGURES` for numbers that stand in a column or change in place. (Prism)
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
- A page an app draws takes the same column, or `wide_w` when it holds a table or figures side by side. The title and the header's right end follow the column. (Ours)
- A page scrolls as a whole. Only a page that is one tall thing, such as an editor, fills the height and scrolls inside itself. (Ours)
- Text on a page starts under the title. A wash, a ring or a field's tint reaches out past it by `space_2` or less, so nothing is indented to make room for one. (Ours, after the settings rows)
- Rows are `row_h` tall, or `row_detail_h` with a detail line. Only space separates them. (Spaceman for the heights, Prism for the space)
- Between sections, count the heading as part of the gap. Leaving it out made the page too loose once. (Spaceman)
- A line shows under the header only once the page has scrolled beneath it. (Prism: space, then surface, then line. Spaceman also draws none at rest.)
- When a tool sits beside the window, the window grows by the tool's width. Nothing inside it moves or changes size. (Ours)

## Elevation & Depth

- No shadows and no outlines, floating or not. Menus, sheets and the search card are `surface_overlay` and nothing else. (Prism)
- Search and a sheet in the middle dim the page with `surface_scrim`. A menu does not. (Hex and Spaceman for search as a card, Prism for the scrim)

## Shapes

- A shape inside another has the outer corner less the gap between them, while the gap is smaller than the outer corner. With a wider gap the inner shape is free and keeps its own token. (Hex and Spaceman, "Concentric radius system", chosen by Shane on 2026-12-30)
- On their own, controls and rail rows are `radius_md`, menus and the search card are `radius_lg`, and the page is `radius_xl`. These are tighter than Hex's and Spaceman's on purpose. (Prism)
- Work a nested corner out with `prism.nested(outer, gap, own)` and never write the answer down, so a changed token keeps it true. That gives a menu row, a search result and a segmented option a smaller corner than the controls. When the two gaps differ, give it the wider one. (Ours)
- A ring around a shape goes the other way: its corner is the shape's plus the gap, as the focus ring and the knobs' picking line do. What only sits inside a ring, such as the area under a trend, has to stay clear of its curve. What lies under a card is not inside the ring around that card. (Ours)
- A switch is a capsule, so its thumb and ring nest by themselves. (Ours)
- A corner counts only when it sits within the outer corner's reach both across and down. Rows further on take the first row's corner. (Shane's brief, 2026-12-30)
- What slides past a corner while a list scrolls is judged only at the end it rests against. (Ours)
- macOS draws the window's own corner, so the page inside it keeps its token. (Ours)

## Components

Use the piece that already does the job. If none does, add it to the package with a rule here, never to one app.

| Job | Piece |
|---|---|
| The whole window | `prism.Window` |
| A place in the menu bar | `prism.MenuFigure` |
| A line in the menu under it | `prism.MenuLine` |
| A place in the rail | `prism.Tab` |
| A page the app draws | `prism.Page` |
| How things stand, on every page | `Window.aside` or `Tab.aside` |
| What just happened, and a way back | `prism.Notice` |
| A sheet, or a menu under the part that opened it | `prism.Over` |
| An action | `prism.button` |
| An action with a symbol for a name | `prism.icon_button` |
| A line that can be pressed | `prism.press_row` |
| A line to type in, on a page or a sheet | `prism.field` |
| A long text to write | `Part.editor` and `prism.editor` |
| A note that grows as it is written | `Part.note` and `prism.editor` |
| A text to read, select and copy | `Part.reader` and `prism.reader` |
| A number to nudge | `Part.number` and `prism.number` |
| One of a few, as a control | `Part.choice` and `prism.segmented` |
| One of a few, as plain words over what they change | `Part.choice` and `prism.one_of` |
| Words that are pressed to copy them | `prism.copies` |
| A figure with its name, a note and a trend | `prism.figure` |
| How a number has moved | `prism.trend` |
| A share of a whole, in a row | `prism.meter` |
| A table | `prism.head` and `prism.cell` |
| A heading to land on | `prism.heading` |
| A sentence or two | `prism.paragraph`, or `prism.wraps` in a style of your own |
| One line that ends in "…" when it must | `prism.line` |
| Calm, busy, overloaded, on or off | `prism.dot` |
| A titled group, or an untitled one | `prism.Section` |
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

**Header's right end.** One quiet line in `text_sm` and `content_secondary`, with a dot before it when there is a state to show: `success` for calm, `warning` for busy, `danger` for overloaded. It takes no press, never pushes the title and ends in "…" when it runs out of room. (Shane's brief, 2026-12-30, for the line and the dot. Prism's Status Dot for the size. Ours: the dot does not pulse, because it is always there.)

**Button.** `control_h_sm` tall, the height of the other controls here, with `radius_md` and `text_sm` medium. (Prism's Button)

- Primary is ink, for the one action a page or a sheet exists for. Secondary is a soft fill. Quiet is its label until the pointer comes. (Prism)
- A press shrinks it to `press_scale`. One that is not available yet takes no press and Tab skips it. (Prism)
- What is off limits, here and in a row, an icon button or an end of a number, is `content_secondary` at `disabled_opacity`, mixed over what it lies on before it is drawn. So it is quieter than any other words, in light and dark. A primary button that is off limits has that for its fill, and its label fades into it. (Prism's opacity. Ours: from `content_secondary`, and mixed first, because the window's own blending comes out too bright in dark)
- In a sheet the buttons end at the right, the primary one last. (Ours, as macOS does)

**Notice.** One line on an ink block over the foot of the page, with up to two underlined actions. A longer one runs on over more lines, and a page that scrolls leaves room for all of it under its last row. (Prism's Toaster. Ours: Prism's corners, no timer and no drag. The app decides when it goes.)

- Words that do not fit run on to another line, because the reason often comes last. The message keeps `label_min_w` whatever the actions say, and they share the rest. (Ours)
- While what an action asked for is on its way, leave the actions out. Focus that was on one comes back with the answer, unless it has moved on. (Ours)
- Say what happened, then offer Undo before Dismiss. The page leaves room under its last row. (Ours)

**Over the page.** One at a time. A menu sits `space_1` from the part that opened it, lines up with its nearer edge and flips when there is no room below. A sheet sits where the search card does. (Ours, from the picker's menu and the search card)

- Escape or a press beside it closes it, and focus goes back to what opened it. (Prism's Dialog)
- It opens with focus on its first part, so a field is ready for typing. (Prism's Dialog)
- A menu marks the line in focus with a wash, a sheet with the ring. (Ours, after the picker's menu)

**Dot.** `success`, `warning` and `danger` say how something is doing. Ink says it is there, with nothing to judge. A hollow one means off, or not known. Say the state in words too, because colour is never the only cue. (Prism's Status Dot. Ours: ink for on.)

**Editor.** The text is `editor_text` with `leading` between lines, on a `fill_subtle` surface that turns to `fill_secondary` under the pointer and `fill_hover` while typing. (Prism's Textarea for the washes. Ours: a tall field shows its surface at rest, or nobody could see how far it goes.)

- A note has no surface at rest, like any field, and starts one line tall. It grows and the page scrolls. (Prism: a field is its words)
- The surface reaches out past the text by `space_2`, so the text lines up with the title and the field above it. (Ours)
- What is selected takes the green at `picked_alpha`, and the caret is green and does not blink. (Prism's one green, which means focus. Ours for the steady caret.)
- The caret and the wash show focus. A locked editor has neither, so it takes the ring. (Ours)
- In a note Return lets go and ⇧Return starts a line. In an editor Return starts a line. Tab moves on in both. (Ours)
- The wheel scrolls an editor until it reaches an end, and then the page. (macOS)
- Words break after a space, a hyphen inside a word or a slash, and a word with none of these breaks where the line is full. The editor, the reader and every sentence here share that rule. (Ours)
- A tab goes on to the next `space_8`, counted from the start of its line, in the reader too. (Ours)

**Reader.** `text_md` with `leading`, headings in `text_xl`, `text_lg` and `text_md` semibold. (Prism's scale)

- Bold is semibold and italic is medium, because Geist has no italic and a slanted fake would not be Geist. Struck words are quiet with a line through them. (Ours)
- A link is ink with a line under it that darkens under the pointer. (Prism's Text Link)
- Code is Geist Mono, on `fill_subtle` when it stands alone. A table has one hairline, under its head. (Prism: space, then surface, then line)
- It takes the ring as one part, then each link in turn. (Ours)

**Figure.** The name in `text_sm` above the value in `text_2xl` semibold, with a quiet note on the value's line. The value is never cut to make room for the note. A value that is not known is "–". (Prism's Stat. Ours for the note beside the value.)

**Trend.** One line in ink at `chart_line_width` over a soft area, ending in a point on the latest reading. No grid, no axis and no baseline. (Prism's Sparkline)

- A gap in the readings is a gap in the line. Never join over it. (Ours)
- A lone reading between two gaps is a short mark. (Ours)
- Give it a floor and a top that mean something, such as 0 and 1 for a share. (Ours)

**Meter.** `space_1` tall, ink on `fill_secondary`, with round ends. Anything above nothing shows at least a round mark. (Prism's Progress for the look, ours for the least)

**Number.** Minus, the number and plus on one soft surface, and the number keeps its width. Arrows step it while it or one of its buttons has the focus, Home and End go to the ends, and a step that cannot go further is faded. (Prism's NumberInput. Ours: it is not typed into, because the range is short.)

**Plain choice.** Words in a row, the chosen one in ink and the rest in `content_secondary`. Use it for what a page shows, and a segmented control for what a page sets. (Prism's Tabs, reduced. Ours for the split.)

**Copied words.** Geist Mono, for something a person pastes elsewhere. A press swaps them for "Copied" in the same place for `landing_s`. (Prism's CopyCommand. Ours: words in place of an icon.)

**Table.** Rows are `control_h_md` tall with only space between them. Heads are `text_sm` medium in `content_secondary`. Numbers are `FIGURES` and end on one line, and an empty cell is "–". (Prism's Table without its rules, as space comes first)

**Settings row.** One label, one control, and at most one line of detail. A row never paints a hover. Only its control reacts. (Spaceman)

- A switch is ink when on and a quiet track when off. (Prism)
- A segmented choice is for a few short words. Use a picker for more, or for longer ones. (Spaceman for the few, ours for the picker)
- A field is its words, in a row and on a page. It takes a wash under the pointer and a stronger one while typing, with a green caret. On a page Return sends it. (Prism for the look, ours for Return)

**Search card.** ⌘K or ⌘F opens it over the window. Every word typed has to match, in any order, and labels rank first. Return goes to the row or the part, scrolls it into view and washes it for `landing_s`. (Prism for the matching, Spaceman for the landing)

**Focus.** One `focus_ring` line, `focus_width` thick, shown for the keyboard only. On ink it takes the ink of the words. Tab reaches everything, scrolled away or not. Arrows move inside a group, and Escape lets go. (Prism for the ring, ours for the order)

**Motion.** Hover, press and switches take `duration_fast`. A landing takes `duration_slow`. Tabs change at once. Reduced motion turns all of it off. (Prism for the timings, Hex and Spaceman for the instant tabs)

**Closing.** An app with nothing in the menu bar ends with its window. One that lives there hides the window, gives up its Dock icon and goes on. ⌘Q always ends it. (Body, macOS for ⌘Q)

- It starts at login with no window and nothing brought forward. (Shane's rules for agent-operable apps)
- Never leave an app running that a person cannot see or reach. When the figure goes, the app stops living on. (Ours)

**Figure.** One simple shape in the menu bar, `figure_s` square, solid where it matters and faint where it does not. (Body)

- It is a template, so macOS colours it for light, dark and a pressed menu. No green and no other colour. (macOS)
- It shows one thing at a glance, such as how busy the machine is, and its tooltip says the same in words. (Body)
- It does not move or blink. (Ours)

**The figure's menu.** The native menu, drawn by macOS and not in Prism. A person knows how it works and it matches the menus beside it. (macOS)

- What is true now comes first, then what can be done, then Open and Quit in a group of their own. (Body)
- A line that only says something cannot be pressed. A line that names a thing opens the page about it. (Body)
- It is true at the moment it opens, or 0.3 seconds later shows the last it knew. Never show an empty menu or a spinner. (Body)
- Quit is always there, because a hidden app has no other place for it. (Ours, as macOS menu bar apps do)

**Knobs.** The panel beside the window that changes tokens while it runs. It is in the knobs build only. (Shane for having them. Anomaly's rune-knobs for the behaviour.)

- The whole row of a number or a colour is the slider. It moves with the pointer, never jumps when grabbed, and stays where it is let go. One drag is one undo. (rune-knobs)
- The panel lists the tokens it finds in the token structs. Never write a second list. (Ours)
- The panel is drawn with the untouched tokens, so tuning cannot break the tool. (Ours)
- What Copy gives for a Prism token is a proposal for `values/tokens.ts`, which the web is made from too. Show Shane before you change it. (Shane's brief, 2026-12-30)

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
tools/corners                                               # corners nest, presses have names and names are drawn
tools/demo shot small.png --size 700x540 system:light       # the smallest window
tools/demo shot open.png system:dark                        # as it opens
tools/demo shot large.png --size 1200x900 system:dark
```

Take the same pictures before and after a change, then look at each one at full size. A picture proves layout. It does not prove the real window, the trackpad or VoiceOver, so say when nobody has tried those.
