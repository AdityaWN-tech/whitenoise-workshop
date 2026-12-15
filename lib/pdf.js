import PDFDocument from 'pdfkit'
import { paras, safeUrl } from './util.js'

const ORANGE = '#D0311E'
const pad = (n) => String(n).padStart(2, '0')
// The built-in PDF fonts only cover Latin-1, so map common symbols and drop what they can't draw.
const latin = (t) => String(t ?? '').replace(/[→⟶]/g, '->').replace(/[←]/g, '<-').replace(/[^\x00-\xFF‘’“”–—•…€]/g, '')

async function loadImages(urls) {
  const out = new Map()
  await Promise.all([...new Set(urls.filter(Boolean))].map(async (u) => {
    try {
      const r = await fetch(u)
      // pdfkit embeds JPEG and PNG only; other formats are left out of the PDF.
      if (r.ok && /image\/(jpeg|png)/.test(r.headers.get('content-type') ?? '')) out.set(u, Buffer.from(await r.arrayBuffer()))
    } catch { /* a missing picture must not break the whole guide */ }
  }))
  return out
}

// Same sections, same order, same data as the episode page (lib/views.js episodePage).
export async function buildPdf(ep) {
  const imgs = await loadImages([ep.thumbnail_url, ...ep.tools.map((t) => t.image_url), ...ep.steps.map((s) => s.image_url)])
  const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: `EP.${pad(ep.number)} ${ep.title}`, Author: 'WhiteNoise' } })
  const chunks = []
  doc.on('data', (c) => chunks.push(c))
  const done = new Promise((res) => doc.on('end', res))
  const W = doc.page.width - 100

  const room = (h) => { if (doc.y + h > doc.page.height - 60) doc.addPage() }
  const h2 = (t) => { room(80); doc.moveDown(1).font('Helvetica-Bold').fontSize(17).fillColor(ORANGE).text(t).moveDown(0.4) }
  const h3 = (t) => { room(50); doc.moveDown(0.5).font('Helvetica-Bold').fontSize(12.5).fillColor('#111').text(latin(t)) }
  const body = (t) => paras(latin(t)).forEach((p) => doc.font('Helvetica').fontSize(10.5).fillColor('#333').text(p, { lineGap: 2 }).moveDown(0.5))
  const link = (label, url) => safeUrl(url) && doc.font('Helvetica').fontSize(10).fillColor(ORANGE).text(`${label}: ${url}`, { link: url, underline: true }).moveDown(0.3)
  const image = (u) => { const b = imgs.get(u); if (!b) return; room(250); doc.image(b, { fit: [W, 240], align: 'center' }); doc.moveDown(0.6) }

  doc.font('Helvetica-Bold').fontSize(9).fillColor(ORANGE).text('WHITENOISE · CUSTOM DESIGN WORKSHOP', { characterSpacing: 1.5 })
  doc.moveDown(0.6).font('Helvetica-Bold').fontSize(26).fillColor('#111').text(latin(`EP.${pad(ep.number)} ${ep.title}`))
  doc.moveDown(0.4)
  body(ep.summary)
  link('Watch the episode', ep.video_url)
  image(ep.thumbnail_url)

  h2('Project overview')
  body(ep.overview)

  h2('Tools & software')
  for (const t of ep.tools) {
    h3(t.name)
    link('Link', t.url)
    body(t.description)
    if (t.usage) body(`What I made with it: ${t.usage}`)
    image(t.image_url)
  }

  h2('Process: from idea to build')
  ep.steps.forEach((s, i) => { h3(`${pad(i + 1)}. ${s.title}`); body(s.body); image(s.image_url) })

  h2('Resources, prompts & references')
  for (const r of ep.resources) {
    h3(`${r.title} (${r.kind})`)
    if (r.kind === 'prompt') doc.font('Courier').fontSize(9.5).fillColor('#222').text(latin(r.body), { lineGap: 1.5 }).moveDown(0.5)
    else body(r.body)
    link('Link', r.url)
  }

  doc.end()
  await done
  return Buffer.concat(chunks)
}
