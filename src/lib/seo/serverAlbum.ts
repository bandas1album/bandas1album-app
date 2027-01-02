import type { Album } from '@/api/types/Album'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import type { GetMenuResponse } from '@/api/Menu/GetMenu/types'
import type { Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { fetchWithRetry } from '@/lib/fetchWithRetry'

/** Server-only: 404 → null, other errors → throw */
export async function fetchAlbumBySlug(
  slug: string,
  locale: Locale
): Promise<Album | null> {
  const res = await fetchWithRetry(
    `${apiBaseUrl}/api/album/${encodeURIComponent(slug)}?lang=${locale}`
  )

  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Album fetch failed: ${res.status}`)

  const album = (await res.json()) as Album
  return { ...album, slug }
}

async function fetchAlbumsPage(page: number): Promise<GetAlbumsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    // API caps at 50; requesting 100 can desync total_pages vs rows returned.
    per_page: '50',
    order_by: 'date',
    order: 'DESC'
  })
  const res = await fetchWithRetry(`${apiBaseUrl}/api/albums?${params}`)
  if (!res.ok) throw new Error(`Albums list failed: ${res.status}`)
  return res.json() as Promise<GetAlbumsResponse>
}

async function fetchMenuPage(
  type: string,
  page: number,
  filters?: Record<string, string>
): Promise<GetMenuResponse> {
  const params = new URLSearchParams({
    ...filters,
    type,
    page: String(page),
    per_page: '50'
  })
  const res = await fetchWithRetry(`${apiBaseUrl}/api/menu?${params}`)
  if (!res.ok) throw new Error(`Menu fetch failed: ${res.status}`)
  return res.json() as Promise<GetMenuResponse>
}

/** First page of the home album listing (matches client list params). */
export async function fetchAlbumsFirstPage(
  locale: Locale,
  seed: number
): Promise<GetAlbumsResponse> {
  const params = new URLSearchParams({
    lang: locale,
    page: '1',
    per_page: '30',
    order_by: 'date',
    order: 'DESC',
    seed: String(seed)
  })
  const res = await fetchWithRetry(`${apiBaseUrl}/api/albums?${params}`)
  if (!res.ok) throw new Error(`Albums list failed: ${res.status}`)
  return res.json() as Promise<GetAlbumsResponse>
}

/** First page of taxonomy listing (genre / country / year). */
export async function fetchCategoryFirstPage(
  category: string,
  slug: string,
  locale: Locale
): Promise<GetAlbumsResponse | null> {
  const params = new URLSearchParams({
    lang: locale,
    page: '1',
    per_page: '30',
    order_by: 'date',
    order: 'DESC',
    category,
    slug
  })
  const res = await fetchWithRetry(`${apiBaseUrl}/api/albums?${params}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Category fetch failed: ${res.status}`)
  return res.json() as Promise<GetAlbumsResponse>
}

export type SitemapUrl = {
  url: string
  changefreq?: 'daily' | 'weekly' | 'monthly'
  priority?: number
  lastmod?: string
}

async function fetchAllAlbumPages(): Promise<GetAlbumsResponse[]> {
  const first = await fetchAlbumsPage(1)
  const totalPages = first.meta?.pagination?.total_pages ?? 1
  if (totalPages <= 1) return [first]

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) => fetchAlbumsPage(i + 2))
  )
  return [first, ...rest]
}

async function fetchAllMenuPages(
  type: string,
  filters?: Record<string, string>
): Promise<GetMenuResponse[]> {
  const first = await fetchMenuPage(type, 1, filters)
  const totalPages = first.meta?.pagination?.total_pages ?? 1
  if (totalPages <= 1) return [first]

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      fetchMenuPage(type, i + 2, filters)
    )
  )
  return [first, ...rest]
}

function albumPagesToSitemapUrls(pages: GetAlbumsResponse[]): SitemapUrl[] {
  const out: SitemapUrl[] = []
  for (const body of pages) {
    for (const album of body.data ?? []) {
      if (album?.slug) {
        const lastmod = album.modified || album.released?.slice?.(0, 10)
        out.push({
          url: `/album/${album.slug}`,
          changefreq: 'weekly',
          priority: 0.8,
          ...(lastmod ? { lastmod } : {})
        })
      }
    }
  }
  return out
}

function menuPagesToSitemapUrls(
  pages: GetMenuResponse[],
  urlSegment: string
): SitemapUrl[] {
  const out: SitemapUrl[] = []
  for (const body of pages) {
    for (const item of body.data ?? []) {
      if (item?.slug) {
        out.push({
          url: `/${urlSegment}/${item.slug}`,
          changefreq: 'weekly',
          priority: 0.6
        })
      }
    }
  }
  return out
}

/** Collect album slugs for ISR paths. */
export async function fetchAllAlbumSlugs(): Promise<string[]> {
  const pages = await fetchAllAlbumPages()
  const slugs: string[] = []
  for (const body of pages) {
    for (const album of body.data ?? []) {
      if (album?.slug) slugs.push(album.slug)
    }
  }
  return slugs
}

/** Collect category ISR paths (genre / country / year). */
export async function fetchAllCategoryPaths(): Promise<
  Array<{ category: string; slug: string }>
> {
  const [genrePages, countryPages, yearPages] = await Promise.all([
    fetchAllMenuPages('genre'),
    fetchAllMenuPages('country'),
    fetchAllMenuPages('released')
  ])

  const paths: Array<{ category: string; slug: string }> = []
  for (const body of genrePages) {
    for (const item of body.data ?? []) {
      if (item?.slug) paths.push({ category: 'genre', slug: item.slug })
    }
  }
  for (const body of countryPages) {
    for (const item of body.data ?? []) {
      if (item?.slug) paths.push({ category: 'country', slug: item.slug })
    }
  }
  for (const body of yearPages) {
    for (const item of body.data ?? []) {
      if (item?.slug) paths.push({ category: 'year', slug: item.slug })
    }
  }
  return paths
}

/**
 * Pessoas com mais de um álbum: só as páginas delas vão para o sitemap. Quem
 * tem um álbum só repetiria o que já está na página dele.
 */
async function fetchIndexablePersonSlugs(): Promise<string[]> {
  try {
    const pages = await fetchAllMenuPages('person', { min_albums: '2' })
    const slugs: string[] = []
    for (const body of pages) {
      for (const item of body.data ?? []) {
        // A contagem também é conferida aqui: a API antiga ignora o filtro.
        if (item?.slug && (item.count ?? 0) > 1) slugs.push(item.slug)
      }
    }
    return slugs
  } catch {
    // API sem type=person (ex.: produção ainda não deployada) — ISR sob demanda.
    return []
  }
}

/** Collect indexable paths for sitemap (paths only, leading slash). */
export async function collectSitemapPaths(): Promise<SitemapUrl[]> {
  const [albumPages, genrePages, countryPages, yearPages, personSlugs] =
    await Promise.all([
      fetchAllAlbumPages(),
      fetchAllMenuPages('genre'),
      fetchAllMenuPages('country'),
      fetchAllMenuPages('released'),
      fetchIndexablePersonSlugs()
    ])

  return [
    { url: '/', changefreq: 'daily', priority: 1 },
    { url: '/changelog', changefreq: 'weekly', priority: 0.3 },
    ...albumPagesToSitemapUrls(albumPages),
    ...menuPagesToSitemapUrls(genrePages, 'genre'),
    ...menuPagesToSitemapUrls(countryPages, 'country'),
    ...menuPagesToSitemapUrls(yearPages, 'year'),
    ...personSlugs.map((slug) => ({
      url: `/person/${slug}`,
      changefreq: 'weekly' as const,
      priority: 0.6
    }))
  ]
}
