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
    await must(['fetch', '-q', 'origin', 'main'])
    await stage(root, must)
    return await must(['write-tree']) === await must(['rev-parse', 'FETCH_HEAD^{tree}'])
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}
