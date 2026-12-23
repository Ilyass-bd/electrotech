import { useEffect, useRef, useState } from 'react'
import config from '../site.config.json'
import Art from './Art.jsx'
import { changeQty, totals, validate, message, whatsappUrl, findProduct, priceOf, productName, modelName } from './order.js'

export default function Cart({ open, onClose, cart, setCart, lang, t }) {
  const dialog = useRef(null)
  const [form, setForm] = useState({ name: '', address: '', note: '', method: 'delivery' })
  const [errors, setErrors] = useState({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
    if (!open) setReady(false)
  }, [open])

  const { subtotal, fee, total } = totals(cart, config, form.method)
  const text = ready ? message({ cart, config, form, lang, t }) : ''
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length === 0) setReady(true)
    else e.currentTarget.elements[Object.keys(found)[0]].focus()
  }

  const field = (key, props) => (
    <label className="field">
      <span>{t[key]}</span>
      {props.rows ? <textarea name={key} value={form[key]} onChange={set(key)} {...props} /> : <input name={key} value={form[key]} onChange={set(key)} aria-invalid={!!errors[key]} {...props} />}
      {errors[key] && <em role="alert">{t[errors[key]]}</em>}
    </label>
  )

  return (
    <dialog ref={dialog} className="sheet" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()} aria-labelledby="cart-title">
      <div className="sheet-body">
        <header>
          <h2 id="cart-title">{ready ? t.readyTitle : t.yourCart}</h2>
          <button className="round" onClick={onClose} aria-label={t.close}>×</button>
        </header>

        {cart.length === 0 ? (
          <div className="empty">
            <p>{t.empty}</p>
            <a className="button" href="#shop" onClick={onClose}>{t.browse}</a>
          </div>
        ) : ready ? (
          <div role="status">
            <p>{t.readyText}</p>
            <pre className="bubble" dir="auto">{text}</pre>
            <a className="button whatsapp" href={whatsappUrl(config.whatsappNumber, text)} target="_blank" rel="noreferrer">{t.openWhatsapp}</a>
            <div className="links">
              <button className="link" onClick={() => setReady(false)}>{t.edit}</button>
              <button className="link" onClick={() => { setCart([]); setReady(false); onClose() }}>{t.newOrder}</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <ul className="lines">
              {cart.map((l) => {
                const p = findProduct(config, l.id)
                const name = productName(config, l.id, lang, t)
                return (
                  <li key={l.key}>
                    <Art shape={p.shape} color={p.color} size={56} />
                    <div>
                      <strong>{name}</strong>
                      <small>{l.model ? `${modelName(config, l.model)}, ` : ''}{priceOf(config, l.id, l.model) * l.qty} {t.dh}</small>
                    </div>
                    <div className="qty">
                      <button type="button" className="round" onClick={() => setCart(changeQty(cart, l.id, l.model, -1))} aria-label={`${t.less}: ${name}`}>−</button>
                      <span>{l.qty}</span>
                      <button type="button" className="round" onClick={() => setCart(changeQty(cart, l.id, l.model, 1))} aria-label={`${t.add} ${name}`}>+</button>
                    </div>
                  </li>
                )
              })}
            </ul>

            <fieldset className="choice">
              <legend>{t.method}</legend>
              {['delivery', 'pickup'].map((m) => (
                <label key={m}><input type="radio" name="method" value={m} checked={form.method === m} onChange={set('method')} />{t[m]}</label>
              ))}
            </fieldset>

            <dl className="sum">
              <div><dt>{t.subtotal}</dt><dd>{subtotal} {t.dh}</dd></div>
              {form.method === 'delivery' && <div><dt>{t.delivery}</dt><dd>{fee ? `${fee} ${t.dh}` : t.free}</dd></div>}
              <div className="grand"><dt>{t.total}</dt><dd>{total} {t.dh}</dd></div>
            </dl>
            {fee > 0 && <p className="hint">{t.freeHint.replace('{n}', config.delivery.freeFrom - subtotal)}</p>}

            {field('name', { autoComplete: 'given-name', maxLength: 40 })}
            {form.method === 'delivery' && field('address', { autoComplete: 'street-address', maxLength: 120 })}
            {field('note', { rows: 2, maxLength: 200 })}
            <button className="button whatsapp">{t.send}</button>
            <p className="hint">{t.payLater}</p>
          </form>
        )}
      </div>
    </dialog>
  )
}
