import { useEffect, useRef, useState, type ReactNode } from 'react'

// Small moving drawings of how each project works. They are illustrations, not screenshots or real records.
const INK = '#17181a', W = '#ffffff'
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }
/** 0 to 1 while t runs from a to b. */
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a))
const mix = (a: number, b: number, p: number) => a + (b - a) * p

function Sign({ t }: { t: number }) {
  // 21 points: the wrist and four joints on each finger.
  const close = 0.5 - 0.5 * Math.cos(t * 1.5)
  const wave = Math.sin(t * 1.1) * 7
  const fingers = [[-62, 34, 0.35], [-22, 58, 0.95], [-5, 62, 1], [12, 58, 0.95], [30, 50, 0.85]].map(([deg, len, amount], f) => {
    const curl = close * amount * (f === 1 ? 0.15 : 1)
    let r = f === 0 ? 34 : 72
    return Array.from({ length: 4 }, (_, k) => {
      if (k) r += len * (f === 0 ? 0.8 : 0.52) * Math.cos(curl * k * 0.95)
      const a = ((deg * (1 - close * 0.25)) - 90) * Math.PI / 180
      return [190 + r * Math.cos(a), 262 + r * Math.sin(a)]
    })
  })
  const path = (p: number[][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const sure = 0.35 + 0.6 * close
  return <>
    <rect x="36" y="22" width="308" height="276" rx="26" fill={W} />
    <g transform={`rotate(${wave.toFixed(2)} 190 262)`}>
      <path d={`M168 268${fingers.map((f) => `L${f[0][0].toFixed(1)} ${f[0][1].toFixed(1)}`).join('')}L214 268Z`} fill="#ffd24a" stroke="#ffd24a" strokeWidth="30" strokeLinejoin="round" />
      {fingers.map((f, i) => <path key={i} d={path(f)} fill="none" stroke="#ffd24a" strokeWidth={i ? 28 : 32} strokeLinecap="round" strokeLinejoin="round" />)}
      <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {fingers.map((f, i) => <path key={i} d={path([[190, 262], ...f])} />)}
        <path d={path(fingers.slice(1).map((f) => f[0]))} />
      </g>
      {[[190, 262], ...fingers.flat()].map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="7" fill={i % 4 === 0 ? '#ff5a36' : '#1f5bff'} stroke={W} strokeWidth="2.5" />)}
    </g>
    {[sure, (1 - sure) * 0.6, (1 - sure) * 0.4].map((v, i) => <g key={i} transform={`translate(376 ${92 + i * 52})`}>
      <rect width="190" height="36" rx="12" fill={W} opacity=".55" />
      <rect width={(24 + 166 * v).toFixed(1)} height="36" rx="12" fill={i ? W : INK} />
    </g>)}
  </>
}

const BINS = ['#1f5bff', '#ff5a36', '#1fae6b']
function Bca({ t }: { t: number }) {
  const loop = 9, now = t % loop
  return <>
    {BINS.map((c, b) => <rect key={b} x={300 + b * 96} y="52" width="84" height="232" rx="18" fill={W} opacity=".5" stroke={c} strokeWidth="0" />)}
    {Array.from({ length: 9 }, (_, i) => {
      const b = [0, 2, 1, 0, 1, 2, 2, 0, 1][i], row = [0, 1, 2, 3, 4, 5, 6, 7, 8].slice(0, i).filter((j) => [0, 2, 1, 0, 1, 2, 2, 0, 1][j] === b).length
      const p = span(now, 0.5 + i * 0.6, 1.4 + i * 0.6) * (1 - span(now, 8.3, 9))
      const x = mix(34 + (i % 2) * 30, 308 + b * 96, p), y = mix(26 + i * 30, 224 - row * 62, p) - Math.sin(p * Math.PI) * 34
      return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(((i * 7) % 9) - 4) * (1 - p)})`}>
        <rect width={mix(190, 68, p).toFixed(1)} height={mix(40, 52, p).toFixed(1)} rx="13" fill={p > 0.5 ? BINS[b] : W} stroke={INK} strokeWidth={p > 0.5 ? 0 : 1.5} />
        <rect x="14" y="14" width={mix(150 - (i % 3) * 26, 40, p).toFixed(1)} height="6" rx="3" fill={p > 0.5 ? W : INK} opacity=".75" />
        <rect x="14" y="25" width={mix(90 + (i % 4) * 14, 26, p).toFixed(1)} height="6" rx="3" fill={p > 0.5 ? W : INK} opacity=".4" />
      </g>
    })}
  </>
}

function News({ t }: { t: number }) {
  const now = t % 8, out = 1 - span(now, 7.3, 8)
  const marks = [[1, 40, 120, '#ffd24a'], [3, 0, 150, '#8fd0ff'], [6, 70, 130, '#ffd24a'], [8, 20, 110, '#8fd0ff']] as const
  return <>
    <rect x="44" y="18" width="270" height="286" rx="22" fill={W} transform="rotate(-2 180 160)" />
    <rect x="68" y="44" width="170" height="16" rx="6" fill={INK} />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x="68" y={82 + i * 21} width={i % 4 === 3 ? 170 : 220} height="8" rx="4" fill={INK} opacity=".22" />)}
    {marks.map(([row, dx, len, c], i) => <g key={i}>
      <rect x={68 + dx} y={77 + row * 21} width={(len * span(now, 0.4 + i * 0.7, 1.1 + i * 0.7) * out).toFixed(1)} height="18" rx="5" fill={c} />
      <rect x={68 + dx} y={82 + row * 21} width={(len * span(now, 0.4 + i * 0.7, 1.1 + i * 0.7) * out).toFixed(1)} height="8" rx="4" fill={INK} opacity=".7" />
    </g>)}
    <g transform={`translate(${mix(400, 352, span(now, 2.8, 3.6) * out).toFixed(1)} 84) rotate(3)`}>
      <rect width="216" height="150" rx="22" fill={INK} />
      {[180, 150, 168, 96].map((len, i) => <rect key={i} x="20" y={28 + i * 26} width={(12 + (len - 12) * span(now, 3.4 + i * 0.5, 4.2 + i * 0.5) * out).toFixed(1)} height="11" rx="5.5" fill={i % 2 ? '#8fd0ff' : '#ffd24a'} />)}
    </g>
  </>
}

function Rag({ t }: { t: number }) {
  const now = t % 9, out = 1 - span(now, 8.3, 9)
  const ask = 'Kapan IKN jadi ibu kota politik?'
  const typed = ask.slice(0, Math.round(ask.length * clamp((now - 0.2) / 1.8)))
  const sort = span(now, 3, 4) * out, answer = span(now, 4.6, 5.4) * out
  // The third article moves to the top once it is ranked.
  const from = [0, 1, 2], to = [1, 2, 0]
  return <>
    <rect x="34" y="28" width="330" height="58" rx="20" fill={INK} />
    <text x="56" y="64" fontSize="18" fontWeight="500" fill={W}>{typed}</text>
    {from.map((a, i) => {
      const y = 112 + mix(a, to[i], sort) * 64, hit = i === 2
      return <g key={i} transform={`translate(${(60 + (hit ? 18 * Math.sin(sort * Math.PI) : 0)).toFixed(1)} ${y.toFixed(1)})`}>
        <rect width="258" height="54" rx="15" fill={hit && sort > 0.5 ? '#ffd24a' : W} />
        <rect x="18" y="16" width={150 + i * 18} height="8" rx="4" fill={INK} opacity=".75" />
        <rect x="18" y="31" width={190 - i * 20} height="8" rx="4" fill={INK} opacity=".25" />
      </g>
    })}
    <g transform={`translate(396 ${mix(150, 108, answer).toFixed(1)}) rotate(${(4 * answer).toFixed(2)})`} opacity={answer.toFixed(2)}>
      <rect width="164" height="112" rx="24" fill={W} />
      <text x="82" y="72" textAnchor="middle" fontSize="46" fontWeight="600" fill={INK}>2028</text>
    </g>
  </>
}

function Dash({ t }: { t: number }) {
  return <>
    <rect x="40" y="22" width="520" height="276" rx="26" fill={W} />
    {Array.from({ length: 8 }, (_, i) => { const h = 70 + 60 * (1 + Math.sin(t * 0.9 + i * 1.3)); return <rect key={i} x={76 + i * 57} y={(262 - h).toFixed(1)} width="40" height={h.toFixed(1)} rx="10" fill={[INK, '#1f5bff', '#ff5a36'][i % 3]} /> })}
  </>
}

const SCENES: Record<string, { draw: (p: { t: number }) => ReactNode; rest: number }> = {
  sign: { draw: Sign, rest: 0.5 }, bca: { draw: Bca, rest: 4.4 }, news: { draw: News, rest: 6.6 }, rag: { draw: Rag, rest: 6.6 }, dash: { draw: Dash, rest: 1 },
}

/** Runs only while it is on screen. Without motion or JS it shows one finished frame. */
export default function Scene({ name }: { name: string }) {
  const scene = SCENES[name]
  const ref = useRef<SVGSVGElement>(null)
  const [t, setT] = useState(scene?.rest ?? 0)
  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, last = 0, now = scene.rest
    const step = (ms: number) => { now += Math.min(0.05, (ms - (last || ms)) / 1000); last = ms; setT(now); raf = requestAnimationFrame(step) }
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting) raf = requestAnimationFrame(step) })
    io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [scene])
  if (!scene) return null
  const Draw = scene.draw
  return <svg ref={ref} className="scene" viewBox="0 0 600 320" aria-hidden="true" focusable="false"><Draw t={t} /></svg>
}
