import assert from 'node:assert/strict'
import test from 'node:test'
import { greeting } from '../src/services/greeting.js'

test('greets by name', () => {
  assert.equal(greeting('Sam'), 'Welcome to Sam')
})
