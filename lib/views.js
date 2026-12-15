import { html, raw } from 'hono/html'
const V = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 8) // cache-bust per deploy
import { paras, safeUrl } from './util.js'
import { SCENES, STORY_OBJECT, STORY_TOOLS, ABOUT, GALLERY } from './content.js'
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
<meta name="theme-color" content="#0B0B0F">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${V}">
<script src="/app.js?v=${V}" defer></script>
${script ? html`<script type="module" src="${script}"></script>` : ''}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap nav-in">
    ${logo}
    <nav aria-label="Main">${access
      ? html`<a href="/episodes">Episodes</a><a href="/tools">Tools</a><a href="/resources">Guides</a><a href="/#what">About</a>`
      : html`<a href="/#what">About</a><a href="/#journey">The process</a><a href="/#gallery">Possibilities</a>`}</nav>
    <a class="btn btn-sm" href="${access ? '/episodes' : '/#explore'}">${access ? 'Episodes' : 'Get access'} <span aria-hidden="true">↗</span></a>
  </div>
</header>
<main id="main">${body}</main>
<footer class="foot">
  <div class="wrap">
    <p class="foot-big" aria-hidden="true">One Idea.<br><em>Infinite Possibilities.</em></p>
    <div class="foot-in">
      ${logo}
      <span class="muted small">A free video series by WhiteNoise.</span>
      ${access ? html`<form method="post" action="/leave"><button class="textbtn">Not you? Change email</button></form>` : ''}
    </div>
  </div>
</footer>
</body></html>`
}

// ---------- email access ----------

const accessForm = ({ error = '', email = '', next = '/episodes', now = Date.now() } = {}) => html`
<form class="access-form" method="post" action="/access" novalidate data-access>
  <input type="hidden" name="next" value="${next}">
  <input type="hidden" name="t" value="${now}">
  <label for="email">Your email</label>
  <div class="access-row">
    <input id="email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${email}"
      aria-describedby="email-status email-help" ${error ? raw('aria-invalid="true"') : ''}>
    <button class="btn btn-lg" type="submit">Get access <span aria-hidden="true">→</span></button>
  </div>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p id="email-status" class="form-status${error ? ' err' : ''}" role="status" aria-live="polite">${error}</p>
  <p id="email-help" class="muted small">Free. We save your email to open the episode library for you; no password needed. Already joined? Use the same email to come back in.</p>
</form>`

export const accessPage = ({ error, email = '', next = '/episodes' }) => html`
<section class="access-page wrap">
  <p class="eyebrow">WhiteNoise · Custom Designe Workshop</p>
  <h1 class="t-xl">Explore the <em>Workshop</em></h1>
  <p class="lead">Enter your email to open the episode library: every project, its tools, its process and the complete PDF guide.</p>
  ${accessForm({ error, email, next })}
</section>`

// ---------- landing ----------

// Letters wrapped one by one so the headline can assemble itself (CSS uses --i for the stagger).
const letters = (word, from = 0) => [...word].map((ch, i) => html`<span class="ch" style="--i:${from + i}">${ch}</span>`)
const STEPS = ['Idea', 'AI generation', '3D modelling', 'CAD', 'Blender', '3D printing', 'Create']
const ticker = html`<div class="ticker" aria-hidden="true"><div class="ticker-in">${[0, 1, 2, 3].map(() => html`<span>${STEPS.map((t) => html`${t}<i>✦</i>`)}</span>`)}</div></div>`

const hero = (access) => html`
<section class="hero">
  <canvas class="hero-canvas" aria-hidden="true" data-model="${STORY_OBJECT.model}"></canvas>
  <img class="hero-lamp" src="${STORY_OBJECT.final}" alt="" width="1000" height="1250">
  <div class="wrap hero-in">
    <h1 class="t-mega" aria-label="Custom Designe Workshop">
      <span class="w">${letters('Custom')}</span>
      <span class="w w-it">${letters('Designe', 6)}</span>
      <span class="w">${letters('Workshop', 13)}</span>
    </h1>
    <div class="hero-foot">
      <p class="tagline">One Idea. <em>Infinite Possibilities.</em></p>
      <p class="lead">Real products, designed with AI, 3D modelling and CAD, then 3D printed. Every step, on screen.</p>
      <div class="row">
        <a class="btn btn-lg" href="${access ? '/episodes' : '#explore'}">${access ? 'Go to episodes' : 'Explore episodes'} <span aria-hidden="true">→</span></a>
        <a class="btn btn-ghost btn-lg" href="#what">What is it?</a>
      </div>
    </div>
  </div>
  <p class="hero-hint" aria-hidden="true">Move your cursor: the lamp follows</p>
  <div class="hero-says" aria-hidden="true"><p class="say s1">Every <em>idea</em></p><p class="say s2">starts with</p><p class="say s3">a <em>spark.</em></p></div>
  <a class="scroll-cue" href="#what" aria-label="Scroll to learn more"><i></i></a>
  ${ticker}
