import { useRef } from 'react'
import { NextSeo } from 'next-seo'
import { useMessages } from '@/i18n'
import ListAlbums from '@/components/ListAlbums'
import PageHeader from '@/components/PageHeader'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { useGetUserAlbums } from '@/api/User/GetUserAlbums'
import type { UserAlbumsType } from '@/api/User/GetUserAlbums'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { useInfiniteScrollLoadMore } from '@/hooks/useInfiniteScrollLoadMore'
import * as S from './styles'

export default function UserAlbumsTemplate({ type }: { type: UserAlbumsType }) {
  const t = useMessages()
  const { token } = useAuth()
  const { open } = useAuthUI()
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const { data, isError, refetch, ...query } = useGetUserAlbums(type, token)
  const title = t.userAlbums[`${type}Title`]
  const empty = t.userAlbums[`${type}Empty`]

  useInfiniteScrollLoadMore(loadMoreRef, {
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage
  })

  const isEmpty = data?.pages[0]?.data?.length === 0

  return (
    <>
      <NextSeo title={`${title} | ${t.siteName}`} noindex />
      <PageHeader>{title}</PageHeader>

      {!token ? (
        <S.Message>
          <p>{t.userAlbums.signInFirst}</p>
          <ButtonFull
            type="button"
            label={t.common.signIn}
            onClick={() => open()}
          />
        </S.Message>
      ) : isError && !data ? (
        <S.Message role="alert">
          <p>{t.userAlbums.failed}</p>
          <ButtonFull
            type="button"
            label={t.common.retry}
            onClick={() => refetch()}
          />
        </S.Message>
      ) : !data ? (
        <S.Message role="status">
          <p>{t.common.loading}</p>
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
