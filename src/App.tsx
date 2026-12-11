import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Prologue from './components/Prologue'
import CaseRelato from './components/CaseRelato'
import Balanza from './components/Balanza'
import Erae from './components/Erae'
import Authors from './components/Authors'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-ink">
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <Prologue />
        <CaseRelato />
        <Balanza />
        <Erae />
        <Authors />
      </main>
      <Footer />
    </>
  )
}