</section>`

const about = () => html`
<section class="what" id="what" aria-label="${ABOUT.title}">
  <div class="what-pin">
    <div class="what-head wrap">
      <p class="eyebrow">About the workshop</p>
      <h2 class="t-xl split">What is <em>Custom Designe</em> Workshop?</h2>
      <p class="lead">${ABOUT.intro}</p>
    </div>
    <div class="what-track">${ABOUT.panels.map((p) => html`
      <article class="what-panel">
        <span class="what-n" aria-hidden="true">${p.n}</span>
        <div class="what-art">${ILLUSTRATIONS[p.art]}</div>
        <div class="what-copy"><p class="eyebrow">Step ${p.n}</p><h3 class="t-md">${p.title}</h3><p>${p.text}</p></div>
      </article>`)}
    </div>
    <div class="what-progress" aria-hidden="true"><i></i></div>
  </div>
</section>`

const chips = (list) => html`<ul class="chips">${list.map((t) => html`<li><b>${t.name}</b><span>${t.use}</span></li>`)}</ul>`

// Hand-drawn side view of the example lamp; landing.js draws it with stroke-dashoffset as you scroll.
const sketch = html`
<svg class="sketch" viewBox="0 0 600 660" aria-hidden="true">
  <defs><filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>
  <g class="sk-guide"><path d="M40 590H560"/><circle cx="300" cy="560" r="40"/><circle cx="370" cy="330" r="40"/><circle cx="210" cy="250" r="40"/><path d="M300 600V200"/></g>
  <g class="sk-rough" filter="url(#pencil)">
    <path d="M160 590 H440 V572 Q440 566 432 566 H168 Q160 566 160 572Z"/>
    <path d="M292 560 L362 330"/><path d="M308 562 L378 332"/>
    <path d="M368 322 L206 242"/><path d="M372 338 L212 258"/>
    <path d="M175 263 L72 339"/><path d="M211 287 L182 411"/><path d="M72 339 Q118 404 182 411"/><path d="M175 263 Q193 268 211 287"/>
  </g>
  <g class="sk-detail" filter="url(#pencil)">
    <circle cx="300" cy="556" r="13"/><circle cx="370" cy="330" r="14"/><circle cx="210" cy="250" r="12"/>
    <circle cx="150" cy="335" r="21"/>
    <path class="ray" d="M110 425 L80 505"/><path class="ray" d="M146 430 L146 520"/><path class="ray" d="M184 424 L214 505"/>
  </g>
  <g class="sk-dims">
    <path d="M160 615H440M160 607v16M440 607v16"/><text x="250" y="646">Ø 156 mm</text>
    <path d="M400 560 L462 360"/><text x="452" y="470">210 mm</text>
    <path d="M384 300 L232 225"/><text x="276" y="226">190 mm</text>
    <path d="M60 300 Q40 250 90 230"/><text x="20" y="214">45° head</text>
  </g>
