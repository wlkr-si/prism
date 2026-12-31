# Prism

Prism is the WLKR.SI design system: the few things every project keeps, and the studio look most of them wear. wlkr/ui, said "Walker UI", is another name for exactly the same thing.

**Same care, own character.** Every project is made with the same care and signed the same way. What it looks like is its own.

<!-- people -->
A prism takes in one white light and sends out many colours. WLKR.SI is the light.
<!-- /people -->

## What are you building?

Find your job. This page and the pages it names are all you need to start.

- **A website or web app.** Go to [Prism Web]({{web}}), or [its agent guide]({{webguide}}), for React parts and setup. They bring the colours and the type with them. No React? [Start from the values](#without-react). For a landing page, read [the look](https://wlkr.si/prism/look.md) too.
- **A Mac app.** Read [Prism macOS](https://wlkr.si/prism/macos.md). It is an alpha, and gives you a working window with settings, search, light and dark. The colours and the type are built in.
- **A picture or a post.** Read [the look](https://wlkr.si/prism/look.md) for how it should feel, and [logos](https://wlkr.si/prism/logos.md) for the name and the symbol. Colours and type come from [the values](https://wlkr.si/prism/values.md). A picture has no footer. If it needs light, [the light page](https://wlkr.si/prism/look/light.md) has ready-made art.
- **An iPhone, iPad, Android, Windows or Linux app.** Prism has no parts for these yet: they are not built. Read [the look](https://wlkr.si/prism/look.md) for how it should feel, then make plain parts from [the values](https://wlkr.si/prism/values.md). The rules on this page still hold.
- **A project with its own world.** Read its `DESIGN.md`. If it has none, [the rules](https://wlkr.si/prism/rules.md) show how to write one. The look and the values are for the studio look, so leave them aside.

The rest of this page is what every job keeps. [The rules](https://wlkr.si/prism/rules.md) say it at length: open them to write a `DESIGN.md`, add the footer or draw an app icon.

## Every project keeps

1. One subject on the first screen.
2. Short, plain words with some wit. "Kumo means cloud."
3. Nothing extra.
4. Proper finishing: phone, keyboard, readable text, calm motion.
5. The WLKR.SI footer, in the project's own colours.

Only Shane approves an exception.

## Then it picks a look

Would it lose something important if it looked like the studio?

- **No, or not sure: the studio look.** Black and white, Geist and green. Light at most once, when it says something true about the product.
- **Yes: its own world.** Its own colours, type and art, written down in its `DESIGN.md`.

**The name does not mean glass.** Most work in Prism has no glass, no rainbow and no triangle in it.

## The hard facts

- Design light first, then dark. Finish both.
- Text keeps a contrast of at least 4.5 to 1, with nothing moving or shining behind it.
- Every web page ends with [the footer](https://wlkr.si/prism/rules.md#the-footer) and nothing after it. It sits below the fold: the page fills the first screen, and people scroll to reach it.
- In the studio look, light appears at most once per page or picture. A plain page is finished without it.
- Prism Web and Prism macOS bring the colours, type and spacing with them. Anything else in the studio look copies them from [the values](https://wlkr.si/prism/values.md), never from memory or a screenshot.

## Without React

The web parts are React. A plain site gets the same look without them:

1. Take the colours, type, spacing and corners from [the theme file](https://ui.wlkr.si/r/theme.json) or [the values](https://wlkr.si/prism/values.md).
2. Match the components in [Prism Web]({{web}}) by eye.
3. Save [site-footer.js](https://ui.wlkr.si/site-footer.js) with the site for [the footer](https://wlkr.si/prism/rules.md#the-footer), and [cut-glass.js](https://ui.wlkr.si/cut-glass.js) if it needs [glass](https://wlkr.si/prism/look/light.md#glass). Both are plain scripts.

## When files disagree

Shane wins, then the project's `DESIGN.md`, then [the rules](https://wlkr.si/prism/rules.md), then the look and the parts, then any skill. A `DESIGN.md` can break one of the five things, or change the logo, only when Shane approved it.
