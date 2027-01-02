import {
  DEFAULT_LOCALE,
  LOCALES,
  getMessages,
  localizedPath,
  type Locale
} from '@/i18n'
import { SITE_URL } from './site'

/** Endereço completo de uma página no idioma; a home em inglês leva a barra. */
export const pageUrl = (path: string, locale: Locale): string =>
  `${SITE_URL}${localizedPath(path, locale)}`

/** Versões da página para o Google: cada idioma aponta para todos, inclusive si. */
export const languageAlternates = (path: string) => [
  ...LOCALES.map((locale) => ({
    hrefLang: getMessages(locale).lang,
    href: pageUrl(path, locale)
  })),
  { hrefLang: 'x-default', href: pageUrl(path, DEFAULT_LOCALE) }
]
