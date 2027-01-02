// What the search bar can find. `text` holds every language, because clients mix them.
import config from '../site.config.json' with { type: 'json' }
import { strings } from './i18n.js'

const all = (text) => Object.values(text).join(' ')
const fits = (p) => config.models.filter((m) => p.perModel || p.fits?.includes(m.id)).map((m) => m.name).join(' ')

export const entries = (lang) => config.products.map((p) => ({
  id: p.id,
  name: p.name[lang],
  info: `${strings[lang][p.category]} · ${p.info[lang]}`,
  text: `${all(p.name)} ${all(p.info)} ${Object.values(strings).map((t) => t[p.category]).join(' ')} ${fits(p)}`,
  price: `${p.price} ${strings[lang].dh}`,
  photo: `photos/${p.id}.webp`,
}))
