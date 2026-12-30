import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isSaved } from './productDetails.js'

test('wishlist state is local to each SKU and defaults to false', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const saved = new Map([['ventum_saved:ONE', '1']])
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => saved.get(key) ?? null },
  })
  try {
    assert.equal(isSaved('ONE'), true)
    assert.equal(isSaved('TWO'), false)
    saved.set('ventum_saved:TWO', '1')
    saved.delete('ventum_saved:ONE')
    assert.equal(isSaved('ONE'), false)
    assert.equal(isSaved('TWO'), true)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('wishlist read handles blocked storage without crashing', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem() { throw new Error('Storage unavailable') } },
  })
  try {
    assert.equal(isSaved('ONE'), false)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})
