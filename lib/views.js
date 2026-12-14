import { html, raw } from 'hono/html'
import { paras, safeUrl } from './util.js'

const pad = (n) => String(n).padStart(2, '0')
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const P = (text) => paras(text).map((p) => html`<p>${p}</p>`)
const ext = (url, label) => (safeUrl(url) ? html`<a class="link" href="${safeUrl(url)}" target="_blank" rel="noopener">${label} ↗</a>` : '')

const logo = html`<a href="/" class="logo" aria-label="WhiteNoise home">
  <svg width="30" height="22" viewBox="0 0 30 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M1 11h4l3-8 4 16 4-12 3 8 2-4h8"/></svg>WhiteNoise</a>`

export function layout({ title, body, access = false, intro = false }) {
  return html`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · WhiteNoise Custom Design Workshop</title>
<meta name="description" content="WhiteNoise Custom Design Workshop: turn everyday problems into real products with AI, CAD and 3D printing.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@1,125,800;1,125,900&family=Onest:wght@400;500;700&family=Tektur:wght@800&family=Shantell+Sans:wght@500&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head><body>
${intro ? html`<div class="loader" aria-hidden="true"><span class="loader-num">000</span><span class="loader-note">warming up the printer…</span></div>` : ''}
<a class="skip" href="#main">Skip to content</a>
<header class="nav wrap">
  ${logo}
  ${access
    ? html`<details class="menu"><summary aria-label="Menu">Menu</summary>
      <nav aria-label="Main"><a href="/">Home</a><a href="/#episodes">Episodes</a><a href="/resources">Resources</a><a href="/tools">Tools</a><a href="/#about">About</a></nav></details>
      <a class="btn" href="/#latest">Join Workshop →</a>`
    : html`<a class="btn" href="/access">Get Access →</a>`}
</header>
<main id="main">${body}</main>
<footer class="foot wrap">
  ${logo}
  <p>Custom Design Workshop: from daily problem to real product.</p>
  ${access ? html`<form method="post" action="/leave"><button class="textbtn">Not you? Change email</button></form>` : ''}
</footer>
</body></html>`
}

export const accessPage = ({ error, email = '', next = '/' }) => html`
<section class="gate wrap">
  <div class="gate-copy rise">
    <p class="kicker">/// WhiteNoise presents</p>
    <h1 class="display">Custom<br>Design<br>Workshop <span class="slashes">/////</span></h1>
    <p class="lead">A free hands-on series where we turn everyday problems into real products using AI, 3D design, CAD and 3D printing.</p>
    <form class="gate-form" method="post" action="/access" novalidate>
      <input type="hidden" name="next" value="${next}">
      <label for="email">Your email</label>
      <div class="row">
        <input id="email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${email}" aria-describedby="email-help${error ? ' email-error' : ''}" ${error ? raw('aria-invalid="true"') : ''}>
        <button class="btn btn-lg" type="submit">Get Access →</button>
      </div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${error ? html`<p id="email-error" class="error" role="alert">${error}</p>` : ''}
      <p id="email-help" class="muted small">Already joined? Enter the same email to come straight back in.</p>
    </form>
  </div>
  <figure class="gate-art rise d2">
    <img src="/img/organiser.jpg" alt="3D-printed modular desk organiser from Episode 01" width="1400" height="700">
    <span class="note note-a">every episode = one real product</span>
  </figure>
</section>`

const marquee = (text) => html`<div class="marquee" aria-hidden="true"><div>${Array(8).fill(html`<span>${text} ✦</span>`)}</div></div>`

const card = (e, latest) => html`
<a class="ep-card" href="/episodes/${e.slug}">
  ${e.thumbnail_url ? html`<img src="${e.thumbnail_url}" alt="" loading="lazy">` : html`<div class="ep-ph">EP.${pad(e.number)}</div>`}
  <span class="tag">EP.${pad(e.number)}${latest ? ' · Latest' : ''}</span>
  <div class="ep-body"><h3>${e.title}</h3><p>${e.summary}</p><span class="muted small">${fmtDate(e.published_at)}</span></div>
</a>`

