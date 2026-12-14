// Original flat illustrations for "What is Custom Designe Workshop?", drawn as SVG in the site palette.
// Every element with class "ip" animates in on scroll (public js: landing.js), ordered by data-i.
import { raw } from 'hono/html'

const C = { cream: '#F2EEE6', paper: '#FFFFFF', bur: '#FF4F1A', deep: '#0B0B0F', ink: '#0B0B0F', org: '#3A4DFF', sage: '#9DBF8E', sand: '#E8D9BC', line: '#D9D2C5' }
const SKIN = ['#E0A97E', '#8D5A3B', '#C68863', '#F0C29B']
const HAIR = ['#2B1D16', '#1F1E1D', '#5A3825', '#2B1D16']

let n = 0
const part = (body) => `<g class="ip" data-i="${n++}">${body}</g>`

// A person from the hips up (or seated), facing slightly right. arm: 'down' | 'up' | 'point' | 'hold'.
function person({ x, y, s = 1, skin = 0, hair = 0, shirt = C.bur, arm = 'down', flip = false, hairStyle = 0 }) {
  const k = SKIN[skin], h = HAIR[hair]
  const arms = {
    down: `<path d="M-22 4 C-30 30 -28 52 -24 70" /><path d="M22 4 C30 30 28 52 24 70" />`,
    up: `<path d="M-22 4 C-30 30 -28 52 -24 70" /><path d="M22 6 C40 -10 46 -36 44 -58" />`,
    point: `<path d="M-22 4 C-30 30 -28 52 -24 70" /><path d="M22 6 C44 10 62 2 78 -10" />`,
    hold: `<path d="M-22 4 C-26 26 -10 40 6 42" /><path d="M22 4 C26 26 12 40 -2 42" />`,
  }[arm]
  const hands = { down: [[-24, 72], [24, 72]], up: [[-24, 72], [44, -60]], point: [[-24, 72], [80, -11]], hold: [[6, 42], [-2, 42]] }[arm]
  const hairPath = [
    `<path d="M-17 -40 C-18 -64 18 -66 18 -40 C12 -50 -4 -54 -17 -40Z" fill="${h}"/>`,
    `<path d="M-18 -38 C-22 -66 22 -68 19 -36 L19 -22 C14 -36 16 -46 0 -48 C-12 -48 -16 -40 -18 -22Z" fill="${h}"/>`,
    `<circle cx="0" cy="-62" r="10" fill="${h}"/><path d="M-17 -40 C-18 -62 18 -64 18 -40 C10 -50 -6 -52 -17 -40Z" fill="${h}"/>`,
  ][hairStyle]
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-26 0 C-26 -10 26 -10 26 0 L30 80 L-30 80Z" fill="${shirt}"/>
    <g fill="none" stroke="${shirt}" stroke-width="12" stroke-linecap="round">${arms}</g>
    ${hands.map(([hx, hy]) => `<circle cx="${hx}" cy="${hy}" r="6" fill="${k}"/>`).join('')}
    <rect x="-6" y="-18" width="12" height="14" rx="4" fill="${k}"/>
    <circle cx="0" cy="-36" r="17" fill="${k}"/>${hairPath}
  </g>`
}

const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0 C-30 -20 -34 -54 -20 -70 C-8 -50 -4 -30 0 0Z" fill="${C.sage}"/><path d="M0 0 C26 -26 34 -56 18 -78 C8 -54 2 -30 0 0Z" fill="#6F8A6B"/>
  <path d="M0 0 C-6 -30 0 -64 8 -84 C12 -60 8 -30 0 0Z" fill="${C.sage}"/><path d="M-16 0 H16 L12 30 H-12Z" fill="${C.org}"/></g>`
const note = (x, y, c, r = 0) => `<rect x="${x}" y="${y}" width="26" height="26" rx="2" fill="${c}" transform="rotate(${r} ${x + 13} ${y + 13})"/>`
const table = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="4" fill="${C.ink}"/><path d="M${x + 16} ${y + 12}v84M${x + w - 16} ${y + 12}v84" stroke="${C.ink}" stroke-width="8"/>`
const vase = (x, y, s = 1, fill = C.bur) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10 -60 C-10 -44 -22 -34 -22 -16 C-22 0 -14 0 -12 0 H12 C14 0 22 0 22 -16 C22 -34 10 -44 10 -60Z" fill="${fill}"/>`
const ground = `<ellipse cx="240" cy="330" rx="230" ry="16" fill="${C.line}" opacity=".5"/>`

function svg(title, body) {
  n = 0
  return raw(`<svg class="ill" viewBox="0 0 480 360" role="img" aria-label="${title}"><title>${title}</title>${body()}</svg>`)
}

export const ILLUSTRATIONS = {
  idea: svg('Two makers pinning sketches and sticky notes on a board', () => [
    part(ground),
    part(`<rect x="70" y="40" width="250" height="170" rx="10" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>`),
    part(`<path d="M110 150 C110 110 160 96 176 120 C190 140 150 160 176 178" fill="none" stroke="${C.bur}" stroke-width="4" stroke-linecap="round"/><circle cx="196" cy="96" r="22" fill="none" stroke="${C.org}" stroke-width="4"/><path d="M188 120h16M190 128h12" stroke="${C.org}" stroke-width="4"/>`),
    part(note(236, 64, C.sand, -6) + note(268, 70, C.sage, 4) + note(244, 104, C.org, 3) + note(276, 112, C.sand, -4) + note(250, 146, C.sage, -2)),
    part(`<path d="M86 196h70" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`),
    part(person({ x: 356, y: 210, shirt: C.bur, arm: 'point', flip: true, skin: 0, hair: 0, hairStyle: 1 })),
    part(person({ x: 170, y: 258, s: 0.95, shirt: C.ink, arm: 'up', skin: 1, hair: 1 })),
    part(plant(430, 300, 0.9)),
  ].join('')),
  design: svg('A designer shaping a 3D model on a large screen while a teammate takes notes on a tablet', () => [
    part(ground),
    part(`<rect x="60" y="50" width="270" height="170" rx="12" fill="${C.ink}"/><rect x="72" y="62" width="246" height="134" rx="6" fill="#2D2B2A"/><path d="M175 220h40l10 30h-60Z" fill="${C.ink}"/>`),
    part(`<g fill="none" stroke="${C.org}" stroke-width="2"><path d="M180 90 C180 100 168 108 168 122 C168 134 174 136 176 136 H214 C216 136 222 134 222 122 C222 108 210 100 210 90Z"/><path d="M186 92 C182 110 176 120 186 136M196 90 C192 110 188 122 196 136M204 92 C200 110 198 122 206 136M170 112 H220M168 124 H222"/></g>`),
    part(`<rect x="84" y="170" width="150" height="16" rx="8" fill="${C.cream}"/><circle cx="96" cy="178" r="4" fill="${C.org}"/><path d="M106 178h90" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/><rect x="240" y="170" width="64" height="16" rx="8" fill="${C.bur}"/>`),
    part(`<rect x="246" y="76" width="56" height="36" rx="4" fill="${C.sand}"/><rect x="246" y="118" width="56" height="36" rx="4" fill="${C.sage}"/>`),
    part(person({ x: 380, y: 236, shirt: C.org, arm: 'point', flip: true, skin: 2, hair: 2, hairStyle: 2 })),
    part(person({ x: 110, y: 270, s: 0.85, shirt: C.bur, arm: 'hold', skin: 3, hair: 0, hairStyle: 1 }) + `<rect x="96" y="290" width="34" height="24" rx="3" fill="${C.ink}" transform="rotate(-8 113 302)"/>`),
  ].join('')),
  make: svg('A 3D printer printing a vase next to a maker holding a finished print', () => [
    part(ground),
    part(table(40, 236, 290)),
    part(`<rect x="70" y="70" width="170" height="166" rx="8" fill="none" stroke="${C.ink}" stroke-width="10"/><rect x="66" y="64" width="178" height="18" rx="6" fill="${C.ink}"/><rect x="88" y="214" width="134" height="12" rx="3" fill="#3A3836"/>`),
    part(`<path d="M76 118H234" stroke="${C.ink}" stroke-width="6"/><rect x="138" y="106" width="30" height="26" rx="4" fill="${C.org}"/><path d="M153 132v10" stroke="${C.ink}" stroke-width="4"/>`),
    part(vase(155, 214, 0.85) + `<g stroke="${C.cream}" stroke-width="1.4" opacity=".55"><path d="M137 200H173M137 192H173M139 184H171M141 176H169"/></g>`),
    part(`<rect x="262" y="196" width="56" height="40" rx="4" fill="${C.sand}"/>` + vase(290, 196, 0.5, C.sage)),
    part(person({ x: 396, y: 226, shirt: C.ink, arm: 'hold', flip: true, skin: 1, hair: 1, hairStyle: 0 }) + vase(398, 276, 0.6, C.bur)),
    part(plant(30, 236, 0.7)),
  ].join('')),
  share: svg('Three makers around a table sharing a printed project and its PDF guide', () => [
    part(ground),
    part(person({ x: 120, y: 214, shirt: C.sage, arm: 'down', skin: 3, hair: 2, hairStyle: 1 })),
    part(person({ x: 240, y: 200, shirt: C.bur, arm: 'up', skin: 0, hair: 0, hairStyle: 2 })),
    part(person({ x: 360, y: 214, shirt: C.org, arm: 'down', flip: true, skin: 1, hair: 1 })),
    part(table(50, 250, 380)),
    part(vase(200, 250, 0.7) + `<rect x="250" y="226" width="40" height="24" rx="3" fill="${C.sand}"/>`),
    part(`<g transform="translate(330 70) rotate(8)"><rect width="74" height="96" rx="6" fill="${C.paper}" stroke="${C.ink}" stroke-width="3"/><rect x="10" y="12" width="30" height="14" rx="3" fill="${C.bur}"/><path d="M10 40h54M10 52h54M10 64h40M10 76h48" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/></g><text x="348" y="60" font-family="JetBrains Mono, monospace" font-size="13" fill="${C.bur}">PDF</text>`),
    part(`<path d="M70 60 l10 -18 l10 18 l-10 18Z" fill="${C.org}"/><circle cx="420" cy="196" r="7" fill="${C.sage}"/><path d="M60 140h26M73 127v26" stroke="${C.bur}" stroke-width="4" stroke-linecap="round"/>`),
  ].join('')),
}
