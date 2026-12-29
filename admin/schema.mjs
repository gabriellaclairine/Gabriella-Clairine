// The admin form is drawn from these descriptions. To make a new field editable, add one line here.
const LINES = (content) => Object.fromEntries(Object.entries(content.lines).map(([k, l]) => [k, l.short]))
const text = (key, label, help) => ({ key, label, help, type: 'text' })
const area = (key, label, help) => ({ key, label, help, type: 'area' })
const tags = (key, label, help = 'Pisahkan dengan koma.') => ({ key, label, help, type: 'tags' })
const lines = (key, label, help) => ({ key, label, help, type: 'lines' })
const pairs = (key, label, a, b, help) => ({ key, label, help, type: 'pairs', cols: [a, b] })
const list = (key, label, item, fields, empty, title) => ({ key, label, type: 'list', item, fields, empty, title })

const LINK = 'Pilih halaman di web ini, atau tempel link https://...'
const link = (key, label, help = LINK) => ({ key, label, help, type: 'link' })
const bool = (key, label, help) => ({ key, label, help, type: 'bool' })
const image = (key, label, help, more) => ({ key, label, help, type: 'image', ...more })
const group = (key, label, fields, help) => ({ key, label, help, type: 'group', fields })
const show = { key: 'hidden', label: 'Tampilkan di web', type: 'bool', invert: true, help: 'Matikan untuk menyimpan sebagai draf.' }
const actions = list('actions', 'Tombol', 'tombol', [text('label', 'Teks'), link('href', 'Link')], () => ({ label: '', href: '' }), 'label')
const aliases = tags('aliases', 'Alamat lama', 'Diisi otomatis kalau alamat halaman diganti, supaya link lama di CV atau LinkedIn tetap jalan.')
const sections = list('sections', 'Bagian tambahan', 'bagian', [
  text('heading', 'Judul bagian'),
  area('text', 'Isi', 'Baris kosong = paragraf baru. Awali baris dengan "- " untuk daftar. **tebal** dan [teks link](https://...) juga bisa.'),
  image('image', 'Gambar', 'Misalnya screenshot. Dikecilkan otomatis.'),
  { ...text('alt', 'Keterangan gambar untuk pembaca layar', 'Jelaskan isi gambarnya dalam satu kalimat.'), when: (s) => s.image },
  { ...text('caption', 'Tulisan di bawah gambar (opsional)'), when: (s) => s.image },
], () => ({ heading: '', text: '', image: '', alt: '', caption: '' }), 'heading')

export const PROJECT = [
  show,
  text('title', 'Judul'),
  text('blurb', 'Deskripsi singkat', 'Satu kalimat pendek.'),
  { key: 'line', label: 'Kategori', type: 'select', options: LINES },
  tags('tags', 'Tag', 'Pisahkan dengan koma. Dua tag sudah cukup.'),
  { ...link('link', 'Link tujuan'), when: (p) => !p.case },
  text('label', 'Teks tombol', 'Misalnya: GitHub, Try the demo, Case study.'),
  text('mapTitle', 'Nama di label warna', 'Nama pendek untuk kumpulan label di beranda. Kosongkan kalau tidak mau ditampilkan di sana.'),
  { key: 'featured', label: 'Proyek unggulan', type: 'bool', help: 'Tampil sebagai kartu besar di beranda dan di atas halaman Projects. Kalau dicentang, pilihan animasi, warna, gambar, dan angka muncul di bawah.' },
  { key: 'metric', label: 'Angka di kartu', type: 'pair', cols: ['Angka, misalnya 87%', 'Keterangan'], when: (p) => p.featured },
  { key: 'image', label: 'Gambar kartu', type: 'image', help: 'Paling pas berukuran 16:9. Dikecilkan otomatis.', when: (p) => p.featured },
  { key: 'color', label: 'Warna panel', type: 'color', reset: '#ffd24a', help: 'Latar panel besar dan halaman studi kasusnya.', when: (p) => p.featured },
  { key: 'art', label: 'Animasi bawaan', type: 'art', help: 'Dipakai kalau tidak ada gambar.', when: (p) => p.featured && !p.image,
    options: { '': 'Tidak ada', sign: 'Tangan dan kamera', bca: 'Klasifikasi feedback', news: 'Ringkasan berita', rag: 'Tanya jawab', dash: 'Dashboard', goat: 'Suara kambing' } },
]

