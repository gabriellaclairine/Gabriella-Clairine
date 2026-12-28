import { Link } from 'react-router-dom'
import Title from '../components/Title'
import Reveal from '../components/Reveal'
import CaseNav from '../components/CaseNav'
import { Actions, Blocks } from '../components/Blocks'
import { Picture } from '../components/Cards'
import { LABELS, panelColor, CASE_PROJECTS, PROJECTS_PAGE } from '../data'

export default function Case({ slug }: { slug: string }) {
  const p = CASE_PROJECTS.find((x) => x.case?.slug === slug)!
  const c = p.case!
  return (
    <>
      <section className="mast"><div className="wrap narrow">
        {p.hidden && <p className="draft-note">Draf. Hanya terlihat di laptop ini.</p>}
        <p className="crumbs"><Link to="/projects">{PROJECTS_PAGE.title}</Link> / {c.title}</p>
        <h1><Title text={c.title} /></h1>
        <p className="lead">{c.lead}</p>
        <Actions items={c.actions} />
        <ul className="chips">{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </div></section>
      {(p.image || p.art) && <div className="wrap"><Reveal tilt={-1.5} className="case-art"><div style={{ background: panelColor(p) }}><Picture p={p} /></div></Reveal></div>}
      {(c.tiles.length > 0 || c.note) && <section className="sec tight"><div className="wrap narrow">
        <Reveal>
          {c.tiles.length > 0 && <ul className="tiles">{c.tiles.map(([n, l]) => <li key={l}><b>{n}</b><span>{l}</span></li>)}</ul>}
          {c.note && <p className="note">{c.note}</p>}
        </Reveal>
      </div></section>}
      {c.steps.length > 0 && <section className="sec"><div className="wrap how">
        <div className="how-head"><h2>{LABELS.how}</h2>{c.stepsNote && <p className="note">{c.stepsNote}</p>}</div>
        <ol className="steps">{c.steps.map(([t, d]) => <li key={t}><Reveal><h3>{t}</h3><p>{d}</p></Reveal></li>)}</ol>
      </div></section>}
      <section className="sec"><div className="wrap narrow">
        {c.decisions.length > 0 && <Reveal><h2>{LABELS.decisions}</h2><div className="prose">{c.decisions.map((d) => <p key={d}>{d}</p>)}</div></Reveal>}
        <Blocks items={c.sections} />
        <CaseNav href={`/projects/${c.slug}`} />
      </div></section>
    </>
  )
}
