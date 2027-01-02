import { useState } from 'react'
import { useRouter } from 'next/router'
import { NextSeo } from 'next-seo'
import { getRandomAlbumSlug } from '@/api/Albums/GetRandomAlbum'
import PageHeader from '@/components/PageHeader'
import { useMessages } from '@/i18n'
import * as S from './styles'

export default function NotFoundTemplate() {
  const t = useMessages()
  const router = useRouter()
  const [random, setRandom] = useState<'idle' | 'loading' | 'error'>('idle')

  const goToRandomAlbum = async () => {
    setRandom('loading')
    try {
      await router.push(`/album/${await getRandomAlbumSlug()}`)
    } catch {
      setRandom('error')
    }
  }

  return (
    <>
      <NextSeo title={`${t.notFound.title} | ${t.siteName}`} noindex />
      <PageHeader languagePath="/">{t.notFound.title}</PageHeader>
      <S.Wrapper>
        <S.Code aria-hidden="true">404</S.Code>
        <p>{t.notFound.text}</p>
        <S.Actions>
          <S.HomeLink href="/">{t.notFound.home}</S.HomeLink>
          <S.RandomButton
            type="button"
            disabled={random === 'loading'}
            onClick={goToRandomAlbum}
          >
            <span aria-live="polite">
              {random === 'error' ? t.common.retry : t.menu.random}
            </span>
          </S.RandomButton>
        </S.Actions>
      </S.Wrapper>
    </>
  )
}
