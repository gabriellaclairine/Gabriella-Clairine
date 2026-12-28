import { Link } from 'react-router-dom'
import Title from '../components/Title'
import Drag from '../components/Drag'
import Reveal from '../components/Reveal'
import { ABOUT, HOME, SITE, SKILLS } from '../data'

export default function About() {
  return (
    <>
      <section className="mast"><div className="wrap about-grid">
        <div>
          <h1><Title text={ABOUT.title} /></h1>
          <p className="lead">{ABOUT.lead}</p>
          <p className="acts"><Link className="btn" to="/projects">{HOME.projectsLabel}</Link><a className="btn ghost" href={`mailto:${SITE.email}`}>{SITE.emailLabel}</a></p>
        </div>
        <Drag rotate={3} className="portrait"><img src={ABOUT.portrait} width={720} height={720} draggable={false} alt={`Portrait of ${SITE.name}`} /></Drag>
      </div></section>
      {ABOUT.education && <section className="sec tight"><div className="wrap narrow"><Reveal>
        <h2>{ABOUT.educationTitle}</h2>
        <p className="prose">{ABOUT.education}</p>
      </Reveal></div></section>}
      {SKILLS.length > 0 && <section className="sec"><div className="wrap narrow"><Reveal>
        <h2>{ABOUT.skillsTitle}</h2>
        <dl className="skills">{SKILLS.map(({ name: k, items: v }) => <div key={k}><dt>{k}</dt><dd><ul className="chips">{v.map((s) => <li key={s}>{s}</li>)}</ul></dd></div>)}</dl>
      </Reveal></div></section>}
    </>
  )
}
