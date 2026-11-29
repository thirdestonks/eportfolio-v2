/**
 * Water ripple for the light/dark switch.
 *
 * Not a shape that reveals the new theme: a wave that actually passes through
 * the page.
 *
 *  1. A frozen copy of the page in the OLD theme is laid over the real page,
 *     which switches to the NEW theme underneath it.
 *  2. A ring-wave front spreads out of the toggle. The copy is erased inside
 *     the front, so the new theme floods in behind the wave.
 *  3. A full-screen layer with `backdrop-filter: url(#filter)` bends whatever is
 *     behind it with a displacement map shaped like a ripple wave packet (a
 *     steep crest at the front, trailing rings that die off inward). The map
 *     scales with the front, so the rings travel with it. The same layer adds
 *     glossy light and shadow from the wave's slope plus a bright foam line.
 *  4. The wave's energy decays as it travels, so the page ends perfectly calm.
 *
 * Browsers that can't bend the backdrop (no `backdrop-filter: url()`) still get
 * the flood with a soft edge. Callers skip this entirely for reduced motion.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'

export const RIPPLE_MS = 1900

const MAP_SIZE = 384 // the maps are smooth, so a small texture stretches fine
const HALF = 1.25 // map half-extent, in front-radius units (crest sits at 1.0)
const WAVES = 4.5 // crests across the wave packet
const LIGHT = [-0.7071, -0.7071] // light from the top-left

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Wave height at normalised radius rho: crest at the front, rings fading inward. */
function height(rho: number) {
  if (rho > 1.04) return 0
  const edge = 1 - smooth(0.985, 1.04, rho)
  const env = Math.exp(-2.6 * (1 - Math.min(rho, 1)))
  return env * edge * Math.cos(Math.PI * 2 * WAVES * (1 - rho))
}

interface Maps { disp: string, shade: string }
let maps: Maps | null = null

/**
 * Two small images, built once:
 *  - displacement: R/G hold the wave's radial slope (what bends the page)
 *  - shade: glossy highlight / shadow from the same slope, plus the foam line
 */
function buildMaps(): Maps {
  const cv = document.createElement('canvas')
  cv.width = cv.height = MAP_SIZE
  const ctx = cv.getContext('2d')!
  const disp = ctx.createImageData(MAP_SIZE, MAP_SIZE)
  const shade = ctx.createImageData(MAP_SIZE, MAP_SIZE)
  const norm = Math.PI * 2 * WAVES
  const e = 0.004

  for (let py = 0; py < MAP_SIZE; py++) {
    for (let px = 0; px < MAP_SIZE; px++) {
      const x = ((px + 0.5) / MAP_SIZE * 2 - 1) * HALF
      const y = ((py + 0.5) / MAP_SIZE * 2 - 1) * HALF
      const rho = Math.hypot(x, y)
      const cos = rho > 1e-4 ? x / rho : 0
      const sin = rho > 1e-4 ? y / rho : 0

      const h = height(rho)
      const d = Math.max(-1, Math.min(1, (height(rho + e) - height(rho - e)) / (2 * e) / norm))

      const i = (py * MAP_SIZE + px) * 4
      disp.data[i] = 128 + 127 * d * cos
      disp.data[i + 1] = 128 + 127 * d * sin
      disp.data[i + 2] = 128
      disp.data[i + 3] = 255

      // light from the top-left: slopes facing it brighten, the others darken
      const s = d * (cos * LIGHT[0]! + sin * LIGHT[1]!)
      const lit = Math.pow(Math.max(0, s), 1.3) * 0.5
      const glint = Math.pow(Math.max(0, h), 5) * 0.3
      const foam = Math.exp(-Math.pow((rho - 0.995) / 0.012, 2)) * 0.5
      const white = 1 - (1 - lit) * (1 - glint) * (1 - foam)
      const dark = Math.pow(Math.max(0, -s), 1.3) * 0.28

      const a = white + dark * (1 - white)
      if (a > 0.001) {
        shade.data[i] = (255 * white + 0 * dark * (1 - white)) / a
        shade.data[i + 1] = (255 * white + 24 * dark * (1 - white)) / a
        shade.data[i + 2] = (255 * white + 40 * dark * (1 - white)) / a
      }
      shade.data[i + 3] = a * 255
    }
  }

  ctx.putImageData(disp, 0, 0)
  const dispUrl = cv.toDataURL('image/png')
  ctx.clearRect(0, 0, MAP_SIZE, MAP_SIZE)
  ctx.putImageData(shade, 0, 0)
  return { disp: dispUrl, shade: cv.toDataURL('image/png') }
}

