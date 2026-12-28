// All text lives in content.json, edited through the admin page (npm run admin). This file only shapes it for the pages.
import raw from './content.json'

export type Line = 'analysis' | 'ml' | 'nlp'
type Pair = [string, string]
type Meta = { title: string; description: string }
export type Action = { label: string; href: string }
export type Block = { heading: string; text: string; image: string; alt: string; caption: string }
export type CaseStudy = {
  slug: string; aliases: string[]; title: string; lead: string; tags: string[]
  actions: Action[]
  tiles: Pair[]; note: string; steps: Pair[]; stepsNote: string; decisions: string[]; sections: Block[]
  seoTitle: string; seoDescription: string
}
export type ExtraPage = { slug: string; aliases: string[]; title: string; lead: string; actions: Action[]; sections: Block[]; seoTitle: string; seoDescription: string }
type RawProject = {
  title: string; blurb: string; line: Line; tags: string[]; label: string; link: string; mapTitle: string
  featured: boolean; metric: Pair; art: string; image: string; color: string; hidden?: boolean; case?: CaseStudy
}
export type Project = RawProject & { href: string }
type Content = {
  site: {
    name: string; logo: string; base: string; email: string; emailLabel: string; links: Action[]; cv: string; cvLabel: string
    tagline: string; footNote: string; jobTitle: string; school: string; accent: string; icon: string; shareImage: string
  }
  menu: Pair[]
  lines: Record<Line, { short: string; color: string }>
  drafts?: RawProject[] // always empty in a build, see admin/plugin.ts
  projects: RawProject[] // hidden projects and pages are already removed by admin/plugin.ts
  pages: ExtraPage[]
  home: {
    headline: string; notes: string[]; lead: string; facts: string[]; projectsLabel: string
    sections: { id: 'map' | 'featured' | 'record' | 'path' | 'cta'; show: boolean }[]
    mapTitle: string; mapLead: string; featuredTitle: string; allLabel: string; recordTitle: string; recordColumns: string[]
    pathTitle: string; pathLink: string; honorsTitle: string; ctaTitle: string
    record: { value: string; measure: string; text: string; linkLabel: string; link: string }[]
  }
  projectsPage: { title: string; lead: string; moreTitle: string; reposLabel: string; reposLink: string }
  experience: { title: string; honorsTitle: string; lead: string; items: { when: string; role: string; org: string; points: string[]; link: string }[] }
  honors: Pair[]
  skills: { name: string; items: string[] }[]
  research: {
    title: string; lead: string; tags: string[]; citation: string; doi: string; doiLabel: string; dataset: string; datasetLabel: string
    tiles: Pair[]; steps: Pair[]; stepsNote: string; columnsTitle: string; columns: Pair[]
  }
  about: { title: string; educationTitle: string; skillsTitle: string; lead: string; portrait: string; education: string }
  contact: { title: string; lead: string }
  labels: Record<'how' | 'decisions' | 'readCase' | 'readMore' | 'allProjects' | 'prev' | 'next' | 'filterAll' | 'shown', string>
  seo: Record<'home' | 'projects' | 'research' | 'experience' | 'about' | 'contact', Meta>
}
const content = raw as unknown as Content

export const {
  site: SITE, menu: MENU, lines: LINES, home: HOME, projectsPage: PROJECTS_PAGE, experience: EXPERIENCE, honors: HONORS, skills: SKILLS,
  research: RESEARCH, about: ABOUT, contact: CONTACT, labels: LABELS, pages: PAGES,
} = content


const withHref = (p: RawProject): Project => ({ ...p, href: p.case ? `/projects/${p.case.slug}` : p.link })
export const PROJECTS: Project[] = content.projects.map(withHref)
export const FEATURED = PROJECTS.filter((p) => p.featured)
export const MORE = PROJECTS.filter((p) => !p.featured)
/** Pages for case studies. Drafts are only here on the local server and are not listed anywhere. */
export const CASE_PROJECTS: Project[] = [...PROJECTS, ...(content.drafts ?? []).map(withHref)]
export const CASES = CASE_PROJECTS.flatMap((p) => p.case ?? [])

/** Previous and next project that has its own page on this site. */
export function neighbours(href: string): { prev?: Project; next?: Project } {
  const pages = PROJECTS.filter((p) => p.href.startsWith('/'))
  const i = pages.findIndex((p) => p.href === href)
  return i < 0 ? {} : { prev: pages[i - 1], next: pages[i + 1] }
}

/** The background of a project's panel: its own colour, or the colour of its category. */
export const panelColor = (p: RawProject) => p.color || LINES[p.line].color

/** Replaces {count} with the number of projects shown on the site. */
export const count = (s: string) => s.replace('{count}', `${PROJECTS.length}`)

/** Per-route head data, used by the client and the prerender step. */
const seo = (m: Meta): Meta => ({ title: count(m.title), description: count(m.description) })
const own = (path: string, items: { slug: string; title: string; lead: string; seoTitle: string; seoDescription: string }[]) =>
  Object.fromEntries(items.map((c) => [path + c.slug, { title: c.seoTitle || `${c.title} | ${SITE.name}`, description: c.seoDescription || c.lead }]))
export const META: Record<string, Meta> = {
  '/': seo(content.seo.home),
  '/projects': seo(content.seo.projects),
  ...own('/projects/', CASES),
  '/research': seo(content.seo.research),
  '/experience': seo(content.seo.experience),
  '/about': seo(content.seo.about),
  '/contact': seo(content.seo.contact),
  ...own('/', PAGES),
}
export const ROUTES = Object.keys(META)

/** Old addresses that forward to the current one. */
export const REDIRECTS: Pair[] = [
  ...CASES.flatMap((c) => c.aliases.map((a): Pair => [`/projects/${a}`, `/projects/${c.slug}`])),
  ...PAGES.flatMap((p) => p.aliases.map((a): Pair => [`/${a}`, `/${p.slug}`])),
].filter(([from]) => !ROUTES.includes(from))
