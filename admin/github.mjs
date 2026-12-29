// Sends the published version to GitHub. The repository is public, so drafts, unused uploads and stray files stay on this computer.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { visible } from './content.mjs'

const tools = (root, out, env = {}) => {
  const git = (args, input) => new Promise((done, fail) => {
    const child = spawn('git', args, { cwd: root, windowsHide: true, timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...env } })
    let text = ''
    child.stdout.on('data', (d) => { text += d })
    child.stderr.on('data', (d) => out(String(d)))
    child.on('error', fail)
    child.on('close', (code) => done({ ok: code === 0, text: text.trim() }))
    child.stdin.on('error', () => {})
    child.stdin.end(input ?? '')
  })
  const must = async (args, input) => { const r = await git(args, input); if (!r.ok) throw new Error(`git ${args[0]} gagal`); return r.text }
  return { git, must }
}

// Two fetches at once get in each other's way, so checks that run together share one.
let fetching = null
const fetchMain = (must) => (fetching ??= must(['fetch', '-q', 'origin', 'main']).finally(() => { fetching = null }))

/** Puts exactly what may be public in the index. */
async function stage(root, must) {
  const content = JSON.stringify(visible(JSON.parse(fs.readFileSync(path.join(root, 'src/content.json'), 'utf8'))), null, 2) + '\n'
  const uploads = [...new Set(content.match(/(?<=")\/uploads\/[a-z0-9-]+\.[a-z]+(?=")/g))].map((f) => 'public' + f).filter((f) => fs.existsSync(path.join(root, f)))
  await must(['add', '-u', '--', '.', ':(exclude)public/uploads'])
  await must(['add', '-A', '--', 'src', 'admin', 'scripts', 'public', ':(exclude)public/uploads'])
  await must(['rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', 'public/uploads'])
  if (uploads.length) await must(['add', '--', ...uploads])
  const blob = await must(['hash-object', '-w', '--stdin'], content)
  await must(['update-index', '--add', '--cacheinfo', `100644,${blob},src/content.json`])
}

export async function pushToGithub(root, out) {
  const { git, must } = tools(root, out)
  try {
    out('\nMemperbarui GitHub...\n')
    await stage(root, must)
    if (!(await git(['diff', '--cached', '--quiet'])).ok) await must(['commit', '-q', '-m', 'Update portfolio'])
    await must(['push', '-q', 'origin', 'HEAD:main'])
    out('GitHub sudah diperbarui.\n')
    return true
  } catch (e) { out(`${e.message}\n`); return false }
}

/** Compares GitHub with what a push would send now. Works on a copy of the index, so nothing is staged or committed. */
export async function githubIsCurrent(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-'))
  try {
    const { must } = tools(root, () => {}, { GIT_INDEX_FILE: path.join(dir, 'index') })
    fs.copyFileSync(path.join(root, '.git/index'), path.join(dir, 'index'))
    await fetchMain(must)
    await stage(root, must)
    return await must(['write-tree']) === await must(['rev-parse', 'origin/main^{tree}'])
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}

/** Versions on GitHub, newest first. Commits from before this site (the old HTML one) are left out. */
export async function githubVersions(root) {
  const { must } = tools(root, () => {})
  await fetchMain(must)
  const first = (await must(['log', 'origin/main', '--diff-filter=A', '--format=%H', '--', 'src/content.json'])).split('\n').at(-1)
  const all = (await must(['log', 'origin/main', '--first-parent', '--format=%H %ct'])).split('\n').map((l) => l.split(' '))
  const repo = (await must(['remote', 'get-url', 'origin'])).replace(/\.git$/, '')
  return all.slice(0, all.findIndex(([id]) => id === first) + 1).map(([id, time], i) => ({ id, when: time * 1000, current: i === 0, link: `${repo}/commit/${id}` }))
}

async function known(root, id) {
  const version = (await githubVersions(root)).find((v) => v.id === id)
  if (!version) throw new Error('Versi tidak ditemukan di GitHub')
  return version
}

export async function githubContent(root, id) {
  const { git, must } = tools(root, () => {})
  // Only versions that are already public, and no fetch: the list was loaded a moment ago.
  if (!/^[0-9a-f]{40}$/.test(id) || !(await git(['merge-base', '--is-ancestor', id, 'origin/main'])).ok) throw new Error('Versi tidak ditemukan di GitHub')
  return must(['show', `${id}:src/content.json`])
}

/** Adds a new commit with the old files. Nothing is erased, so this can be undone the same way. Files on this computer stay as they are. */
export async function restoreGithub(root, id, out) {
  const { git, must } = tools(root, out)
  try {
    out('Mengembalikan GitHub...\n')
    const version = await known(root, id)
    const head = await must(['rev-parse', 'origin/main'])
    if (!(await git(['merge-base', '--is-ancestor', 'HEAD', head])).ok) throw new Error('Ada commit di laptop yang belum terkirim. Klik Update GitHub dulu')
    const commit = await must(['commit-tree', `${id}^{tree}`, '-p', head, '-m', `Restore version from ${new Date(version.when).toISOString().slice(0, 16).replace('T', ' ')} UTC`])
    await must(['push', '-q', 'origin', `${commit}:main`])
    await must(['update-ref', 'HEAD', commit])
    out('GitHub sudah kembali ke versi itu.\n')
    return true
  } catch (e) { out(`${e.message}\n`); return false }
}
