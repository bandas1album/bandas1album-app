import { useQuery } from '@tanstack/react-query'
import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import type { GetMenuResponse } from '../GetMenu/types'

export type MenuFacetType = 'genre' | 'country' | 'released'

export type MenuFacet = {
  title: string
  slug: string
  count: number
}

/** Lista completa de um filtro do menu (todas as páginas da API). */
export async function getMenuFacet(
  type: MenuFacetType,
  locale: Locale
): Promise<MenuFacet[]> {
  const items: MenuFacet[] = []
  let page = 1
  let totalPages = 1

  do {
    const params = new URLSearchParams({
      lang: locale,
      type,
      page: String(page),
      per_page: '100',
      orderby: 'count'
    })
    const res = await fetch(`${apiBaseUrl}/api/menu?${params.toString()}`)
    if (!res.ok) throw new Error(`Failed to fetch menu: ${type}`)

    const body = (await res.json()) as GetMenuResponse
    for (const item of body.data ?? []) {
      if (!item.slug || !item.title) continue
      items.push({
        title: item.title,
        slug: item.slug,
        count: item.count ?? 0
      })
    }
    totalPages = body.meta.pagination.total_pages
    page += 1
  } while (page <= totalPages)

  return items
}

export const useGetMenuFacet = (type: MenuFacetType, enabled: boolean) => {
  const locale = useLocale()
  return useQuery({
    queryKey: ['menu-facet', locale, type],
    queryFn: () => getMenuFacet(type, locale),
    enabled,
    staleTime: 60 * 60 * 1000
  })
}
