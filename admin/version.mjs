// A fingerprint of everything visitors get. `npm run build` on this computer writes it to version.json, which goes online with the site, so the admin can tell whether the live site is up to date.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { visible } from './content.mjs'

export function fingerprint(root) {
  const content = JSON.stringify(visible(JSON.parse(fs.readFileSync(path.join(root, 'src/content.json'), 'utf8'))))
  const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).filter((f) => !f.name.startsWith('.'))
    .flatMap((f) => (f.isDirectory() ? walk(`${dir}/${f.name}`) : [`${dir}/${f.name}`]))
  // Drafts and unused uploads never go online, so they do not count. package-lock.json is left out because an install may rewrite it.
  const files = [...walk('src'), ...walk('public'), 'index.html', 'package.json', 'vercel.json', 'vite.config.ts', 'scripts/prerender.mjs', 'admin/content.mjs']
    .filter((f) => f !== 'src/content.json' && (!f.startsWith('public/uploads/') || content.includes(`"${f.slice(6)}"`))).sort()
  const hash = createHash('sha1').update(content)
  for (const f of files) hash.update(`\0${f}\0`).update(fs.readFileSync(path.join(root, f), 'latin1').replaceAll('\r', '')) // line endings differ between computers
  return hash.digest('hex')
}