// Scroll story: the Episode 01 modules float apart with labels, then click onto the base (public/app.js drives --in, --t, --r).
const MODULES = [
  // name, label, note, width %, exploded x/y/rotation, assembled x/y (stage %)
  ['dock', 'Phone dock', 'stands your phone upright', 15, 15, 40, -9, 33, 55],
  ['pens', 'Stationery', 'pens, scale, scissors', 9, 33, 30, 7, 43, 60],
  ['cables', 'Cable clips', 'five slots, no tangles', 13, 52, 52, -6, 53, 66],
  ['tray', 'Storage tray', 'keys, earbuds, coins', 15, 70, 26, 8, 63, 64],
  ['sticky', 'Sticky notes', 'always within reach', 11, 86, 54, -11, 73, 62],
]
const CHAPTERS = [
  ['01', 'The problem', 'A messy desk.', 'Phone, pens, cables and notes everywhere. Every episode starts with a real problem like this.'],
  ['02', 'The parts', 'Break it into modules.', 'Each module does one job. Add or remove them as you need.'],
  ['03', 'The build', 'Click them together.', 'Modelled in CAD with real measurements, so every part fits the base.'],
  ['04', 'The result', 'Your desk, sorted.', 'Printed, tested and refined. Watch the episode and make your own.'],
]
const story = () => html`
<section class="story" id="story" aria-label="How the Episode 01 organiser comes together">
  <div class="story-pin">
    <div class="story-copy">${CHAPTERS.map(([n, k, h, p], i) => html`
      <div class="chapter${i ? '' : ' on'}" data-ch="${i}"><p class="kicker">${n} · ${k}</p><h2>${h}</h2><p>${p}</p></div>`)}
    </div>
    <div class="stage">
      <img class="mod-base" src="/img/modules/base.png" alt="" width="700" height="244">
      ${MODULES.map(([n, label, note, w, ex, ey, er, ax, ay]) => html`
      <figure class="mod" style="--w:${w}%;--ex:${ex}%;--ey:${ey}%;--er:${er}deg;--ax:${ax}%;--ay:${ay}%">
        <img src="/img/modules/${n}.png" alt="${label}">
        <figcaption><b>${label}</b><span>${note}</span></figcaption>
      </figure>`)}
      <img class="stage-result" src="/img/organiser.jpg" alt="The finished modular desk organiser" loading="lazy">
    </div>
    <ol class="story-dots" aria-hidden="true">${CHAPTERS.map((c, i) => html`<li class="${i ? '' : 'on'}"></li>`)}</ol>
  </div>
</section>`

const STAGES = [
  ['problem', 'Research', 'Find the real problem'],
  ['tripo', 'AI concepts', 'Ideas in minutes with AI 3D'],
  ['blueprint', 'CAD', 'Real measurements, real fit'],
  ['render', 'Render', 'See it before you print'],
  ['slicer', 'Slice', 'Settings that print well'],
  ['testloop', 'Print & test', 'Fix, reprint, repeat'],
]
const stages = () => html`
<section class="stages" aria-label="Inside every episode">
  <div class="wrap sec-head"><div><p class="kicker">/// Inside every episode</p><h2 class="display sm">Six stages, nothing skipped</h2></div><p class="muted">Every step is shown on screen and written up in the guide.</p></div>
  <ol class="stage-strip">${STAGES.map(([img, t, d], i) => html`
    <li><img src="/img/stages/${img}.jpg" alt="" loading="lazy" width="900" height="506"><span class="stage-n">${pad(i + 1)}</span><h3>${t}</h3><p>${d}</p></li>`)}
  </ol>
</section>`

