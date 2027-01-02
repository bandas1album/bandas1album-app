import { useInfiniteQuery } from '@tanstack/react-query'
import { GetMenuParams, GetMenuResponse } from './types'

import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'

const getMenu = async (
  { pageParam = 1, type }: GetMenuParams,
  locale: Locale
) => {
  const params = new URLSearchParams({
    lang: locale,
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
  const locale = useLocale()
  return useInfiniteQuery({
    queryKey: ['menu', locale, type],
    queryFn: ({ pageParam = 1 }) => getMenu({ pageParam, type }, locale),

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
