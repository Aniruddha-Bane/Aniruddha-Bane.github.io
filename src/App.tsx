import { Route, Routes } from 'react-router-dom'
import { Footer, Nav, ScrollManager } from './components/Layout'
import CaseStudy from './pages/CaseStudy'
import Home from './pages/Home'
import { DesignSwitcher } from './theme'

export default function App() {
  return (
    <>
      <ScrollManager />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<CaseStudy />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
      <DesignSwitcher />
    </>
  )
}
