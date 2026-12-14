import { randomBytes } from 'node:crypto'
import { Hono } from 'hono'
import { getSignedCookie, setSignedCookie, deleteCookie } from 'hono/cookie'
import { db, publishedEpisodes, fullEpisode, saveSubscriber } from './lib/db.js'
import { cleanEmail, slugify, samePassword, upload, UploadError } from './lib/util.js'
import * as V from './lib/views.js'
import * as A from './lib/admin-views.js'
import { buildPdf } from './lib/pdf.js'
import { EXPERIENCES } from './lib/content.js'

const app = new Hono()
const ACCESS = 'wn_access'
const ADMIN = 'wn_admin'

let _secret
async function secret() {
  if (_secret) return _secret
  const env = process.env.SESSION_SECRET
  if (env && env.length >= 32) return (_secret = env)
  // No usable SESSION_SECRET: create a random key once and keep it in the database so it survives redeploys.
  await db()`INSERT INTO settings (key, value) VALUES ('session_secret', ${randomBytes(32).toString('hex')}) ON CONFLICT (key) DO NOTHING`
  const [row] = await db()`SELECT value FROM settings WHERE key = 'session_secret'`
  return (_secret = row.value)
}
const cookieOpts = (c, maxAge, sameSite = 'Lax') => ({ httpOnly: true, secure: new URL(c.req.url).protocol === 'https:', sameSite, path: '/', maxAge })
// Only same-site paths, so ?next= can't send people to another website.
// After the email step people land on the episode library, not back on the landing story.
const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/#') && n !== '/' ? n : '/episodes')
const isAdmin = async (c) => (await getSignedCookie(c, await secret(), ADMIN)) === '1'

// ---------- visitors ----------

app.get('/access', async (c) => {
  if (await getSignedCookie(c, await secret(), ACCESS)) return c.redirect(safeNext(c.req.query('next')))
  return c.html(V.layout({ title: 'Get access', body: V.accessPage({ next: safeNext(c.req.query('next')) }) }))
})

app.post('/access', async (c) => {
  const form = await c.req.parseBody()
  const next = safeNext(form.next)
  const wantsJson = (c.req.header('accept') || '').includes('application/json')
  const fail = (error, status) => wantsJson
    ? c.json({ error }, status)
    : c.html(V.layout({ title: 'Get access', body: V.accessPage({ error, email: String(form.email ?? ''), next }) }), status)
  // Spam checks: bots fill the hidden field, or submit faster than a person can type.
  const elapsed = Date.now() - Number(form.t)
  if (form.website || (form.t && elapsed < 1200)) return wantsJson ? c.json({ error: 'Please try again in a moment.' }, 429) : c.redirect(next, 303)
  const email = cleanEmail(form.email)
  if (!email) return fail('Please enter a valid email address.', 422)
  const returning = await saveSubscriber(email)
  await setSignedCookie(c, ACCESS, email, await secret(), cookieOpts(c, 60 * 60 * 24 * 365))
  return wantsJson ? c.json({ ok: true, returning }) : c.redirect(next, 303)
})

app.post('/leave', (c) => {
  deleteCookie(c, ACCESS, { path: '/' })
  return c.redirect('/#explore', 303)
})

// Everything below for visitors needs the email gate.
// The landing story is public; the episode library behind it needs an email.
for (const path of ['/episodes', '/episodes/*', '/tools', '/resources']) {
  app.use(path, async (c, next) => {
    if (await getSignedCookie(c, await secret(), ACCESS)) return next()
    return c.redirect(`/access?next=${encodeURIComponent(new URL(c.req.url).pathname)}`)
  })
}

const page = (c, title, body, status, script) => c.html(V.layout({ title, body, access: true, script }), status)

app.get('/', async (c) => {
  const access = Boolean(await getSignedCookie(c, await secret(), ACCESS))
  return c.html(V.layout({ title: 'Home', access, script: '/js/landing.js', body: V.homePage({ access, now: Date.now() }) }))
})

