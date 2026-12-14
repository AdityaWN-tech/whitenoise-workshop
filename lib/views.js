import { html, raw } from 'hono/html'
import { paras, safeUrl } from './util.js'
import { SCENES, STORY_OBJECT, STORY_TOOLS, ABOUT } from './content.js'
import { ILLUSTRATIONS } from './illustrations.js'

const pad = (n) => String(n).padStart(2, '0')
const P = (text) => paras(text).map((p) => html`<p>${p}</p>`)
const ext = (url, label) => (safeUrl(url) ? html`<a class="link" href="${safeUrl(url)}" target="_blank" rel="noopener">${label} ↗</a>` : '')

const logo = html`<a href="/" class="logo" aria-label="WhiteNoise home">
  <svg width="30" height="22" viewBox="0 0 30 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M1 11h4l3-8 4 16 4-12 3 8 2-4h8"/></svg><span>WhiteNoise<small>Custom Designe Workshop</small></span></a>`

export function layout({ title, body, access = false, script = '' }) {
  return html`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · WhiteNoise Custom Designe Workshop</title>
<meta name="description" content="WhiteNoise Custom Designe Workshop: one idea, designed with AI, 3D modelling and CAD, then 3D printed. See how ideas become real creations.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Onest:wght@400;500;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
${script ? html`<script type="module" src="${script}"></script>` : ''}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap nav-in">
    ${logo}
    <nav aria-label="Main"><a href="/#what">About</a><a href="/#journey">The process</a><a href="/#explore">Episodes</a>${access ? html`<a href="/tools">Tools</a><a href="/resources">Guides</a>` : ''}</nav>
    <a class="btn btn-sm" href="/#explore">${access ? 'Episodes' : 'Get access'}</a>
  </div>
</header>
<main id="main">${body}</main>
<footer class="foot">
  <div class="wrap foot-in">
    ${logo}
    <p>One Idea. Infinite Possibilities.</p>
    ${access ? html`<form method="post" action="/leave"><button class="textbtn">Not you? Change email</button></form>` : ''}
  </div>
</footer>
</body></html>`
}

// ---------- email access ----------

const accessForm = ({ error = '', email = '', next = '/', now = Date.now() } = {}) => html`
<form class="access-form" method="post" action="/access" novalidate data-access>
  <input type="hidden" name="next" value="${next}">
  <input type="hidden" name="t" value="${now}">
  <label for="email">Your email</label>
  <div class="access-row">
    <input id="email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${email}"
      aria-describedby="email-status email-help" ${error ? raw('aria-invalid="true"') : ''}>
    <button class="btn btn-lg" type="submit">Get access</button>
  </div>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p id="email-status" class="form-status${error ? ' err' : ''}" role="status" aria-live="polite">${error}</p>
  <p id="email-help" class="muted small">Free. We save your email to open the episode library for you; no password needed. Already joined? Use the same email to come back in.</p>
</form>`

export const accessPage = ({ error, email = '', next = '/' }) => html`
<section class="access-page wrap">
  <p class="kicker">WhiteNoise · Custom Designe Workshop</p>
  <h1 class="serif-xl">Explore the Workshop</h1>
  <p class="lead">Enter your email to open the episode library: every project, its tools, its process and the complete PDF guide.</p>
  ${accessForm({ error, email, next })}
</section>`

// ---------- landing ----------

