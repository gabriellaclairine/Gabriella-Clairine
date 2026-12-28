// Rules for content.json, shared by the admin page (before saving), the admin server and the build.
export const PAGES = ['/', '/projects', '/research', '/experience', '/about', '/contact']
export const ART = ['sign', 'bca', 'news', 'rag', 'dash', 'goat']
export const HOME_PARTS = ['map', 'featured', 'record', 'path', 'cta']
const RESERVED = ['projects', 'research', 'experience', 'about', 'contact', 'assets', 'uploads', 'fonts', 'admin', 'work', 'dashboard', 'sign-language', 'bca-feedback-nlp']
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const IMAGE = /^\/(uploads|assets)\/[a-z0-9-]+\.(webp|png|jpg)$/

/** What the public site may see: hidden projects and pages never reach the build. */
export const visible = (content) => ({ ...content, projects: content.projects.filter((p) => !p.hidden), pages: content.pages.filter((p) => !p.hidden) })

/** Addresses a link may point to. */
export const addresses = (content) => {
  const live = visible(content)
  return [...PAGES, ...live.projects.flatMap((p) => (p.case ? [`/projects/${p.case.slug}`] : [])), ...live.pages.map((p) => `/${p.slug}`)]
}

/** Contrast of a hex colour against the dark text colour (WCAG ratio). */
export function contrast(hex, other = '#17181a') {
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
  const [a, b] = [lum(hex), lum(other)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

/** Returns a list of problems in plain Indonesian. Empty means the site can be built. */
export function check(content) {
  for (const k of ['site', 'menu', 'lines', 'projects', 'pages', 'home', 'projectsPage', 'experience', 'honors', 'skills', 'research', 'about', 'contact', 'labels', 'seo']) {
    if (!content?.[k]) return [`Bagian "${k}" tidak ada. Muat ulang halaman admin, lalu coba lagi`]
  }
  const errors = []
  const add = (where, message) => errors.push(`${where}: ${message}`)
  const live = visible(content).projects
  const pages = new Set(addresses(content))
  const link = (where, value) => {
    if (typeof value !== 'string' || !(pages.has(value) || /^https:\/\/[^\s/"]+\.[^\s"]+$/.test(value) || /^mailto:[^\s@"]+@[^\s@"]+$/.test(value))) add(where, `link "${value ?? ''}" tidak dikenal. Pakai https://... atau halaman yang tampil di web ini, misalnya /research`)
  }
  const unique = (where, values) => {
    const seen = new Set()
    for (const v of values) { if (seen.has(v)) add(where, `"${v}" dipakai dua kali`); seen.add(v) }
  }
  const image = (where, value) => { if (value && !IMAGE.test(value)) add(where, 'gambar tidak valid') }
  const color = (where, value) => {
    if (!/^#[0-9a-f]{6}$/i.test(value)) add(where, 'warna tidak valid')
    else if (contrast(value) < 4.5) add(where, 'warna terlalu gelap, tulisannya jadi susah dibaca. Pilih yang lebih terang')
  }
  const actions = (where, items) => { for (const a of items) { if (!a.label) add(where, 'ada tombol tanpa teks'); link(where, a.href) } }
  const blocks = (where, items) => {
    for (const s of items) {
      if (!s.heading && !s.text && !s.image) add(where, 'ada bagian tambahan yang masih kosong')
      image(where, s.image)
      if (s.image && !s.alt) add(where, `gambar di bagian "${s.heading || 'tanpa judul'}" butuh keterangan untuk pembaca layar`)
      for (const m of s.text.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)) link(where, m[1])
    }
  }

  const site = content.site
  if (!site.name) add('Kontak', 'nama masih kosong')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) add('Kontak', 'email tidak valid')
  if (!/^https:\/\/[^\s/]+$/.test(site.base)) add('Tampilan', 'alamat web harus diawali https:// tanpa garis miring di akhir')
  for (const l of site.links) { if (!l.label) add('Kontak', 'ada link profil tanpa nama'); if (!/^https:\/\/\S+$/.test(l.href)) add('Kontak', `link ${l.label} harus diawali https://`) }
  if (site.cv && !/^\/uploads\/[a-z0-9-]+\.pdf$/.test(site.cv)) add('Kontak', 'file CV tidak valid')
  if (site.cv && !site.cvChecked) add('Kontak', 'buka dulu file CV-nya, lalu centang bahwa isinya aman untuk umum')
  if (site.cv && !site.cvLabel) add('Kontak', 'teks tombol CV masih kosong')
  if (!/^#[0-9a-f]{6}$/i.test(site.accent)) add('Tampilan', 'warna tidak valid')
  else if (contrast(site.accent, '#ffffff') < 4.5) add('Tampilan', 'warna utama terlalu terang, tulisan putih di tombol jadi susah dibaca. Pilih yang lebih gelap')
  image('Tampilan', site.logo); image('Tampilan', site.icon); image('Tampilan', site.shareImage)
  for (const [k, l] of Object.entries(content.lines)) { if (!l.short) add('Tampilan', `nama kategori (${k}) masih kosong`); color(`Kategori ${l.short}`, l.color) }
  if (!content.menu.length) add('Menu', 'minimal satu menu')
  for (const [label, to] of content.menu) { if (!label) add('Menu', 'ada menu tanpa teks'); link(`Menu "${label}"`, to) }
  unique('Menu', content.menu.map((m) => m[1]))
  for (const [k, v] of Object.entries(content.labels)) if (!v) add('Teks kecil', `ada teks yang masih kosong (${k})`)

  unique('Judul proyek', content.projects.map((p) => p.title))
  unique('Alamat halaman proyek', content.projects.flatMap((p) => (p.case ? [p.case.slug] : [])))
  for (const p of content.projects) {
    const where = `Proyek "${p.title || 'tanpa judul'}"`
    if (!p.title) add(where, 'judul masih kosong')
    if (!['analysis', 'ml', 'nlp'].includes(p.line)) add(where, 'pilih kategori')
    image(where, p.image)
    if (p.color) color(where, p.color)
    if (p.case && ![p.case.slug, ...p.case.aliases].every((s) => SLUG.test(s))) add(where, 'alamat halaman hanya boleh huruf kecil, angka, dan tanda minus')
    if (p.hidden) continue // a draft may be incomplete
    if (!p.blurb) add(where, 'deskripsi singkat masih kosong')
    if (!p.label) add(where, 'teks tombol masih kosong')
    if (p.featured && !p.image && !ART.includes(p.art)) add(where, 'proyek unggulan butuh gambar atau ilustrasi')
    if (!p.case) link(where, p.link)
    else {
      if (!p.case.title || !p.case.lead) add(where, 'halaman studi kasus butuh judul dan pembuka')
      actions(where, p.case.actions); blocks(where, p.case.sections)
    }
  }
  if (!live.length) add('Proyek', 'minimal satu proyek harus tampil')

  unique('Alamat halaman tambahan', content.pages.map((p) => p.slug))
  for (const p of content.pages) {
    const where = `Halaman "${p.title || 'tanpa judul'}"`
    if (![p.slug, ...p.aliases].every((s) => SLUG.test(s))) add(where, 'alamat halaman hanya boleh huruf kecil, angka, dan tanda minus')
    if (RESERVED.includes(p.slug)) add(where, `alamat "${p.slug}" sudah dipakai web ini, pilih yang lain`)
    if (p.hidden) continue
    if (!p.title) add(where, 'judul masih kosong')
    if (!p.lead && !p.seoDescription) add(where, 'isi pembuka atau deskripsi Google')
    actions(where, p.actions); blocks(where, p.sections)
  }

  const home = content.home
  if (!home.headline) add('Beranda', 'judul besar masih kosong')
  if (home.notes.some((n) => !n)) add('Beranda', 'ada catatan di sekitar foto yang masih kosong')
  if (home.sections.map((s) => s.id).sort().join() !== [...HOME_PARTS].sort().join()) add('Beranda', 'susunan bagian tidak valid')
  if (home.recordColumns.length !== 3) add('Beranda', 'judul kolom tabel harus tiga')
  for (const r of home.record) if (r.link) { link(`Hasil "${r.measure}"`, r.link); if (!r.linkLabel) add(`Hasil "${r.measure}"`, 'teks link masih kosong') }
  for (const e of content.experience.items) { if (!e.role) add('Pengalaman', 'ada posisi yang masih kosong'); if (e.link) link(`Pengalaman "${e.role}"`, e.link) }
  link('Riset', content.research.doi); if (content.research.dataset) link('Riset', content.research.dataset)
  if (content.projectsPage.reposLink) link('Halaman Projects', content.projectsPage.reposLink)
  if (!IMAGE.test(content.about.portrait)) add('Tentang', 'foto tidak valid')
  for (const [k, m] of Object.entries(content.seo)) if (!m.title || !m.description) add(`Google (${k})`, 'judul dan deskripsi harus diisi')
  return errors
}
