import { createHash, timingSafeEqual } from 'node:crypto'
import { put } from '@vercel/blob'

export function cleanEmail(raw) {
  const email = String(raw ?? '').trim().toLowerCase()
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null
}

export function slugify(number, title) {
  const words = String(title).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `ep-${String(number).padStart(2, '0')}-${words}`.slice(0, 80)
}

// Only http(s) links reach an href, so a stored "javascript:" URL can't run.
export const safeUrl = (u) => (/^https?:\/\//i.test(String(u ?? '').trim()) ? String(u).trim() : '')

export function samePassword(given, expected) {
  if (!given || !expected) return false
  const h = (s) => createHash('sha256').update(String(s)).digest()
  return timingSafeEqual(h(given), h(expected))
}

const LIMITS = { image: [/^image\/(png|jpeg|webp|gif)$/, 4 * 1024 * 1024], pdf: [/^application\/pdf$/, 4 * 1024 * 1024] }

// shortcut: uploads go through the function, so Vercel's 4.5 MB request cap applies; switch to @vercel/blob/client uploads if bigger files are needed.
export async function upload(file, kind) {
  if (!(file instanceof File) || file.size === 0) return null
  const [type, max] = LIMITS[kind]
  if (!type.test(file.type)) throw new UploadError(`${file.name}: must be ${kind === 'pdf' ? 'a PDF' : 'PNG, JPG, WEBP or GIF'}`)
  if (file.size > max) throw new UploadError(`${file.name}: must be under 4 MB`)
  const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
  const blob = await put(`${kind}s/${name}`, file, { access: 'public', addRandomSuffix: true, contentType: file.type })
  return blob.url
}

export class UploadError extends Error {}

export function paras(text) {
  return String(text ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
}
