import ListAlbums from '@/components/ListAlbums'
import Head from 'next/head'
import { NextSeo } from 'next-seo'
import {
  HOME_ALBUMS_PARAMS,
  toAlbumsInfiniteData,
  useGetAlbums
} from '@/api/Albums/GetAlbums'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import { useRef } from 'react'
import PageHeader from '@/components/PageHeader'
import { useInfiniteScrollLoadMore } from '@/hooks/useInfiniteScrollLoadMore'
import { getMessages, useLocale, type Locale } from '@/i18n'
import { languageAlternates, pageUrl } from '@/lib/seo/alternates'
import { SITE_URL, absoluteUrl } from '@/lib/seo/site'
import { getHomeSeoDescription } from '@/lib/seo/listingMeta'
import {
  buildAlbumItemListJsonLd,
  flattenAlbumPages,
  safeJsonLdStringify
} from '@/lib/seo/structuredData'

export type HomeTemplateProps = {
  initialPage: GetAlbumsResponse
}

const buildSiteJsonLd = (locale: Locale) => {
  const t = getMessages(locale)
  const url = pageUrl('/', locale)
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: t.siteName,
    url,
    description: t.seo.siteDescription,
    inLanguage: t.lang,
    publisher: {
      '@type': 'Organization',
      name: t.siteName,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`
      }
    }
  }
}

export default function HomeTemplate({ initialPage }: HomeTemplateProps) {
  const locale = useLocale()
  const t = getMessages(locale)
  const url = pageUrl('/', locale)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const {
    data: albums,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage
  } = useGetAlbums(HOME_ALBUMS_PARAMS, {
    initialData: toAlbumsInfiniteData(initialPage)
  })

  useInfiniteScrollLoadMore(loadMoreRef, {
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
    fetchNextPage
  })

  const pageMeta = albums?.pages[0]?.meta ?? initialPage.meta
  const seoDescription = getHomeSeoDescription(pageMeta, locale)

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(buildSiteJsonLd(locale))
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(
              buildAlbumItemListJsonLd(
                flattenAlbumPages(initialPage),
                locale,
                t.siteName
              )
            )
          }}
        />
      </Head>
      <NextSeo
        title={t.seo.homeTitle}
        description={seoDescription}
        canonical={url}
        languageAlternates={languageAlternates('/')}
        openGraph={{
          type: 'website',
          locale: t.ogLocale,
          url,
          siteName: t.siteName,
          images: [
            {
              url: absoluteUrl('/cover.png'),
              width: 1280,
              height: 720,
              alt: t.siteName
            }
          ]
        }}
      />
      <>
        <PageHeader hideBack={true} insights={{}}>
          {t.siteName}
        </PageHeader>
        <ListAlbums
          albums={albums}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={() => fetchNextPage()}
        />
        <div ref={loadMoreRef} />
      </>
    </>
  )
}
