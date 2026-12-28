import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { routes } from './App'

const router = createBrowserRouter(routes)
const el = document.getElementById('root')!
const app = <StrictMode><RouterProvider router={router} /></StrictMode>
if (el.firstElementChild) hydrateRoot(el, app)
else createRoot(el).render(app)