interface Filter {
  disp: SVGFEImageElement
  shade: SVGFEImageElement
  displace: SVGFEDisplacementMapElement
  gloss: SVGFEFuncAElement // fades the highlights/foam with the wave's energy
}
let filter: Filter | null = null

function setHref(el: Element, url: string) {
  el.setAttribute('href', url)
  el.setAttributeNS(XLINK_NS, 'href', url)
}

function ensureFilter(): Filter {
  if (filter) return filter
  maps ||= buildMaps()

  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none'
  svg.innerHTML = `
    <filter id="water-ripple" x="0" y="0" width="100%" height="100%"
            filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB">
      <feFlood flood-color="rgb(128,128,128)" flood-opacity="1" result="neutral"/>
      <feImage id="wr-disp" x="0" y="0" width="2" height="2" preserveAspectRatio="none" result="raw"/>
      <feMerge result="map"><feMergeNode in="neutral"/><feMergeNode in="raw"/></feMerge>
      <feDisplacementMap id="wr-scale" in="SourceGraphic" in2="map" scale="0"
                         xChannelSelector="R" yChannelSelector="G" result="bent"/>
      <feImage id="wr-shade" x="0" y="0" width="2" height="2" preserveAspectRatio="none" result="gloss"/>
      <feComponentTransfer in="gloss" result="gloss2"><feFuncA id="wr-gloss" type="linear" slope="0"/></feComponentTransfer>
      <feMerge><feMergeNode in="bent"/><feMergeNode in="gloss2"/></feMerge>
    </filter>`
  document.body.append(svg)

  const disp = svg.querySelector('#wr-disp') as SVGFEImageElement
  const shade = svg.querySelector('#wr-shade') as SVGFEImageElement
  setHref(disp, maps.disp)
  setHref(shade, maps.shade)
  filter = {
    disp,
    shade,
    displace: svg.querySelector('#wr-scale') as SVGFEDisplacementMapElement,
    gloss: svg.querySelector('#wr-gloss') as SVGFEFuncAElement,
  }
  return filter
}

const canBend = () =>
  typeof CSS !== 'undefined'
  && (CSS.supports('backdrop-filter', 'url(#water-ripple)') || CSS.supports('-webkit-backdrop-filter', 'url(#water-ripple)'))

let busy = false

/** Waits for every image in the copy to be decodable (cached, so this is fast). */
async function decodeAll(root: HTMLElement) {
  const pending = [...root.querySelectorAll('img')].map(img => img.decode().catch(() => {}))
  await Promise.race([Promise.all(pending), new Promise(r => setTimeout(r, 250))])
}

/**
 * Switch theme with the water ripple, spreading out of (ox, oy) in viewport px.
 * `flip` performs the actual theme change; it runs while the old look is covered.
 */
