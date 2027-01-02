import test from 'node:test'
import assert from 'node:assert/strict'
import { search, simplify } from './search.js'
import { entries } from './entries.js'
import { common, texts } from './helper-texts.js'

test('search: everything can be found by its name, whatever the accents and capitals', () => {
  for (const lang of ['fr', 'en', 'ar']) {
    const all = entries(lang)
    assert.ok(all.length)
    for (const entry of all) {
      assert.ok(entry.name && entry.info && !entry.text.includes('undefined') && !entry.text.includes('[object'), `${lang} ${entry.id}`)
      for (const typed of [entry.name, simplify(entry.name), entry.name.toUpperCase()]) assert.ok(search(all, typed).some((e) => e.id === entry.id), `${lang} ${typed}`)
    }
  }
})

test('search: nothing typed or an unknown word gives nothing', () => {
  assert.deepEqual(search(entries('fr'), '  '), [])
  assert.deepEqual(search(entries('fr'), 'zzxxqq'), [])
})

test('search, menu and chat texts exist in every language', () => {
  for (const set of [common, texts]) for (const lang of ['en', 'ar']) assert.deepEqual(Object.keys(set[lang]).sort(), Object.keys(set.fr).sort())
})
