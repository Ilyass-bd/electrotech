import { useId, useRef, useState } from 'react'
import { search } from './search.js'
import { common, texts } from './helper-texts.js'
import './search.css'

/** Results appear while typing. Arrows move, Enter opens, Escape closes. */
export default function Search({ lang, entries, onPick, onHelp }) {
  const t = { ...common[lang], ...texts[lang] }
  const id = useId()
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const results = search(entries, query)
  const shown = open && query.trim() !== ''
  const current = results[active]
  const none = t.none.replace('{q}', () => query.trim())

  const clear = () => { setQuery(''); setOpen(false); setActive(-1) }
  const pick = (entry) => { clear(); onPick(entry.id) }

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (shown) { setOpen(false); setActive(-1) } else clear()
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault()
      setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      const next = active === -1 && step === -1 ? results.length - 1 : (active + step + results.length) % results.length
      setActive(next)
      document.getElementById(`${id}-${results[next].id}`)?.scrollIntoView({ block: 'nearest' })
    }
  }

  return (
    <search className="finder" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setActive(-1) } }}>
      <form onSubmit={(e) => { e.preventDefault(); const entry = current ?? results[0]; if (entry) pick(entry); else setOpen(true) }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></svg>
        <input
          ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck="false" maxLength={60}
          role="combobox" aria-label={t.search} aria-autocomplete="list" aria-expanded={shown && results.length > 0} aria-controls={`${id}-list`}
          aria-activedescendant={shown && current ? `${id}-${current.id}` : undefined}
          placeholder={t.searchHint} value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1) }} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
        />
        {query && <button type="button" className="finder-clear" aria-label={t.clear} onClick={() => { clear(); input.current.focus() }}>×</button>}
      </form>
      <p className="helper-hidden" role="status">{shown ? (results.length ? t.results.replace('{n}', results.length) : none) : ''}</p>
      <div className="finder-results" hidden={!shown}>
        <ul role="listbox" id={`${id}-list`} aria-label={t.search} hidden={!results.length}>
          {results.map((x, i) => (
            <li key={x.id} id={`${id}-${x.id}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(x)}>
              {x.photo && <img src={`${import.meta.env.BASE_URL}${x.photo}`} alt="" width="48" height="48" loading="lazy" />}
              <span>{x.name}<small>{x.info}</small></span>
              {x.price && <strong>{x.price}</strong>}
            </li>
          ))}
        </ul>
        {shown && !results.length && (
          <div className="finder-none">
            <p><strong>{none}</strong></p>
            <p>{t.noneTip}</p>
            <button type="button" className="helper-act" onClick={() => { clear(); onHelp() }}>{t.button}</button>
          </div>
        )}
      </div>
    </search>
  )
}
