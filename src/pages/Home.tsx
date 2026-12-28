import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import CountUp from '../reactbits/CountUp'
import Title from '../components/Title'
import Intro from '../components/Intro'
import Reveal from '../components/Reveal'
import { Panels, ProjectLink, Tags } from '../components/Cards'
import { count, EXPERIENCE, FEATURED, HOME, HONORS, LINES, SITE } from '../data'

/** Counts up when the value starts with a number ("83.9%", "3.96 / 4"); otherwise shows it as written. */
function Value({ text }: { text: string }) {
  const m = /^(\d+)(?:\.(\d+))?(?![\d,.])(.*)$/.exec(text)
  return m ? <CountUp to={Number(m[2] ? `${m[1]}.${m[2]}` : m[1])} decimals={m[2]?.length ?? 0} suffix={m[3]} duration={1.4} /> : <>{text}</>
}

const ICONS: [string, string, ReactNode][] = [
  ['github.com', 'GitHub', <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>],
  ['linkedin.com', 'LinkedIn', <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>],
]
const linkedin = SITE.links.find((l) => l.href.includes('linkedin.com'))

/** The parts below the hero. Order and visibility come from the admin. */
const SECTIONS: Record<(typeof HOME.sections)[number]['id'], ReactNode> = {
  map: (
    <section className="sec pile-sec">
      <div className="wrap">
        <Reveal className="center"><h2>{HOME.mapTitle}</h2><p className="lead">{HOME.mapLead}</p></Reveal>
        <Tags />
        <ul className="legend">{Object.values(LINES).map((l) => <li key={l.short}><span className="swatch" style={{ background: l.color }} aria-hidden="true" />{l.short}</li>)}</ul>
      </div>
    </section>
  ),
  featured: (
    <section className="sec">
      <div className="wrap">
        <Reveal className="sec-head"><h2>{HOME.featuredTitle}</h2><Link to="/projects">{count(HOME.allLabel)}</Link></Reveal>
        <Panels items={FEATURED} />
      </div>
    </section>
  ),
  record: (
    <section className="sec">
      <div className="wrap">
        <Reveal><h2>{HOME.recordTitle}</h2></Reveal>
        <Reveal>
          <table className="record">
            <caption className="sr">Results and where each one comes from</caption>
            <thead><tr>{HOME.recordColumns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {HOME.record.map((r) => (
                <tr key={r.measure + r.value}><td className="n"><Value text={r.value} /></td><th scope="row">{r.measure}</th><td>{r.text}{r.link && <> <ProjectLink href={r.link}>{r.linkLabel}</ProjectLink></>}</td></tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  ),
  path: (
    <section className="sec">
      <div className="wrap split">
        <Reveal>
          <h2>{HOME.pathTitle}</h2>
          <ol className="stops">
            {EXPERIENCE.items.map((e) => (
              <li key={e.role + e.when}><span className="when">{e.when}</span><b>{e.role}</b><span>{e.org}</span></li>
            ))}
          </ol>
          <p><Link className="more" to="/experience">{HOME.pathLink}</Link></p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2>{HOME.honorsTitle}</h2>
          <ul className="honors">
            {HONORS.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}
          </ul>
        </Reveal>
      </div>
    </section>
  ),
  cta: (
    <section className="wrap">
      <Reveal className="cta" tilt={1.5}>
        <h2>{HOME.ctaTitle}</h2>
        <p className="acts"><a className="btn" href={`mailto:${SITE.email}`}>{SITE.emailLabel}</a>{linkedin && <a className="btn ghost" href={linkedin.href}>{linkedin.label}</a>}</p>
      </Reveal>
    </section>
  ),
}

export default function Home() {
  return (
    <>
      <section className="hero wrap">
        <h1><Title text={HOME.headline} messy /></h1>
        <p className="lead">{HOME.lead}</p>
        <p className="acts">
          <Link className="btn" to="/projects">{HOME.projectsLabel}</Link>
          {SITE.cv && <a className="btn ghost" href={SITE.cv} download={`CV - ${SITE.name}.pdf`}>{SITE.cvLabel}</a>}
          {ICONS.flatMap(([host, name, icon]) => SITE.links.filter((l) => l.href.includes(host)).slice(0, 1).map((l) => <a key={host} className="icon" href={l.href} aria-label={`${name} profile`} target="_blank" rel="noreferrer">{icon}</a>))}
        </p>
        <Intro />
        <ul className="facts">{HOME.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      </section>

      {HOME.sections.filter((s) => s.show).map((s) => <Fragment key={s.id}>{SECTIONS[s.id]}</Fragment>)}
    </>
  )
}
