import { ICON_PATHS, type IconName } from '../icons'
import { content, NOW_STATUS_COLORS } from '../content'

export const BOARD_W = 760
export const BOARD_H = 480
export const BOARD_TEX_W = 1824
export const BOARD_UI_FONT = '"Nunito", "Trebuchet MS", system-ui, sans-serif'
const BOLD = 700
const SEMI = 600
export const BOARD_FONTS = [`${BOLD} 40px ${BOARD_UI_FONT}`, `${SEMI} 40px ${BOARD_UI_FONT}`]

const C = {
  surface: '#F8F9FB', ink: '#27303F', blue: '#2A5BD7', indigo: '#4A44C8', red: '#B8344A', pink: '#E8588A',
  yellow: '#F4B93E', highlight: '#F9E2A0', line: '#D9D4E6', box: '#8B87A8', green: '#2FA36B', target: '#D6334F', tile: '#E6DCF9',
}
const PILLS = ['#E3D6F8', '#D3E2FB', '#CDEFDF', '#F8D3E1']
const ROW_TOP = [84, 202, 320]
const SIZE = { heading: 46, number: 40, title: 26, desc: 15, descMin: 13, note: 18, tagline: 18, focusLabel: 14, badge: 13, small: 14 }
const ROW_ART: { tile: IconName[]; art: IconName }[] = [
  { tile: ['document'], art: 'bookOpen' },
  { tile: ['barChart', 'leaf'], art: 'trendUp' },
  { tile: ['home'], art: 'room' },
]
const ART_X = 724
const ART_SIZE = 32
const SWIRL = 'M2 26C14 32 32 24 36 12C39 4 28 2 26 10C24 18 38 22 54 8'
const TICKS = 'M2 16L13 5M9 30L24 24'
const STAR = 'M0-7Q0 0 7 0Q0 0 0 7Q0 0-7 0Q0 0 0-7z'

export type Prim =
  | { k: 'text'; x: number; y: number; text: string; size: number; font: string; weight: number; color: string; align?: 'center'; rot?: number }
  | { k: 'rect'; x: number; y: number; w: number; h: number; r: number; fill?: string; stroke?: string; lw?: number; rot?: number }
  | { k: 'path'; d: string; x: number; y: number; s: number; stroke?: string; fill?: string; lw?: number }

type Measure = (font: string, text: string) => number

function icon(out: Prim[], name: IconName, cx: number, cy: number, size: number, color: string, lw = 1.8) {
  const s = size / 24
  for (const d of ICON_PATHS[name]) out.push({ k: 'path', d, x: cx - size / 2, y: cy - size / 2, s, stroke: color, lw: lw / s })
}

function wrap(measure: Measure, font: string, text: string, maxW: number, maxLines: number): string[] {
  const lines: string[] = []
  let cur = ''
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && measure(font, next) > maxW) { lines.push(cur); cur = w } else cur = next
  }
  if (cur) lines.push(cur)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = `${kept[maxLines - 1]}…`
    return kept
  }
  return lines
}

