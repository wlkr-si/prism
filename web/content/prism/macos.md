# Prism macOS

The window every WLKR.SI Mac app starts from. A side rail with search and tabs, pages of settings or pages the app draws itself, light and dark, all of it reachable by keyboard and by command. It is written in [Blood](https://github.com/anomalyco/blood), and [its code](https://github.com/wlkr-si/prism/tree/main/desktop) is open.

The demo window by [day](https://wlkr.si/prism/window-light.png) and by [night](https://wlkr.si/prism/window-dark.png).

**It is an alpha,** and for the Mac only. It needs macOS 15 or later on Apple silicon, and Blood 0.0.28:

```sh
blood toolchain install 0.0.28
```

## Start

You describe the window as data. The drawing, the search, the keyboard order and the commands all read that one description. Write `package.blood`, then run `blood pkg lock`:

```blood
Package {
    name: "tiny"
    entry: "tiny.main"
    toolchain: "0.0.28"
    deps: [
        Dep {
            name: "prism"
            source: .Git {
                url: "https://github.com/wlkr-si/prism.git"
                branch: "main"
                path: "desktop/pkg/prism"
            }
            allow_ffi: true
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Stdio]
        }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
}
```

Then `main.blood`:

```blood
namespace tiny

pub struct State { login: bool = true }

fn describe(s: State) -> prism.Window {
    prism.Window { name: "Tiny", version: "0.0.0-alpha", icon: "icon.png", tabs: [
        prism.Tab { key: "general", label: "General", icon: "gearshape", sections: [
            prism.Section { rows: [prism.Row.switch("login", "Open at login", s.login)] }
        ] }
    ] }
}

fn change(mut s: State, move c: prism.Change) {
    if c.key == "login" && c.value is .On(on) { s.login = on }
}

pub fn main() -> u8 {
    provide { ui.WindowHost, prism.Mac, std.sys.Host } {
        prism.main(State {}, |s| describe(s), |mut s, move c| change(mut s, move c))
    }
}
```

The app runs from inside a bundle. Copy the Geist files and their licence from `desktop/pkg/prism/fonts` into its `Resources` folder, beside your icon as a PNG. The `desktop/tools/demo` script makes such a bundle, and `desktop/demo/main.blood` is the fuller example to copy.

## Settings, as data

| Job | Piece |
| --- | --- |
| On or off | `Row.switch` |
| One of a few short words | `Row.choice` |
| One of many, or of longer words | `Row.picker` |
| Something a person types | `Row.field` |
| A shortcut to read | `Row.keys` |
| A line under a label | `with_detail` |
| Other words that should find the row | `with_also` |

Search on ⌘K, the Tab order, focus and the studio's name at the foot of the rail come with it. A row's key is its name for people and agents: short, plain and unique in the window.

## A page of your own

A tab can hold a page the app draws. List what a person can press, type in or land on, then draw it. The rail, header, scrolling, search, focus, themes and commands stay the package's job.

| Job | Piece |
| --- | --- |
| An action | `button`, `icon_button`, `press_row` |
| Text to write | `field` for a line, `editor` for more |
| Text to read | `heading`, `paragraph`, and `reader` for Markdown |
| Something to set | `number`, `one_of`, `segmented` |
| Something to compare | `figure`, `trend`, `meter`, `head` and `cell` for a table |
| Something to copy | `copies` |

An app can also show a notice with Undo, open a menu or a sheet over the page, and live in the menu bar after its window closes. [The README](https://github.com/wlkr-si/prism/blob/main/desktop/README.md#draw-a-page-of-your-own) has a whole small app and every piece.

## What it cannot do yet

- It runs on the Mac only. Linux and Windows are not built.
- A table in the reader that is much wider than the page is cut at the edge.
- The editor has no spell check.
- The page scrolls without a scroll bar, and long text in a field is cut without an ellipsis.
- Signing for other people, updates and releases are up to the app.
- VoiceOver has labels to read, but nobody has tried the window with it.

## Run it and see it

From `desktop/` in a checkout of [the repository](https://github.com/wlkr-si/prism):

```sh
tools/demo open                                   # the real window, behind your work
tools/demo open --front                           # the same, brought forward
tools/demo shot out.png press:tab.labs            # a picture, and the screen as text
tools/demo shot out.png --size 700x540 system:dark
tools/demo status --json key:cmd+k type:theme     # what is going on
tools/demo status --live press:login              # the same, in the open window
tools/demo close
tools/demo help                                   # every step, name and exit code
```

Only `open` makes a window. Everything else draws offscreen, starts fresh and saves only the picture, unless you add `--live`.

## How it should look

It is [the studio look](https://wlkr.si/prism/look.md) in a Mac window. The package does most of this for you.

- The rail and the page differ by surface alone. No lines, boxes, outlines or shadows.
- One label, one control and at most one short line of detail to a row. Only space separates rows.
- One ink and one green. Green means focus. A switch that is on is ink.
- Tabs have a familiar symbol and one word each, General first and Labs last.
- The foot has the app's icon, name and version, with the WLKR.SI name beneath. No "made by".
- Sentence case everywhere. No introduction above a group, and no "on" or "off" beside a switch.
- If a piece is missing, add it to the package, never to one app.

[DESIGN.md](https://github.com/wlkr-si/prism/blob/main/desktop/DESIGN.md) has every rule and where it came from.

Check pictures in light and dark at 700x540, as it opens, and at 1200x900. A picture proves layout. It does not prove the trackpad or VoiceOver, so say when nobody has tried those.

## Knobs

A panel beside the window that changes sizes, colours and timings while it runs. It is a separate program, so the released app has none of it.

```sh
tools/knobs open --front
tools/knobs shot out.png knob:radius_xl=14
```

Drag any number or colour. Copy gives the changed values as text. A change to one of [Prism's own values](https://wlkr.si/prism/values.md) is a proposal, so show Shane.

## Check it

An app gets a check from `prism_check`: it draws every state and names a corner that does not nest, a press with no name, or a name with nothing behind it. Like the knobs, it stays out of the released app.
