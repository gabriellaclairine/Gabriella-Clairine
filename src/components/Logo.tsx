import { SITE } from '../data'

/** The logo: the initials on two tilted cards, like the notes on the home page. An uploaded logo replaces it. */
export default function Logo() {
  if (SITE.logo) return <img className="logo" src={SITE.logo} alt="" />
  return (
    <svg className="logo" viewBox="0 4 76 56" aria-hidden="true">
      <g className="logo-c"><g transform="rotate(10 52 34)"><rect x="33" y="14" width="38" height="40" rx="11" fill="#ffd24a" /><path d="M59.36 41.06A9.5 9.5 0 1 1 59.36 26.94" fill="none" stroke="#17181a" strokeWidth="6" strokeLinecap="round" /></g></g>
      <g className="logo-g"><g transform="rotate(-8 24 30)"><rect x="4" y="10" width="40" height="42" rx="11" fill="var(--accent)" /><path d="M34 31A10 10 0 1 1 30.69 23.57M34 31H26.5" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g></g>
    </svg>
  )
}
