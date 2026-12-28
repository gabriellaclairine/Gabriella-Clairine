import { Link } from 'react-router-dom'
import { EXPERIENCE, LABELS, neighbours } from '../data'

export default function CaseNav({ href }: { href: string }) {
  const { prev, next } = neighbours(href)
  return (
    <nav className="next" aria-label="More case studies">
      {prev ? <Link to={prev.href}>&larr; {LABELS.prev}: {prev.title}</Link> : <Link to="/projects">&larr; {LABELS.allProjects}</Link>}
      {next ? <Link to={next.href}>{LABELS.next}: {next.title} &rarr;</Link> : <Link to="/experience">{LABELS.next}: {EXPERIENCE.title.toLowerCase()} &rarr;</Link>}
    </nav>
  )
}