const hero = () => html`
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="kicker">WhiteNoise presents</p>
      <h1 class="serif-xxl"><span class="line">Custom</span><span class="line">Designe</span><span class="line">Workshop</span></h1>
      <p class="tagline">One Idea. Infinite Possibilities.</p>
      <p class="lead">A hands-on series where ideas become real products with AI, 3D modelling, CAD and 3D printing.</p>
      <div class="row"><a class="btn btn-light btn-lg" href="#explore">Explore episodes</a><a class="btn btn-outline btn-lg" href="#what">What is it?</a></div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <svg class="blueprint" viewBox="0 0 520 600">
        <circle cx="260" cy="300" r="220"/><circle class="dash" cx="260" cy="300" r="160"/>
        <path d="M260 40V560M20 300H500"/>
        <path d="M70 570H450M70 562v16M450 562v16"/><text x="228" y="596">Ø 104.0</text>
        <path d="M500 90V510M492 90h16M492 510h16"/><text x="508" y="304">190</text>
        <rect x="56" y="60" width="44" height="44" transform="rotate(12 78 82)"/><path d="M420 470l34 34M454 470l-34 34"/>
        <path class="arc" d="M120 140 A200 200 0 0 1 400 140"/>
      </svg>
      <img class="hero-obj" src="${STORY_OBJECT.final}" alt="" width="300" height="553">
      <span class="tag-note">fig. 01 · faceted vase · PLA</span>
    </div>
  </div>
  <a class="scroll-cue" href="#what"><span>Scroll</span><i></i></a>
</section>`

const about = () => html`
<section class="what" id="what" aria-label="${ABOUT.title}">
  <div class="what-pin">
    <div class="what-head wrap">
      <p class="kicker">About the workshop</p>
      <h2 class="serif-xl">${ABOUT.title}</h2>
      <p class="lead">${ABOUT.intro}</p>
    </div>
    <div class="what-track">${ABOUT.panels.map((p) => html`
      <article class="what-panel">
        <div class="what-art">${ILLUSTRATIONS[p.art]}</div>
        <div class="what-copy"><span class="num">${p.n}</span><h3 class="serif-md">${p.title}</h3><p>${p.text}</p></div>
      </article>`)}
    </div>
    <div class="what-progress" aria-hidden="true"><i></i></div>
  </div>
</section>`

const chips = (list) => html`<ul class="chips">${list.map((t) => html`<li><b>${t.name}</b><span>${t.use}</span></li>`)}</ul>`

// Hand-drawn front view of the example vase; landing.js draws it with stroke-dashoffset as you scroll.
const sketch = html`
<svg class="sketch" viewBox="0 0 600 660" aria-hidden="true">
  <defs><filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>
  <g class="sk-guide"><path d="M300 40V620"/><path d="M90 570H510"/><path d="M90 120H510"/><circle cx="300" cy="345" r="150"/></g>
  <g class="sk-rough" filter="url(#pencil)">
    <path d="M250 120 C246 165 232 205 214 250 C190 312 196 400 222 470 C236 510 246 545 252 570"/>
    <path d="M350 120 C354 165 368 205 386 250 C410 312 404 400 378 470 C364 510 354 545 348 570"/>
    <path d="M250 120 C280 112 320 112 350 120"/><path d="M252 570 C284 578 316 578 348 570"/>
  </g>
  <g class="sk-detail" filter="url(#pencil)">
    <path d="M270 121 C262 230 240 330 262 571"/><path d="M300 117 C292 230 270 340 300 576"/><path d="M330 121 C322 230 300 350 336 572"/>
    <path d="M226 230 C280 214 330 214 382 230"/><path d="M204 330 C272 312 338 312 400 330"/><path d="M214 430 C276 414 332 414 392 430"/>
  </g>
  <g class="sk-dims">
    <path d="M540 120V570M532 120h16M532 570h16"/><text x="552" y="350">190 mm</text>
    <path d="M196 610H404M196 602v16M404 602v16"/><text x="262" y="642">Ø 104 mm</text>
    <path d="M396 250 L470 200"/><text x="474" y="196">12 facets</text>
    <path d="M236 470 L150 520"/><text x="62" y="538">70° twist</text>
  </g>
</svg>`

