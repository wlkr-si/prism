import { HOME } from "./links"

const BOARD = "https://board.wlkr.si"

const sizes: Record<string, [width: number, height: number]> = {
  "astral/kite-day.webp": [3000, 1000],
  "astral/kite-night.webp": [3000, 1000],
  "astral/level-1-day.webp": [1500, 1000],
  "astral/level-1-night.webp": [1500, 1000],
  "astral/level-2-day.webp": [1500, 1000],
  "astral/level-2-night.webp": [1500, 1000],
  "astral/level-3-day.webp": [1500, 1000],
  "astral/level-3-night.webp": [1500, 1000],
  "astral/level-4-day.webp": [1500, 1000],
  "astral/level-4-night.webp": [1500, 1000],
  "astral/level-5-day.webp": [1500, 1000],
  "astral/level-5-night.webp": [1500, 1000],
  "astral/swoop-day.webp": [3000, 1000],
  "astral/swoop-night.webp": [3000, 1000],
  "astral/trail-day.webp": [3000, 1000],
  "astral/trail-night.webp": [3000, 1000],
  "glass/bach-bench-day.jpg": [1080, 1080],
  "glass/bach-bench-night.jpg": [1080, 1080],
  "glass/name-day.jpg": [2480, 1120],
  "glass/name-night.jpg": [2480, 1120],
  "glass/symbol-day.jpg": [1380, 1260],
  "glass/symbol-night.jpg": [1380, 1260],
  "icons/bach-bench-day.jpg": [1080, 1080],
  "icons/bach-bench-night.jpg": [1080, 1080],
  "icons/body-day.jpg": [1080, 1080],
  "icons/body-night.jpg": [1080, 1080],
  "icons/dapple-day.jpg": [1080, 1080],
  "icons/dapple-night.jpg": [1080, 1080],
  "icons/knell-day.jpg": [1080, 1080],
  "icons/knell-night.jpg": [1080, 1080],
  "icons/kumo-day.jpg": [1080, 1080],
  "icons/kumo-night.jpg": [1080, 1080],
  "icons/moo-day.jpg": [1080, 1080],
  "icons/moo-night.jpg": [1080, 1080],
  "icons/murrine-day.jpg": [1080, 1080],
  "icons/murrine-night.jpg": [1080, 1080],
  "light/ribbon-dark.webp": [2400, 800],
  "light/ribbon-light.webp": [2400, 800],
  "light/river-dark.webp": [2400, 800],
  "light/river-light.webp": [2400, 800],
  "light/veil-dark.webp": [2400, 800],
  "light/veil-light.webp": [2400, 800],
  "pictures/dew-web.jpg": [1280, 1280],
  "pictures/ferns.jpg": [1280, 1651],
  "pictures/fog-bridge.jpg": [1280, 853],
  "pictures/fogbow.jpg": [800, 533],
  "pictures/glasswing.jpg": [1280, 1349],
  "pictures/haiku.jpg": [1280, 961],
  "pictures/himanthalia.jpg": [553, 760],
  "pictures/ice-and-atmosphere.jpg": [1024, 1024],
  "pictures/jellyfish-model.jpg": [1133, 1700],
  "pictures/kagoshima.jpg": [960, 1282],
  "pictures/kings-college-vault.jpg": [1280, 960],
  "pictures/landscape.jpg": [1280, 1067],
  "pictures/lily-comb.jpg": [639, 893],
  "pictures/moon-jellyfish.jpg": [1280, 853],
  "pictures/noctilucent-clouds.jpg": [1920, 1280],
  "pictures/nocturne.jpg": [1244, 884],
  "pictures/norham-sunrise.jpg": [1280, 944],
  "pictures/pine-trees.jpg": [1203, 520],
  "pictures/porcelain-jar.jpg": [937, 893],
  "pictures/prism.jpg": [1280, 1232],
  "pictures/rock-crystal-lily.jpg": [680, 900],
  "pictures/scissor-arch.jpg": [1275, 1700],
  "pictures/snowflake.jpg": [1182, 1182],
  "pictures/spumellaria.jpg": [1199, 1700],
  "pictures/sunbeams.jpg": [1280, 1504],
  "pictures/tassel-stair.jpg": [1280, 1280],
  "screens/shatter-dark.webp": [2240, 1520],
  "screens/wlkr-si-dark.jpg": [1600, 1000],
  "screens/wlkr-si-light.jpg": [1600, 1000],
  "screens/wlkr-ui-dark.jpg": [1600, 1000],
  "screens/wlkr-ui-light.jpg": [1600, 1000],
  "sheets/day.jpg": [1600, 2201],
  "sheets/night.jpg": [1600, 1005],
  "sheets/ours.jpg": [1600, 3023],
  "ways/cloud-day.jpg": [1600, 1000],
  "ways/cloud-night.jpg": [1600, 1000],
  "ways/line-day.jpg": [1600, 1000],
  "ways/line-night.jpg": [1600, 1000],
  "ways/sunlight-day.jpg": [1600, 1000],
  "ways/sunlight-night.jpg": [1600, 1000],
}

const sheets: Record<string, Crop> = {
  "sheets/day.jpg": { top: 14, wide: 1000, phone: 1000 },
  "sheets/night.jpg": { top: 0, wide: 1000, phone: 1000 },
  "sheets/ours.jpg": { top: 0, wide: 836, phone: 484 },
}

const own: Record<string, [width: number, height: number]> = {
  "/prism/window-light.png": [1720, 1320],
  "/prism/window-dark.png": [1720, 1320],
}

type Crop = { top: number; wide: number; phone: number }
export type Picture = { src: string; width: number; height: number; alt: string; sheet?: Crop }
export type Scene = { day: Picture; night?: Picture }

export function pictureAt(url: string, alt: string): Picture | undefined {
  if (url.startsWith(HOME) && own[url.slice(HOME.length)]) {
    const [width, height] = own[url.slice(HOME.length)]
    return { src: url.slice(HOME.length), width, height, alt }
  }
  if (!url.startsWith(`${BOARD}/`) || !/\.(jpg|png|webp)$/.test(url) || /\/(kit\/|even-)/.test(url)) return
  const file = url.slice(BOARD.length + 1).replace(/^(light\/.+)\.png$/, "$1.webp")
  if (!sizes[file]) throw new Error(`lib/prism/pictures.ts has no size for ${url}.`)
  const [width, height] = sizes[file]
  return { src: `${BOARD}/${file}`, width, height, alt, sheet: sheets[file] }
}

const links = /\[([^\]]+)\]\(([^)\s]+)\)/g
const isDay = /^(day|light|by day)$/i
const isNight = /^(night|dark|by night)$/i

export function scenesIn(text: string, name: string): Scene[] {
  const scenes: Scene[] = []
  for (const [, label, url] of text.matchAll(links)) {
    const picture = pictureAt(url, isDay.test(label) || isNight.test(label) ? `${name}, by ${isDay.test(label) ? "day" : "night"}` : label)
    if (!picture) continue
    const last = scenes.at(-1)
    if (!picture.sheet && isNight.test(label) && last && !last.night) last.night = picture
    else scenes.push({ day: picture })
  }
  return scenes
}
