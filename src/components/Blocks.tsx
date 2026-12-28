import type { ReactNode } from 'react'
import type { Action, Block } from '../data'
import { ProjectLink } from './Cards'
import Reveal from './Reveal'

/** **bold** and [text](link) inside a paragraph. Everything else is plain text. */
const inline = (text: string): ReactNode[] => text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/).map((s, i) => {
  if (/^\*\*[^*]+\*\*$/.test(s)) return <strong key={i}>{s.slice(2, -2)}</strong>
  const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(s)
  return link ? <ProjectLink key={i} href={link[2]}>{link[1]}</ProjectLink> : s
})

/** A blank line starts a new paragraph. Lines that start with "- " become a list. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).filter((t) => t.trim()).map((part, i) => {
    const lines = part.trim().split('\n')
    return lines.every((l) => /^\s*- /.test(l))
      ? <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*- /, ''))}</li>)}</ul>
      : <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l)}</span>)}</p>
  })}</>
}

export function Blocks({ items }: { items: Block[] }) {
  return <>{items.map((s, i) => (
    <Reveal key={i} className="block">
      {s.heading && <h2>{s.heading}</h2>}
      {s.text && <div className="prose"><Rich text={s.text} /></div>}
      {s.image && <figure><img src={s.image} alt={s.alt} loading="lazy" />{s.caption && <figcaption>{s.caption}</figcaption>}</figure>}
    </Reveal>
  ))}</>
}

export function Actions({ items }: { items: Action[] }) {
  return items.length > 0 && <p className="acts">{items.map((a, i) => <ProjectLink key={i} className={`btn${i > 0 ? ' ghost' : ''}`} href={a.href}>{a.label}</ProjectLink>)}</p>
}
