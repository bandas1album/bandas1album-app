import type { InfiniteData } from '@tanstack/react-query'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import type { Album, AlbumCredit } from '@/api/types/Album'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import { parseDuration } from '@/utils/chapters'
import { getMessages, type Locale } from '@/i18n'
import { pageUrl } from './alternates'
import { absoluteUrl } from './site'

export { safeJsonLdStringify } from './jsonLd'

type BreadcrumbItem = {
  name: string
  url?: string
}

/** "5:15" → "PT5M15S", o formato de duração do schema.org. */
function isoDuration(value: string | undefined): string | undefined {
  const total = parseDuration(value ?? '')
  return total ? `PT${Math.floor(total / 60)}M${total % 60}S` : undefined
}

export function flattenAlbumPages(
  data: InfiniteData<GetAlbumsResponse, number> | GetAlbumsResponse | undefined
): Album[] {
  if (!data) return []
  if ('pages' in data) {
    return data.pages.flatMap((page) => page.data ?? [])
  }
  return data.data ?? []
}

export function albumListItemName(album: {
  artist?: string
  title?: string
}): string {
  if (album.title === album.artist) return album.title || ''
  return `${album.artist || ''} - ${album.title || ''}`.trim()
}

function oneOrMany<T>(items: T[]): T | T[] | undefined {
  if (!items.length) return undefined
  return items.length === 1 ? items[0] : items
}

/** Schema.org Person from an album credit. */
export function buildPersonJsonLdFromCredit(
  credit: AlbumCredit,
  locale: Locale
) {
  const roleLabel = getMessages(locale).roles[credit.role] || credit.role
  const detail = credit.detail?.trim()
  const jobTitle = detail ? `${roleLabel} — ${detail}` : roleLabel

  return {
    '@type': 'Person' as const,
    name: credit.name,
    url: pageUrl(`/person/${credit.slug}`, locale),
    ...(credit.image ? { image: absoluteUrl(credit.image) } : {}),
    jobTitle
  }
}

/**
 * MusicAlbum JSON-LD, including credited people mapped to schema roles.
 */
export function buildMusicAlbumJsonLd(album: Album, locale: Locale) {
  const toPerson = (credit: AlbumCredit) =>
    buildPersonJsonLdFromCredit(credit, locale)
  const year = album.released?.slice(0, 4)
  const credits = album.credits ?? []
  const producers = credits.filter((c) => c.role === 'producer').map(toPerson)
  const composers = credits.filter((c) => c.role === 'composer').map(toPerson)
  const performers = credits.filter((c) => c.role === 'musician').map(toPerson)
  const contributors = credits
    .filter(
      (c) => !['producer', 'composer', 'musician'].includes(String(c.role))
    )
    .map(toPerson)

  const producer = oneOrMany(producers)
  const composer = oneOrMany(composers)
  const performer = oneOrMany(performers)
  const contributor = oneOrMany(contributors)

  return {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: album.title || '',
    url: pageUrl(`/album/${album.slug}`, locale),
    image: album.cover ? absoluteUrl(album.cover) : absoluteUrl('/cover.png'),
    byArtist: {
      '@type': 'MusicGroup',
      name: album.artist || ''
    },
    ...(year ? { datePublished: year } : {}),
    ...(album.genres?.[0]?.title ? { genre: album.genres[0].title } : {}),
    ...(album.tracklist?.length ? { numTracks: album.tracklist.length } : {}),
    ...(album.tracklist?.length
      ? {
          track: album.tracklist.map((track) => {
            const duration = isoDuration(track.duration)
            return {
              '@type': 'MusicRecording' as const,
              name: decodeBrokenUnicode(track.name) || '',
              ...(duration ? { duration } : {})
            }
          })
        }
      : {}),
    ...(producer ? { producer } : {}),
    ...(composer ? { composer } : {}),
    ...(performer ? { performer } : {}),
    ...(contributor ? { contributor } : {})
  }
}

/** Person / ProfilePage JSON-LD for `/person/[slug]` listings. */
export function buildPersonPageJsonLd(
  context: NonNullable<GetAlbumsResponse['meta']['context']>,
  locale: Locale
) {
  if (context.type !== 'person') return null

  const person = {
    '@type': 'Person' as const,
    name: context.title,
    url: pageUrl(`/person/${context.slug}`, locale),
    ...(context.image ? { image: absoluteUrl(context.image) } : {}),
    ...(context.description ? { description: context.description } : {})
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageUrl(`/person/${context.slug}`, locale),
    name: context.title,
    mainEntity: person
  }
}

export function buildBreadcrumbListJsonLd(
  items: BreadcrumbItem[],
  locale: Locale
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: pageUrl(item.url, locale) } : {})
    }))
  }
}

export function buildAlbumBreadcrumbItems(
  album: Album,
  pageTitle: string,
  locale: Locale
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { name: getMessages(locale).siteName, url: '/' }
  ]

  const primaryGenre = album.genres?.[0]
  if (primaryGenre?.slug) {
    items.push({
      name: primaryGenre.title,
      url: `/genre/${primaryGenre.slug}`
    })
  }

  items.push({
    name: pageTitle,
    url: `/album/${album.slug}`
  })

  return items
}

export function buildCategoryBreadcrumbItems(
  meta: GetAlbumsResponse['meta'],
  path: string,
  locale: Locale
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { name: getMessages(locale).siteName, url: '/' }
  ]

  if (meta?.context?.page) {
    items.push({ name: meta.context.page })
  }

  if (meta?.context?.title) {
    items.push({ name: meta.context.title, url: path })
  }

  return items
}

export function buildAlbumItemListJsonLd(
  albums: Album[],
  locale: Locale,
  listName?: string
) {
  const itemListElement = albums
    .filter((album) => album.slug)
    .map((album, index) => ({
      '@type': 'ListItem' as const,
      position: index + 1,
      url: pageUrl(`/album/${album.slug}`, locale),
      name: albumListItemName(album)
    }))

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    ...(listName ? { name: listName } : {}),
    numberOfItems: itemListElement.length,
    itemListElement
  }
}
