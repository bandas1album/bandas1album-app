import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useId, useRef, useState } from 'react'
import { LOCALES, getMessages, useLocale } from '@/i18n'
import * as S from './styles'

/** Troca o idioma sem sair da página em que a pessoa está. */
export default function LanguageSwitch({ path }: { path?: string }) {
  const current = useLocale()
  const { asPath } = useRouter()
  const listId = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    if (!opened) return

    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpened(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpened(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [opened])

  const { menu, languageName } = getMessages(current)

  return (
    <S.Wrapper ref={wrapperRef}>
      <S.Toggle
        ref={buttonRef}
        type="button"
        aria-label={`${menu.language}: ${languageName}`}
        aria-expanded={opened}
        aria-controls={listId}
        onClick={() => setOpened(!opened)}
      >
        {current.toUpperCase()}
      </S.Toggle>
      {/* Fica no HTML mesmo fechada: o Google segue os links dos idiomas. */}
      <S.Languages id={listId} hidden={!opened}>
        {LOCALES.map((locale) => {
          const { lang, languageName: name } = getMessages(locale)
          return (
            <li key={locale}>
              <Link
                href={path ?? asPath}
                locale={locale}
                prefetch={false}
                hrefLang={lang}
                lang={lang}
                aria-current={locale === current ? 'true' : undefined}
                onClick={() => setOpened(false)}
              >
                {name}
              </Link>
            </li>
          )
        })}
      </S.Languages>
    </S.Wrapper>
  )
}
