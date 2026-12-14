import { db, SCHEMA } from '../lib/db.js'

// Neon's HTTP driver runs one statement per call.
for (const stmt of SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)) await db().query(stmt)
console.log('Database tables are ready.')
