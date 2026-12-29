// Renders every route to static HTML so crawlers and ATS parsers see the real content.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { visible } from '../admin/content.mjs'
import { fingerprint } from '../admin/version.mjs'

const dist = path.resolve('dist')
const { render, ABOUT, META, REDIRECTS, ROUTES, SITE } = await import(pathToFileURL(path.resolve('dist-server/entry-server.js')).href)
const template = readFileSync(path.join(dist, 'index.html'), 'utf8')

const person = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: SITE.name, jobTitle: SITE.jobTitle,
  url: SITE.base + '/', image: SITE.base + ABOUT.portrait,
  alumniOf: { '@type': 'CollegeOrUniversity', name: SITE.school },
  knowsAbout: ['Natural language processing', 'Machine learning', 'Deep learning', 'Data analysis', 'Python', 'SQL', 'Tableau'],
  sameAs: SITE.links.map((l) => l.href),
})
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

for (const route of ROUTES) {
  const m = META[route]
  const canonical = SITE.base + (route === '/' ? '/' : route)
  const app = await render(route)
  const html = template
    .replace(/\s*<script data-pages>.*?<\/script>/, '') // only for the old GitHub Pages address
    .replace('https://gabriella-clairine.vercel.app/assets/portrait.jpg', SITE.base + (SITE.shareImage || ABOUT.portrait))
    .replace(/<link rel="icon"[^>]*>/, (old) => (SITE.icon ? `<link rel="icon" href="${SITE.icon}" />` : old))
    .replaceAll('<!--title-->', () => esc(m.title)).replaceAll('<!--description-->', () => esc(m.description)).replaceAll('<!--canonical-->', canonical)
    .replace('<!--jsonld-->', () => (route === '/' ? `<script type="application/ld+json">${person.replaceAll('<', '\\u003c')}</script>` : ''))
    .replace('<!--app-->', () => app)
  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html')
  mkdirSync(path.dirname(out), { recursive: true })
  writeFileSync(out, html)
  console.log('prerendered', route)
}
// Old addresses forward to the current page.
for (const [from, to] of REDIRECTS) {
  mkdirSync(path.join(dist, from), { recursive: true })
  writeFileSync(path.join(dist, from, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${SITE.base}${to}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">This page has moved</a>`)
}
// Uploads that no visible page uses (drafts, replaced images, an old CV) must not go online.
const used = JSON.stringify(visible(JSON.parse(readFileSync('src/content.json', 'utf8'))))
const uploads = path.join(dist, 'uploads')
if (existsSync(uploads)) for (const f of readdirSync(uploads)) if (!used.includes(`"/uploads/${f}"`)) unlinkSync(path.join(uploads, f))
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map((r) => `  <url><loc>${SITE.base}${r === '/' ? '/' : r}</loc></url>`).join('\n')}\n</urlset>\n`)
// Lets the admin see whether the site is up to date. Calculated on this computer only and sent along: Vercel's copy of the files gives another result.
if (!process.env.VERCEL) writeFileSync('version.json', JSON.stringify({ version: fingerprint(path.resolve('.')) }) + '\n')
if (existsSync('version.json')) copyFileSync('version.json', path.join(dist, 'version.json'))
writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.base}/sitemap.xml\n`)
