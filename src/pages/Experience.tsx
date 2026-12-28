import Title from '../components/Title'
import { ProjectLink } from '../components/Cards'
import Reveal from '../components/Reveal'
import { EXPERIENCE, HONORS, LABELS } from '../data'

export default function Experience() {
  return (
    <>
      <section className="mast"><div className="wrap narrow">
        <h1><Title text={EXPERIENCE.title} /></h1>
        <p className="lead">{EXPERIENCE.lead}</p>
      </div></section>
      <section className="sec tight"><div className="wrap narrow">
        <ol className="timeline">
          {EXPERIENCE.items.map((e) => (
            <li key={e.role + e.when}><Reveal>
              <p className="when">{e.when}</p>
              <h3>{e.role}</h3><p className="org">{e.org}</p>
              <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
              {e.link && <p><ProjectLink className="more" href={e.link}>{e.link.startsWith('/projects/') ? LABELS.readCase : LABELS.readMore}</ProjectLink></p>}
            </Reveal></li>
          ))}
        </ol>
        {HONORS.length > 0 && <Reveal>
          <h2>{EXPERIENCE.honorsTitle}</h2>
          <ul className="honors">{HONORS.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        </Reveal>}
      </div></section>
    </>
  )
}
