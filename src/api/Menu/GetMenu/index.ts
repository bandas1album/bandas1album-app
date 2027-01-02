import { useInfiniteQuery } from '@tanstack/react-query'
import { GetMenuParams, GetMenuResponse } from './types'

import { apiBaseUrl } from '@/lib/apiBaseUrl'

const getMenu = async ({ pageParam = 1, type }: GetMenuParams) => {
  const params = new URLSearchParams({
    type,
    page: String(pageParam)
  })
  const res = await fetch(`${apiBaseUrl}/api/menu?${params.toString()}`)

  if (!res.ok) {
    throw new Error('Failed to fetch albums')
  }

  return res.json() as Promise<GetMenuResponse>
}

export const useGetMenu = (type: string, enabled: boolean) => {
  return useInfiniteQuery({
    queryKey: ['menu', type],
    queryFn: ({ pageParam = 1 }) => getMenu({ pageParam, type }),

    getNextPageParam: (lastPage) => {
      const { page, total_pages } = lastPage.meta.pagination

      if (page < total_pages) {
        return page + 1
      }

      return undefined
    },

    initialPageParam: 1,
    enabled,
    staleTime: 60 * 60 * 1000
  })
}
