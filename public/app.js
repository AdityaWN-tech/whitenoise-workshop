// Intro counter 000 → 100, shown once per browser session.
const loader = document.querySelector('.loader')
if (loader) {
  const num = loader.querySelector('.loader-num')
  if (sessionStorage.getItem('wn-intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) loader.remove()
  else {
    sessionStorage.setItem('wn-intro', '1')
    const start = performance.now()
    const tick = (t) => {
      const n = Math.min(100, Math.round(((t - start) / 1400) * 100))
      num.textContent = String(n).padStart(3, '0')
      if (n < 100) requestAnimationFrame(tick)
      else setTimeout(() => loader.classList.add('done'), 250)
    }
    requestAnimationFrame(tick)
  }
}

// Hero picture tilts toward the cursor.
const tilt = document.querySelector('.tilt')
if (tilt && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  tilt.addEventListener('mousemove', (e) => {
    const r = tilt.getBoundingClientRect()
    tilt.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
    tilt.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`)
  })
  tilt.addEventListener('mouseleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg') })
}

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
