import { createContext, useContext } from 'react'

export type Locale = 'es' | 'en' | 'pt'
export type Translate = (source: string, ...values: (string | number)[]) => string
export type Messages = Readonly<Record<string, string>>

export const LocaleContext = createContext<{ locale: Locale; messages: Messages }>({ locale: 'es', messages: {} })

export function interpolate(source: string, values: (string | number)[]) {
  return source.replace(/\{(\d+)\}/g, (token, index: string) => String(values[Number(index)] ?? token))
}

export function useTranslation(): Translate {
  const { messages } = useContext(LocaleContext)
  return (source, ...values) => interpolate(Object.prototype.hasOwnProperty.call(messages, source) ? messages[source] : source, values)
}

export function useLocale() {
  return useContext(LocaleContext).locale
}
