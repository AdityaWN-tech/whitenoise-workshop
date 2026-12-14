// Shared, dependency-free behaviour. Scroll scenes live in /js/landing.js and /js/episode.js (built from src/).

// Copy prompt buttons.
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]')
  if (!btn) return
  await navigator.clipboard.writeText(btn.dataset.copy)
  btn.textContent = 'Copied ✓'
  setTimeout(() => (btn.textContent = 'Copy prompt'), 1500)
})

// Admin delete forms ask first.
document.addEventListener('submit', (e) => {
  const msg = e.target.dataset.confirm
  if (msg && !confirm(msg)) e.preventDefault()
})

// Email access: submit in place with loading, success and error states. Without JS the form posts normally.
document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-access]')
  if (!form || e.defaultPrevented) return
  e.preventDefault()
  const input = form.querySelector('input[type=email]')
  const status = form.querySelector('.form-status')
  const btn = form.querySelector('button[type=submit]')
  const say = (text, kind) => { status.textContent = text; status.className = `form-status ${kind || ''}` }
  if (!input.value.trim() || !input.checkValidity()) {
    input.setAttribute('aria-invalid', 'true'); input.focus()
    return say('Please enter a valid email address.', 'err')
  }
  input.removeAttribute('aria-invalid')
  btn.setAttribute('aria-busy', 'true'); btn.dataset.label ??= btn.textContent; btn.textContent = 'Opening…'
  say('Checking your email…')
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
    say(data.returning ? 'Welcome back! Opening the episode library…' : 'You’re in! Opening the episode library…', 'ok')
    const next = form.querySelector('[name=next]').value || '/episodes'
    setTimeout(() => { location.href = next; if (next.includes('#')) location.reload() }, 700)
  } catch (err) {
    say(err.message === 'Failed to fetch' ? 'No connection. Check your internet and try again.' : err.message, 'err')
    btn.removeAttribute('aria-busy'); btn.textContent = btn.dataset.label
    if (/valid email/.test(err.message)) input.setAttribute('aria-invalid', 'true')
  }
})

// Episode page: hide the "scroll to the guide" hint once the guide is on screen.
const hint = document.querySelector('.guide-hint')
const guide = document.querySelector('#guide')
if (hint && guide) new IntersectionObserver(([en]) => hint.classList.toggle('gone', en.isIntersecting || en.boundingClientRect.top < 0)).observe(guide)