</svg>`

const journey = () => html`
<section class="journey" id="journey" aria-label="How an idea becomes a creation">
  <div class="j-pin">
    <div class="j-night" aria-hidden="true"></div>
    <canvas class="j-canvas" aria-hidden="true" data-model="${STORY_OBJECT.model}"></canvas>
    <div class="j-big" aria-hidden="true">${SCENES.map((s) => html`<span>${s.n}</span>`)}</div>
    <div class="j-layer j-idea">${sketch}</div>
    <div class="j-layer j-ai">
      <div class="prompt"><span class="prompt-label">Prompt</span><p><span class="typed" data-text="${STORY_OBJECT.prompt}"></span><i class="caret"></i></p></div>
      <div class="concepts">${STORY_OBJECT.concepts.map((c) => html`<figure><img src="${c.img}" alt="AI concept: ${c.label}" loading="lazy"><figcaption>${c.label}</figcaption></figure>`)}</div>
      ${chips(STORY_TOOLS.ai)}
    </div>
    <div class="j-layer j-refine">
      <ul class="dims">${STORY_OBJECT.dims.map(([k, v]) => html`<li>${k} <b>${v}</b></li>`)}</ul>
      <ul class="swatches" aria-label="Materials">${STORY_OBJECT.swatches.map(([k, c], i) => html`<li style="--c:${c}" class="${i ? '' : 'on'}">${k}</li>`)}</ul>
      ${chips(STORY_TOOLS.refine)}
    </div>
    <div class="j-layer j-print"><p class="layer-count">Layer <b data-layer>0</b> / ${STORY_OBJECT.layers} · 0.2 mm</p>${chips(STORY_TOOLS.print)}</div>
    <div class="j-layer j-final">
      <img src="${STORY_OBJECT.final}" alt="The finished desk lamp, switched on: an example of an idea turned into a printed object" loading="lazy">
      <ol class="triad"><li>Idea</li><li>Design</li><li>Create</li></ol>
    </div>
    <div class="j-copy">${SCENES.map((s, i) => html`
      <article class="j-scene" data-scene="${i}"><p class="eyebrow">${s.n} — ${s.label}</p><h2 class="t-lg">${s.title}</h2><p>${s.text}</p></article>`)}
    </div>
    <ol class="j-rail" aria-hidden="true">${SCENES.map((s) => html`<li><span>${s.n}</span>${s.label}</li>`)}<i class="j-bar"></i></ol>
    <p class="j-note">Example object made in Blender to show the process. Real projects are inside the episodes.</p>
  </div>
</section>`

const gallery = () => html`
<section class="gal" id="gallery" aria-label="One idea, infinite possibilities">
  <div class="gal-pin">
    <div class="gal-head wrap">
      <p class="eyebrow">Same process, different ideas</p>
      <h2 class="t-xl split">One Idea. <em>Infinite</em> Possibilities.</h2>
    </div>
    <div class="gal-track">${GALLERY.map((g, i) => html`
      <figure class="gal-card" style="--bg:${g.bg};--ink:${g.ink}">
        <span class="gal-i">${pad(i + 1)}</span>
        <img src="${g.img}" alt="${g.name}, an example 3D-printable object" loading="lazy">
        <figcaption><b>${g.name}</b><span>${g.note}</span></figcaption>
      </figure>`)}
      <div class="gal-end"><p class="t-md">Your idea could be next.</p><a class="btn btn-lg" href="#explore">Start exploring →</a></div>
    </div>
    <p class="gal-note wrap">Example objects made in Blender for this page.</p>
  </div>
</section>`

export const homePage = ({ access = false, now = Date.now() }) => html`
${hero(access)}
${about()}
${journey()}
${gallery()}
<section class="explore" id="explore">
  <div class="wrap">
    <p class="eyebrow">The episodes</p>
    <h2 class="t-xl split">Explore the <em>Workshop</em></h2>
    <p class="lead">Explore ideas, discover tools, and see how creative concepts transform into real designs.</p>
    ${access
      ? html`<a class="explore-open" href="/episodes"><span class="eyebrow">Your library is open</span><b>Go to the episodes</b><i aria-hidden="true">→</i></a>`
      : html`<div class="explore-gate"><div><h3 class="t-md">Open the episode library</h3><p>Each episode shows the full journey of one real project, with its tools, process and a complete PDF guide.</p></div>${accessForm({ next: '/episodes', now })}</div>`}
  </div>