export async function waterRippleSwitch(ox: number, oy: number, flip: () => void): Promise<void> {
  const root = document.getElementById('__nuxt')
  if (busy) return
  if (!root) return flip()
  busy = true

  const oldTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

  // 1. frozen copy of the page, still in the old theme
  const frozen = document.createElement('div')
  frozen.className = 'ripple-old'
  frozen.dataset.theme = oldTheme
  frozen.setAttribute('aria-hidden', 'true')
  frozen.style.cssText
    = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:none;'
    // text inherits from here, so pin it to the OLD theme (body's colour is already the new one)
      + 'background:var(--page);color:var(--ink);font-family:var(--font-body)'

  // the ambient water lives outside #__nuxt, so copy its current frame in
  const water = document.querySelector<HTMLCanvasElement>('canvas.water-bg')
  if (water && water.width > 1) {
    const still = document.createElement('canvas')
    still.width = water.width
    still.height = water.height
    still.getContext('2d')!.drawImage(water, 0, 0)
    still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
    frozen.append(still)
  }

  const copy = root.cloneNode(true) as HTMLElement
  copy.removeAttribute('id')
  copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'))
  copy.querySelectorAll('img').forEach(img => (img.loading = 'eager'))
  copy.setAttribute('inert', '')
  copy.style.cssText = 'position:relative;z-index:1'
  frozen.append(copy)
  document.body.append(frozen)
  await decodeAll(copy)

  // 2. bend layer (only where the browser can do it)
  const bend = canBend()
  const fx = bend ? ensureFilter() : null
  let layer: HTMLDivElement | null = null
  if (bend) {
    layer = document.createElement('div')
    layer.setAttribute('aria-hidden', 'true')
    layer.style.cssText
      = 'position:fixed;inset:0;z-index:2147483001;pointer-events:none;opacity:0;'
        + 'backdrop-filter:url(#water-ripple);-webkit-backdrop-filter:url(#water-ripple)'
    document.body.append(layer)
  }

  // the real page switches underneath the frozen copy
  flip()

  const w = innerWidth
  const h = innerHeight
  const reach = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy))
  const finalRadius = reach * 1.3 // the front is past every corner well before the end
  const strength = Math.min(70, Math.max(30, w * 0.045)) // peak displacement, px
  const start = performance.now()

  await new Promise<void>((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      resolve()
    }
    // Backstop: browsers pause animation frames in a hidden tab. If the visitor
    // switches away mid-ripple, a timer still guarantees the frozen copy is removed.
    setTimeout(finish, RIPPLE_MS + 500)

    function frame(now: number) {
      if (done) return
      const t = Math.min(1, (now - start) / RIPPLE_MS)
      const radius = finalRadius * (1 - Math.pow(1 - t, 2.4)) // wave slows as it spends energy

      // erase the old look inside the front
      const mask = `radial-gradient(circle at ${ox}px ${oy}px, transparent ${radius.toFixed(1)}px, #000 ${(radius + 1.5).toFixed(1)}px)`
      frozen.style.maskImage = mask
      frozen.style.webkitMaskImage = mask

      if (fx) {
        // the wave packet scales with the front, so its crests travel with it
        const half = Math.max(2, radius * HALF)
        for (const el of [fx.disp, fx.shade]) {
          el.setAttribute('x', (ox - half).toFixed(1))
          el.setAttribute('y', (oy - half).toFixed(1))
          el.setAttribute('width', (half * 2).toFixed(1))
          el.setAttribute('height', (half * 2).toFixed(1))
        }
        // energy: kicks in at the impact, then decays until the page is calm
        const energy = smooth(0, 0.06, t) * Math.pow(1 - smooth(0.3, 1, t), 1.3)
        fx.displace.setAttribute('scale', (strength * energy).toFixed(2))

        // The glossy highlights and the foam used to stay at full strength until the
        // layer was removed, so they vanished in a single frame at the very end.
        // Now they fade out with the wave, and the whole bend layer eases away too
        // (a filtered backdrop is also slightly different from a plain one, so it
        // must not be switched off abruptly either).
        fx.gloss.setAttribute('slope', (smooth(0, 0.05, t) * (1 - smooth(0.5, 1, t))).toFixed(3))
        if (layer) layer.style.opacity = (smooth(0, 0.04, t) * (1 - smooth(0.75, 1, t))).toFixed(3)
      }

      if (t < 1) requestAnimationFrame(frame)
      else finish()
    }
    requestAnimationFrame(frame)
  })

  fx?.displace.setAttribute('scale', '0')
  fx?.gloss.setAttribute('slope', '0')
  layer?.remove()
  frozen.remove()
  busy = false
}
