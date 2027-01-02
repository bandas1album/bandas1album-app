import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { GetAlbumsSearchResponse } from './types'

import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'

const getAlbumsSearch = async (q: string, locale: Locale) => {
  const params = new URLSearchParams({
    lang: locale,
    q: String(q)
  })
  const res = await fetch(
    `${apiBaseUrl}/api/albums/search?${params.toString()}`
  )

  if (!res.ok) {
    throw new Error('Failed to fetch albums')
  }

  return res.json() as Promise<GetAlbumsSearchResponse>
}

export const useGetAlbumsSearch = (q: string) => {
  const locale = useLocale()
  return useQuery({
    queryKey: ['albums-search', locale, q],
    queryFn: () => getAlbumsSearch(q, locale),
    // A API ignora termos com menos de 2 letras.
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: 1
  })
}
