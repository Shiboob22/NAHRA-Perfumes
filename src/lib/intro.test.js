import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shouldPlayIntro } from './intro.js'

const fake = (init = {}) => {
  const m = { ...init }
  return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v) } }
}

test('reduced -> false', () => assert.equal(shouldPlayIntro({ reduced: true, storage: fake() }), false))
test('null storage -> false', () => assert.equal(shouldPlayIntro({ reduced: false, storage: null }), false))
test('getItem throws -> false', () => {
  const s = { getItem() { throw new Error('x') }, setItem() {} }
  assert.equal(shouldPlayIntro({ reduced: false, storage: s }), false)
})
test('setItem throws -> false', () => {
  const s = { getItem: () => null, setItem() { throw new Error('x') } }
  assert.equal(shouldPlayIntro({ reduced: false, storage: s }), false)
})
test('flag set -> false', () => assert.equal(shouldPlayIntro({ reduced: false, storage: fake({ 'nahra-intro': '1' }) }), false))
test('first visit -> true and flag written', () => {
  const s = fake()
  assert.equal(shouldPlayIntro({ reduced: false, storage: s }), true)
  assert.equal(s.getItem('nahra-intro'), '1')
})
