import ListAlbums from '@/components/ListAlbums'
import Head from 'next/head'
import { NextSeo } from 'next-seo'
import PageHeader from '@/components/PageHeader'
import { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import { useRef } from 'react'
import {
  HOME_ALBUMS_PARAMS,
  toAlbumsInfiniteData,
  useGetAlbums
} from '@/api/Albums/GetAlbums'
import { getMessages, useLocale } from '@/i18n'
import { languageAlternates, pageUrl } from '@/lib/seo/alternates'
import { absoluteUrl } from '@/lib/seo/site'
import { getCategorySeoDescription } from '@/lib/seo/listingMeta'
import {
  buildAlbumItemListJsonLd,
  buildBreadcrumbListJsonLd,
  buildCategoryBreadcrumbItems,
  buildPersonPageJsonLd,
  flattenAlbumPages,
  safeJsonLdStringify
} from '@/lib/seo/structuredData'
import { useInfiniteScrollLoadMore } from '@/hooks/useInfiniteScrollLoadMore'

export type CategoryTemplateProps = {
  category: string
  slug: string
  initialPage: GetAlbumsResponse
  initialSeo?: {
    title: string
    description?: string
    canonicalPath: string
  }
}

export default function CategoryTemplate({
  category,
  slug,
  initialPage,
  initialSeo
}: CategoryTemplateProps) {
  const locale = useLocale()
  const t = getMessages(locale)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const {
    data: categoryData,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage
  } = useGetAlbums(
    {
      ...HOME_ALBUMS_PARAMS,
      taxonomy: { category, slug }
    },
    { initialData: toAlbumsInfiniteData(initialPage) }
  )

  useInfiniteScrollLoadMore(loadMoreRef, {
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
    fetchNextPage
  })

  const meta =
    categoryData?.pages[categoryData.pages.length - 1]?.meta ?? initialPage.meta

  const insightsScope =
    category === 'genre' || category === 'country' || category === 'year'
      ? ({ category, slug } as const)
      : undefined
  const path = initialSeo?.canonicalPath ?? `/${category}/${slug}`

  const pageTitle = meta?.context?.title
    ? t.seo.categoryTitle(category, meta.context.title)
    : initialSeo?.title ?? t.siteName

  // Pessoa com um álbum só repete o que já está na página dele.
  const isThinPage =
    category === 'person' && (meta?.pagination?.total_items ?? 0) < 2

  const pageDescription = getCategorySeoDescription(meta)
  const personImage = meta?.context?.image || null
  const canonicalUrl = pageUrl(path, locale)
  const listName = meta?.context?.title
    ? `${meta.context.page} › ${meta.context.title}`
    : undefined
  const personJsonLd = meta?.context
    ? buildPersonPageJsonLd(meta.context, locale)
    : null
  const ogImage = personImage
    ? {
        url: absoluteUrl(personImage),
        alt: meta?.context?.title || t.seo.personAlt
      }
    : {
        url: absoluteUrl('/cover.png'),
        width: 1280,
        height: 720,
        alt: t.siteName
      }

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(
              buildBreadcrumbListJsonLd(
                buildCategoryBreadcrumbItems(meta, path, locale),
                locale
              )
            )
          }}
        />
        {personJsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: safeJsonLdStringify(personJsonLd)
            }}
          />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(
              buildAlbumItemListJsonLd(
                flattenAlbumPages(initialPage),
                locale,
                listName
              )
            )
          }}
        />
      </Head>
      <NextSeo
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalUrl}
        noindex={isThinPage}
        languageAlternates={languageAlternates(path)}
        openGraph={{
          url: canonicalUrl,
          images: [ogImage]
        }}
      />
      {categoryData?.pages?.length ? (
        <>
          {meta?.context?.title && (
            <PageHeader
              key={path}
              insights={insightsScope}
              image={personImage}
              imageAlt={meta.context.title}
            >
              {meta?.context?.page} › {meta?.context?.title}
            </PageHeader>
          )}

          <ListAlbums
            albums={categoryData}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => fetchNextPage()}
          />
        </>
      ) : (
        <p>{t.common.noAlbums}</p>
      )}
      <div ref={loadMoreRef} />
    </>
  )
}
