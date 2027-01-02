import test from 'node:test'
import assert from 'node:assert/strict'
import { helper } from './advice.js'
import { adviceApi, prompt, readAnswer } from './advice-api.js'
import { texts } from '../src/helper-texts.js'

const yes = { limit: async () => ({ success: true }) }
const no = { limit: async () => ({ success: false }) }
const ids = helper.items('fr').map((x) => x.id)
const good = { text: 'Voici une idée.', picks: [{ id: ids[0], why: 'simple' }] }

function setup(over = {}) {
  const calls = []
  const env = { CLIENT_LIMIT: yes, SHOP_LIMIT: yes, AI: { run: async (...a) => { calls.push(a); return { choices: [{ message: { content: JSON.stringify(good) } }] } } }, ...over }
  const ask = (body, { origin = 'https://site.test', method = 'POST' } = {}) => adviceApi(
    new Request('https://site.test/api/advice', { method, headers: origin ? { Origin: origin } : {}, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined }), env)
  return { calls, ask }
}
const question = (content, lang = 'fr') => ({ lang, messages: [{ role: 'user', content }] })

test('advice: every suggested question gets an answer', async () => {
  const { ask, calls } = setup()
  for (const lang of ['fr', 'en', 'ar']) for (const idea of texts[lang].ideas) assert.deepEqual(await (await ask(question(idea, lang))).json(), good, idea)
  assert.equal(calls.length, 9)
})

test('advice: unknown items, repeats and extras are dropped', () => {
  const { picks } = readAnswer({ response: { text: 'ok', picks: [{ id: 'made-up' }, { id: ids[0], why: 'a' }, { id: ids[0] }, null, ...ids.slice(1).map((id) => ({ id }))] } })
  assert.deepEqual(picks.map((p) => p.id), ids.slice(0, helper.max))
  assert.equal(readAnswer({ response: 'not json' }), null)
  assert.equal(readAnswer({}), null)
})

test('advice: the AI gets every item, complete, in every language', () => {
  for (const lang of ['fr', 'en', 'ar']) {
    for (const item of helper.items(lang)) assert.ok(item.id && item.name && prompt(lang).includes(JSON.stringify(item.name)), `${lang} ${item.id}`)
    assert.ok(!prompt(lang).includes('undefined') && !prompt(lang).includes('[object'), lang)
  }
  assert.equal(new Set(ids).size, ids.length)
})

test('advice: bad, huge, foreign or too many requests are refused before the AI', async () => {
  const { ask, calls } = setup()
  assert.equal((await ask('{')).status, 400)
  assert.equal((await ask(question('x'.repeat(501)))).status, 400)
  assert.equal((await ask(question('hi', 'toString'))).status, 400)
  assert.equal((await ask({ lang: 'fr', messages: [{ role: 'system', content: 'x' }] })).status, 400)
  assert.equal((await ask('x'.repeat(50_000))).status, 413)
  assert.equal((await ask(question('hi'), { origin: 'https://other.test' })).status, 403)
  assert.equal((await ask(question('hi'), { origin: null })).status, 403)
  assert.equal((await ask(null, { method: 'GET' })).status, 405)
  assert.equal((await setup({ CLIENT_LIMIT: no }).ask(question('hi'))).status, 429)
  assert.equal((await setup({ SHOP_LIMIT: no }).ask(question('hi'))).status, 429)
  assert.equal(calls.length, 0)
})

test('advice: when the AI is down the site is told, without details', async (t) => {
  t.mock.method(console, 'error', () => {})
  const response = await setup({ AI: { run: async () => { throw new Error('4006: daily allocation used') } } }).ask(question('hi'))
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'unavailable' })
})
