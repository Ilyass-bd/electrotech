import test from 'node:test'
import assert from 'node:assert/strict'
import config from '../site.config.json' with { type: 'json' }
import { accessoriesFor, packItems, priceOf, changeQty, totals, validate, message, whatsappUrl } from './order.js'
import { strings } from './i18n.js'

const ids = (model) => accessoriesFor(config, model).map((p) => p.id)

test('each phone only gets the charger that fits it', () => {
  assert.ok(ids('nova5').includes('charger-30') && !ids('nova5').includes('charger-12'))
  assert.ok(ids('orbitmini').includes('charger-12') && !ids('orbitmini').includes('charger-30'))
  assert.ok(!ids('nova5').includes('mouse'))
})

test('an unknown phone only gets universal accessories', () => {
  assert.deepEqual(ids('other'), ['buds-go', 'buds-pro', 'powerbank'])
})

test('every model has a pack, cheaper than the three items alone', () => {
  for (const { id } of config.models) {
    const separate = packItems(config, id).reduce((sum, p) => sum + p.price, 0)
    assert.equal(priceOf(config, 'pack', id), separate - config.pack.discount)
  }
  assert.equal(priceOf(config, 'pack', 'nova5'), 229)
  assert.equal(priceOf(config, 'pack', 'orbitmini'), 169)
})

test('the same case for two phones is two lines, and quantity stops at 20', () => {
  let cart = changeQty(changeQty([], 'case', 'nova5', 1), 'case', 'nova4', 1)
  assert.equal(cart.length, 2)
  assert.equal(changeQty(cart, 'case', 'nova5', 50)[0].qty, 20)
  assert.equal(changeQty(cart, 'case', 'nova4', -1).length, 1)
})

test('delivery costs 40 DH under 1000 DH, free from 1000 DH, pickup is free', () => {
  const small = changeQty([], 'buds-go', null, 1)
  assert.deepEqual(totals(small, config, 'delivery'), { subtotal: 249, fee: 40, total: 289 })
  assert.equal(totals(small, config, 'pickup').total, 249)
  assert.equal(totals(changeQty([], 'phone-nova5', null, 1), config, 'delivery').fee, 0)
})

test('an address is needed only for delivery', () => {
  const form = { name: 'Sara', address: '', note: '' }
  assert.equal(validate({ ...form, method: 'delivery' }).address, 'errorAddress')
  assert.deepEqual(validate({ ...form, method: 'pickup' }), {})
})

test('the message names the phone model in every language', () => {
  for (const lang of ['fr', 'en', 'ar']) {
    const text = message({ cart: changeQty([], 'pack', 'nova4', 1), config, lang, t: strings[lang], form: { name: 'Sara', method: 'pickup', address: '', note: '' } })
    assert.match(text, /Nova 4/)
    assert.match(text, /229/)
    assert.ok(text.includes(strings[lang].packName))
  }
})

test('the link keeps the message intact', () => {
  assert.equal(whatsappUrl('', 'a & b'), 'https://wa.me/?text=a%20%26%20b')
})

test('the three languages have the same texts', () => {
  const keys = (l) => Object.keys(strings[l]).sort()
  assert.deepEqual(keys('en'), keys('fr'))
  assert.deepEqual(keys('ar'), keys('fr'))
})

test('the colours keep text readable (WCAG AA)', () => {
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  const c = config.colors
  for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['muted', 'bg'], ['muted', 'card'], ['brandInk', 'brand'], ['pickInk', 'pick'], ['tagInk', 'tag'], ['ok', 'card']]) {
    assert.ok(ratio(c[fg], c[bg]) >= 4.5, `${fg} on ${bg} is ${ratio(c[fg], c[bg]).toFixed(2)}`)
  }
})
