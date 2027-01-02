import { useMessages } from '@/i18n'
import React, { useRef } from 'react'
import { fullRowsCount, useGridColumns } from '@/hooks/useGridColumns'
import CardAlbum from '../CardAlbum'
import { List, LoadMore, LoadMoreButton } from './styles'
import { InfiniteData } from '@tanstack/react-query'
import { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'

type ListAlbumsProps = {
  albums: InfiniteData<GetAlbumsResponse, unknown> | undefined
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  onLoadMore?: () => void
}

export default function ListAlbums({
  albums,
  hasNextPage = false,
  isFetchingNextPage = false,
  onLoadMore
}: ListAlbumsProps) {
  const t = useMessages()
  const listRef = useRef<HTMLUListElement>(null)
  const columns = useGridColumns(listRef)
  const items = albums?.pages?.flatMap((page) => page.data ?? []) ?? []
  const visible = items.slice(
    0,
    fullRowsCount(items.length, columns, hasNextPage)
  )
  return (
    <div aria-busy={isFetchingNextPage || undefined}>
      <List ref={listRef}>
        {visible.map((album) => (
          <li key={`album-${album.slug}`}>
            <CardAlbum {...album} />
          </li>
        ))}
      </List>
      {hasNextPage && onLoadMore && (
        <LoadMore>
          <LoadMoreButton
            type="button"
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            aria-busy={isFetchingNextPage || undefined}
          >
            {isFetchingNextPage ? t.common.loading : t.common.loadMore}
          </LoadMoreButton>
        </LoadMore>
      )}
    </div>
  )
}
