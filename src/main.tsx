import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LocaleContext } from './i18n'

async function renderApp() {
  const locale = document.documentElement.lang === 'en' ? 'en' : 'es'
  const messages = locale === 'en' ? (await import('./messages.en')).default : {}
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LocaleContext.Provider value={{ locale, messages }}>
        <App />
      </LocaleContext.Provider>
    </StrictMode>,
  )
}

void renderApp()
