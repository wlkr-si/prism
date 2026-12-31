# Prism macOS

The window every WLKR.SI Mac app starts from. A side rail with search and tabs, one scrolling page of settings, light and dark, all of it reachable by keyboard and by command. It is written in [Blood](https://github.com/anomalyco/blood), and [its code]({{desktop}}) is open.

The demo window by [day](https://wlkr.si/prism/window-light.png) and by [night](https://wlkr.si/prism/window-dark.png).

**It is an alpha.** It makes settings-style windows. Pages of an app's own are coming. It needs macOS 15 or later on Apple silicon, and Blood 0.0.28:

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
            name: "{{module}}"
            source: .Git { url: "{{desktop}}.git", branch: "main", path: "{{package}}" }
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

fn describe(s: State) -> {{module}}.Window {
    {{module}}.Window { name: "Tiny", version: "0.0.0-alpha", icon: "icon.png", tabs: [
        {{module}}.Tab { key: "general", label: "General", icon: "gearshape", sections: [
            {{module}}.Section { rows: [{{module}}.Row.switch("login", "Open at login", s.login)] }
        ] }
    ] }
}

fn change(mut s: State, move c: {{module}}.Change) {
    if c.key == "login" && c.value is .On(on) { s.login = on }
}

pub fn main() -> u8 {
    provide { ui.WindowHost, {{module}}.Mac, std.sys.Host } {
        {{module}}.main(State {}, |s| describe(s), |mut s, move c| change(mut s, move c))
    }
}
```

The app runs from inside a bundle. Copy the Geist files and their licence from `{{package}}/fonts` into its `Resources` folder, beside your icon as a PNG. The `tools/demo` script in the repository makes such a bundle, and `demo/main.blood` is the fuller example to copy.

## What it can do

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

## What it cannot do yet

- A tab holds settings rows only.
- The page scrolls without a scroll bar, and long text in a field is cut without an ellipsis.
- Signing for other people, updates and releases are up to the app.
- VoiceOver has labels to read, but nobody has tried the window with it.

## Run it and see it

From a checkout of the repository:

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

Check pictures in light and dark at 700x540, as it opens, and at 1200x900. A picture proves layout. It does not prove the trackpad or VoiceOver, so say when nobody has tried those.

## Knobs

A panel beside the window that changes sizes, colours and timings while it runs. It is a separate program, so the released app has none of it.

```sh
tools/knobs open --front
tools/knobs shot out.png knob:radius_xl=14
```

Drag any number or colour. Copy gives the changed values as text. A change to one of [Prism's own values](https://wlkr.si/prism/values.md) is a proposal, so show Shane.