export function homePage(episodes) {
  const [latest, ...older] = episodes
  return html`
<section class="hero wrap">
  <div class="rise">
    <p class="kicker">/// WhiteNoise presents</p>
    <h1 class="display">Custom<br>Design<br>Workshop <span class="slashes">/////</span></h1>
    <p class="lead">A hands-on creative series where we turn ideas into real creations using AI, 3D design, CAD, product development and 3D printing.</p>
    <div class="row"><a class="btn btn-lg" href="#episodes">Explore Episodes</a><a class="btn btn-ghost btn-lg" href="#about">How It Works</a></div>
  </div>
  <div class="hero-art rise d2">
    <figure class="tilt"><img src="/img/organiser.jpg" alt="Modular desk organiser, the Episode 01 build" width="1400" height="700"></figure>
    <span class="dim" aria-hidden="true">420 mm</span>
    <ol class="flow" aria-label="Workshop workflow">${['Idea', 'AI Tools', '3D Design', 'CAD', 'Prototyping', '3D Printing'].map((s) => html`<li>${s}</li>`)}</ol>
    <svg class="arrow" viewBox="0 0 120 60" aria-hidden="true"><path d="M5 50 C40 5, 80 5, 112 30" /><path d="M100 22 l12 8 -13 5" /></svg>
    <span class="note note-b">turn the sound on</span>
  </div>
</section>
${marquee('WHITENOISE · CUSTOM DESIGN WORKSHOP')}
${story()}
${stages()}
<section class="stats wrap" aria-label="Episode 01 in numbers">
  ${[['06', 'stages, idea to print'], ['09', 'tools explained'], ['05', 'modules you can print'], ['01', 'free PDF guide each episode']].map(([n, t]) => html`<div><b>${n}</b><span>${t}</span></div>`)}
</section>
<section class="features wrap" aria-label="What you get">
  ${[['Real Projects', 'Build useful things from scratch'], ['Complete Workflow', 'From idea → design → prototype → final build'], ['Tools & Techniques', 'AI, 3D modelling, CAD and more'], ['PDF Guides', 'Step-by-step resources for every project']].map(([t, d]) => html`<div><h2>${t}</h2><p>${d}</p></div>`)}
</section>
<section id="about" class="about wrap">
  <div><p class="kicker">/// The workshop</p><h2 class="display sm">Turning ideas into real creations</h2></div>
  <p class="lead">Every episode starts with a real problem from daily life and ends with a product you can print. We show every stage — research, AI concepts, CAD with real measurements, renders, printing and testing — and give you the full guide, tools and prompts so you can make your own version.</p>
</section>
${latest
  ? html`<section id="latest" class="latest wrap">
      <p class="kicker">/// Latest episode <span class="led">ON AIR</span></p>
      <a class="latest-card" href="/episodes/${latest.slug}">
        ${latest.thumbnail_url ? html`<img src="${latest.thumbnail_url}" alt="">` : html`<div class="ep-ph big">EP.${pad(latest.number)}</div>`}
        <div><span class="tag">EP.${pad(latest.number)}</span><h2 class="display sm">${latest.title}</h2><p class="lead">${latest.summary}</p><span class="btn">Open episode guide →</span></div>
      </a>
    </section>`
  : ''}
<section id="episodes" class="wrap">
  <div class="sec-head"><div><p class="kicker">/// Episodes</p><h2 class="display sm">Workshop Episodes</h2></div><p class="muted">Explore all projects, from concept to final build.</p></div>
  ${episodes.length
    ? html`<div class="ep-grid">${latest ? card(latest, true) : ''}${older.map((e) => card(e))}<div class="ep-card soon"><span>+</span><b>More episodes</b><span class="muted small">Coming soon</span></div></div>`
    : html`<p class="muted">The first episode is on its way.</p>`}
</section>`
}

