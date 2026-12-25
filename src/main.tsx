import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './index.css'
import { routes } from './router'

async function start() {
  // The production HTML already contains the page (scripts/postbuild.mjs), so the
  // matching route must be ready before React attaches to it.
  for (const { route } of matchRoutes(routes, window.location) ?? []) {
    if (typeof route.lazy !== 'function') continue
    Object.assign(route, await route.lazy(), { lazy: undefined })
  }
  const root = document.getElementById('root')!
  const app = (
    <StrictMode>
      <RouterProvider router={createBrowserRouter(routes)} />
    </StrictMode>
  )
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}

void start()
