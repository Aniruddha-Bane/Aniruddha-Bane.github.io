import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import { routes } from './router'

/** Used only at build time, to write each page's HTML. */
export async function render(path: string) {
  const handler = createStaticHandler(routes)
  const context = await handler.query(new Request(`https://aniruddha-bane.github.io${path}`))
  if (context instanceof Response) throw new Error(`Unexpected redirect for ${path}`)
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </StrictMode>,
  )
}
