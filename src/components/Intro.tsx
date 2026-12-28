import type { CSSProperties } from 'react'
import { ABOUT, HOME, SITE } from '../data'
import Drag from './Drag'

const TILT = [-4, 3, 2, -3, -2, 4]

/** The portrait with short facts around it. Notes slide out from behind the photo and can be moved. */
export default function Intro() {
  const side = (s: 0 | 1) => (
    <ul className={`notes ${s ? 'right' : 'left'}`}>
      {HOME.notes.map((n, i) => i % 2 === s && (
        <li key={n}><Drag rotate={TILT[i % TILT.length]}><span className="note-card" style={{ '--i': i } as CSSProperties}>{n}</span></Drag></li>
      ))}
    </ul>
  )
  return (
    <div className="stage">
      {side(0)}
      <Drag rotate={-2} className="photo"><img src={ABOUT.portrait} width={720} height={720} draggable={false} alt={`Portrait of ${SITE.name}`} /></Drag>
      {side(1)}
    </div>
  )
}
