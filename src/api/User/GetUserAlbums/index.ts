import { useInfiniteQuery } from '@tanstack/react-query'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import { isAuthError } from '@/api/Auth/GetUser'
import { apiBaseUrl } from '@/lib/apiBaseUrl'

export type UserAlbumsType = 'favorited' | 'listened'

const getUserAlbums = async (
  type: UserAlbumsType,
  page: number,
  token: string
) => {
  const params = new URLSearchParams({ type, page: String(page) })
  const res = await fetch(`${apiBaseUrl}/api/user/albums?${params}`, {
    credentials: 'omit',
    headers: { Authorization: `Bearer ${token}` }
  })

  if (!res.ok) {
    throw Object.assign(new Error('Falha ao carregar os álbuns'), {
      status: res.status
    })
  }

  return res.json() as Promise<GetAlbumsResponse>
}

export const useGetUserAlbums = (type: UserAlbumsType, token: string | null) =>
  useInfiniteQuery({
    queryKey: ['user-albums', type, token],
    queryFn: ({ pageParam }) => getUserAlbums(type, pageParam, token as string),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.pagination.page < meta.pagination.total_pages
        ? meta.pagination.page + 1
        : undefined,
    enabled: !!token,
    retry: (count, error) => !isAuthError(error) && count < 2
  })
