// Compatibility, cart and WhatsApp message rules. No React here, so they are easy to test.

/** Some products (case, screen glass, pack) are ordered for one phone model. */
export const needsModel = (product) => product.id === 'pack' || !!product.perModel

/** The pack: case, screen glass and the charger that fits, cheaper together. */
export function packItems(config, model) {
  const byId = (id) => config.products.find((p) => p.id === id)
  const charger = config.pack.chargers.map(byId).find((c) => c.fits.includes(model))
  return [...config.pack.items.map(byId), charger]
}

export const findProduct = (config, id) =>
  id === 'pack' ? { id: 'pack', shape: 'case', color: '#ff7a59' } : config.products.find((p) => p.id === id)

export function priceOf(config, id, model) {
  if (id !== 'pack') return findProduct(config, id).price
  return packItems(config, model).reduce((sum, p) => sum + p.price, 0) - config.pack.discount
}

/** Everything except phones and laptops that works with this phone. An unknown model only gets universal items. */
export function accessoriesFor(config, model) {
  const known = config.models.some((m) => m.id === model)
  const rank = (p) => (p.perModel ? 0 : p.fits ? 1 : 2)
  return config.products.filter((p) => {
    if (p.category === 'phones' || p.category === 'laptops') return false
    if (p.perModel) return known
    return !p.fits || p.fits.includes(model)
  }).sort((a, b) => rank(a) - rank(b))
}

/** A cart line is identified by the product and the phone model (if it needs one). */
export const lineKey = (id, model) => (model == null ? id : `${id}:${model}`)

export function changeQty(cart, id, model, step) {
  const key = lineKey(id, model)
  const found = cart.find((l) => l.key === key)
  if (!found) return step > 0 ? [...cart, { key, id, model, qty: Math.min(step, 20) }] : cart
  const qty = Math.min(found.qty + step, 20)
  return qty <= 0 ? cart.filter((l) => l !== found) : cart.map((l) => (l === found ? { ...l, qty } : l))
}

/** Delivery is free from a set amount; pickup is always free. */
export function totals(cart, config, method) {
  const subtotal = cart.reduce((sum, l) => sum + priceOf(config, l.id, l.model) * l.qty, 0)
  const fee = method === 'delivery' && subtotal > 0 && subtotal < config.delivery.freeFrom ? config.delivery.fee : 0
  return { subtotal, fee, total: subtotal + fee }
}

export function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'errorName'
  if (form.method === 'delivery' && form.address.trim().length < 8) errors.address = 'errorAddress'
  return errors
}

export const productName = (config, id, lang, t) => (id === 'pack' ? t.packName : findProduct(config, id).name[lang])
export const modelName = (config, model) => config.models.find((m) => m.id === model)?.name

export function message({ cart, config, form, lang, t }) {
  const { fee, total } = totals(cart, config, form.method)
  const lines = cart.map((l) => {
    const model = l.model ? ` (${modelName(config, l.model)})` : ''
    return `• ${l.qty} × ${productName(config, l.id, lang, t)}${model}: ${priceOf(config, l.id, l.model) * l.qty} ${t.dh}`
  })
  return [
    `${t.hello} ${config.name},`,
    ...lines,
    form.method === 'delivery' ? `${t.delivery}: ${fee ? `${fee} ${t.dh}` : t.free}` : t.pickup,
    `${t.total}: ${total} ${t.dh}`,
    `${t.name}: ${form.name.trim()}`,
    form.method === 'delivery' ? `${t.address}: ${form.address.trim()}` : null,
    form.note.trim() ? `${t.note}: ${form.note.trim()}` : null,
  ].filter(Boolean).join('\n')
}

/** With no number (demo), WhatsApp lets you choose who receives the message. */
export const whatsappUrl = (number, text) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
