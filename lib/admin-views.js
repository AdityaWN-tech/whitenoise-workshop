import { html, raw } from 'hono/html'

// The driver gives DATE columns as local-midnight Date objects; format with local parts so the day never shifts.
const ymd = (d) => { if (!d) return ''; const t = new Date(d); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }

export function adminLayout(title, body, flash) {
  return html`<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" type="image/png" href="/favicon.png"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${title} · Admin</title><link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head>
<body class="admin"><header class="nav wrap"><a class="logo" href="/admin">WhiteNoise · Admin</a>
<nav aria-label="Admin"><a href="/admin">Episodes</a><a href="/admin/tools">Tools</a><a href="/admin/subscribers">Emails</a><a href="/" target="_blank">View site ↗</a></nav>
<form method="post" action="/admin/logout"><button class="textbtn">Log out</button></form></header>
<main id="main" class="wrap">${flash ? html`<p class="flash ${flash.type}" role="status">${flash.text}</p>` : ''}<h1>${title}</h1>${body}</main></body></html>`
}

export const loginPage = (error) => html`<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" type="image/png" href="/favicon.png"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Admin login</title><link rel="stylesheet" href="/style.css"></head><body class="admin"><main class="wrap narrow">
<h1>Admin login</h1><form method="post" action="/admin/login" class="stack">
<label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
${error ? html`<p class="error" role="alert">${error}</p>` : ''}<button class="btn">Log in</button></form></main></body></html>`

const f = (label, name, value = '', type = 'text', extra = '') => html`<label>${label}<input name="${name}" type="${type}" value="${value ?? ''}" ${raw(extra)}></label>`
const ta = (label, name, value = '', rows = 4) => html`<label>${label}<textarea name="${name}" rows="${rows}">${value ?? ''}</textarea></label>`
const file = (label, name, accept, current) => html`<label>${label}<input name="${name}" type="file" accept="${accept}">${current ? html`<a class="small" href="${current}" target="_blank">current file ↗</a>` : ''}</label>`
const del = (action, what) => html`<form method="post" action="${action}" class="inline" data-confirm="Delete ${what}? This cannot be undone."><button class="textbtn danger">Delete</button></form>`

export const dashboard = (episodes, counts) => html`
<p class="muted">${counts.subscribers} emails collected · ${episodes.length} episodes</p>
<p><a class="btn" href="/admin/episodes/new">+ New episode</a></p>
<div class="table-wrap"><table><thead><tr><th>#</th><th>Title</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>
${episodes.map((e) => html`<tr><td>${e.number}</td><td><a href="/admin/episodes/${e.id}">${e.title}</a></td><td>${e.published ? 'Published' : 'Draft'}</td><td>${ymd(e.published_at)}</td>
<td class="actions"><a href="/episodes/${e.slug}" target="_blank">View</a> ${del(`/admin/episodes/${e.id}/delete`, `episode ${e.number}`)}</td></tr>`)}
</tbody></table></div>`

export const episodeForm = (e = {}) => html`
<form method="post" action="${e.id ? `/admin/episodes/${e.id}` : '/admin/episodes'}" enctype="multipart/form-data" class="grid-form">
  ${f('Episode number', 'number', e.number, 'number', 'required min="1"')}
  ${f('Title', 'title', e.title, 'text', 'required')}
  ${f('Published date', 'published_at', ymd(e.published_at), 'date')}
  ${f('YouTube link', 'video_url', e.video_url, 'url')}
  <div class="span">${ta('Short description (gallery card)', 'summary', e.summary, 2)}</div>
  <div class="span">${ta('Project overview (blank line = new paragraph)', 'overview', e.overview, 6)}</div>
  ${file('Thumbnail (PNG/JPG/WEBP, max 4 MB)', 'thumbnail', 'image/png,image/jpeg,image/webp,image/gif', e.thumbnail_url)}
  ${file('Custom PDF guide (optional; otherwise generated from this page)', 'pdf', 'application/pdf', e.pdf_url)}
  ${e.pdf_url ? html`<label class="check"><input type="checkbox" name="remove_pdf" value="1"> Remove custom PDF (use the generated one)</label>` : ''}
  <label class="check"><input type="checkbox" name="published" value="1" ${e.published ? 'checked' : ''}> Published (shows in the gallery)</label>
  <div class="span"><button class="btn">${e.id ? 'Save episode' : 'Create episode'}</button></div>
</form>`

