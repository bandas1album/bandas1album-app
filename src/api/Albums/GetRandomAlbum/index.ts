import type { GetAlbumsResponse } from '../GetAlbums/types'
import { apiBaseUrl } from '@/lib/apiBaseUrl'

const getAlbumAt = async (position: number) => {
  const params = new URLSearchParams({ per_page: '1', page: String(position) })
  const res = await fetch(`${apiBaseUrl}/api/albums?${params}`)
  if (!res.ok) throw new Error('Failed to fetch random album')
  return res.json() as Promise<GetAlbumsResponse>
}

/** Sorteia um álbum do acervo, evitando o que já está aberto. */
export const getRandomAlbumSlug = async (
  currentSlug?: string | string[]
): Promise<string> => {
  const total = (await getAlbumAt(1)).meta.pagination.total_items
  const position = 1 + Math.floor(Math.random() * total)

  let slug = (await getAlbumAt(position)).data?.[0]?.slug
  if (slug === currentSlug && total > 1) {
    slug = (await getAlbumAt((position % total) + 1)).data?.[0]?.slug
  }
  if (!slug) throw new Error('No album found')
  return slug
}