</section>`

// ---------- episode library ----------

export const episodesPage = (episodes) => html`
<section class="lib">
  <div class="wrap">
    <p class="eyebrow">The library · ${episodes.length} ${episodes.length === 1 ? 'episode' : 'episodes'}</p>
    <h1 class="t-mega lib-title"><span class="w">${letters('Episodes')}</span></h1>
    <p class="lead">Pick a project. Each one runs from idea to printed object, with its tools, process and complete PDF guide.</p>
    <div class="lib-list">${episodes.map((e) => html`
      <a class="lib-row" href="/episodes/${e.slug}">
        <span class="lib-n">${pad(e.number)}</span>
        <span class="lib-media">${e.thumbnail_url ? html`<img src="${e.thumbnail_url}" alt="" loading="lazy">` : html`<span class="ep-ph">EP.${pad(e.number)}</span>`}</span>
        <span class="lib-body"><span class="eyebrow">Episode ${pad(e.number)}</span><b class="t-lg">${e.title}</b><span class="lib-sum">${e.summary}</span><span class="btn">Explore project →</span></span>
      </a>`)}
    </div>
    ${episodes.length ? html`<p class="muted lib-more">More episodes are on the way.</p>` : html`<p class="muted">The first episode is on its way.</p>`}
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
    <p class="eyebrow">EP.${pad(ep.number)} · Documentation</p>
    <h2 class="t-xl">Explore the Complete Project</h2>
    <div class="guide-top">
      <div class="prose">${P(ep.overview)}</div>
      <div class="pdf-card">
        <p class="eyebrow">Project PDF</p>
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
      ${ep.next ? html`<a href="/episodes/${ep.next.slug}">EP.${pad(ep.next.number)} ${ep.next.title} →</a>` : html`<a href="/episodes">All episodes →</a>`}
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
      <p class="eyebrow">Episode ${pad(ep.number)}</p>
      <h1 class="t-xl">${ep.title}</h1>
      <p class="lead">${ep.summary}</p>
      <p class="muted small">${x.modelNote}</p>
    </div>
    <div class="d-panel d-explode">
      <p class="eyebrow">Exploded view</p>
      <h2 class="t-lg">${x.components.length} modules. One base.</h2>
      <ol class="d-index">${x.components.map((c) => html`<li><span>${c.n}</span>${c.title}</li>`)}</ol>
    </div>
    ${x.components.map((c, i) => html`
    <article class="d-panel d-comp" data-comp="${i}">
      <p class="eyebrow">Component ${c.n} / ${pad(x.components.length)}</p>
      <h2 class="t-lg">${c.title}</h2>
      <p class="lead">${c.purpose}</p>
      <ul>${c.details.map((d) => html`<li>${d}</li>`)}</ul>
    </article>`)}
    <div class="d-tools">
      <div class="d-tools-head wrap"><p class="eyebrow">Tools &amp; workflow</p><h2 class="t-lg">How it was made</h2></div>
      <div class="d-track">${ep.tools.map((t, i) => html`
        <article class="tool-card">
          ${t.image_url ? html`<img src="${t.image_url}" alt="${t.name} in this episode" loading="lazy">` : html`<div class="tool-ph">${pad(i + 1)}</div>`}
          <div><p class="eyebrow">Step ${pad(i + 1)}${AI_TOOL.test(t.name) ? ' · AI' : ''}</p><h3>${t.name}</h3><p>${t.usage || t.description}</p>${ext(t.url, 'Resource')}</div>
        </article>`)}</div>
    </div>
    <div class="d-panel d-close"><h2 class="t-xl">${x.closing}</h2><a class="btn btn-lg" href="#guide">Explore the complete project ↓</a></div>
    <ol class="d-rail" aria-hidden="true"><li>Product</li><li>Exploded</li><li>Components</li><li>Workflow</li><li>Assembly</li></ol>
  </div>
</section>`
  : html`<header class="ep-plain wrap"><p class="eyebrow">Episode ${pad(ep.number)}</p><h1 class="t-xl">${ep.title}</h1><p class="lead">${ep.summary}</p>${ep.thumbnail_url ? html`<img src="${ep.thumbnail_url}" alt="">` : ''}</header>`}
${guide(ep, x)}`
}

// ---------- library pages ----------

export const resourcesPage = (episodes) => html`
<section class="wrap page"><p class="eyebrow">Guides</p><h1 class="t-xl">Episode guides</h1>
  <ul class="link-list">${episodes.map((e) => html`<li><b>EP.${pad(e.number)}</b> <a href="/episodes/${e.slug}#guide">${e.title}</a> · <a href="/episodes/${e.slug}/guide.pdf" download>PDF ↓</a></li>`)}</ul>
</section>`

export const toolsPage = (tools) => html`
<section class="wrap page"><p class="eyebrow">Tools</p><h1 class="t-xl">Tool library</h1>
  <ul class="tool-list">${tools.map((t) => html`<li><b>${t.name}</b><span>${t.description}</span>
    ${t.episodes?.length ? html`<span class="muted small">Used in: ${t.episodes.map((e, i) => html`${i ? ', ' : ''}<a href="/episodes/${e.slug}">EP.${pad(e.number)}</a>`)}</span>` : ''}${ext(t.url, 'Website')}</li>`)}</ul>
</section>`

export const notFound = () => html`<section class="wrap page"><h1 class="t-xl">Not found</h1><p><a class="btn" href="/">Back home</a></p></section>`
