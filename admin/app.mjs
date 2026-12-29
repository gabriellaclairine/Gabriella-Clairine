import { addresses, check, visible } from './content.mjs'
import { CASE, PROJECT, SECTIONS, newCase, newProject, slugify } from './schema.mjs'

const $ = (id) => document.getElementById(id)
const main = $('main')
let content, saved, revision, undo = null, uid = 0, query = ''

/** Builds an element. Text is always set as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else if (k in node && k !== 'list') node[k] = v
    else node.setAttribute(k, v)
  }
  node.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false))
  return node
}
const button = (label, onclick, props = {}) => el('button', { type: 'button', onclick, ...props }, label)

async function api(path, options = {}) {
  const res = await fetch('/admin/api/' + path, { ...options, headers: { 'x-admin': '1', ...options.headers } })
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.errors.join('\n')), { errors: data.errors })
  return data
}

const dirty = () => JSON.stringify(content) !== saved
function changed() {
  const d = dirty()
  $('save').disabled = !d
  $('status').textContent = d ? 'Belum disimpan' : 'Tersimpan'
  $('status').className = d ? 'warn' : ''
  showOnline()
}
const redraw = () => route(false)

/* ---------- fields ---------- */

function move(items, i, step) { const [x] = items.splice(i, 1); items.splice(i + step, 0, x); redraw() }
const tools = (items, i, name, removable = true) => el('span', { className: 'tools' },
  button('↑', () => move(items, i, -1), { disabled: i === 0, ariaLabel: `Naikkan ${name}`, title: 'Naikkan' }),
  button('↓', () => move(items, i, 1), { disabled: i === items.length - 1, ariaLabel: `Turunkan ${name}`, title: 'Turunkan' }),
  removable && button('Hapus', () => remove(items, i, name), { ariaLabel: `Hapus ${name}` }))

function remove(items, i, name) {
  const [item] = items.splice(i, 1)
  undo = { name, back: () => items.splice(i, 0, item) }
  redraw()
}

function field(f, obj) {
  const id = `f${uid++}`
  const help = f.help && el('small', { id: id + 'h' }, f.help)
  const common = { id, ...(f.help ? { 'aria-describedby': id + 'h' } : {}) }
  const wrap = (control) => el('div', { className: 'field' }, el('label', { htmlFor: id }, f.label), control, help)
  const set = (v) => { obj[f.key] = v; changed() }
  const group = (...children) => el('fieldset', {}, el('legend', {}, f.label), help, children)
  const value = obj[f.key]
  if (f.when && !f.when(obj)) return null
  switch (f.type) {
    case 'text': return wrap(el('input', { ...common, type: 'text', value, oninput: (e) => set(e.target.value.trim()) }))
    case 'link': return wrap(el('input', { ...common, type: 'text', value, list: 'addresses', oninput: (e) => set(e.target.value.trim()) }))
    case 'color': return wrap(el('div', { className: 'color' }, el('input', { ...common, type: 'color', value, oninput: (e) => set(e.target.value) }), f.reset && value !== f.reset && button('Kembalikan warna awal', () => { obj[f.key] = f.reset; redraw() })))
    case 'pdf': return pdf(f, obj, id, common, help)
    case 'order': return group(value.map((v, i) => { const name = f.options[v.id]; const cid = id + v.id; return el('div', { className: 'item line' }, el('div', { className: 'field check' }, el('input', { id: cid, type: 'checkbox', checked: v.show, onchange: (e) => { v.show = e.target.checked; changed() } }), el('label', { htmlFor: cid }, name)), tools(value, i, name, false)) }))
    case 'area': return wrap(el('textarea', { ...common, value, rows: 3, oninput: (e) => set(e.target.value.trim()) }))
    case 'tags': return wrap(el('input', { ...common, type: 'text', value: value.join(', '), oninput: (e) => set(e.target.value.split(',').map((t) => t.trim()).filter(Boolean)) }))
    case 'select': return wrap(el('select', { ...common, onchange: (e) => set(e.target.value) }, Object.entries(typeof f.options === 'function' ? f.options(content) : f.options).map(([v, l]) => el('option', { value: v, selected: v === value }, l))))
    case 'bool': return el('div', { className: 'field check' }, el('input', { ...common, type: 'checkbox', checked: f.invert ? !value : value, onchange: (e) => { obj[f.key] = f.invert ? !e.target.checked : e.target.checked; redraw() } }), el('label', { htmlFor: id }, f.label), help)
    case 'pair': return group(el('div', { className: 'pair' }, f.cols.map((c, i) => el('input', { type: 'text', value: value[i], placeholder: c, ariaLabel: c, oninput: (e) => { value[i] = e.target.value.trim(); changed() } }))))
    case 'image': return image(f, obj, id, common, help)
    case 'group': return group(f.fields.map((x) => field(x, value)))
    case 'lines': return group(
      value.map((v, i) => el('div', { className: 'item line' }, el('textarea', { value: v, rows: 2, ariaLabel: `${f.label} ${i + 1}`, oninput: (e) => { value[i] = e.target.value.trim(); changed() } }), tools(value, i, `baris ${i + 1}`))),
      button('Tambah baris', () => { value.push(''); redraw() }))
    case 'pairs': return group(
      value.map((v, i) => el('div', { className: 'item line' }, el('div', { className: 'pair' }, f.cols.map((c, j) => el(j && !f.single ? 'textarea' : 'input', { ...(j && !f.single ? { rows: 2 } : { type: 'text' }), value: v[j], placeholder: c, ariaLabel: `${c} ${i + 1}`, ...(f.single && j ? { list: 'addresses' } : {}), oninput: (e) => { v[j] = e.target.value.trim(); changed() } }))), tools(value, i, v[0] || `baris ${i + 1}`))),
      button('Tambah baris', () => { value.push(['', '']); redraw() }))
    case 'list': return group(
      value.map((v, i) => el('div', { className: 'item' }, el('div', { className: 'item-head' }, el('b', {}, v[f.title] || `${f.item} baru`), tools(value, i, v[f.title] || f.item)), f.fields.map((x) => field(x, v)))),
      button(`Tambah ${f.item}`, () => { value.push(f.empty()); redraw() }))
  }
}

