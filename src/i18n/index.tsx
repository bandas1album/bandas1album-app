import { createContext, useContext } from 'react'
import { en } from './en'
import { es } from './es'
import { DEFAULT_LOCALE, type Locale } from './locales'
import { pt, type Messages } from './pt'

export { LOCALES, DEFAULT_LOCALE, localizedPath, toLocale } from './locales'
export type { Locale } from './locales'

const MESSAGES: Record<Locale, Messages> = { en, pt, es }

export const getMessages = (locale: Locale): Messages => MESSAGES[locale]

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)

export const LocaleProvider = LocaleContext.Provider

/** Idioma da página. Fora do app (testes), é o principal. */
export const useLocale = (): Locale => useContext(LocaleContext)

export const useMessages = (): Messages => MESSAGES[useLocale()]
