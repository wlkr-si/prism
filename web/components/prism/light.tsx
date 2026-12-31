import * as stylex from "@stylexjs/stylex"
import { spectrumStops } from "@/lib/prism/values"
import { color, duration, ease, media, space } from "../../registry/wlkr/tokens.stylex"

const [orange, yellow, green, blue, violet, magenta, red] = spectrumStops
const rays = [orange, yellow, green, blue, violet]
const outer = { before: red, after: magenta }

const local = {
  reach: "58%",
  phone: "76%",
  band: "104px",
  wait: "600ms",
  draw: "800ms",
}

const angle = (index: number) => `calc(90deg + atan2(${index - 2} * var(--fan), 100cqw))`
const faint = (hue: string, percent: number) => `color-mix(in srgb, ${hue} ${percent}%, transparent)`

function beam(index: number, spread: number, strength: number) {
  const hue = rays[index], middle = `var(--a${index})`
  const side = (part: number) => `calc(${middle} + ${part * spread}deg)`
  return `conic-gradient(from 0deg at 0 50%, transparent ${side(-1)}, ${faint(hue, strength * 0.12)} ${side(-0.66)}, ${faint(hue, strength * 0.5)} ${side(-0.33)}, ${faint(hue, strength)} ${middle}, ${faint(hue, strength * 0.5)} ${side(0.33)}, ${faint(hue, strength * 0.12)} ${side(0.66)}, transparent ${side(1)})`
}

const fan = `conic-gradient(from 0deg at 0 50%, transparent calc(var(--a0) - 9deg), ${faint(outer.before, 10)} calc(var(--a0) - 4deg), ${rays.map((hue, index) => `${faint(hue, 34)} var(--a${index})`).join(", ")}, ${faint(outer.after, 10)} calc(var(--a4) + 4deg), transparent calc(var(--a4) + 9deg))`
const angles = Object.fromEntries(rays.map((_, index) => [`--a${index}`, angle(index)]))
const spread = rays.map((_, index) => beam(index, 4, 62)).join(", ")

const steps = Array.from({ length: 13 }, (_, index) => index / 12)
const fade = (from: number, to: number) => steps.map(part => `rgb(0 0 0 / ${+(1 - part * part * (3 - 2 * part)).toFixed(4)}) ${+(from + (to - from) * part).toFixed(2)}%`).join(", ")
const mask = (tall: number, from: number, to: number) => ({
  maskImage: `var(--near), radial-gradient(98% ${tall}% at 0 50%, ${fade(from, to)}), linear-gradient(0deg, ${fade(78, 99)}), linear-gradient(180deg, ${fade(78, 99)})`,
  maskComposite: "intersect",
})
const dissolve = mask(100, 30, 100), wash = mask(60, 0, 92)

const open = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
const draw = stylex.keyframes({ from: { transform: "scaleX(0)" }, to: { transform: "none" } })

const styles = stylex.create({
  root: {
    "--fan": { default: "20cqh", [media.sidebarDown]: "15cqh" },
    "--near": {
      default: "radial-gradient(circle at 0 50%, transparent 0, rgb(0 0 0 / .4) 75px, #000 150px)",
      ":is(.dark *)": "linear-gradient(#000, #000)",
    },
    position: "absolute",
    top: { default: 0, [media.sidebarDown]: "auto" },
    bottom: { default: 0, [media.sidebarDown]: "100%" },
    insetInlineEnd: { default: "100%", [media.sidebarDown]: `calc(-1 * ${space[6]})` },
    width: { default: local.reach, [media.sidebarDown]: local.phone },
    height: { default: "auto", [media.sidebarDown]: local.band },
    marginBlockEnd: { default: 0, [media.sidebarDown]: space[3] },
    containerType: "size",
    pointerEvents: "none",
  },
  line: {
    position: "absolute",
    top: "calc(50% - .75px)",
    insetInlineEnd: "100%",
    width: "100vw",
    height: "1.5px",
    backgroundColor: color.contentPrimary,
    transformOrigin: "0 50%",
    animationName: { default: draw, [media.reducedMotion]: "none" },
    animationDuration: local.draw,
    animationTimingFunction: ease.inOut,
    animationFillMode: "backwards",
  },
  fill: { position: "absolute", inset: 0 },
  light: {
    transitionProperty: "opacity",
    transitionDuration: duration.slow,
    transitionTimingFunction: ease.out,
  },
  opening: {
    animationName: { default: open, [media.reducedMotion]: "none" },
    animationDuration: local.draw,
    animationDelay: local.wait,
    animationTimingFunction: ease.out,
    animationFillMode: "backwards",
  },
  all: { opacity: { default: 1, ":is([data-stage]:has(li:is(:hover, :focus-within)) *)": 0.42 } },
  pick0: { opacity: { default: 0, ":is([data-stage]:has(li:nth-child(1):is(:hover, :focus-within)) *)": 1 } },
  pick1: { opacity: { default: 0, ":is([data-stage]:has(li:nth-child(2):is(:hover, :focus-within)) *)": 1 } },
  pick2: { opacity: { default: 0, ":is([data-stage]:has(li:nth-child(3):is(:hover, :focus-within)) *)": 1 } },
  pick3: { opacity: { default: 0, ":is([data-stage]:has(li:nth-child(4):is(:hover, :focus-within)) *)": 1 } },
  pick4: { opacity: { default: 0, ":is([data-stage]:has(li:nth-child(5):is(:hover, :focus-within)) *)": 1 } },
  fan: { opacity: { default: 1, ":is(.dark *)": 0.7 } },
  source: {
    backgroundImage: {
      default: "none",
      ":is(.dark *)": `radial-gradient(circle at 0 50%, ${color.contentPrimary} 0, color-mix(in srgb, ${color.contentPrimary} 35%, transparent) 18px, color-mix(in srgb, ${color.contentPrimary} 8%, transparent) 68px, transparent 150px)`,
    },
    maskImage: { default: "none", ":is(.dark *)": "conic-gradient(from 0deg at 0 50%, transparent calc(var(--a0) - 6deg), #000 var(--a0), #000 var(--a4), transparent calc(var(--a4) + 6deg))" },
  },
})

const picks = [styles.pick0, styles.pick1, styles.pick2, styles.pick3, styles.pick4]

export function Light() {
  const root = stylex.props(styles.root)
  return <div aria-hidden="true" {...root} style={{ ...root.style, ...angles }}>
    <span {...stylex.props(styles.line)} />
    <div {...stylex.props(styles.fill, styles.opening)}>
      <div {...stylex.props(styles.fill, styles.light, styles.all)}>
        <span {...stylex.props(styles.fill, styles.fan)} style={{ ...wash, backgroundImage: fan }} />
        <span {...stylex.props(styles.fill)} style={{ ...dissolve, backgroundImage: spread }} />
        <span {...stylex.props(styles.fill, styles.source)} />
      </div>
      {picks.map((pick, index) => <span key={index} {...stylex.props(styles.fill, styles.light, pick)} style={{ ...dissolve, backgroundImage: beam(index, 5.6, 100) }} />)}
    </div>
  </div>
}
