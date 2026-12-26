import type { Effect, Sky } from './watchScenes'

// The cartographic projection is 1200 × 720 with overscan for pan/zoom. Paint
// weather behind the network, never into the live line or annotation canvas.
type Ctx = CanvasRenderingContext2D
const mod = (x: number, n: number) => ((x % n) + n) % n
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const seeds = Array.from({ length: 460 }, (_, i) => ({
  x: (i * 137.13 + i * i * 0.1321) % 1580,
  y: (i * 73.15 + i * i * 0.034) % 1100,
  d: 0.62 + ((i * 4141) % 100) * 0.009,
  p: i * 7.734,
}))

// All gradients fade to the same hue with zero alpha, avoiding dark fringes
// on pale haze and preserving the terrain's landmarks.
function light(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  opacity: number,
  angle = 0
) {
  ctx.save()
  ctx.translate(x, y)
  if (angle) ctx.rotate(angle)
  ctx.scale(w, h)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color + '00')
  ctx.globalAlpha = opacity
  ctx.fillStyle = g
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}
function precipitation(ctx: Ctx, kind: Effect, t: number, drift: number, wind: number) {
  const storm = kind === 'deluge' || kind === 'squall'
  const band = kind === 'front'
  const snow = kind === 'flurries'
  const count = storm ? 450 : band ? 240 : snow ? 230 : kind === 'drizzle' ? 160 : 250
  const speed = snow ? 48 : storm ? 480 : 335
  ctx.lineCap = 'round'
  for (let j = 0; j < 2; j++) {
    ctx.strokeStyle = snow ? '#f3faff' : '#c6edff'
    ctx.globalAlpha = (snow ? 0.55 : storm ? 0.3 : 0.23) + j * 0.12
    ctx.lineWidth = snow ? 1.75 + j : 1.05 + j * 0.55
    ctx.beginPath()
    for (let k = j; k < count; k += 2) {
      const s = seeds[k],
        d = s.d
      const x = band
        ? 640 + mod(s.x + drift * 5 * d, 720)
        : -190 + mod(s.x + drift * (snow ? 6 : 13) * d + (snow ? 8 * Math.cos(t + s.p) : 0), 1580)
      const y = -185 + mod(s.y + t * (speed + s.x * 0.012) * d, 1100)
      const length = (snow ? 1.6 : storm ? 16 : 10) * d
      ctx.moveTo(x, y)
      ctx.lineTo(x + (snow ? 2.2 : length * 0.028) * wind * 0.75, y + length)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function air(ctx: Ctx, t: number, drift: number, sky: Sky) {
  const kind = sky.effect,
    sand = kind === 'wall' || kind === 'dust'
  const cloud = kind === 'front' || kind === 'sunrise'
  const fog = kind === 'mist' || kind === 'fog'
  const strength = kind === 'dust' ? 0.14 : kind === 'wall' ? 0.165 : cloud ? 0.18 : fog ? 0.24 : 0.1
  for (let i = 0; i < 12; i++) {
    const s = seeds[i * 7]
    let x = mod(s.x + drift * (sand ? 5 : 2.5) * s.d, 2420) - 610
    let y = s.y * 0.82 - 95 + Math.cos(t * 0.14 + s.p) * 21
    let tilt = -0.1
    if (kind === 'wall') {
      y = s.y * 0.85 - 70
      tilt = 0.23
    }
    if (kind === 'front') {
      x = 938 + Math.sin(s.p + drift * 0.022) * 219
      tilt = 0.57
    }
    if (fog) {
      y = 270 + 148 * Math.sin(s.p + x * 0.0047) + i * 19
      tilt = 0.075 * Math.sin(s.p)
    }
    light(ctx, x, y, (sand ? 505 : 402) * s.d, (fog ? 58 : sand ? 112 : 137) * s.d, sky.light, strength, tilt)
  }
  if (sand) {
    ctx.beginPath()
    for (let i = 0; i < (kind === 'wall' ? 265 : 150); i++) {
      const s = seeds[i]
      const x = mod(s.x + drift * 16 * s.d, 1580) - 190,
        y = s.y - 170 + Math.sin(0.8 * t + s.p) * 15
      ctx.moveTo(x, y)
      ctx.lineTo(x + s.d * 10, y + Math.cos(t * 0.8 + s.p) * 2)
    }
    ctx.lineWidth = 1.6
    ctx.strokeStyle = '#ffd4906b'
    ctx.stroke()
  }
}
function furnace(ctx: Ctx, t: number, drift: number, lit: boolean) {
  const baseX = 1016,
    baseY = 550
  // A disconnected furnace retains a dull thermal glow, with no new sparks.
  if (!lit) {
    light(ctx, baseX, baseY, 190, 125, '#f06d28', 0.2)
    return
  }
  light(ctx, baseX, baseY, 273, 175, '#ff731f', 0.26 + 0.025 * Math.sin(t + baseX))
  for (let j = 0; j < 48; j++) {
    const s = seeds[j]
    const q = mod(t * 0.22 + s.p, 1)
    const x = baseX + Math.sin(s.p) * 63 + q * 61 + Math.sin(s.p * 7 + drift * 0.12) * q * 26
    const y = baseY - 175 * s.d * q
    ctx.globalAlpha = 0.8 * (1 - q)
    ctx.fillStyle = j % 2 ? '#ffe192' : '#ff8a41'
    ctx.fillRect(x, y, 2, 3 * s.d)
  }
  ctx.globalAlpha = 1
}
// Soft-edged, travelling ridges distinguish a dense wall from ordinary blowing sand.
function sandFront(ctx: Ctx, t: number, drift: number) {
  const x = 300 + Math.sin(t * 0.091) * 166
  const front = ctx.createLinearGradient(-180, 0, x + 114, 0)
  front.addColorStop(0, '#49261870')
  front.addColorStop(0.79, '#dd8c3791')
  front.addColorStop(1, '#e9a55000')
  ctx.fillStyle = front
  ctx.fillRect(-180, -160, x + 300, 1040)
  for (let j = 0; j < 22; j++) {
    const y = j * 55 - 204 + Math.cos(j + t * 0.19) * 25
    const cx = x + Math.sin(j * 5 + 0.4 * t) * 48 + Math.sin(j * 0.94 + 0.1 * t) * 81
    light(ctx, cx, y, 206, 125, j % 3 ? '#fbb769' : '#703914', 0.25, -0.25)
    light(ctx, cx - 132, y, 173, 64, '#864027', 0.21)
  }
  ctx.lineWidth = 1.65
  for (let j = 0; j < 34; j++) {
    const s = seeds[j]
    const y = s.y - 150,
      start = mod(s.x + drift * 6, 850) - 440
    ctx.strokeStyle = '#f9bd7945'
    ctx.beginPath()
    ctx.moveTo(start, y)
    ctx.bezierCurveTo(start + 104, y - 13, start + 149, y + 4, start + 235 * s.d, y - 24)
    ctx.stroke()
  }
}
function glints(ctx: Ctx, t: number, kind: Effect) {
  const moon = kind === 'sea'
  const x = moon ? 913 : kind === 'dawn' ? 736 : 556
  light(ctx, x, moon ? 380 : 415, 204, 630, moon ? '#70bbff' : '#ffc577', 0.11)
  ctx.strokeStyle = moon ? '#cff6ff62' : '#ffdb974d'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (let i = 0; i < 90; i++) {
    const s = seeds[i]
    const v = mod(s.p, 1)
    const cx = x + Math.sin(s.p * 24) * (180 * v + 20) + Math.sin(t * 0.9 + s.p) * 7
    const cy = 74 + 737 * v + Math.sin(s.p + t * 1.7) * 2
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + 11 * s.d, cy + 0.7)
  }
  ctx.stroke()
}

// Visual time advances independently of the seekable sun position. Fast
// forwarding the solver should never make rain or particles strobe.
export function paintWeather(
  ctx: Ctx,
  sky: Sky,
  minutes: number,
  wind: number,
  t: number,
  drift: number,
  lit: boolean
) {
  const kind = sky.effect
  ctx.clearRect(-180, -160, 1560, 1040)
  const day = clamp((minutes - 305) / 90) * clamp((1165 - minutes) / 100)
  const dusk = kind === 'glow' || kind === 'twilight'
  const morning = kind === 'sunrise' || kind === 'dawn' || kind === 'mist'
  const lightX = morning ? 1160 - (minutes - 310) * 1.45 : dusk ? 60 + (minutes - 1060) * 1.6 : 747
  const sweep = morning || dusk
  const gradient = ctx.createLinearGradient(95, -122, 155, 867)
  gradient.addColorStop(0, sky.tint + 'aa')
  gradient.addColorStop(0.54, sky.tint + '20')
  gradient.addColorStop(1, sky.tint + '58')
  ctx.fillStyle = gradient
  ctx.fillRect(-180, -160, 1560, 1040)
  light(
    ctx,
    lightX,
    36,
    sweep ? 1080 : 854,
    sweep ? 693 : 426,
    sky.light,
    sweep ? 0.25 + day * 0.22 : 0.14 + day * 0.09
  )
  if (sweep) {
    light(ctx, morning ? 820 : 200, 90, 418, 358, sky.light, 0.17)
    const direction = morning ? -1 : 1
    for (let j = 0; j < 4; j++) {
      const x = lightX + direction * (205 + j * 132) + Math.cos(t * 0.075 + j) * 30
      light(ctx, x, -32, 142 + j * 15, 1090, sky.light, 0.075, -direction * (0.4 + j * 0.12))
    }
  }
  if (
    [
      'mist',
      'fog',
      'haze',
      'front',
      'wall',
      'dust',
      'sunrise',
      'deluge',
      'squall',
      'drizzle',
      'ice',
    ].includes(kind)
  )
    air(ctx, t, drift, sky)
  if (['deluge', 'squall', 'drizzle', 'showers', 'front', 'flurries'].includes(kind))
    precipitation(ctx, kind, t, drift, wind)
  if (kind === 'embers') furnace(ctx, t, drift, lit)
  if (kind === 'wall') sandFront(ctx, t, drift)
  if (kind === 'ice') {
    for (let j = 0; j < 12; j++) {
      const wave = j * 0.32 + t * 0.17
      light(
        ctx,
        132 + j * 82,
        33 + 50 * Math.sin(wave),
        68,
        218,
        '#73f2de',
        0.12 + 0.045 * Math.cos(wave),
        0.22
      )
    }
  }
  if (kind === 'sea' || kind === 'dawn' || kind === 'twilight') glints(ctx, t, kind)
  if (kind === 'showers' || kind === 'glow' || kind === 'twilight') {
    for (const [x, y] of [
      [370, 315],
      [995, 477],
      [870, 215],
    ])
      light(ctx, x, y, 198, 156, sky.light, 0.16 + 0.03 * Math.cos(x + t * 0.38))
  }
  // Vignette falls outside the control space. Edges fade out to meet the base image on narrow screens.
  const shade = ctx.createRadialGradient(600, 350, 205, 600, 350, 846)
  shade.addColorStop(0, '#07152500')
  shade.addColorStop(1, '#04152170')
  ctx.fillStyle = shade
  ctx.fillRect(-180, -160, 1560, 1040)
}