function image(f, obj, id, common, help) {
  const note = el('small', { role: 'status' })
  const pick = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    note.textContent = 'Mengunggah...'
    try {
      const bmp = await createImageBitmap(file)
      const side = Math.min(bmp.width, bmp.height)
      const [sx, sy, sw, sh] = f.square ? [(bmp.width - side) / 2, (bmp.height - side) / 2, side, side] : [0, 0, bmp.width, bmp.height]
      const scale = Math.min(1, (f.square ? 960 : 1280) / Math.max(sw, sh))
      const canvas = el('canvas', { width: Math.round(sw * scale), height: Math.round(sh * scale) })
      canvas.getContext('2d').drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.86))
      obj[f.key] = (await api('upload?name=' + encodeURIComponent(obj.title || obj.heading || f.key), { method: 'POST', body: blob, headers: { 'content-type': 'image/webp' } })).path
      redraw()
    } catch (err) { note.textContent = err.errors ? err.message : 'Gambar tidak bisa dibaca. Coba file JPG atau PNG.' }
  }
  return el('div', { className: 'field' }, el('label', { htmlFor: id }, f.label),
    obj[f.key] && el('img', { src: obj[f.key], alt: 'Gambar sekarang' }),
    el('input', { ...common, type: 'file', accept: 'image/*', onchange: pick }), note, help,
    obj[f.key] && !f.required && button('Lepas gambar', () => { obj[f.key] = ''; redraw() }))
}

function pdf(f, obj, id, common, help) {
  const note = el('small', { role: 'status' })
  const pick = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    note.textContent = 'Mengunggah...'
    try {
      obj[f.key] = (await api('upload?name=' + encodeURIComponent(content.site.name + ' cv'), { method: 'POST', body: file, headers: { 'content-type': 'application/pdf' } })).path
      obj[f.checked] = false // every new file has to be checked again
      redraw()
    } catch (err) { note.textContent = err.errors ? err.message : 'File tidak bisa diunggah.' }
  }
  return el('div', { className: 'field' }, el('label', { htmlFor: id }, f.label),
    obj[f.key] && el('p', {}, el('a', { href: obj[f.key], target: '_blank' }, 'Buka file sekarang')),
    el('input', { ...common, type: 'file', accept: 'application/pdf', onchange: pick }), note, help,
    obj[f.key] && button('Lepas CV', () => { obj[f.key] = ''; obj[f.checked] = false; redraw() }))
}