app.get('/episodes', async (c) => page(c, 'Episodes', V.episodesPage(await publishedEpisodes()), 200, '/js/library.js'))

app.get('/resources', async (c) => page(c, 'Resources', V.resourcesPage(await publishedEpisodes())))

app.get('/tools', async (c) => {
  const tools = await db()`SELECT t.*, COALESCE(json_agg(json_build_object('slug', e.slug, 'number', e.number) ORDER BY e.number)
    FILTER (WHERE e.id IS NOT NULL), '[]') AS episodes
    FROM tools t LEFT JOIN episode_tools et ON et.tool_id = t.id LEFT JOIN episodes e ON e.id = et.episode_id AND e.published
    GROUP BY t.id ORDER BY t.name`
  return page(c, 'Tools', V.toolsPage(tools))
})

async function visibleEpisode(c) {
  const ep = await fullEpisode(c.req.param('slug'))
  if (!ep || (!ep.published && !(await isAdmin(c)))) return null
  return ep
}

app.get('/episodes/:slug', async (c) => {
  const ep = await visibleEpisode(c)
  if (!ep) return page(c, 'Not found', V.notFound(), 404)
  const x = EXPERIENCES[ep.slug]
  return page(c, ep.title, V.episodePage(ep, !ep.published, x), 200, x ? '/js/episode.js' : '')
})

app.get('/episodes/:slug/guide.pdf', async (c) => {
  const ep = await visibleEpisode(c)
  if (!ep) return page(c, 'Not found', V.notFound(), 404)
  if (ep.pdf_url) return c.redirect(ep.pdf_url)
  return new Response(await buildPdf(ep), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${ep.slug}-guide.pdf"` },
  })
})

// ---------- admin ----------

app.get('/admin/login', (c) => c.html(A.loginPage()))
app.post('/admin/login', async (c) => {
  const { password } = await c.req.parseBody()
  if (!samePassword(password, process.env.ADMIN_PASSWORD)) return c.html(A.loginPage('Wrong password.'), 401)
  await setSignedCookie(c, ADMIN, '1', await secret(), cookieOpts(c, 60 * 60 * 12, 'Strict'))
  return c.redirect('/admin', 303)
})

app.use('/admin/*', async (c, next) => {
  if (c.req.path === '/admin/login') return next()
  if (await isAdmin(c)) return next()
  return c.redirect('/admin/login')
})
app.use('/admin', async (c, next) => ((await isAdmin(c)) ? next() : c.redirect('/admin/login')))

app.post('/admin/logout', (c) => {
  deleteCookie(c, ADMIN, { path: '/' })
  return c.redirect('/admin/login', 303)
})

const flash = (c) => (c.req.query('ok') ? { type: 'ok', text: c.req.query('ok') } : c.req.query('err') ? { type: 'err', text: c.req.query('err') } : null)
const back = (c, path, msg, ok = true) => c.redirect(`${path}?${ok ? 'ok' : 'err'}=${encodeURIComponent(msg)}`, 303)
const admin = (c, title, body) => c.html(A.adminLayout(title, body, flash(c)))

// Turns failed uploads and duplicate episode numbers into a message instead of a crash.
async function attempt(c, path, fn) {
  try { return await fn() } catch (e) {
    if (e instanceof UploadError) return back(c, path, e.message, false)
    if (e.code === '23505') return back(c, path, 'That episode number or name is already used.', false)
    throw e
  }
}

app.get('/admin', async (c) => {
  const [episodes, [{ count }]] = await Promise.all([db()`SELECT * FROM episodes ORDER BY number DESC`, db()`SELECT count(*)::int AS count FROM subscribers`])
  return admin(c, 'Episodes', A.dashboard(episodes, { subscribers: count }))
})

app.get('/admin/episodes/new', (c) => admin(c, 'New episode', A.episodeForm()))

