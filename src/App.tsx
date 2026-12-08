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
      <Navbar />
      <main>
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