/* ---------- pages ---------- */

const undoBar = () => undo && el('p', { className: 'undo', role: 'status' }, undo.text ?? `"${undo.name}" dihapus. `, button('Batalkan', () => { undo.back(); undo = null; redraw() }))

/** A copy starts as a draft with its own title and address. */
function copyProject(p) {
  const all = content.projects, copy = structuredClone(p)
  for (let n = 1; ; n++) {
    copy.title = `${p.title} (salinan${n > 1 ? ' ' + n : ''})`
    if (!all.some((x) => x.title === copy.title || (copy.case && x.case?.slug === slugify(copy.title)))) break
  }
  copy.hidden = true
  if (copy.case) Object.assign(copy.case, { slug: slugify(copy.title), aliases: [] })
  all.splice(all.indexOf(p) + 1, 0, copy)
  location.hash = `projects/${all.indexOf(copy)}`
}

function projectList() {
  const all = content.projects
  const rows = all.map((p, i) => el('li', { className: p.hidden ? 'draft' : '' },
    el('a', { href: `#projects/${i}` }, el('b', {}, p.title || 'Proyek baru'), el('span', {}, [content.lines[p.line]?.short, p.hidden && 'Draf', p.featured && 'Unggulan', p.case && 'Studi kasus', p.mapTitle && 'Di peta'].filter(Boolean).join(' · '))),
    el('span', { className: 'tools' }, button(p.hidden ? 'Tampilkan' : 'Sembunyikan', () => { p.hidden = !p.hidden; redraw() }, { ariaLabel: `${p.hidden ? 'Tampilkan' : 'Sembunyikan'} ${p.title}` }), button('Salin', () => copyProject(p), { ariaLabel: `Salin ${p.title}` })),
    tools(all, i, p.title || 'proyek baru')))
  const filter = () => rows.forEach((row, i) => { row.hidden = !`${all[i].title} ${all[i].tags.join(' ')} ${all[i].blurb}`.toLowerCase().includes(query.toLowerCase()) })
  filter()
  return [
    el('div', { className: 'head' }, el('h1', {}, 'Proyek'), button('Tambah proyek', () => { query = ''; all.push(newProject()); location.hash = `projects/${all.length - 1}` }, { className: 'primary' })),
    el('p', {}, `${visible(content).projects.length} tampil di web, ${all.filter((p) => p.hidden).length} draf. Urutan di sini sama dengan urutan di web.`),
    el('input', { type: 'text', value: query, placeholder: 'Cari proyek', ariaLabel: 'Cari proyek', oninput: (e) => { query = e.target.value.trim(); filter() } }),
    el('ul', { className: 'projects' }, rows),
  ]
}

function projectForm(i) {
  const p = content.projects[i]
  if (!p) { location.hash = 'projects'; return [] }
  return [
    el('p', {}, el('a', { href: '#projects' }, '← Semua proyek')),
    el('h1', {}, p.title || 'Proyek baru'),
    PROJECT.map((f) => field(f, p)),
    el('h2', {}, 'Halaman studi kasus'),
    p.case
      ? [CASE.map((f) => field(f, p.case)), button('Hapus halaman studi kasus', () => { const c = p.case; delete p.case; undo = { name: 'Halaman studi kasus', back: () => { p.case = c } }; redraw() })]
      : [el('p', {}, 'Opsional. Kartu proyek akan membuka halaman ini, bukan link luar.'), button('Buat halaman studi kasus', () => { p.case = newCase(p); redraw() })],
  ]
}

