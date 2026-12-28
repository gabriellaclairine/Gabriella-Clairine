import type { RouteObject } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Case from './pages/Case'
import Research from './pages/Research'
import Experience from './pages/Experience'
import About from './pages/About'
import Contact from './pages/Contact'
import Extra from './pages/Extra'
import { CASES, PAGES } from './data'

export const routes: RouteObject[] = [
  {
    path: '/', element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'projects', element: <Projects /> },
      ...CASES.map((c) => ({ path: `projects/${c.slug}`, element: <Case key={c.slug} slug={c.slug} /> })),
      { path: 'research', element: <Research /> },
      { path: 'experience', element: <Experience /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      ...PAGES.map((p) => ({ path: p.slug, element: <Extra key={p.slug} page={p} /> })),
      { path: '*', element: <Home /> },
    ],
  },
]
