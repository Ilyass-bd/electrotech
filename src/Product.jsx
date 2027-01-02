import Art from './Art.jsx'
import { modelName } from './order.js'
import config from '../site.config.json'

export const Price = ({ value, t }) => <span className="tag">{value.toLocaleString('fr-FR')} <small>{t.dh}</small></span>

export default function Product({ id, product, model, lang, t, onAdd }) {
  const known = modelName(config, model)
  const fits = product.perModel || product.fits?.length
  const blocked = product.perModel && !known
  return (
    <li className="card" id={id} tabIndex={id ? -1 : undefined}>
      <div className="photo"><Art id={product.id} size={120} /></div>
      <h3>{product.name[lang]}</h3>
      {fits && known && (product.perModel || product.fits.includes(model))
        ? <p className="ok">✓ {t.fitsWith.replace('{m}', known)}</p>
        : <p>{product.info[lang]}</p>}
      <div className="buy">
        <Price value={product.price} t={t} />
        {blocked
          ? <a className="button small" href="#phone">{t.chooseModel}</a>
          : <button className="plus" onClick={() => onAdd(product.id, product.perModel ? model : null)} aria-label={`${t.add} ${product.name[lang]}`}>+</button>}
      </div>
    </li>
  )
}