/** Online versions, filled in once the list arrives. */
function versions(of) {
  const box = el('div', {}, el('p', {}, of === 'web' ? 'Memuat daftar dari Vercel, sekitar 10 detik...' : 'Memuat daftar dari GitHub...'))
  const when = (v) => new Date(v.when).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  const intro = of === 'web'
    ? 'Tombol Kembalikan memasang lagi versi lama di web. GitHub dan isi admin tidak berubah.'
    : 'Tombol Kembalikan memasang lagi versi lama di GitHub sebagai perubahan baru, jadi tidak ada yang hilang. Muat ke admin mengisi form dengan isi versi itu supaya bisa diedit atau diterbitkan lagi. Draf tetap ada.'
  api('versions?of=' + of).then((list) => box.replaceChildren(el('p', {}, intro), el('ul', { className: 'projects' }, list.map((v) => el('li', {},
    el('span', { className: 'when' }, when(v), v.current && el('b', { className: 'state latest' }, ' Versi online sekarang')),
    el('a', { className: 'peek', href: v.link, target: '_blank', rel: 'noopener' }, of === 'web' ? 'Lihat' : 'Lihat perubahan'),
    of === 'github' && button('Muat ke admin', () => loadVersion(v.id), { ariaLabel: `Muat versi ${when(v)} ke admin` }),
    !v.current && button('Kembalikan', () => askRestore(of, v.id, when(v)), { ariaLabel: `Kembalikan versi ${when(v)}` }))))),
  (e) => box.replaceChildren(el('p', {}, of === 'web' ? 'Daftar dari Vercel tidak bisa dimuat. Cek internet. Kalau tetap gagal, login Vercel mungkin sudah habis: jalankan "npx vercel login" di terminal.' : `Daftar dari GitHub tidak bisa dimuat. Cek internet. (${e.message})`)))
  return box
}
async function loadVersion(id) {
  let old
  try { old = await api('version?id=' + id) } catch (e) { problems([e.message], 'Belum bisa dimuat'); return }
  const before = content
  // GitHub never holds drafts, so the ones on this computer are kept.
  for (const key of ['projects', 'pages']) old[key].push(...structuredClone(before[key].filter((x) => x.hidden && !old[key].some((y) => y.title === x.title))))
  content = old
  undo = { text: 'Versi lama sudah dimuat ke admin, tapi belum berlaku sampai kamu simpan. ', back: () => { content = before } }
  changed(); location.hash = 'projects'
}

async function history() {
  const names = await api('backups')
  const when = (n) => { const [y, mo, d, h, mi, s] = n.split(/[-.]/); return new Date(Date.UTC(y, mo - 1, d, h, mi, s)).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) }
  return [
    el('h1', {}, 'Riwayat'),
    el('h2', {}, 'Web (Vercel)'), versions('web'),
    el('h2', {}, 'GitHub'), versions('github'),
    el('h2', {}, 'Simpanan di laptop'),
    el('p', {}, names.length ? 'Isi web sebelum tiap penyimpanan, sampai 50 versi terakhir. Versi yang dipilih dimuat ke form dulu, baru berlaku setelah disimpan.' : 'Belum ada versi lama. Versi sebelumnya dicatat setiap kali kamu menyimpan.'),
    el('ul', { className: 'projects' }, names.map((n) => el('li', {}, el('span', {}, when(n)), button('Muat versi ini', async () => {
      const before = content
      content = await api('backup?name=' + encodeURIComponent(n))
      undo = { text: 'Versi lama sudah dimuat ke admin, tapi belum berlaku sampai kamu simpan. ', back: () => { content = before } }
      changed(); location.hash = 'projects'
    })))),
  ]
}

async function route(top = true) {
  changed()
  const [id, i] = location.hash.slice(1).split('/')
  $('addresses').replaceChildren(...addresses(content).map((value) => el('option', { value })))
  const s = SECTIONS.find((x) => x.id === id) ?? SECTIONS[0]
  if (top && undo && s.id !== 'projects') undo = null
  $('nav').replaceChildren(...SECTIONS.map((x) => el('a', { href: '#' + x.id, ...(x === s ? { 'aria-current': 'page' } : {}) }, x.name)))
  const open = s.id === 'projects' && content.projects[i]
  $('view').href = open && open.case ? `/projects/${open.case.slug}` : s.page
  const y = scrollY
  const page = s.id === 'history' ? await history()
    : s.id === 'projects' ? (i === undefined ? projectList() : projectForm(Number(i)))
    : [el('h1', {}, s.name), s.intro && el('p', {}, s.intro), s.fields.map((f) => field(f, s.path ? content[s.path] : content))]
  main.replaceChildren(...[undoBar(), page].flat(Infinity).filter(Boolean))
  if (top) { scrollTo(0, 0); main.focus({ preventScroll: true }) } else scrollTo(0, y)
}

