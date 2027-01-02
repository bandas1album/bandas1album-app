import { useRef } from 'react'
import { NextSeo } from 'next-seo'
import ListAlbums from '@/components/ListAlbums'
import PageHeader from '@/components/PageHeader'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { useGetUserAlbums } from '@/api/User/GetUserAlbums'
import type { UserAlbumsType } from '@/api/User/GetUserAlbums'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { useInfiniteScrollLoadMore } from '@/hooks/useInfiniteScrollLoadMore'
import * as S from './styles'

const TEXTS: Record<UserAlbumsType, { title: string; empty: string }> = {
  favorited: {
    title: 'Meus favoritos',
    empty:
      'Você ainda não tem favoritos. Toque na estrela de um álbum para guardá-lo aqui.'
  },
  listened: {
    title: 'Meus ouvidos',
    empty:
      'Nenhum álbum marcado como ouvido. Toque no fone de um álbum para guardá-lo aqui.'
  }
}

export default function UserAlbumsTemplate({ type }: { type: UserAlbumsType }) {
  const { token } = useAuth()
  const { open } = useAuthUI()
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const { data, isError, refetch, ...query } = useGetUserAlbums(type, token)
  const { title, empty } = TEXTS[type]

  useInfiniteScrollLoadMore(loadMoreRef, {
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage
  })

  const isEmpty = data?.pages[0]?.data?.length === 0

  return (
    <>
      <NextSeo title={`${title} | Bandas 1 Álbum`} noindex />
      <PageHeader>{title}</PageHeader>

      {!token ? (
        <S.Message>
          <p>Entre na sua conta para ver seus álbuns.</p>
          <ButtonFull type="button" label="Entrar" onClick={() => open()} />
        </S.Message>
      ) : isError && !data ? (
        <S.Message role="alert">
          <p>Não foi possível carregar seus álbuns.</p>
          <ButtonFull
            type="button"
            label="Tentar de novo"
            onClick={() => refetch()}
          />
        </S.Message>
      ) : !data ? (
        <S.Message role="status">
          <p>Carregando…</p>
        </S.Message>
      ) : isEmpty ? (
        <S.Message>
          <p>{empty}</p>
        </S.Message>
      ) : (
        <ListAlbums
          albums={data}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          onLoadMore={() => query.fetchNextPage()}
        />
      )}
      <div ref={loadMoreRef} />
    </>
  )
}
