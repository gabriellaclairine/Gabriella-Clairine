import { useState } from 'react'
import Title from '../components/Title'
import { Panels, Row } from '../components/Cards'
import { FEATURED, LABELS, LINES, MORE, PROJECTS_PAGE as P, type Line } from '../data'

export default function Projects() {
  const [f, setF] = useState<'all' | Line>('all')
  const rest = MORE.filter((p) => f === 'all' || p.line === f)
  return (
    <>
      <section className="mast">
        <div className="wrap">
          <h1><Title text={P.title} /></h1>
          <p className="lead">{P.lead}</p>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <Panels items={FEATURED} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2>{P.moreTitle}</h2>
          <div className="filters" role="group" aria-label="Filter by line">
            {(['all', 'analysis', 'ml', 'nlp'] as const).map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={f === k} onClick={() => setF(k)}>{k === 'all' ? LABELS.filterAll : LINES[k].short}</button>
            ))}
          </div>
          <p className="count" aria-live="polite">{rest.length} {rest.length === 1 ? 'project' : 'projects'} {LABELS.shown}</p>
          <ul className="rows">{rest.map((p) => <Row key={p.title} p={p} />)}</ul>
          {P.reposLink && <p className="acts"><a className="btn ghost" href={P.reposLink}>{P.reposLabel}</a></p>}
        </div>
      </section>
    </>
  )
}
