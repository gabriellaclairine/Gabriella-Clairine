import { exec, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import type { IncomingMessage } from 'node:http'
import path from 'node:path'
import type { Plugin } from 'vite'
import { check, visible } from './content.mjs'
import { githubContent, githubIsCurrent, githubVersions, pushToGithub, restoreGithub, type Version } from './github.mjs'
import { fingerprint } from './version.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const CONTENT = path.join(ROOT, 'src/content.json')
const BACKUPS = path.join(ROOT, 'content-backups')
const UPLOADS = path.join(ROOT, 'public/uploads')
const FILES: Record<string, string> = { '/': 'index.html', '/app.mjs': 'app.mjs', '/schema.mjs': 'schema.mjs', '/content.mjs': 'content.mjs', '/style.css': 'style.css' }
const TYPES: Record<string, string> = { '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css' }
const KEEP = 50

class Refused extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

async function body(req: IncomingMessage, limit: number) {
  const parts: Buffer[] = []
  let size = 0
  for await (const part of req) {
    size += part.length
    if (size > limit) throw new Refused(413, 'File terlalu besar')
    parts.push(part)
  }
  return Buffer.concat(parts)
}

const backups = () => (fs.existsSync(BACKUPS) ? fs.readdirSync(BACKUPS).filter((f) => /^[\d-]+\.json$/.test(f)).sort().reverse() : [])

const revision = () => createHash('sha1').update(fs.readFileSync(CONTENT)).digest('hex')

/** Asks the live site which version it has. A site without a version file predates this check, so it counts as old. */
async function webIsCurrent() {
  const { base } = (JSON.parse(fs.readFileSync(CONTENT, 'utf8')) as { site: { base: string } }).site
  const res = await fetch(`${base}/version.json?t=${Date.now()}`, { signal: AbortSignal.timeout(15_000), cache: 'no-store' })
  if (res.status === 404) return false
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json() as { version?: string }).version === fingerprint(ROOT)
}
const state = (check: Promise<boolean>) => check.then((ok) => (ok ? 'latest' : 'old'), () => 'unknown')

function save(text: string) {
  const old = fs.readFileSync(CONTENT, 'utf8')
  if (old === text) return
  fs.mkdirSync(BACKUPS, { recursive: true })
  fs.writeFileSync(path.join(BACKUPS, `${new Date().toISOString().replace(/\D/g, '-').slice(0, 23)}.json`), old)
  for (const f of backups().slice(KEEP)) fs.unlinkSync(path.join(BACKUPS, f))
  fs.writeFileSync(CONTENT + '.tmp', text)
  fs.renameSync(CONTENT + '.tmp', CONTENT)
}

/** Runs a fixed command and streams its output. */
const run = (command: string, out: (s: string) => void) => new Promise<boolean>((done) => {
  const child = spawn(command, { cwd: ROOT, shell: true })
  child.stdout.on('data', (d) => out(String(d)))
  child.stderr.on('data', (d) => out(String(d)))
  child.on('error', (e) => { out(String(e)); done(false) })
  child.on('close', (code) => done(code === 0))
})

/** Versions Vercel still keeps, newest first. */
const webVersions = () => new Promise<Version[]>((done, fail) => {
  exec('npx --yes vercel ls --prod --format json', { cwd: ROOT, timeout: 45_000, windowsHide: true, maxBuffer: 5_000_000 }, (error, stdout) => {
    try {
      if (error) throw error
      const { deployments } = JSON.parse(stdout.slice(stdout.indexOf('{'))) as { deployments: { url: string; state: string; createdAt: number; current: boolean }[] }
      done(deployments.filter((d) => d.state === 'READY' && /^[a-z0-9.-]+$/.test(d.url)).map((d) => ({ id: d.url, when: d.createdAt, current: d.current, link: `https://${d.url}` })))
    } catch (e) { fail(e) }
  })
})

/** Builds an old version again as the newest one. Vercel's own rollback reaches back only one version on the free plan and blocks later updates. */
async function restoreWeb(id: string, out: (s: string) => void) {
  if (!(await webVersions()).some((v) => v.id === id)) { out('Versi tidak ditemukan di Vercel\n'); return false }
  return run(`npx --yes vercel redeploy ${id}`, out)
}