/* ---------- save and publish ---------- */

function problems(errors, title = 'Belum bisa disimpan') {
  document.querySelector('.errors')?.remove()
  main.prepend(el('div', { className: 'errors', role: 'alert' }, el('b', {}, title), el('ul', {}, errors.map((e) => el('li', {}, e)))))
  scrollTo(0, 0)
}

/** Remembers the address each saved page had, so a changed address can forward to the new one. */
const withAddress = () => [...content.projects.flatMap((p) => (p.case ? [p.case] : [])), ...content.pages]
let oldSlugs = new WeakMap()
const rememberSlugs = () => { oldSlugs = new WeakMap(withAddress().map((c) => [c, c.slug])) }
function keepOldAddresses() {
  for (const c of withAddress()) {
    const old = oldSlugs.get(c)
    if (old && old !== c.slug) c.aliases = [...new Set([...c.aliases, old])].filter((s) => s !== c.slug)
  }
}

async function save() {
  const errors = check(content)
  if (errors.length) { problems(errors); return false }
  keepOldAddresses()
  const text = JSON.stringify(content)
  try { ({ revision } = await api('content?revision=' + revision, { method: 'PUT', body: text })) }
  catch (e) { problems(e.errors ?? ['Server admin tidak menjawab. Buka lagi lewat "Admin Portofolio", lalu simpan ulang. Jangan tutup halaman ini dulu.']); return false }
  saved = text
  rememberSlugs()
  document.querySelector('.errors')?.remove()
  changed()
  checkOnline()
  return true
}

const dialog = $('dialog')
let publishing = false, target = 'both', restoring = null
const ASK = {
  web: ['Update web?', (site) => `Isi yang tersimpan akan tampil untuk semua orang di ${site}. GitHub tidak ikut berubah. Draf tidak ikut.`],
  github: ['Update GitHub?', () => 'Kode dan isi yang tersimpan dikirim ke GitHub dan bisa dilihat semua orang. Web tidak ikut berubah. Draf tidak ikut.'],
  both: ['Update web dan GitHub?', (site) => `Isi yang tersimpan akan tampil untuk semua orang di ${site}, dan GitHub ikut diperbarui. Draf tidak ikut.`],
}
async function askPublish(to) {
  if (dirty() && !await save()) return
  ask(to, null, ASK[to][0], ASK[to][1](content.site.base.replace('https://', '')), 'Update sekarang')
}
const askRestore = (to, id, when) => ask(to, id, `Kembalikan ${to === 'web' ? 'web' : 'GitHub'} ke versi ${when}?`,
  (to === 'web' ? 'Semua orang akan melihat versi lama ini. GitHub tidak ikut berubah.' : 'Isi GitHub kembali seperti versi ini. Web tidak ikut berubah.') + ' Isi admin tetap yang sekarang, jadi kalau nanti kamu klik Update, versi di admin yang terpasang lagi.', 'Kembalikan sekarang')
