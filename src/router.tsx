import type { RouteObject } from 'react-router-dom'
import { Home } from './home/Home'
import { NotFound } from './ui/NotFound'
import { Shell } from './ui/Shell'

export const routes: RouteObject[] = [
  {
    element: <Shell />,
    errorElement: <NotFound crashed />,
    children: [
      { path: '/', element: <Home /> },
      {
        path: '/projects/:slug',
        // loaded before the page swaps, so the artwork can morph into its new place
        lazy: async () => ({ Component: (await import('./case/CaseStudy')).default }),
        HydrateFallback: () => <main id="main" className="min-h-svh" />,
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]
