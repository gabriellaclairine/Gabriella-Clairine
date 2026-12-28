import Title from '../components/Title'
import { Actions, Blocks } from '../components/Blocks'
import type { ExtraPage } from '../data'

/** A page added in the admin. */
export default function Extra({ page }: { page: ExtraPage }) {
  return (
    <>
      <section className="mast"><div className="wrap narrow">
        <h1><Title text={page.title} /></h1>
        {page.lead && <p className="lead">{page.lead}</p>}
        <Actions items={page.actions} />
      </div></section>
      {page.sections.length > 0 && <section className="sec tight"><div className="wrap narrow"><Blocks items={page.sections} /></div></section>}
    </>
  )
}
