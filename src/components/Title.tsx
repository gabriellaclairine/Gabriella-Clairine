import type { CSSProperties } from 'react'

/** A heading whose words drop into place one after another. Plain CSS, so the text is there without JS. */
export default function Title({ text, messy = false }: { text: string; messy?: boolean }) {
  const words = text.replace(/(^| )(I|a) /g, '$1$2\u00a0').split(' ') // a one-letter word never ends a line
  return <>{words.map((w, i) => (
    <span key={i}><span className={`word${messy ? ' messy' : ''}`} style={{ '--i': i, '--r': `${((i * 47) % 23) - 11}deg`, '--x': `${((i * 31) % 17) - 8}px` } as CSSProperties}>{w}</span>{i < words.length - 1 && ' '}</span>
  ))}</>
}