async function episodeFields(form, current = {}) {
  const number = parseInt(form.number, 10)
  const title = String(form.title ?? '').trim()
  if (!(number > 0) || !title) throw new UploadError('Episode number and title are required.')
  const thumbnail = (await upload(form.thumbnail, 'image')) ?? current.thumbnail_url ?? null
  const pdf = form.remove_pdf ? null : (await upload(form.pdf, 'pdf')) ?? current.pdf_url ?? null
  return {
    number, title, slug: slugify(number, title),
    summary: String(form.summary ?? '').trim(), overview: String(form.overview ?? '').trim(),
    video_url: String(form.video_url ?? '').trim() || null,
    published: form.published === '1', published_at: form.published_at || new Date().toISOString().slice(0, 10),
    thumbnail, pdf,
  }
}

app.post('/admin/episodes', async (c) => attempt(c, '/admin/episodes/new', async () => {
  const v = await episodeFields(await c.req.parseBody())
  const [{ id }] = await db()`INSERT INTO episodes (number, slug, title, summary, overview, video_url, published, published_at, thumbnail_url, pdf_url)
    VALUES (${v.number}, ${v.slug}, ${v.title}, ${v.summary}, ${v.overview}, ${v.video_url}, ${v.published}, ${v.published_at}, ${v.thumbnail}, ${v.pdf}) RETURNING id`
  return back(c, `/admin/episodes/${id}`, 'Episode created. Now add its tools, steps and resources below.')
}))

app.get('/admin/episodes/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const [e] = await db()`SELECT * FROM episodes WHERE id = ${id}`
  if (!e) return c.notFound()
  const [tools, steps, resources, allTools] = await Promise.all([
    db()`SELECT et.*, t.name FROM episode_tools et JOIN tools t ON t.id = et.tool_id WHERE episode_id = ${id} ORDER BY position, et.id`,
    db()`SELECT * FROM steps WHERE episode_id = ${id} ORDER BY position, id`,
    db()`SELECT * FROM resources WHERE episode_id = ${id} ORDER BY position, id`,
    db()`SELECT id, name FROM tools ORDER BY name`,
  ])
  return admin(c, `EP.${e.number} ${e.title}`, A.episodeEditor(e, tools, steps, resources, allTools))
})

app.post('/admin/episodes/:id', async (c) => {
  const id = Number(c.req.param('id'))
  return attempt(c, `/admin/episodes/${id}`, async () => {
    const [current] = await db()`SELECT * FROM episodes WHERE id = ${id}`
    if (!current) return c.notFound()
    const v = await episodeFields(await c.req.parseBody(), current)
    await db()`UPDATE episodes SET number = ${v.number}, slug = ${v.slug}, title = ${v.title}, summary = ${v.summary}, overview = ${v.overview},
      video_url = ${v.video_url}, published = ${v.published}, published_at = ${v.published_at}, thumbnail_url = ${v.thumbnail}, pdf_url = ${v.pdf}, updated_at = now()
      WHERE id = ${id}`
    return back(c, `/admin/episodes/${id}`, 'Saved.')
  })
})

app.post('/admin/episodes/:id/delete', async (c) => {
  await db()`DELETE FROM episodes WHERE id = ${Number(c.req.param('id'))}`
  return back(c, '/admin', 'Episode deleted.')
})

// Lists inside an episode. Table and column names come only from this map, never from the request.
const ITEMS = {
  episode_tools: { cols: ['position', 'tool_id', 'usage'], image: true },
  steps: { cols: ['position', 'title', 'body'], image: true },
  resources: { cols: ['position', 'kind', 'title', 'url', 'body'], image: false },
}
const itemValue = (col, form) => (col === 'position' || col === 'tool_id' ? parseInt(form[col], 10) || 0 : String(form[col] ?? '').trim())

app.post('/admin/episodes/:id/items/:table', async (c) => {
  const id = Number(c.req.param('id'))
  const spec = ITEMS[c.req.param('table')]
  if (!spec) return c.notFound()
  return attempt(c, `/admin/episodes/${id}`, async () => {
    const form = await c.req.parseBody()
    const cols = ['episode_id', ...spec.cols]
    const vals = [id, ...spec.cols.map((col) => itemValue(col, form))]
    if (spec.image) { cols.push('image_url'); vals.push(await upload(form.image, 'image')) }
    await db().query(`INSERT INTO ${c.req.param('table')} (${cols.join(', ')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')})`, vals)
    return back(c, `/admin/episodes/${id}`, 'Added.')
  })
})

