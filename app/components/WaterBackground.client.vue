<script setup lang="ts">
// Ambient water behind the page: a slow, gentle surface with soft light
// catching the swell. A tiny fragment shader on a half-resolution canvas, so
// it costs almost nothing and upscales smoothly. It lives on <body>, outside
// #__nuxt, so the theme-switch ripple can snapshot it separately.

// Mirrors the page tokens in main.css (--page for each theme)
const PALETTE = {
  light: { base: [0.812, 0.898, 0.984], deep: [0.62, 0.77, 0.9], glint: [1, 1, 1], amt: 0.5 },
  dark: { base: [0.039, 0.122, 0.122], deep: [0.012, 0.05, 0.055], glint: [0.3, 0.62, 0.6], amt: 0.34 },
} as const

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform vec3 uBase;
uniform vec3 uDeep;
uniform vec3 uGlint;
uniform float uAmt;

// two layers of domain warp make the swell wander instead of scrolling
float field(vec2 p) {
  float t = uT;
  p += 0.55 * vec2(sin(p.y * 1.3 + t * 0.35), cos(p.x * 1.1 - t * 0.30));
  p += 0.30 * vec2(sin(p.y * 2.7 - t * 0.50 + 1.7), cos(p.x * 2.3 + t * 0.45));
  return sin(p.x * 2.6 + t * 0.55) * 0.5
       + sin(p.y * 3.1 - t * 0.48) * 0.3
       + sin((p.x - p.y) * 2.2 + t * 0.40) * 0.2;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y * 2.0;
  float e = 0.01;
  float c = field(uv);
  vec2 g = vec2(field(uv + vec2(e, 0.0)) - c, field(uv + vec2(0.0, e)) - c) / e;
  vec3 n = normalize(vec3(-g * 0.085, 1.0));
  vec3 L = normalize(vec3(-0.45, 0.55, 0.70));

  float sh = clamp((dot(n, L) - 0.70) * 3.4, -1.0, 1.0);
  vec3 col = mix(uBase, uDeep, clamp(-sh, 0.0, 1.0) * 0.85);

  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 34.0);
  col += uGlint * (spec * uAmt + clamp(sh, 0.0, 1.0) * 0.10);
  gl_FragColor = vec4(col, 1.0);
}
`

onMounted(() => {
  const cv = document.createElement('canvas')
  cv.className = 'water-bg'
  cv.setAttribute('aria-hidden', 'true')
  cv.style.cssText = 'position:fixed;inset:0;z-index:0;width:100%;height:100%;display:block;pointer-events:none'
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true })
  if (!gl) return // no WebGL: the flat page colour is still there
  document.body.prepend(cv)

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('[water] shader:', gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const uRes = u('uRes'), uT = u('uT'), uBase = u('uBase'), uDeep = u('uDeep'), uGlint = u('uGlint'), uAmt = u('uAmt')

  const SCALE = 0.5 // render at half resolution; the swell is soft anyway
  function resize() {
    cv!.width = Math.max(2, Math.round(innerWidth * SCALE))
    cv!.height = Math.max(2, Math.round(innerHeight * SCALE))
    gl!.viewport(0, 0, cv!.width, cv!.height)
    gl!.uniform2f(uRes, cv!.width, cv!.height)
  }

  function setTheme() {
    const p = PALETTE[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light']
    gl!.uniform3fv(uBase, p.base)
    gl!.uniform3fv(uDeep, p.deep)
    gl!.uniform3fv(uGlint, p.glint)
    gl!.uniform1f(uAmt, p.amt)
  }

  function draw(seconds: number) {
    gl!.uniform1f(uT, seconds)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  resize()
  setTheme()

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf = 0
  let last = 0
  const t0 = performance.now()

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (now - last < 33) return // 30 fps is plenty for a slow swell
    last = now
    draw((now - t0) / 1000 + 12)
  }

  function start() {
    if (reduce || raf) return
    raf = requestAnimationFrame(frame)
  }

  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const onVisibility = () => (document.hidden ? stop() : start())
  const onResize = () => {
    resize()
    draw((performance.now() - t0) / 1000 + 12)
  }

  const themeWatch = new MutationObserver(() => {
    setTheme()
    draw((performance.now() - t0) / 1000 + 12)
  })

  draw(14) // first frame immediately (also the still frame for reduced motion)
  start()
  document.addEventListener('visibilitychange', onVisibility)
  addEventListener('resize', onResize)
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  onBeforeUnmount(() => {
    stop()
    cv.remove()
    document.removeEventListener('visibilitychange', onVisibility)
    removeEventListener('resize', onResize)
    themeWatch.disconnect()
  })
})
</script>

<template>
  <span hidden />
</template>
