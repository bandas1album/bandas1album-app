import { useQuery } from '@tanstack/react-query'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { useLocale, type Locale } from '@/i18n'
import type { Album } from '@/api/types/Album'

/** Página de onde o painel foi aberto; sem categoria, é o acervo todo. */
export type InsightsScope = {
  category?: 'genre' | 'country' | 'year'
  slug?: string
}

export type InsightsItem = {
  title: string
  slug: string
  count: number
}

export type InsightsPearl = Pick<
  Album,
  'title' | 'artist' | 'slug' | 'cover'
> & {
  year: number | null
  country: string | null
  genres: string[]
  tracks: number
}

export type Insights = {
  albums: number
  tracks: number
  genres_total: number
  countries_total: number
  years: InsightsItem[]
  genres: InsightsItem[]
  countries: InsightsItem[]
  labels: Omit<InsightsItem, 'slug'>[]
  neighbors: InsightsItem[]
  pearl: InsightsPearl | null
}

export async function getInsights({
  category,
  slug,
  locale
}: InsightsScope & { locale: Locale }): Promise<Insights> {
  const params = new URLSearchParams({ lang: locale })
  if (category && slug) {
    params.set('category', category)
    params.set('slug', slug)
  }
  const res = await fetch(`${apiBaseUrl}/api/insights?${params}`)
  if (!res.ok) throw new Error('Failed to fetch insights')
  return ((await res.json()) as { data: Insights }).data
}

export const useGetInsights = (scope: InsightsScope, enabled: boolean) => {
  const locale = useLocale()
  return useQuery({
    queryKey: ['insights', locale, scope.category ?? '', scope.slug ?? ''],
    queryFn: () => getInsights({ ...scope, locale }),
    enabled,
    staleTime: 60 * 60 * 1000
  })
}
