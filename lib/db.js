import { neon } from '@neondatabase/serverless'

let _sql
// Lazy so imports work before DATABASE_URL exists (build time, tests).
export const db = () => (_sql ??= neon(process.env.DATABASE_URL))

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL
);
CREATE TABLE IF NOT EXISTS subscribers (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  visits int NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS episodes (
  id serial PRIMARY KEY,
  number int UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  overview text NOT NULL DEFAULT '',
  thumbnail_url text,
  video_url text,
  pdf_url text,
  published boolean NOT NULL DEFAULT false,
  published_at date NOT NULL DEFAULT current_date,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS tools (
  id serial PRIMARY KEY,
  name text UNIQUE NOT NULL,
  url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS episode_tools (
  id serial PRIMARY KEY,
  episode_id int NOT NULL REFERENCES episodes ON DELETE CASCADE,
  tool_id int NOT NULL REFERENCES tools ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  usage text NOT NULL DEFAULT '',
  image_url text
);
CREATE TABLE IF NOT EXISTS steps (
  id serial PRIMARY KEY,
  episode_id int NOT NULL REFERENCES episodes ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  image_url text
);
CREATE TABLE IF NOT EXISTS resources (
  id serial PRIMARY KEY,
  episode_id int NOT NULL REFERENCES episodes ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('link','prompt','reference')),
  position int NOT NULL DEFAULT 0,
  title text NOT NULL,
  url text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT ''
);`

export const publishedEpisodes = () =>
  db()`SELECT * FROM episodes WHERE published ORDER BY number DESC`

// Everything the episode page and its PDF show, from one place so they never drift apart.
export async function fullEpisode(slug) {
  const [ep] = await db()`SELECT * FROM episodes WHERE slug = ${slug}`
  if (!ep) return null
  const [tools, steps, resources, [prev], [next]] = await Promise.all([
    db()`SELECT et.*, t.name, t.url, t.description FROM episode_tools et JOIN tools t ON t.id = et.tool_id
         WHERE et.episode_id = ${ep.id} ORDER BY et.position, et.id`,
    db()`SELECT * FROM steps WHERE episode_id = ${ep.id} ORDER BY position, id`,
    db()`SELECT * FROM resources WHERE episode_id = ${ep.id} ORDER BY position, id`,
    db()`SELECT slug, number, title FROM episodes WHERE published AND number < ${ep.number} ORDER BY number DESC LIMIT 1`,
    db()`SELECT slug, number, title FROM episodes WHERE published AND number > ${ep.number} ORDER BY number LIMIT 1`,
  ])
  return { ...ep, tools, steps, resources, prev, next }
}

// Returns true when this email was already registered.
export async function saveSubscriber(email) {
  const [row] = await db()`INSERT INTO subscribers (email) VALUES (${email})
    ON CONFLICT (email) DO UPDATE SET last_seen_at = now(), visits = subscribers.visits + 1 RETURNING visits`
  return row.visits > 1
}