export function episodePage(ep, preview = false) {
  const prompts = ep.resources.filter((r) => r.kind === 'prompt')
  const links = ep.resources.filter((r) => r.kind !== 'prompt')
  return html`
${preview ? html`<p class="banner wrap">Preview: this episode is not published yet.</p>` : ''}
<article class="ep wrap">
  <header class="ep-head rise">
    <div>
      <p class="kicker">/// EP.${pad(ep.number)}</p>
      <h1 class="display sm">${ep.title}</h1>
      <p class="lead">${ep.summary}</p>
      <div class="row">
        ${safeUrl(ep.video_url) ? html`<a class="btn" href="${safeUrl(ep.video_url)}" target="_blank" rel="noopener">▶ Watch on YouTube</a>` : ''}
        <a class="btn btn-ghost" href="/episodes/${ep.slug}/guide.pdf">⬇ Download PDF guide</a>
      </div>
    </div>
    ${ep.thumbnail_url ? html`<img class="ep-hero" src="${ep.thumbnail_url}" alt="">` : ''}
  </header>
  <nav class="tabs" aria-label="Guide sections"><a href="#overview">Overview</a><a href="#tools">Tools used</a><a href="#process">Process</a><a href="#resources">Resources</a></nav>

  <section id="overview" class="block"><h2>Project overview</h2>${P(ep.overview)}</section>

  <section id="tools" class="block"><h2>Tools &amp; software</h2>
    <div class="tool-grid">${ep.tools.map((t) => html`
      <div class="tool">
        <div class="tool-top"><h3>${t.name}</h3>${ext(t.url, 'Open')}</div>
        ${P(t.description)}
        ${t.usage ? html`<p class="made"><b>What I made with it:</b> ${t.usage}</p>` : ''}
        ${t.image_url ? html`<img src="${t.image_url}" alt="${t.name} screenshot from this episode" loading="lazy">` : ''}
      </div>`)}</div>
  </section>

  <section id="process" class="block"><h2>Process: from idea to build</h2>
    <ol class="steps">${ep.steps.map((s, i) => html`
      <li class="step"><span class="step-n">${pad(i + 1)}</span><div><h3>${s.title}</h3>${P(s.body)}</div>
        ${s.image_url ? html`<img src="${s.image_url}" alt="${s.title}" loading="lazy">` : ''}</li>`)}</ol>
  </section>

  <section id="resources" class="block"><h2>Resources, prompts &amp; references</h2>
    ${prompts.map((r) => html`<div class="prompt"><div class="tool-top"><h3>${r.title}</h3><button class="textbtn copy" type="button" data-copy="${r.body}">Copy prompt</button></div><pre>${r.body}</pre></div>`)}
    <ul class="links">${links.map((r) => html`<li><span class="tag">${r.kind}</span> ${safeUrl(r.url) ? html`<a href="${safeUrl(r.url)}" target="_blank" rel="noopener">${r.title} ↗</a>` : html`<b>${r.title}</b>`}${r.body ? html`<span class="muted"> — ${r.body}</span>` : ''}</li>`)}</ul>
    <a class="btn" href="/episodes/${ep.slug}/guide.pdf">⬇ Download the complete guide (PDF)</a>
  </section>

  <nav class="pager" aria-label="More episodes">
    ${ep.prev ? html`<a href="/episodes/${ep.prev.slug}">← EP.${pad(ep.prev.number)} ${ep.prev.title}</a>` : html`<span></span>`}
    ${ep.next ? html`<a href="/episodes/${ep.next.slug}">EP.${pad(ep.next.number)} ${ep.next.title} →</a>` : html`<a href="/#episodes">All episodes →</a>`}
  </nav>
</article>`
}

export const resourcesPage = (episodes) => html`
<section class="wrap block"><p class="kicker">/// Resources</p><h1 class="display sm">Episode guides</h1>
  <ul class="links">${episodes.map((e) => html`<li><span class="tag">EP.${pad(e.number)}</span> <a href="/episodes/${e.slug}#resources">${e.title}</a> · <a href="/episodes/${e.slug}/guide.pdf">PDF ↓</a></li>`)}</ul>
</section>`

export const toolsPage = (tools) => html`
<section class="wrap block"><p class="kicker">/// Tools</p><h1 class="display sm">Tool library</h1>
  <div class="tool-grid">${tools.map((t) => html`<div class="tool"><div class="tool-top"><h2>${t.name}</h2>${ext(t.url, 'Open')}</div>${P(t.description)}
    ${t.episodes?.length ? html`<p class="muted small">Used in: ${t.episodes.map((e, i) => html`${i ? ', ' : ''}<a href="/episodes/${e.slug}">EP.${pad(e.number)}</a>`)}</p>` : ''}</div>`)}</div>
</section>`

export const notFound = () => html`<section class="wrap block"><h1 class="display sm">Not found</h1><p><a class="btn" href="/">Back home</a></p></section>`
