// Search rules. No React here, so they are easy to test. What can be found is in entries.js.

/** Lower case, without accents, hyphens or Arabic spelling variants, so "creme" finds "Crème". */
export const simplify = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0640]/g, '')
  .replace(/œ/g, 'oe').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[-_]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/** Entries where every typed word appears in the name or the other texts. Matches in the name come first. */
export function search(entries, query) {
  const words = simplify(query).split(' ').filter(Boolean)
  if (!words.length) return []
  // One letter alone would match almost everything, so it must start a word.
  const has = (text, word) => (word.length > 1 ? text.includes(word) : ` ${text}`.includes(` ${word}`))
  const found = entries.map((entry) => {
    const name = simplify(entry.name)
    const all = `${name} ${simplify(entry.text)}`
    const hit = words.every((w) => has(all, w)) || (words.join('').length > 3 && all.replaceAll(' ', '').includes(words.join('')))
    return hit && { entry, rank: name.startsWith(words[0]) ? 0 : words.every((w) => has(name, w)) ? 1 : 2 }
  })
  return found.filter(Boolean).sort((a, b) => a.rank - b.rank).map((f) => f.entry)
}

/** Scrolls to something on the page and focuses it, once the page has been redrawn and any dialog has closed. */
export const reveal = (id, block = 'center') => setTimeout(() => {
  const element = document.getElementById(id)
  element?.scrollIntoView({ block })
  element?.focus({ preventScroll: true })
}, 60)
