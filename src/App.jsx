import { useEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import { accessoriesFor, changeQty, findProduct, modelName, needsModel, packItems, priceOf, productName, totals, whatsappUrl } from './order.js'
import { entries } from './entries.js'
import { common, texts } from './helper-texts.js'
import { reveal } from './search.js'
import Art from './Art.jsx'
import Product, { Price } from './Product.jsx'
import Cart from './Cart.jsx'
import Search from './Search.jsx'
import Helper, { HelperButton } from './Helper.jsx'
import { Drawer, MenuButton, Sidebar } from './Menu.jsx'
import MadeBy from './MadeBy.jsx'

const languages = { fr: 'Français', en: 'English', ar: 'العربية' }
const byId = (id) => config.products.find((p) => p.id === id)
const isModel = (id) => config.models.some((m) => m.id === id)

// Some phones block storage (private browsing); the site must still work.
const read = (key) => { try { return JSON.parse(localStorage.getItem(`et-${key}`)) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(`et-${key}`, JSON.stringify(value)) } catch { /* ignore */ } }

/** Ignore saved lines for products or phone models that no longer exist. */
const firstCart = () => (read('cart') ?? []).filter((l) => {
  const p = findProduct(config, l.id)
  return p && (needsModel(p) ? isModel(l.model) : l.model == null)
})

export default function App() {
  const [lang, setLang] = useState(() => (strings[read('lang')] ? read('lang') : 'fr'))
  const [model, setModel] = useState(() => read('model') ?? config.defaultModel)
  const [cart, setCart] = useState(firstCart)
  const [category, setCategory] = useState('all')
  const [menu, setMenu] = useState(false)
  const [helper, setHelper] = useState(false)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState(0)
  const t = strings[lang]
  const words = texts[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = config.name
    write('lang', lang)
  }, [lang])
  useEffect(() => write('model', model), [model])
  useEffect(() => write('cart', cart), [cart])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(0), 1600)
    return () => clearTimeout(timer)
  }, [notice])

  const add = (id, forModel) => {
    setCart((now) => changeQty(now, id, forModel, 1))
    setNotice(Date.now())
  }
  const cards = (list, place) => (
    <ul className="products">
      {list.map((p) => <Product key={p.id} id={place && `${place}-${p.id}`} product={p} model={model} lang={lang} t={t} onAdd={add} />)}
    </ul>
  )

  const count = cart.reduce((sum, l) => sum + l.qty, 0)
  const known = modelName(config, model)
  const featured = byId(config.featured)
  const shown = config.products.filter((p) => category === 'all' || p.category === category)

  const show = (id) => { setCategory('all'); reveal(`shop-${id}`) }
  const groups = [
    { title: t.categories, links: ['all', ...config.categories].map((c) => ({
      label: t[c], count: config.products.filter((p) => c === 'all' || p.category === c).length, current: category === c,
      onClick: () => { setCategory(c); reveal('shop', 'start') },
    })) },
    { links: [
      { label: words.phoneStep, onClick: () => reveal('phone') },
      { label: t.deals, onClick: () => reveal('deals', 'start') },
      { label: words.button, onClick: () => setHelper(true) },
      { label: words.contact, onClick: () => reveal('contact', 'start') },
    ] },
  ]
  /** A suggestion of the chat. "case:nova5" is the case for the Nova 5. */
  const suggestion = (key) => {
    const [id, forModel = null] = key.split(':')
    const product = findProduct(config, id)
    if (!product || (needsModel(product) ? !isModel(forModel) : forModel)) return null
    return {
      name: productName(config, id, lang, t) + (forModel ? ` (${modelName(config, forModel)})` : ''),
      price: `${priceOf(config, id, forModel).toLocaleString('fr-FR')} ${t.dh}`,
      photo: `${import.meta.env.BASE_URL}photos/${id === 'pack' ? 'case' : id}.webp`,
      info: product.info?.[lang],
      show: () => { if (forModel) setModel(forModel); if (id === 'pack') reveal('pack'); else show(id) },
      act: { label: t.add, done: t.added, run: () => add(id, forModel) },
    }
  }

  return (
    <>
      <header className="head">
        <div className="wrap">
          <div className="top">
            <MenuButton label={words.menu} onClick={() => setMenu(true)} />
            <a className="brand" href="#"><img src={`${import.meta.env.BASE_URL}${config.logo}`} alt="" width="32" height="32" />{config.name}</a>
            <button className="cart-button" onClick={() => setOpen(true)}>{t.cart} <span>{count}</span></button>
          </div>
          <div role="group" aria-label={t.language} className="languages">
            {Object.entries(languages).map(([code, label]) => (
              <button key={code} lang={code} aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>
            ))}
          </div>
          <Search lang={lang} entries={entries(lang)} onPick={show} onHelp={() => setHelper(true)} />
          <fieldset id="phone" className="chooser" tabIndex={-1}>
            <legend><h1>{t.which}</h1></legend>
            {[...config.models, { id: 'other', name: t.other }].map((m) => (
              <label key={m.id}><input type="radio" name="model" checked={model === m.id} onChange={() => setModel(m.id)} /><span>{m.name}</span></label>
            ))}
          </fieldset>
        </div>
      </header>

      <div className="with-sidebar">
        <Sidebar label={words.menu} groups={groups} />
        <main>
          <section aria-live="polite">
            <h2>{known ? t.fitsTitle.replace('{m}', known) : t.universal}</h2>
            {!known && <p className="hint left">{t.otherHint}</p>}
            {known && (
              <div className="pack" id="pack" tabIndex={-1}>
                <div>
                  <strong>{t.packName}</strong>
                  <small>{packItems(config, model).map((p) => p.name[lang]).join(' + ')}</small>
                  <small>{t.save.replace('{n}', config.pack.discount)}</small>
                </div>
                <button className="button pick" onClick={() => add('pack', model)}>{t.add}: {priceOf(config, 'pack', model)} {t.dh}</button>
              </div>
            )}
            {cards(accessoriesFor(config, model))}
          </section>

          <section className="featured">
            <p>{t.featured}</p>
            <h2>{featured.name[lang]}</h2>
            <p>{featured.info[lang]}</p>
            <Art id={featured.id} size={240} />
            <Price value={featured.price} t={t} />
            <button className="button" onClick={() => add(featured.id, null)}>{t.add}</button>
          </section>

          <section id="deals" tabIndex={-1}>
            <h2>{t.deals}</h2>
            {cards(config.weekDeals.map(byId))}
          </section>

          <section id="shop" tabIndex={-1}>
            <h2>{t.categories}</h2>
            <div className="filters" role="group" aria-label={t.categories}>
              {['all', ...config.categories].map((c) => (
                <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{t[c]}</button>
              ))}
            </div>
            {cards(shown, 'shop')}
          </section>
        </main>
      </div>

      <footer id="contact" tabIndex={-1}>
        <h2>{t.contact}</h2>
        <p>{config.address[lang]}</p>
        <p>{t.hours}: {config.hours[lang]}</p>
        <p>{t.phone}: <a href={`tel:${config.phone.replaceAll(' ', '')}`} dir="ltr">{config.phone}</a></p>
      <MadeBy lang={lang} /></footer>

      <div className="toast" role="status">{notice ? t.added : ''}</div>
      {count > 0 && !open && (
        <button className="bar" onClick={() => setOpen(true)}>
          <span>{t.viewCart} ({count})</span>
          <span>{totals(cart, config, 'pickup').total} {t.dh}</span>
        </button>
      )}
      <HelperButton lang={lang} raised={count > 0} onClick={() => setHelper(true)} />
      <Drawer open={menu} onClose={() => setMenu(false)} label={words.menu} closeLabel={common[lang].close} groups={groups} />
      <Helper open={helper} onClose={() => setHelper(false)} lang={lang} item={suggestion} contactUrl={(text) => whatsappUrl(config.whatsappNumber, text)} />
      <Cart open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} lang={lang} t={t} />
    </>
  )
}