export function layoutBoard(measure: Measure): Prim[] {
  const { heading, note, tagline, projects } = content.now
  const out: Prim[] = []
  const U = BOARD_UI_FONT
  const f = (px: number, weight: number) => `${weight} ${px}px ${U}`
  const text = (x: number, y: number, t: string, size: number, weight: number, color: string, extra: { align?: 'center'; rot?: number } = {}) =>
    out.push({ k: 'text', x, y, text: t, size, font: U, weight, color, align: extra.align, rot: extra.rot })
  const fitSize = (size: number, weight: number, t: string, maxW: number, min: number) => {
    let px = size
    while (px > min && measure(f(px, weight), t) > maxW) px -= 1
    return px
  }
  const star = (x: number, y: number, s: number) => out.push({ k: 'path', d: STAR, x, y, s, fill: C.yellow })

  if (heading.trim()) {
    const w = measure(f(SIZE.heading, BOLD), heading)
    text(34, 38, heading, SIZE.heading, BOLD, C.blue)
    out.push({ k: 'path', d: `M2 9C${w * 0.25} 2 ${w * 0.6} 1 ${w + 10} 6`, x: 30, y: 62, s: 1, stroke: C.yellow, lw: 5 })
    out.push({ k: 'path', d: TICKS, x: 34 + w + 12, y: 8, s: 1, stroke: C.yellow, lw: 3 })
  }
  const noteLines = note.split('/').map((l) => l.trim()).filter(Boolean)
  noteLines.forEach((l, i) => text(440, 28 + i * 26, l, SIZE.note, SEMI, C.indigo, { rot: -3 }))
  if (noteLines.length) {
    const last = noteLines[noteLines.length - 1]
    icon(out, 'heart', 440 + measure(f(SIZE.note, SEMI), last) + 18, 28 + (noteLines.length - 1) * 26, 18, C.pink, 2)
  }
  icon(out, 'rocket', 704, 42, 60, C.blue, 1.8)
  star(664, 14, 0.9); star(742, 20, 1); star(738, 70, 0.8)

  projects.forEach((p, i) => {
    const t = ROW_TOP[i]
    const art = ROW_ART[i % ROW_ART.length]
    const focus = p.focus ?? []
    if (i > 0) out.push({ k: 'path', d: 'M24 0H736', x: 0, y: t - 1, s: 1, stroke: C.line, lw: 2 })
    text(34, t + 22, p.number, SIZE.number, BOLD, C.blue)
    const stat = NOW_STATUS_COLORS[p.status] ?? { bg: C.tile, ink: C.ink }
    const bw = measure(f(SIZE.badge, SEMI), p.status) + 14
    const bx = 26 + bw / 2
    const by = t + 88
    out.push({ k: 'rect', x: bx - bw / 2, y: by - 11, w: bw, h: 22, r: 7, fill: stat.bg, rot: -8 })
    text(bx, by, p.status, SIZE.badge, SEMI, stat.ink, { align: 'center', rot: -8 })
    star(104, t + 14, 0.6)

    out.push({ k: 'rect', x: 112, y: t + 14, w: 56, h: 56, r: 14, fill: C.tile })
    if (art.tile.length === 1) icon(out, art.tile[0], 140, t + 42, 34, C.indigo)
    else { icon(out, art.tile[0], 138, t + 46, 32, C.indigo); icon(out, art.tile[1], 156, t + 26, 20, C.green, 2) }

    text(182, t + 20, p.title, fitSize(SIZE.title, BOLD, p.title, 318, 18), BOLD, C.ink)
    const descW = focus.length ? 318 : 500
    let descPx = SIZE.desc
    while (descPx > SIZE.descMin && wrap(measure, f(descPx, SEMI), p.description, descW, 9).length > 2) descPx -= 1
    wrap(measure, f(descPx, SEMI), p.description, descW, 2).forEach((l, n) => text(182, t + 46 + n * 18, l, descPx, SEMI, C.ink))
    let x = 182
    p.tags.forEach((tag, n) => {
      const w = measure(f(SIZE.small, SEMI), tag) + 18
      out.push({ k: 'rect', x, y: t + 80, w, h: 22, r: 11, fill: PILLS[n % PILLS.length] })
      text(x + w / 2, t + 91, tag, SIZE.small, SEMI, C.ink, { align: 'center' })
      x += w + 6
    })

    let artY = t + 62
    if (focus.length) {
      out.push({ k: 'path', d: 'M516 0V102', x: 0, y: t + 8, s: 1, stroke: C.line, lw: 2 })
      icon(out, 'target', 536, t + 19, 22, C.target)
      const lw = measure(f(SIZE.focusLabel, SEMI), 'Current Focus')
      out.push({ k: 'rect', x: 552, y: t + 8, w: lw + 16, h: 22, r: 5, fill: C.highlight, rot: -2 })
      text(560, t + 19, 'Current Focus', SIZE.focusLabel, SEMI, C.ink)
      const rows = focus.map((it, n) => {
        const px = fitSize(SIZE.small, SEMI, it.text, 196, 12)
        return { it, px, y: t + 44 + n * 19, right: 550 + measure(f(px, SEMI), it.text) }
      })
      rows.forEach(({ it, px, y }) => {
        out.push({ k: 'rect', x: 526, y: y - 7, w: 14, h: 14, r: 3, stroke: it.done ? C.green : C.box, lw: 1.8 })
        if (it.done) icon(out, 'check', 533, y, 10, C.green, 2.4)
        text(550, y, it.text, px, SEMI, C.ink)
      })
      const clear = (cy: number) => rows.every((r) => r.right < ART_X - ART_SIZE / 2 - 4 || Math.abs(r.y - cy) > ART_SIZE / 2 + 9)
      artY = [t + 62, t + 98, t + 28].find(clear) ?? artY
    }
    icon(out, art.art, ART_X, artY, ART_SIZE, C.blue, 1.6)
    star(742, t + 40, 0.7)
  })

  if (tagline.trim()) {
    const w = measure(f(SIZE.tagline, SEMI), tagline)
    text(34, 458, tagline, SIZE.tagline, SEMI, C.red)
    out.push({ k: 'path', d: `M2 4C${w * 0.3} 0 ${w * 0.7} 0 ${w} 3`, x: 32, y: 469, s: 1, stroke: C.yellow, lw: 3 })
    icon(out, 'heart', 34 + w + 22, 456, 20, C.pink, 2)
  }
  out.push({ k: 'path', d: SWIRL, x: 690, y: 442, s: 1, stroke: C.yellow, lw: 3 })
  return out
}

export function drawBoard(cv: HTMLCanvasElement, withContent = true) {
  const c = cv.getContext('2d')
  if (!c) return
  const s = cv.width / BOARD_W
  c.setTransform(s, 0, 0, s, 0, 0)
  c.fillStyle = C.surface
  c.fillRect(0, 0, BOARD_W, BOARD_H)
  if (!withContent) return
  c.textBaseline = 'middle'
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const measure: Measure = (font, text) => { c.font = font; return c.measureText(text).width }
  for (const p of layoutBoard(measure)) {
    c.save()
    if (p.k === 'text') {
      c.translate(p.x, p.y)
      if (p.rot) c.rotate((p.rot * Math.PI) / 180)
      c.font = `${p.weight} ${p.size}px ${p.font}`
      c.fillStyle = p.color
      c.textAlign = p.align ?? 'left'
      c.fillText(p.text, 0, 0)
    } else if (p.k === 'rect') {
      c.translate(p.x + p.w / 2, p.y + p.h / 2)
      if (p.rot) c.rotate((p.rot * Math.PI) / 180)
      c.beginPath()
      c.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, p.r)
      if (p.fill) { c.fillStyle = p.fill; c.fill() }
      if (p.stroke) { c.strokeStyle = p.stroke; c.lineWidth = p.lw ?? 2; c.stroke() }
    } else {
      c.translate(p.x, p.y)
      c.scale(p.s, p.s)
      const path = new Path2D(p.d)
      if (p.fill) { c.fillStyle = p.fill; c.fill(path) }
      if (p.stroke) { c.strokeStyle = p.stroke; c.lineWidth = p.lw ?? 2; c.stroke(path) }
    }
    c.restore()
  }
}
