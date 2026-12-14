import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanEmail, slugify, safeUrl, samePassword } from '../lib/util.js'

test('emails are trimmed, lowercased and validated', () => {
  assert.equal(cleanEmail('  Aditya@Example.COM '), 'aditya@example.com')
  for (const bad of ['', 'nope', 'a@b', 'a b@c.com', `${'x'.repeat(250)}@a.com`, null]) assert.equal(cleanEmail(bad), null)
})

test('slugs are stable and URL-safe', () => {
  assert.equal(slugify(1, 'Modular Smart Desk Organiser!'), 'ep-01-modular-smart-desk-organiser')
  assert.equal(slugify(12, 'Café  Rig'), 'ep-12-cafe-rig')
})

test('only http(s) links are kept', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl(' https://blender.org '), 'https://blender.org')
})

test('admin password check', () => {
  assert.ok(samePassword('secret', 'secret'))
  assert.ok(!samePassword('secret', 'Secret'))
  assert.ok(!samePassword('', ''))
  assert.ok(!samePassword('x', undefined))
})