export const CASE = [
  text('slug', 'Alamat halaman', 'Huruf kecil dan tanda minus. Jadi /projects/alamat-ini. Kalau diganti, link lama diarahkan ke yang baru.'),
  aliases,
  text('title', 'Judul halaman'),
  area('lead', 'Pembuka'),
  tags('tags', 'Tag'),
  actions,
  pairs('tiles', 'Angka utama', 'Angka', 'Keterangan', 'Empat paling pas.'),
  area('note', 'Catatan di bawah angka'),
  pairs('steps', 'Cara kerjanya', 'Langkah', 'Penjelasan'),
  area('stepsNote', 'Catatan di bawah langkah'),
  lines('decisions', 'Keputusan penting', 'Satu paragraf per kotak.'),
  sections,
  text('seoTitle', 'Judul di Google', 'Kosongkan untuk memakai judul halaman.'),
  area('seoDescription', 'Deskripsi di Google', 'Kosongkan untuk memakai pembuka.'),
]

export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export const newProject = () => ({ title: '', blurb: '', line: 'ml', tags: [], label: 'GitHub', link: '', mapTitle: '', hidden: true, featured: false, metric: ['', ''], art: '', image: '', color: '' })
export const newCase = (p) => ({ slug: slugify(p.title), aliases: [], title: p.title, lead: p.blurb, tags: [...p.tags], actions: p.link.startsWith('https://') ? [{ label: p.label || 'GitHub', href: p.link }] : [], tiles: [], note: '', steps: [], stepsNote: '', decisions: [], sections: [], seoTitle: '', seoDescription: '' })

const seo = (key, label) => ({ key, label, type: 'group', fields: [text('title', 'Judul'), area('description', 'Deskripsi')] })

// How the menu on the left is grouped. A new section must be listed here too.
export const GROUPS = [
  ['Isi web', ['projects', 'home', 'experience', 'honors', 'skills', 'research', 'about', 'contact']],
  ['Desain dan menu', ['look', 'menu', 'projectsPage', 'labels', 'pages']],
  ['Mesin pencari', ['seo', 'profile']],
  ['Cadangan', ['history']],
]

