import { useEffect, useRef, useState } from 'react'
import { common, texts } from './helper-texts.js'
import './helper.css'

/** What the AI reads back of its own answers: the text and which items it picked. */
const forServer = (m) => ({ role: m.role, content: m.role === 'user' ? m.text : JSON.stringify({ text: m.text, picks: m.picks.map(({ id }) => ({ id })) }) })

/**
 * The advice chat. `item(id)` gives what to show for a suggestion:
 * { name, info, price, photo, show(), act: { label, run(), done } }, or nothing if it no longer exists.
 */
export default function Helper({ open, onClose, lang, item, contactUrl }) {
  const t = { ...common[lang], ...texts[lang] }
  const dialog = useRef(null)
  const input = useRef(null)
  const last = useRef(null)
  const request = useRef(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [state, setState] = useState('idle') // idle, waiting, busy or unavailable
  const [done, setDone] = useState('')

  useEffect(() => {
    if (open && !dialog.current.open) {
      dialog.current.showModal()
      // On a phone this would open the keyboard over the suggestions.
      if (matchMedia('(pointer: fine)').matches) input.current.focus()
    }
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  useEffect(() => { last.current?.scrollIntoView({ block: 'start' }) }, [messages, state])

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(''), 1600)
    return () => clearTimeout(timer)
  }, [done])

  const ask = async (conversation) => {
    const control = new AbortController()
    request.current = control
    setMessages(conversation)
    setState('waiting')
    const timer = setTimeout(() => control.abort(), 30_000)
    let next = 'unavailable'
    try {
      const response = await fetch('/api/advice', {
        method: 'POST', signal: control.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, messages: conversation.slice(-11).map(forServer) }),
      })
      const answer = response.ok ? await response.json() : null
      if (response.status === 429) next = 'busy'
      if (answer?.refused || answer?.text) {
        if (request.current !== control) return
        setMessages([...conversation, { role: 'assistant', text: answer.refused ? t.refused : answer.text, picks: (answer.picks ?? []).filter((p) => item(p.id)) }])
        next = 'idle'
      }
    } catch { /* offline, too slow, or not running: the same message for the client */ } finally { clearTimeout(timer) }
    if (request.current === control) setState(next) // not if a new conversation was started meanwhile
  }

  const send = (text) => {
    if (!text.trim() || state === 'waiting') return
    setDraft('')
    // After a failure the unanswered question is replaced, so questions and answers still alternate.
    const answered = messages.at(-1)?.role === 'user' ? messages.slice(0, -1) : messages
    ask([...answered, { role: 'user', text: text.trim() }])
  }
  const restart = () => {
    const previous = request.current
    request.current = null
    previous?.abort()
    setMessages([])
    setState('idle')
    input.current.focus()
  }

  const lastQuestion = messages.findLastIndex((m) => m.role === 'user')
  return (
    <dialog ref={dialog} className="helper" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()} aria-labelledby="helper-title">
      <div className="helper-body">
        <header>
          <h2 id="helper-title">{t.title}</h2>
          <button type="button" className="helper-close" onClick={onClose} aria-label={t.close}>×</button>
        </header>
        <p className="helper-notice">{t.notice}</p>

        <div className="chat" role="log" aria-label={t.title}>
          {messages.map((m, i) => (
            <div key={i} className={`chat-${m.role}`} ref={i === lastQuestion ? last : null}>
              <p dir="auto"><span className="helper-hidden">{m.role === 'user' ? t.you : t.title} : </span>{m.text}</p>
              {m.picks?.length > 0 && (
                <ol>
                  {m.picks.map((p) => {
                    const x = item(p.id)
                    const key = `${i}-${p.id}`
                    return x && (
                      <li key={p.id}>
                        {x.photo && <img src={x.photo} alt="" width="56" height="64" loading="lazy" />}
                        <div>
                          <button type="button" className="helper-link" onClick={() => { onClose(); x.show() }}>{x.name}</button>
                          <small dir="auto">{p.why || x.info}</small>
                          {x.price && <strong>{x.price}</strong>}
                        </div>
                        {x.act && <button type="button" className="helper-act" onClick={() => { if (x.act.done) setDone(key); else onClose(); x.act.run() }} aria-label={`${x.act.label}: ${x.name}`}>{done === key ? x.act.done : x.act.label}</button>}
                      </li>
                    )
                  })}
                </ol>
              )}
            </div>
          ))}
          {state === 'waiting' && <p className="chat-waiting">{t.waiting}</p>}
        </div>

        {messages.length === 0 && (
          <div className="helper-ideas">
            <p>{t.start}</p>
            {t.ideas.map((idea) => <button type="button" key={idea} onClick={() => send(idea)}>{idea}</button>)}
          </div>
        )}
        {(state === 'busy' || state === 'unavailable') && (
          <div className="helper-failed" role="alert">
            <p>{state === 'busy' ? t.busy : t.down}</p>
            <button type="button" className="helper-act" onClick={() => ask(messages)}>{t.retry}</button>
            {contactUrl && <a href={contactUrl(messages.at(-1)?.text ?? '')} target="_blank" rel="noreferrer">{t.write}</a>}
          </div>
        )}
        <p className="helper-hidden" role="status">{done ? t.done : ''}</p>

        <form className="helper-ask" onSubmit={(e) => { e.preventDefault(); send(draft) }}>
          <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} aria-label={t.ask} placeholder={t.ask} autoComplete="off" enterKeyHint="send" dir="auto" />
          <button className="helper-act" aria-disabled={state === 'waiting' || !draft.trim()}>{t.send}</button>
        </form>
        {messages.length > 0 && <button type="button" className="helper-link" onClick={restart}>{t.restart}</button>}
      </div>
    </dialog>
  )
}

/** The floating button that opens the chat. `raised` keeps it above a bar at the bottom of the screen. */
export const HelperButton = ({ lang, onClick, raised }) => (
  <button type="button" className={`helper-button${raised ? ' raised' : ''}`} onClick={onClick} aria-haspopup="dialog">{texts[lang].button}</button>
)
