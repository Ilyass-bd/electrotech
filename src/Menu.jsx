import { useEffect, useRef } from 'react'
import './menu.css'

/** `groups` is a list of { title, links: [{ label, count, href, onClick, current }] }. */
function Links({ groups, onLeave }) {
  return groups.map((group, i) => (
    <div key={i} className="menu-group">
      {group.title && <h2>{group.title}</h2>}
      <ul>
        {group.links.map((l) => {
          const inside = <>{l.label}{l.count != null && <small>{l.count}</small>}</>
          const leave = () => { onLeave?.(); l.onClick?.() }
          return (
            <li key={l.label}>
              {l.href
                ? <a href={l.href} aria-current={l.current ? 'true' : undefined} onClick={leave}>{inside}</a>
                : <button type="button" aria-current={l.current ? 'true' : undefined} onClick={leave}>{inside}</button>}
            </li>
          )
        })}
      </ul>
    </div>
  ))
}

export const MenuButton = ({ label, onClick }) => (
  <button type="button" className="menu-button" onClick={onClick} aria-label={label} aria-haspopup="dialog">
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
  </button>
)

/** Always visible beside the page on a wide screen. */
export const Sidebar = ({ label, groups }) => <nav className="sidebar" aria-label={label}><Links groups={groups} /></nav>

/** The same links in a panel that slides in on phones and tablets. */
export function Drawer({ open, onClose, label, closeLabel, groups }) {
  const dialog = useRef(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])
  // Turning a tablet can make room for the sidebar: the panel is then no longer needed.
  useEffect(() => {
    const wide = matchMedia('(min-width: 64rem)')
    const check = () => wide.matches && close.current()
    wide.addEventListener('change', check)
    return () => wide.removeEventListener('change', check)
  }, [])
  return (
    <dialog ref={dialog} className="drawer" aria-label={label} onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <nav aria-label={label}>
        <button type="button" className="helper-close" onClick={onClose} aria-label={closeLabel}>×</button>
        <Links groups={groups} onLeave={onClose} />
      </nav>
    </dialog>
  )
}
