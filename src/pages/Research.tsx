import { Link } from 'react-router-dom'
import Title from '../components/Title'
import Reveal from '../components/Reveal'
import CaseNav from '../components/CaseNav'
import { LABELS, PROJECTS_PAGE, RESEARCH as R } from '../data'

export default function Research() {
  return (
    <>
      <section className="mast"><div className="wrap narrow">
        <p className="crumbs"><Link to="/projects">{PROJECTS_PAGE.title}</Link> / Research</p>
        <h1><Title text={R.title} /></h1>
        <p className="lead">{R.lead}</p>
        <p className="acts"><a className="btn" href={R.doi}>{R.doiLabel}</a>{R.dataset && <a className="btn ghost" href={R.dataset}>{R.datasetLabel}</a>}</p>
        <ul className="chips">{R.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </div></section>
      <section className="sec tight"><div className="wrap narrow"><Reveal>
        {R.tiles.length > 0 && <ul className="tiles">{R.tiles.map(([n, l]) => <li key={l}><b>{n}</b><span>{l}</span></li>)}</ul>}
        <p className="note">{R.citation} DOI <a href={R.doi}>{R.doi.replace('https://doi.org/', '')}</a></p>
      </Reveal></div></section>
      {R.steps.length > 0 && <section className="sec"><div className="wrap how">
        <div className="how-head"><h2>{LABELS.how}</h2>{R.stepsNote && <p className="note">{R.stepsNote}</p>}</div>
        <ol className="steps">{R.steps.map(([t, d]) => <li key={t}><Reveal><h3>{t}</h3><p>{d}</p></Reveal></li>)}</ol>
      </div></section>}
      <section className="sec"><div className="wrap narrow"><Reveal>
        {R.columns.length > 0 && <><h2>{R.columnsTitle}</h2>
        <table className="tbl"><thead><tr><th scope="col">Column</th><th scope="col">Meaning</th></tr></thead>
          <tbody>{R.columns.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table></>}
        <CaseNav href="/research" />
      </Reveal></div></section>
    </>
  )
}