function ask(to, id, title, text, go) {
  target = to; restoring = id
  $('dialog-title').textContent = title
  $('dialog-text').textContent = text
  $('dialog-go').textContent = go
  $('dialog-details').hidden = true
  $('dialog-go').hidden = false
  $('dialog-close').textContent = 'Batal'
  dialog.showModal()
}
async function publish() {
  publishing = true
  $('dialog-go').hidden = true; $('dialog-close').hidden = true; $('dialog-details').hidden = false; $('log').textContent = ''
  $('dialog-title').textContent = restoring ? 'Sedang mengembalikan...' : 'Sedang update...'
  $('dialog-text').textContent = target === 'github' ? 'Biasanya kurang dari satu menit. Jangan tutup halaman ini.' : 'Biasanya satu sampai dua menit. Jangan tutup halaman ini.'
  let log = ''
  try {
    const res = await fetch('/admin/api/' + (restoring ? `restore?to=${target}&id=${restoring}` : 'publish?to=' + target), { method: 'POST', headers: { 'x-admin': '1' } })
    if (!res.ok) log = (await res.json()).errors.join('\n')
    else {
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      for (let r = await reader.read(); !r.done; r = await reader.read()) { log += r.value; $('log').textContent = log.replace(/\x1b\[[\d;]*m/g, '') }
    }
  } catch (e) { log += '\n' + e.message }
  const ok = log.trimEnd().endsWith('PUBLISH_OK')
  const half = ok && target === 'both' && !log.includes('GITHUB_OK')
  const login = !ok && /vercel login|not authenticated|token is not valid/i.test(log)
  $('log').textContent = log.replace(/\x1b\[[\d;]*m/g, '')
  $('dialog-title').textContent = half ? 'Web sudah, GitHub belum' : ok && restoring ? 'Sudah dikembalikan' : ok ? 'Sudah diperbarui' : restoring ? 'Gagal mengembalikan' : 'Gagal update'
  $('dialog-text').replaceChildren(...!ok
    ? [login ? 'Login Vercel di komputer ini sudah habis. Buka terminal, jalankan "npx vercel login", lalu coba lagi. Editanmu tetap tersimpan.' : 'Prosesnya tidak selesai. Isi editanmu tetap tersimpan. Lihat detail teknis di bawah, lalu coba lagi.']
    : restoring ? [target === 'web' ? 'Web sudah kembali ke versi lama. ' : 'GitHub sudah kembali ke versi lama.', target === 'web' && el('a', { href: content.site.base, target: '_blank' }, 'Buka web')].filter(Boolean)
    : [half ? 'Web sudah diperbarui. Untuk GitHub, klik Update GitHub, atau minta bantuan Claude. ' : { web: 'Web sudah diperbarui. ', github: 'GitHub sudah diperbarui.', both: 'Web dan GitHub sudah diperbarui. ' }[target],
      target !== 'github' && el('a', { href: content.site.base, target: '_blank' }, 'Buka web')].filter(Boolean))
  $('dialog-close').textContent = 'Tutup'; $('dialog-close').hidden = false
  publishing = false
  checkOnline()
  if (location.hash === '#history') redraw()
}

/* ---------- is the online version up to date? ---------- */

const STATE = { checking: 'Mengecek...', latest: 'Sudah terbaru', old: 'Perlu update', unknown: 'Tidak bisa dicek' }
let online = { web: 'checking', github: 'checking' }, checks = 0
function showOnline() {
  const d = dirty()
  for (const key of ['web', 'github']) {
    const node = $(key + '-state'), text = d ? 'Simpan dulu' : STATE[online[key]]
    if (node.textContent !== text) node.textContent = text
    node.className = 'state ' + (d ? '' : online[key])
    $('publish-' + key).disabled = !d && online[key] === 'latest'
  }
  $('publish').disabled = !d && online.web === 'latest' && online.github === 'latest'
}
/** Compares the saved version with the live site and GitHub. Only the newest answer counts. */
async function checkOnline() {
  const n = ++checks
  online = { web: 'checking', github: 'checking' }; showOnline()
  let result
  try { result = await api('status') } catch { result = { web: 'unknown', github: 'unknown' } }
  if (n === checks) { online = result; showOnline() }
}
dialog.addEventListener('cancel', (e) => { if (publishing) e.preventDefault() })
$('dialog-close').addEventListener('click', () => dialog.close())
$('dialog-go').addEventListener('click', publish)
$('save').addEventListener('click', save)
$('publish').addEventListener('click', () => askPublish('both'))
$('publish-web').addEventListener('click', () => askPublish('web'))
$('publish-github').addEventListener('click', () => askPublish('github'))
$('recheck').addEventListener('click', checkOnline)
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (!dialog.open) save() } })
addEventListener('beforeunload', (e) => { if (publishing || dirty()) e.preventDefault() })
addEventListener('hashchange', () => route())

const start = await api('content')
content = start.content; revision = start.revision
saved = JSON.stringify(content)
rememberSlugs()
changed()
route()
checkOnline()