const journey = () => html`
<section class="journey" id="journey" aria-label="How an idea becomes a creation">
  <div class="j-pin">
    <canvas class="j-canvas" aria-hidden="true" data-model="${STORY_OBJECT.model}"></canvas>
    <div class="j-layer j-idea">${sketch}</div>
    <div class="j-layer j-ai">
      <div class="prompt"><span class="prompt-label">Prompt</span><p><span class="typed" data-text="${STORY_OBJECT.prompt}"></span><i class="caret"></i></p></div>
      <div class="concepts">${STORY_OBJECT.concepts.map((c) => html`<figure><img src="${c.img}" alt="AI concept: ${c.label}" loading="lazy"><figcaption>${c.label}</figcaption></figure>`)}</div>
      ${chips(STORY_TOOLS.ai)}
    </div>
    <div class="j-layer j-refine">
      <ul class="dims"><li>Height <b>190 mm</b></li><li>Wall <b>2.4 mm</b></li><li>Facets <b>12 · 70° twist</b></li></ul>
      <ul class="swatches" aria-label="Materials"><li style="--c:#8FA38A">Sage</li><li style="--c:#D8C3A0">Sand</li><li style="--c:#7A1E2B" class="on">Burgundy PLA</li></ul>
      ${chips(STORY_TOOLS.refine)}
    </div>
    <div class="j-layer j-print"><p class="layer-count">Layer <b data-layer>0</b> / 790 · 0.24 mm</p>${chips(STORY_TOOLS.print)}</div>
    <div class="j-layer j-final">
      <img src="${STORY_OBJECT.final}" alt="The finished faceted vase, an example of an idea turned into a printed object" loading="lazy">
      <ol class="triad"><li>Idea</li><li>Design</li><li>Create</li></ol>
    </div>
    <div class="j-copy">${SCENES.map((s, i) => html`
      <article class="j-scene" data-scene="${i}"><p class="kicker">${s.n} — ${s.label}</p><h2 class="serif-lg">${s.title}</h2><p>${s.text}</p></article>`)}
    </div>
    <ol class="j-rail" aria-hidden="true">${SCENES.map((s) => html`<li><span>${s.n}</span>${s.label}</li>`)}</ol>
    <p class="j-note">Example object made in Blender to show the process. Real projects are inside the episodes.</p>
  </div>
</section>`

const card = (e) => html`
<article class="ep-card">
  <a href="/episodes/${e.slug}" class="ep-media" tabindex="-1" aria-hidden="true">
    ${e.thumbnail_url ? html`<img src="${e.thumbnail_url}" alt="" loading="lazy">` : html`<span class="ep-ph">EP.${pad(e.number)}</span>`}
  </a>
  <div class="ep-body">
    <p class="kicker">Episode ${pad(e.number)}</p>
    <h3 class="serif-md">${e.title}</h3>
    <p>${e.summary}</p>
    <a class="btn" href="/episodes/${e.slug}">Explore project →</a>
  </div>
</article>`

export const homePage = ({ episodes = [], access = false, now = Date.now() }) => html`
${hero()}
${about()}
${journey()}
<section class="explore" id="explore">
  <div class="wrap">
    <p class="kicker">The episodes</p>
    <h2 class="serif-xl">Explore the Workshop</h2>
    <p class="lead">Explore ideas, discover tools, and see how creative concepts transform into real designs.</p>
    ${access
      ? episodes.length
        ? html`<div class="ep-list">${episodes.map(card)}</div>`
        : html`<p class="muted">The first episode is on its way.</p>`
      : html`<div class="explore-gate"><div><h3 class="serif-md">Open the episode library</h3><p>Each episode shows the full journey of one real project, with its tools, process and a complete PDF guide.</p></div>${accessForm({ next: '/#explore', now })}</div>`}
  </div>
</section>`

// ---------- episode ----------

const AI_TOOL = /\bAI\b|ChatGPT/i