/** Keeps hidden projects out of the site, and serves the admin page. The admin exists only while the local dev server runs. */
export default function admin(): Plugin[] {
  let publishing = false, local = false
  return [
    {
      name: 'site-content', enforce: 'pre',
      configResolved(config) { local = config.command === 'serve' },
      transform(code, id) {
        if (path.normalize(id.split('?')[0]) !== CONTENT) return
        const content = JSON.parse(code)
        const errors = check(content)
        if (errors.length) this.error('content.json: ' + errors.join('; '))
        // On this computer a draft case study can be opened at its own address. A build never contains drafts.
        const drafts = local ? content.projects.filter((p: { hidden: boolean; case?: object }) => p.hidden && p.case) : []
        return { code: JSON.stringify({ ...visible(content), drafts }), map: null }
      },
    },
    {
      name: 'site-admin', apply: 'serve',
      configureServer(server) {
        server.middlewares.use('/admin', async (req, res, next) => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const json = (status: number, data: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(data)) }
          try {
            // Only this computer, and only pages served from this same address, may use the admin.
            if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) throw new Refused(403, 'Admin hanya bisa dibuka di komputer ini')
            if (!/^(::1|(::ffff:)?127\.0\.0\.1)$/.test(req.socket.remoteAddress ?? '')) throw new Refused(403, 'Admin hanya bisa dibuka di komputer ini')
            const route = `${req.method} ${url.pathname}`
            if (req.method !== 'GET' && (req.headers.origin !== `http://${req.headers.host}` || req.headers['x-admin'] !== '1')) throw new Refused(403, 'Permintaan ditolak')

            if (req.method === 'GET' && FILES[url.pathname]) {
              const file = FILES[url.pathname]
              res.writeHead(200, { 'content-type': `${TYPES[path.extname(file)]}; charset=utf-8`, 'cache-control': 'no-store', 'x-frame-options': 'DENY' })
              return void res.end(fs.readFileSync(path.join(import.meta.dirname, file)))
            }
            const art = req.method === 'GET' && /^\/art\/[a-z]+\.webp$/.test(url.pathname) && path.join(import.meta.dirname, url.pathname)
            if (art && fs.existsSync(art)) { res.writeHead(200, { 'content-type': 'image/webp' }); return void res.end(fs.readFileSync(art)) }
            if (route === 'GET /api/content') return json(200, { content: JSON.parse(fs.readFileSync(CONTENT, 'utf8')), revision: revision() })
            if (route === 'GET /api/status') {
              const [web, github] = await Promise.all([state(webIsCurrent()), state(githubIsCurrent(ROOT))])
              return json(200, { web, github })
            }
            if (route === 'GET /api/versions') return json(200, await (url.searchParams.get('of') === 'web' ? webVersions() : githubVersions(ROOT)))
            if (route === 'GET /api/version') {
              const content = JSON.parse(await githubContent(ROOT, url.searchParams.get('id') ?? ''))
              if (check(content).length) throw new Refused(422, 'Susunan isi versi ini sudah beda dengan admin sekarang, jadi tidak bisa dimuat. Minta bantuan Claude')
              return json(200, content)
            }
            if (route === 'POST /api/restore') {
              const to = url.searchParams.get('to'), id = url.searchParams.get('id') ?? ''
              if (to !== 'web' && to !== 'github') throw new Refused(400, 'Tujuan tidak dikenal')
              if (publishing) throw new Refused(409, 'Update lain sedang berjalan, tunggu sampai selesai')
              publishing = true
              try {
                res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
                const out = (s: string) => { res.write(s) }
                res.end(await (to === 'web' ? restoreWeb(id, out) : restoreGithub(ROOT, id, out)) ? '\nPUBLISH_OK' : '\nPUBLISH_FAILED')
              } finally { publishing = false }
              return
            }
            if (route === 'GET /api/backups') return json(200, backups())
            if (route === 'GET /api/backup') {
              const name = url.searchParams.get('name') ?? ''
              if (!backups().includes(name)) throw new Refused(404, 'Cadangan tidak ditemukan')
              return json(200, JSON.parse(fs.readFileSync(path.join(BACKUPS, name), 'utf8')))
            }
            if (route === 'PUT /api/content') {
              // A tab that was opened before the last change must not overwrite it.
              if (url.searchParams.get('revision') !== revision()) throw new Refused(409, 'Isi web sudah berubah sejak halaman ini dibuka, mungkin dari tab lain. Salin editanmu yang penting, lalu muat ulang halaman ini')
              const content = JSON.parse(String(await body(req, 2_000_000)))
              const errors = check(content)
              if (errors.length) return json(422, { errors })
              save(JSON.stringify(content, null, 2) + '\n')
              return json(200, { revision: revision() })
            }
            if (route === 'POST /api/upload') {
              const data = await body(req, 5_000_000)
              const ascii = (a: number, b: number) => data.subarray(a, b).toString('latin1')
              const ext = ascii(0, 5) === '%PDF-' ? 'pdf' : ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP' ? 'webp' : ''
              if (!ext) throw new Refused(415, 'File tidak bisa dibaca. Pakai gambar atau PDF')
              const base = (url.searchParams.get('name') ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'file'
              const name = `${base}-${Date.now().toString(36)}.${ext}`
              fs.mkdirSync(UPLOADS, { recursive: true })
              fs.writeFileSync(path.join(UPLOADS, name), data)
              return json(200, { path: `/uploads/${name}` })
            }
            if (route === 'POST /api/publish') {
              if (publishing) throw new Refused(409, 'Web sedang diterbitkan, tunggu sampai selesai')
              const to = url.searchParams.get('to') ?? 'both'
              if (!['web', 'github', 'both'].includes(to)) throw new Refused(400, 'Tujuan tidak dikenal')
              publishing = true
              try {
                res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
                const out = (s: string) => { res.write(s) }
                let ok = to === 'github' || await run('npm run build', out) && await run('npx --yes vercel deploy --prod --yes', out)
                if (ok && to !== 'web') {
                  const pushed = await pushToGithub(ROOT, out)
                  out(pushed ? '\nGITHUB_OK' : '\nGITHUB_FAILED')
                  // After a site update the site is already online, so a GitHub problem is reported but does not count as a failed publish.
                  if (to === 'github') ok = pushed
                }
                res.end(ok ? '\nPUBLISH_OK' : '\nPUBLISH_FAILED')
              } finally { publishing = false }
              return
            }
            next()
          } catch (e) {
            if (res.headersSent) return void res.end('\nPUBLISH_FAILED')
            json(e instanceof Refused ? e.status : 500, { errors: [e instanceof Error ? e.message : String(e)] })
          }
        })
      },
    },
  ]
}
