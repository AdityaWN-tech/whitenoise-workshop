// Local only: Vercel serves public/ itself and runs server.js as a function.
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import app from './server.js'

const local = new Hono()
local.use('/*', serveStatic({ root: './public' }))
local.route('/', app)
serve({ fetch: local.fetch, port: 3000 }, () => console.log('http://localhost:3000'))
