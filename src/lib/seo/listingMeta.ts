import { getMessages, type Locale } from '@/i18n'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'

export function getHomeContent(
  meta?: GetAlbumsResponse['meta']
): string | undefined {
  const content = meta?.content?.trim()
  return content || undefined
}

export function getHomeSeoDescription(
  meta: GetAlbumsResponse['meta'] | undefined,
  locale: Locale
): string {
  return meta?.description?.trim() || getMessages(locale).seo.homeDescription
}

export function getCategoryIntro(
  meta?: GetAlbumsResponse['meta']
): string | undefined {
  const description = meta?.context?.description?.trim()
  return description || undefined
}

export function getCategorySeoDescription(
  meta?: GetAlbumsResponse['meta']
): string | undefined {
  return getCategoryIntro(meta)
}
