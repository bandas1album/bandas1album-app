import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { GetAlbumsSearchResponse } from './types'

import { apiBaseUrl } from '@/lib/apiBaseUrl'

const getAlbumsSearch = async (q: string) => {
  const params = new URLSearchParams({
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
  return useQuery({
    queryKey: ['albums-search', q],
    queryFn: () => getAlbumsSearch(q),
    // A API ignora termos com menos de 2 letras.
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: 1
  })
}