const guide = (ep, x) => {
  const prompts = ep.resources.filter((r) => r.kind === 'prompt')
  const links = ep.resources.filter((r) => r.kind !== 'prompt')
  const aiTools = ep.tools.filter((t) => AI_TOOL.test(t.name))
  const images = [...ep.steps.map((s) => ({ url: s.image_url, alt: s.title })), ...ep.tools.map((t) => ({ url: t.image_url, alt: t.name }))].filter((i) => i.url)
  const unique = images.filter((i, k) => images.findIndex((j) => j.url === i.url) === k)
  return html`
<section class="guide" id="guide">
  <div class="wrap">
    <p class="kicker">EP.${pad(ep.number)} · Documentation</p>
    <h2 class="serif-xl">Explore the Complete Project</h2>
    <div class="guide-top">
      <div class="prose">${P(ep.overview)}</div>
      <div class="pdf-card">
        <p class="kicker">Project PDF</p>
        <p>Every tool, step, prompt and link from this episode in one document.</p>
        <a class="btn btn-lg" href="/episodes/${ep.slug}/guide.pdf" download>Download project PDF</a>
        <p class="muted small">${ep.pdf_url ? 'The official project PDF.' : 'Generated from this episode’s content, always up to date.'}</p>
      </div>
    </div>

    <h3 class="g-h">Tools used</h3>
    <ul class="tool-list">${ep.tools.map((t) => html`<li><b>${t.name}${AI_TOOL.test(t.name) ? html` <span class="pill">AI</span>` : ''}</b><span>${t.usage || t.description}</span>${ext(t.url, 'Website')}</li>`)}</ul>
    ${aiTools.length ? html`<p class="muted small">AI tools in this episode: ${aiTools.map((t) => t.name).join(' · ')}</p>` : ''}

    <h3 class="g-h">Design workflow &amp; 3D modelling process</h3>
    <ol class="g-steps">${ep.steps.map((s, i) => html`<li><span class="num">${pad(i + 1)}</span><div><h4>${s.title}</h4>${P(s.body)}</div>${s.image_url ? html`<img src="${s.image_url}" alt="${s.title}" loading="lazy">` : ''}</li>`)}</ol>

    ${x ? html`<h3 class="g-h">Components</h3><div class="g-comps">${x.components.map((c) => html`<div><span class="num">${c.n}</span><h4>${c.title}</h4><p>${c.purpose}</p></div>`)}</div>` : ''}

    <h3 class="g-h">Resources &amp; references</h3>
    ${prompts.map((r) => html`<div class="prompt-card"><div class="row-between"><h4>${r.title}</h4><button class="textbtn" type="button" data-copy="${r.body}">Copy prompt</button></div><pre>${r.body}</pre></div>`)}
    <ul class="link-list">${links.map((r) => html`<li>${safeUrl(r.url) ? html`<a href="${safeUrl(r.url)}" target="_blank" rel="noopener">${r.title} ↗</a>` : html`<b>${r.title}</b>`}${r.body ? html`<span class="muted"> — ${r.body}</span>` : ''}</li>`)}</ul>

    ${unique.length ? html`<h3 class="g-h">Project images</h3><div class="g-gallery">${unique.map((i) => html`<img src="${i.url}" alt="${i.alt}" loading="lazy">`)}</div>` : ''}

    <div class="guide-end">
      <a class="btn btn-lg" href="/episodes/${ep.slug}/guide.pdf" download>Download project PDF</a>
      ${safeUrl(ep.video_url) ? html`<a class="btn btn-outline-dark btn-lg" href="${safeUrl(ep.video_url)}" target="_blank" rel="noopener">Watch the episode ↗</a>` : ''}
    </div>
    <nav class="pager" aria-label="More episodes">
      ${ep.prev ? html`<a href="/episodes/${ep.prev.slug}">← EP.${pad(ep.prev.number)} ${ep.prev.title}</a>` : html`<span></span>`}
      ${ep.next ? html`<a href="/episodes/${ep.next.slug}">EP.${pad(ep.next.number)} ${ep.next.title} →</a>` : html`<a href="/#explore">All episodes →</a>`}
    </nav>
  </div>
</section>`
}