// path: where the fields live inside content.json ('' = top level). page: what "Lihat hasil" opens.
export const SECTIONS = [
  { id: 'projects', name: 'Proyek', page: '/projects' },
  { id: 'pages', name: 'Halaman tambahan', path: '', page: '/', intro: 'Untuk hal yang belum punya tempat, misalnya sertifikat atau tulisan. Setelah dibuat, tambahkan ke menu lewat Menu dan footer.', fields: [
    list('pages', 'Halaman', 'halaman', [show, text('title', 'Judul'), text('slug', 'Alamat halaman', 'Huruf kecil dan tanda minus, misalnya: certificates.'), aliases, area('lead', 'Pembuka'), actions, sections, text('seoTitle', 'Judul di Google', 'Kosongkan untuk memakai judul halaman.'), area('seoDescription', 'Deskripsi di Google', 'Kosongkan untuk memakai pembuka.')],
      () => ({ hidden: true, title: '', slug: `halaman-${Date.now().toString(36)}`, aliases: [], lead: '', actions: [], sections: [], seoTitle: '', seoDescription: '' }), 'title'),
  ] },
  { id: 'home', name: 'Beranda', path: 'home', page: '/', fields: [
    area('headline', 'Judul besar'), lines('notes', 'Catatan di sekitar foto', 'Fakta singkat, enam paling pas. Fotonya diatur di Tentang.'), area('lead', 'Kalimat pembuka'), lines('facts', 'Info singkat', 'Tampil di bawah tombol.'), text('projectsLabel', 'Teks tombol ke proyek'),
    { key: 'sections', label: 'Susunan beranda', type: 'order', help: 'Atur urutan, atau matikan bagian yang tidak mau ditampilkan.', options: { map: 'Label proyek', featured: 'Proyek unggulan', record: 'Tabel hasil', path: 'Pengalaman dan penghargaan', cta: 'Ajakan di bawah' } },
    text('mapTitle', 'Judul label proyek'), area('mapLead', 'Kalimat di atas label proyek'),
    text('featuredTitle', 'Judul proyek unggulan'), text('allLabel', 'Teks link ke semua proyek', '{count} otomatis diganti jumlah proyek.'),
    text('recordTitle', 'Judul tabel hasil'),
    list('record', 'Tabel hasil', 'hasil', [text('value', 'Angka'), text('measure', 'Ukuran'), area('text', 'Penjelasan'), link('link', 'Link (opsional)'), text('linkLabel', 'Teks link')], () => ({ value: '', measure: '', text: '', linkLabel: '', link: '' }), 'measure'),
    { key: 'recordColumns', label: 'Judul kolom tabel', type: 'pair', cols: ['Kolom 1', 'Kolom 2', 'Kolom 3'] },
    text('pathTitle', 'Judul pengalaman'), text('pathLink', 'Teks link ke pengalaman'), text('honorsTitle', 'Judul penghargaan'), text('ctaTitle', 'Judul ajakan di bawah'),
  ] },
  { id: 'projectsPage', name: 'Teks halaman Projects', path: 'projectsPage', page: '/projects', fields: [text('title', 'Judul'), area('lead', 'Pembuka'), text('moreTitle', 'Judul daftar proyek lain'), text('reposLabel', 'Teks tombol di bawah'), link('reposLink', 'Link tombol di bawah', 'Kosongkan untuk menghilangkan tombolnya.')] },
  { id: 'experience', name: 'Pengalaman', path: 'experience', page: '/experience', fields: [
    text('title', 'Judul halaman'), area('lead', 'Kalimat pembuka'),
    list('items', 'Posisi', 'posisi', [text('role', 'Posisi'), text('org', 'Tempat'), text('when', 'Waktu', 'Misalnya: Feb 2026 to present'), lines('points', 'Yang dikerjakan'), link('link', 'Link detail (opsional)')], () => ({ when: '', role: '', org: '', points: [''], link: '' }), 'role'),
    text('honorsTitle', 'Judul bagian penghargaan'),
  ] },
  { id: 'honors', name: 'Penghargaan', path: '', page: '/experience', fields: [pairs('honors', 'Penghargaan', 'Nama', 'Keterangan')] },
  { id: 'skills', name: 'Skill', path: '', page: '/about', fields: [list('skills', 'Kelompok skill', 'kelompok', [text('name', 'Nama kelompok'), tags('items', 'Isi')], () => ({ name: '', items: [] }), 'name')] },
  { id: 'research', name: 'Riset', path: 'research', page: '/research', fields: [
    text('title', 'Judul'), area('lead', 'Pembuka'), tags('tags', 'Tag'), area('citation', 'Sitasi'), text('doi', 'Link DOI'), text('doiLabel', 'Teks tombol DOI'), text('dataset', 'Link dataset', 'Kosongkan untuk menghilangkan tombolnya.'), text('datasetLabel', 'Teks tombol dataset'),
    pairs('tiles', 'Angka utama', 'Angka', 'Keterangan'), pairs('steps', 'Cara kerjanya', 'Langkah', 'Penjelasan'), area('stepsNote', 'Catatan di bawah langkah'), text('columnsTitle', 'Judul tabel dataset'), pairs('columns', 'Kolom dataset', 'Kolom', 'Arti'),
  ] },
  { id: 'about', name: 'Tentang', path: 'about', page: '/about', fields: [text('title', 'Judul halaman'), area('lead', 'Perkenalan'), image('portrait', 'Foto', 'Dipotong persegi dari tengah.', { square: true, required: true }), text('educationTitle', 'Judul pendidikan'), area('education', 'Pendidikan'), text('skillsTitle', 'Judul skill')] },
  { id: 'contact', name: 'Kontak dan CV', path: '', page: '/contact', fields: [
    group('contact', 'Halaman kontak', [text('title', 'Judul halaman'), area('lead', 'Kalimat pembuka')]),
    group('site', 'Identitas', [
      text('name', 'Nama'), text('email', 'Email', 'Tampil untuk umum.'), text('emailLabel', 'Teks tombol email'),
      list('links', 'Link profil', 'link', [text('label', 'Nama'), text('href', 'Link')], () => ({ label: '', href: '' }), 'label'),
      { key: 'cv', label: 'CV (PDF)', type: 'pdf', checked: 'cvChecked', help: 'Kalau diisi, tombol unduh muncul di beranda dan halaman kontak. Pakai versi tanpa nomor HP, karena siapa pun bisa mengunduhnya.' },
      { ...bool('cvChecked', 'Sudah kubuka: tidak ada nomor HP atau data pribadi lain di CV ini'), when: (s) => s.cv },
      { ...text('cvLabel', 'Teks tombol CV'), when: (s) => s.cv },
    ]),
  ] },
  { id: 'menu', name: 'Menu dan footer', path: '', page: '/', fields: [
    { ...pairs('menu', 'Menu atas', 'Teks', 'Link', 'Link berupa halaman web ini (misalnya /research) atau https://. Menghapus menu tidak menghapus halamannya.'), single: true },
    group('site', 'Footer', [text('tagline', 'Kalimat di footer'), text('footNote', 'Catatan paling bawah')]),
  ] },
  { id: 'look', name: 'Tampilan', path: '', page: '/', fields: [
    group('site', 'Warna dan ikon', [{ key: 'accent', label: 'Warna utama', type: 'color', reset: '#1f5bff' }, image('logo', 'Logo di pojok kiri atas', 'Kosongkan untuk memakai logo dua kartu bawaan. Paling pas PNG dengan latar transparan.'), image('icon', 'Ikon tab browser', 'Kosongkan untuk memakai ikon bawaan.', { square: true }), image('shareImage', 'Gambar saat link dibagikan', 'Muncul di LinkedIn dan WhatsApp. Kosongkan untuk memakai fotomu.')]),
    group('lines', 'Kategori proyek', [['analysis', 'Kategori 1'], ['ml', 'Kategori 2'], ['nlp', 'Kategori 3']].map(([k, l]) => group(k, l, [text('short', 'Nama'), { key: 'color', label: 'Warna', type: 'color' }])), 'Nama dan warna bebas diganti. Jumlahnya tetap tiga.'),
  ] },
  { id: 'labels', name: 'Teks kecil', path: 'labels', page: '/projects', intro: 'Teks yang dipakai berulang di beberapa halaman.', fields: [text('how', 'Judul bagian cara kerja'), text('decisions', 'Judul bagian keputusan'), text('readCase', 'Link ke studi kasus'), text('readMore', 'Link detail lain'), text('allProjects', 'Semua proyek'), text('prev', 'Sebelumnya'), text('next', 'Berikutnya'), text('filterAll', 'Filter: semua'), text('shown', 'Kata setelah jumlah proyek', 'Misalnya: 6 projects shown.')] },
  { id: 'seo', name: 'Google', path: 'seo', page: '/', intro: 'Judul dan deskripsi yang muncul di hasil pencarian. {count} otomatis diganti jumlah proyek.', fields: [
    seo('home', 'Beranda'), seo('projects', 'Projects'), seo('research', 'Research'), seo('experience', 'Experience'), seo('about', 'About'), seo('contact', 'Contact')] },
  { id: 'profile', name: 'Data untuk Google', path: 'site', page: '/', intro: 'Tidak terlihat di halaman, tapi dibaca Google.', fields: [text('jobTitle', 'Pekerjaan'), text('school', 'Kampus'), text('base', 'Alamat web', 'Ganti hanya kalau kamu pindah domain.')] },
  { id: 'history', name: 'Riwayat', page: '/' },
]