// One editor for each list on an episode (tools, steps, resources): add form + an edit form per row.
function childList(e, table, rows, fields, title, toolOptions = []) {
  const input = (field, row = {}) => {
    const [name, label, type] = field
    if (type === 'tool') return html`<label>${label}<select name="tool_id" required>${toolOptions.map((t) => html`<option value="${t.id}" ${t.id === row.tool_id ? 'selected' : ''}>${t.name}</option>`)}</select></label>`
    if (type === 'kind') return html`<label>${label}<select name="kind">${['link', 'prompt', 'reference'].map((k) => html`<option ${k === row.kind ? 'selected' : ''}>${k}</option>`)}</select></label>`
    if (type === 'image') return file(label, 'image', 'image/png,image/jpeg,image/webp,image/gif', row.image_url)
    if (type === 'textarea') return html`<div class="span">${ta(label, name, row[name])}</div>`
    return f(label, name, row[name] ?? (name === 'position' ? rows.length + 1 : ''), type === 'number' ? 'number' : 'text')
  }
  return html`<section class="admin-block"><h2>${title}</h2>
  ${rows.map((r) => html`<details class="row-edit"><summary>${r.position}. ${r.title ?? r.name}</summary>
    <form method="post" action="/admin/items/${table}/${r.id}" enctype="multipart/form-data" class="grid-form">${fields.map((fl) => input(fl, r))}
      ${r.image_url ? html`<label class="check"><input type="checkbox" name="remove_image" value="1"> Remove image</label>` : ''}
      <div class="span"><button class="btn btn-sm">Save</button></div></form>
    ${del(`/admin/items/${table}/${r.id}/delete`, 'this item')}</details>`)}
  <details class="row-edit add"><summary>+ Add</summary>
    <form method="post" action="/admin/episodes/${e.id}/items/${table}" enctype="multipart/form-data" class="grid-form">${fields.map((fl) => input(fl))}<div class="span"><button class="btn btn-sm">Add</button></div></form>
  </details></section>`
}

export const episodeEditor = (e, tools, steps, resources, allTools) => html`
<p><a href="/episodes/${e.slug}" target="_blank">Open episode page ↗</a> · <a href="/episodes/${e.slug}/guide.pdf" target="_blank">PDF ↗</a></p>
${episodeForm(e)}
${childList(e, 'episode_tools', tools, [['position', 'Order', 'number'], ['tool_id', 'Tool', 'tool'], ['usage', 'What I made with it', 'textarea'], ['image', 'Screenshot', 'image']], 'Tools used', allTools)}
${allTools.length ? '' : html`<p class="muted">Add tools in the <a href="/admin/tools">tool library</a> first.</p>`}
${childList(e, 'steps', steps, [['position', 'Order', 'number'], ['title', 'Step title'], ['body', 'Explanation (blank line = new paragraph)', 'textarea'], ['image', 'Image', 'image']], 'Step-by-step workflow')}
${childList(e, 'resources', resources, [['position', 'Order', 'number'], ['kind', 'Type', 'kind'], ['title', 'Title'], ['url', 'Link (https://…)'], ['body', 'Prompt text or note', 'textarea']], 'Links, prompts & references')}`

export const toolsAdmin = (tools) => html`
<p class="muted">Tools are shared by all episodes. The description here is the explanation shown on every episode that uses the tool.</p>
${tools.map((t) => html`<details class="row-edit"><summary>${t.name}</summary>
  <form method="post" action="/admin/tools/${t.id}" class="grid-form">${f('Name', 'name', t.name, 'text', 'required')}${f('Link', 'url', t.url, 'url')}<div class="span">${ta('What the tool is / does', 'description', t.description)}</div><div class="span"><button class="btn btn-sm">Save</button></div></form>
  ${del(`/admin/tools/${t.id}/delete`, `${t.name} (it will be removed from every episode)`)}</details>`)}
<details class="row-edit add" open><summary>+ Add tool</summary><form method="post" action="/admin/tools" class="grid-form">${f('Name', 'name', '', 'text', 'required')}${f('Link', 'url', '', 'url')}<div class="span">${ta('What the tool is / does', 'description')}</div><div class="span"><button class="btn btn-sm">Add tool</button></div></form></details>`

export const subscribersAdmin = (rows) => html`
<p class="muted">${rows.length} emails · <a href="/admin/subscribers.csv">Download CSV</a></p>
<div class="table-wrap"><table><thead><tr><th>Email</th><th>Joined</th><th>Last visit</th><th>Visits</th></tr></thead><tbody>
${rows.map((r) => html`<tr><td>${r.email}</td><td>${new Date(r.created_at).toLocaleString('en-IN')}</td><td>${new Date(r.last_seen_at).toLocaleString('en-IN')}</td><td>${r.visits}</td></tr>`)}
</tbody></table></div>`