export function episodePage(ep, preview = false, x = null) {
  return html`
${preview ? html`<p class="banner">Preview: this episode is not published yet.</p>` : ''}
<a class="guide-hint" href="#guide">Want the complete project guide? <b>Scroll to the bottom ↓</b></a>
${x
  ? html`
<section class="doc" aria-label="Episode ${pad(ep.number)}, ${ep.title}: the 3D story">
  <div class="d-pin">
    <canvas class="d-canvas" aria-hidden="true" data-model="${x.model}" data-keys="${x.components.map((c) => c.key).join(',')}"></canvas>
    <div class="d-panel d-intro">
      <p class="kicker">Episode ${pad(ep.number)}</p>
      <h1 class="serif-xl">${ep.title}</h1>
      <p class="lead">${ep.summary}</p>
      <p class="muted small">${x.modelNote}</p>
    </div>
    <div class="d-panel d-explode">
      <p class="kicker">Exploded view</p>
      <h2 class="serif-lg">${x.components.length} modules. One base.</h2>
      <ol class="d-index">${x.components.map((c) => html`<li><span>${c.n}</span>${c.title}</li>`)}</ol>
    </div>
    ${x.components.map((c, i) => html`
    <article class="d-panel d-comp" data-comp="${i}">
      <p class="kicker">Component ${c.n} / ${pad(x.components.length)}</p>
      <h2 class="serif-lg">${c.title}</h2>
      <p class="lead">${c.purpose}</p>
      <ul>${c.details.map((d) => html`<li>${d}</li>`)}</ul>
    </article>`)}
    <div class="d-tools">
      <div class="d-tools-head wrap"><p class="kicker">Tools &amp; workflow</p><h2 class="serif-lg">How it was made</h2></div>
      <div class="d-track">${ep.tools.map((t, i) => html`
        <article class="tool-card">
          ${t.image_url ? html`<img src="${t.image_url}" alt="${t.name} in this episode" loading="lazy">` : html`<div class="tool-ph">${pad(i + 1)}</div>`}
          <div><p class="kicker">Step ${pad(i + 1)}${AI_TOOL.test(t.name) ? ' · AI' : ''}</p><h3>${t.name}</h3><p>${t.usage || t.description}</p>${ext(t.url, 'Resource')}</div>
        </article>`)}</div>
    </div>
    <div class="d-panel d-close"><h2 class="serif-xl">${x.closing}</h2><a class="btn btn-lg" href="#guide">Explore the complete project ↓</a></div>
    <ol class="d-rail" aria-hidden="true"><li>Product</li><li>Exploded</li><li>Components</li><li>Workflow</li><li>Assembly</li></ol>
  </div>
</section>`
  : html`<header class="ep-plain wrap"><p class="kicker">Episode ${pad(ep.number)}</p><h1 class="serif-xl">${ep.title}</h1><p class="lead">${ep.summary}</p>${ep.thumbnail_url ? html`<img src="${ep.thumbnail_url}" alt="">` : ''}</header>`}
${guide(ep, x)}`
}

// ---------- library pages ----------

export const resourcesPage = (episodes) => html`
<section class="wrap page"><p class="kicker">Guides</p><h1 class="serif-xl">Episode guides</h1>
  <ul class="link-list">${episodes.map((e) => html`<li><b>EP.${pad(e.number)}</b> <a href="/episodes/${e.slug}#guide">${e.title}</a> · <a href="/episodes/${e.slug}/guide.pdf" download>PDF ↓</a></li>`)}</ul>
</section>`

export const toolsPage = (tools) => html`
<section class="wrap page"><p class="kicker">Tools</p><h1 class="serif-xl">Tool library</h1>
  <ul class="tool-list">${tools.map((t) => html`<li><b>${t.name}</b><span>${t.description}</span>
    ${t.episodes?.length ? html`<span class="muted small">Used in: ${t.episodes.map((e, i) => html`${i ? ', ' : ''}<a href="/episodes/${e.slug}">EP.${pad(e.number)}</a>`)}</span>` : ''}${ext(t.url, 'Website')}</li>`)}</ul>
</section>`

export const notFound = () => html`<section class="wrap page"><h1 class="serif-xl">Not found</h1><p><a class="btn" href="/">Back home</a></p></section>`
