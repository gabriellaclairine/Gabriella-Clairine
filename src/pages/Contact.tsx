import Title from '../components/Title'
import Reveal from '../components/Reveal'
import { CONTACT, SITE } from '../data'

export default function Contact() {
  return (
    <>
      <section className="mast"><div className="wrap narrow">
        <h1><Title text={CONTACT.title} /></h1>
        <p className="lead">{CONTACT.lead}</p>
      </div></section>
      <section className="sec tight"><div className="wrap narrow"><Reveal>
        <a className="big-mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <p className="links">{SITE.cv && <a className="btn" href={SITE.cv} download={`CV - ${SITE.name}.pdf`}>{SITE.cvLabel}</a>}{SITE.links.map((l) => <a key={l.href} className="btn ghost" href={l.href}>{l.label}</a>)}</p>
      </Reveal></div></section>
    </>
  )
}
