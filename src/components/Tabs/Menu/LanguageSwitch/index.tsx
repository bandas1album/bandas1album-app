import Link from 'next/link'
import { useRouter } from 'next/router'
import { LOCALES, getMessages, useLocale } from '@/i18n'
import * as S from './styles'

/** Troca o idioma sem sair da página em que a pessoa está. */
export default function LanguageSwitch() {
  const current = useLocale()
  const { asPath } = useRouter()

  return (
    <S.Languages aria-label={getMessages(current).menu.language}>
      {LOCALES.map((locale) => {
        const { lang, languageName } = getMessages(locale)
        return (
          <li key={locale}>
            <Link
              href={asPath}
              locale={locale}
              prefetch={false}
              hrefLang={lang}
              lang={lang}
              aria-current={locale === current ? 'true' : undefined}
            >
              {languageName}
            </Link>
          </li>
        )
      })}
    </S.Languages>
  )
}
