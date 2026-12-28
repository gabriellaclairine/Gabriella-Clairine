import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Scene from './Scene'
import Reveal from './Reveal'
import Drag from './Drag'
import { LINES, panelColor, PROJECTS, type Project } from '../data'

export function ProjectLink({ href, className, children, color }: { href: string; className?: string; children: ReactNode; color?: string }) {
  const style = color ? { background: color } : undefined
  return href.startsWith('/')
    ? <Link className={className} style={style} to={href} draggable={false}>{children}</Link>
    : <a className={className} style={style} href={href} draggable={false} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}>{children}</a>
}

export function Picture({ p }: { p: Project }) {
  return p.image ? <img src={p.image} alt="" loading="lazy" /> : <Scene name={p.art} />
}

/** Big coloured panels. The first and every fourth one take the full width. */
export function Panels({ items }: { items: Project[] }) {
  return (
    <div className="panels">
      {items.map((p, i) => (
        <Reveal key={p.title} className="panel-slot" tilt={i % 2 ? 2 : -2}>
          <ProjectLink href={p.href} className="panel" color={panelColor(p)}>
            <span className="panel-art"><Picture p={p} /></span>
            <span className="panel-text">
              <h3>{p.title}</h3>
              <span className="panel-blurb">{p.blurb}</span>
              <span className="panel-foot">
                <span className="go">{p.label}</span>
                {p.metric[0] && <span className="metric"><b>{p.metric[0]}</b> {p.metric[1]}</span>}
              </span>
            </span>
          </ProjectLink>
        </Reveal>
      ))}
    </div>
  )
}

/** Every project as a coloured tag that can be opened or moved around. */
export function Tags() {
  return (
    <div className="pile">
      {PROJECTS.filter((p) => p.mapTitle).map((p, i) => (
        <Drag key={p.title} rotate={[-3, 2, -1.5, 4, -2, 1.5, 3, -4][i % 8]}><ProjectLink href={p.href} className="tag" color={LINES[p.line].color}>{p.mapTitle}</ProjectLink></Drag>
      ))}
    </div>
  )
}

export function Row({ p }: { p: Project }) {
  return (
    <li><ProjectLink href={p.href} className="row">
      <span className="swatch" style={{ background: LINES[p.line].color }} aria-hidden="true" />
      <b>{p.title}</b><span className="row-blurb">{p.blurb}</span><span className="row-label">{p.label}</span>
    </ProjectLink></li>
  )
}
