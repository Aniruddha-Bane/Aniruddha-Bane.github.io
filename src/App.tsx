import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Footer, Nav, ScrollManager } from './components/Layout'
import Home from './pages/Home'

// Case studies are split into their own chunk so the home page loads faster.
const CaseStudy = lazy(() => import('./pages/CaseStudy'))

export default function App() {
  return (
    <>
      <ScrollManager />
      <Nav />
      <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<CaseStudy />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  )
}