app.post('/admin/items/:table/:rid', async (c) => {
  const table = c.req.param('table')
  const spec = ITEMS[table]
  if (!spec) return c.notFound()
  const rid = Number(c.req.param('rid'))
  const [row] = await db().query(`SELECT episode_id FROM ${table} WHERE id = $1`, [rid])
  if (!row) return c.notFound()
  return attempt(c, `/admin/episodes/${row.episode_id}`, async () => {
    const form = await c.req.parseBody()
    const sets = spec.cols.map((col, i) => `${col} = $${i + 2}`)
    const vals = [rid, ...spec.cols.map((col) => itemValue(col, form))]
    if (spec.image) {
      const img = await upload(form.image, 'image')
      if (img || form.remove_image) { vals.push(img); sets.push(`image_url = $${vals.length}`) }
    }
    await db().query(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = $1`, vals)
    return back(c, `/admin/episodes/${row.episode_id}`, 'Saved.')
  })
})

app.post('/admin/items/:table/:rid/delete', async (c) => {
  const table = c.req.param('table')
  if (!ITEMS[table]) return c.notFound()
  const [row] = await db().query(`DELETE FROM ${table} WHERE id = $1 RETURNING episode_id`, [Number(c.req.param('rid'))])
  return row ? back(c, `/admin/episodes/${row.episode_id}`, 'Deleted.') : c.notFound()
})

app.get('/admin/tools', async (c) => admin(c, 'Tool library', A.toolsAdmin(await db()`SELECT * FROM tools ORDER BY name`)))

const toolFields = (form) => ({ name: String(form.name ?? '').trim(), url: String(form.url ?? '').trim(), description: String(form.description ?? '').trim() })

app.post('/admin/tools', async (c) => attempt(c, '/admin/tools', async () => {
  const t = toolFields(await c.req.parseBody())
  if (!t.name) return back(c, '/admin/tools', 'Tool name is required.', false)
  await db()`INSERT INTO tools (name, url, description) VALUES (${t.name}, ${t.url}, ${t.description})`
  return back(c, '/admin/tools', `Added ${t.name}.`)
}))

app.post('/admin/tools/:id', async (c) => attempt(c, '/admin/tools', async () => {
  const t = toolFields(await c.req.parseBody())
  if (!t.name) return back(c, '/admin/tools', 'Tool name is required.', false)
  await db()`UPDATE tools SET name = ${t.name}, url = ${t.url}, description = ${t.description} WHERE id = ${Number(c.req.param('id'))}`
  return back(c, '/admin/tools', `Saved ${t.name}.`)
}))

app.post('/admin/tools/:id/delete', async (c) => {
  await db()`DELETE FROM tools WHERE id = ${Number(c.req.param('id'))}`
  return back(c, '/admin/tools', 'Tool deleted.')
})

app.get('/admin/subscribers', async (c) => admin(c, 'Collected emails', A.subscribersAdmin(await db()`SELECT * FROM subscribers ORDER BY created_at DESC`)))

app.get('/admin/subscribers.csv', async (c) => {
  const rows = await db()`SELECT email, created_at, last_seen_at, visits FROM subscribers ORDER BY created_at`
  // Leading = + - @ would run as a formula in Excel/Sheets.
  const cell = (v) => `"${String(v instanceof Date ? v.toISOString() : v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const csv = ['email,joined,last_visit,visits', ...rows.map((r) => [r.email, r.created_at, r.last_seen_at, r.visits].map(cell).join(','))].join('\n')
  return c.body(csv, 200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="whitenoise-emails.csv"' })
})

app.notFound((c) => c.html(V.layout({ title: 'Not found', body: V.notFound() }), 404))

export default app
