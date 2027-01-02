/**
 * Inglês é o idioma principal (sem prefixo); os outros ficam em /pt etc.
 * Idioma novo: um arquivo de textos aqui ao lado, esta lista, a do
 * next.config.mjs, um manifest.<idioma>.json e os textos na API.
 */
export const LOCALES = ['en', 'pt', 'es'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const toLocale = (value?: string | null): Locale =>
  LOCALES.find((locale) => locale === value) ?? DEFAULT_LOCALE

/** Caminho interno (`/album/x`) → caminho público no idioma (`/pt/album/x`). */
export function localizedPath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}
