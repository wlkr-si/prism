# wlkr-blood-ui

The window every WLKR.SI Mac app starts from, in [Blood](https://github.com/anomalyco/blood) and its native UI. A side rail with search and tabs, one scrolling page of settings, light and dark, all of it reachable by keyboard and by command.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/window-dark.png">
  <img src="docs/window-light.png" alt="The demo window: a rail with search and four tabs beside a page of settings" width="860">
</picture>

It is an alpha. It needs macOS 15 or later on Apple silicon and Blood 0.0.28, which `blood toolchain install 0.0.28` adds beside any other version.

An app describes its window as data. The drawing, the search, the keyboard order and the commands all read that one description, so nothing can be missing from any of them.

## Use it

In `package.blood`, then `blood pkg lock`:

```blood
Package {
    name: "tiny"
    entry: "tiny.main"
    toolchain: "0.0.28"
    deps: [
        Dep {
            name: "wlkr_ui"
            source: .Git { url: "https://github.com/wlkr-si/wlkr-blood-ui.git", branch: "main", path: "pkg/wlkr_ui" }
            allow_ffi: true
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Stdio]
        }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
}
```

In `main.blood`:

```blood
namespace tiny

pub struct State { login: bool = true }

fn describe(s: State) -> wlkr_ui.Window {
    wlkr_ui.Window { name: "Tiny", version: "0.0.0-alpha", icon: "icon.png", tabs: [
        wlkr_ui.Tab { key: "general", label: "General", icon: "gearshape", sections: [
            wlkr_ui.Section { rows: [wlkr_ui.Row.switch("login", "Open at login", s.login)] }
        ] }
    ] }
}

fn change(mut s: State, move c: wlkr_ui.Change) {
    if c.key == "login" && c.value is .On(on) { s.login = on }
}

pub fn main() -> u8 {
    provide { ui.WindowHost, wlkr_ui.Mac, std.sys.Host } {
        wlkr_ui.main(State {}, |s| describe(s), |mut s, move c| change(mut s, move c))
    }
}
```

`change` can read and write files or call anything else its `main` provides. An app with commands of its own handles those first and leaves the rest to `wlkr_ui.main`.

The app runs from inside a bundle. Its `Resources` folder holds the three Geist files, copied from `pkg/wlkr_ui/fonts` here into the app, and the icon as a PNG. [tools/demo](tools/demo) makes one.

The foot of the rail shows the app's icon, name and version over the WLKR.SI name, which the package draws itself.

A row's key is its name for people and agents, so keep it short, plain and unique in the window. A choice is for a few short words. Use a picker for longer ones.

## The demo

[demo/main.blood](demo/main.blood) is the example to copy. The first run builds it.

```sh
tools/demo open                                       # the real window, behind your work
tools/demo open --front                               # the same, brought forward
tools/demo close
tools/demo shot out.png press:tab.labs                # a picture, and the screen as text
tools/demo shot out.png --size 1200x900 system:dark
tools/demo status --json key:cmd+k type:theme         # what is going on
tools/demo status set:appearance=dark press:login
tools/demo help                                       # every step, name and exit code
```

Only `open` opens a window. Everything else draws offscreen, starts fresh each time and saves nothing but the picture. With `--json`, stdout holds JSON alone. Words always go to stderr.

## The open window

`--live` sends the same command to the window that is open, with the same steps and the same answer. The steps reach the window as input of its own, so the pointer, the keyboard and whatever is in front stay as they are.

```sh
tools/demo status --live                              # the window as it is now
tools/demo shot now.png --live press:tab.labs
tools/demo status --live press:name type:Page size:900x700
```

To keep one session across commands without a window, open it offscreen, leave it in the background and wait for the line that says the session is open. A command sent before that line may find nothing to talk to. The session ends on `close`.

```sh
tools/demo open --offscreen &                         # wait for "An offscreen session is open"
tools/demo status --live press:tab.labs
tools/demo shot --live                                # still on Labs
tools/demo close
```

- A command answers once the window has settled, and every wait has a limit.
- The pointer goes back to where the person left it after each command, so a hover from `move:` lasts as long as the command that made it.
- A press that a step holds ends with its command. If the command is refused, runs out of time or loses its caller, the press is cancelled and the value goes back, unless a later step had already ended the press.
- `system:` does not work with `--live`. An open window follows the Mac, and an offscreen session takes the Mac to be light.
- The command you run saves the picture, so the window never writes to your folders.
- A window that is not open answers `not_running` with exit code 5. While someone is in the middle of a press or a drag, the window still answers readings and refuses steps and `close` as `busy`. It also answers `busy` with too many commands waiting. A window older than the app on disk can still be read, and refuses steps as `outdated`.
- Each copy of an app listens at its own address, worked out from where it is on disk. The address is a socket in a folder only you can open, in your user cache folder. `open --json` prints it.

## Knobs

A panel beside the window that changes the design tokens while it runs. It is a program of its own, so the release app has none of it.

```sh
tools/knobs open --front                              # the demo with the panel
tools/knobs shot out.png drag:space_2=60              # drag a token's row, then a picture
tools/knobs shot out.png system:dark knob:radius_xl=14
tools/knobs tokens --json pick:login knob:duration_fast=300ms
```

- Drag anywhere on a number or a colour. A colour or a curve opens when you press it, and a curve's four numbers drag. Right click puts one token back.
- The target picks a part of the window and lists only the tokens it uses.
- Copy gives the changed tokens as text for `tokens.ts` or `native.blood`. A Prism token belongs to [wlkr/ui](https://github.com/wlkr-si/ui), so its change is a proposal.
- Control Option Command K hides and shows the panel.

An app gets the panel from a second `main` that calls `wlkr_knobs.main` where the first calls `wlkr_ui.main`. See [demo/knobs.blood](demo/knobs.blood).

## Check the window

```sh
tools/corners            # every state of the demo, offscreen
tools/corners --json
```

It draws each tab, row, menu and search, hovered, focused and typed into, small and large, light and dark, with the knobs open and with changed tokens. Then it reads what was laid out and names:

- a corner that does not nest, with the shape around it, both corners, the gap, the value it should have and the steps to see it
- anything that takes a press and has no name, because agents press by name

It exits 0 when there is nothing to name and 1 when there is. An app gets the same check from a second `main` that calls `wlkr_check.main` with a fresh state, `describe` and `change`. See [demo/corners.blood](demo/corners.blood). Like the knobs, it is not in the release app. It runs `change` for real, so give it providers that write somewhere you can throw away.

## Look after it

How it should look, and why, is in [DESIGN.md](DESIGN.md).

```sh
node tools/tokens.mjs    # regenerate pkg/wlkr_ui/tokens.blood from Prism, with wlkr/ui checked out in ../ui
node tools/check.mjs     # no raw colours, sizes or timings in the code
blood check && blood lint
tools/corners            # corners nest and every press has a name
demo/icon/make.sh        # icon.png and icon.icns from icon.svg
```

The Blood version is pinned in `workspace.blood`.

## Not here yet

- A tab holds settings rows only. An app cannot draw a page of its own.
- The page scrolls without a scroll bar, and long text in a field is cut without an ellipsis.
- Bundles from `tools/demo` are signed for the Mac that built them. Signing for other people, updates and releases are up to the app.
- VoiceOver has labels to read, but nobody has tried the window with it.

Found something wrong? [Open an issue](https://github.com/wlkr-si/wlkr-blood-ui/issues).

## Borrowed

The structure and the keyboard manners follow Anomaly's Hex and Spaceman. The knobs panel follows the behaviour of Anomaly's rune-knobs, with none of its code. The look is Prism, the WLKR.SI design system. Type is Geist. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

MIT, see [LICENSE](LICENSE).
