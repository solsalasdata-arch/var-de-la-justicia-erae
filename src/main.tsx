import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LocaleContext } from './i18n'

async function renderApp() {
  const lang = document.documentElement.lang
  const locale = lang === 'en' ? 'en' : lang === 'pt-BR' ? 'pt' : 'es'
  const messages = locale === 'en' ? (await import('./messages.en')).default
    : locale === 'pt' ? (await import('./messages.pt')).default : {}
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LocaleContext.Provider value={{ locale, messages }}>
        <App />
      </LocaleContext.Provider>
    </StrictMode>,
  )
}

void renderApp()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/offline.js').catch(() => {})
  }, { once: true })
}
