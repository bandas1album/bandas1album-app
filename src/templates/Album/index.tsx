import Head from 'next/head'
import AlbumCover from './AlbumCover'
import AlbumInfo from './AlbumInfo'
import AlbumTracklist from './AlbumTracklist'
import { NextSeo } from 'next-seo'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import { AlbumUserActions } from './AlbumUserActions'
import * as S from './styles'
import PageHeader from '@/components/PageHeader'
import type { Album } from '@/api/types/Album'
import { getMessages, useLocale } from '@/i18n'
import { languageAlternates, pageUrl } from '@/lib/seo/alternates'
import { absoluteUrl } from '@/lib/seo/site'
import {
  buildAlbumBreadcrumbItems,
  buildBreadcrumbListJsonLd,
  buildMusicAlbumJsonLd,
  safeJsonLdStringify
} from '@/lib/seo/structuredData'
import AlbumDescription from './AlbumDescription'
import AlbumCredits from './AlbumCredits'
import AlbumSimilar from './AlbumSimilar'
import AlbumSpotifyEmbed from './AlbumSpotifyEmbed'
import dynamic from 'next/dynamic'

const DisqusComments = dynamic(() => import('@/components/DisqusComments'), {
  ssr: false,
  loading: () => null
})

export default function AlbumTemplate(data: Album) {
  const locale = useLocale()
  const t = getMessages(locale)
  const path = `/album/${data.slug}`
  const url = pageUrl(path, locale)
  const pageTitle =
    data?.title === data?.artist
      ? data?.title
      : `${data?.artist} - ${data?.title}`

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(buildMusicAlbumJsonLd(data, locale))
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(
              buildBreadcrumbListJsonLd(
                buildAlbumBreadcrumbItems(data, pageTitle, locale),
                locale
              )
            )
          }}
        />
      </Head>
      <NextSeo
        title={`${pageTitle} | ${t.siteName}`}
        description={data?.meta_description}
        openGraph={{
          type: 'music.album',
          url,
          images: [
            {
              url: data?.cover
                ? absoluteUrl(data.cover)
                : absoluteUrl('/cover.png'),
              width: 1280,
              height: 720,
              alt: t.seo.coverAlt(data?.title ?? '', data?.artist ?? '')
            }
          ]
        }}
        canonical={url}
        languageAlternates={languageAlternates(path)}
      />

      <PageHeader>{pageTitle}</PageHeader>

      <S.AlbumContent>
        {data.id != null && (
          <AlbumUserActions id={data.id} albumSlug={data.slug} />
        )}
        <AlbumCover
          image={data?.cover}
          title={data?.title}
          albumSlug={data.slug}
        />
        <article>
          <AlbumInfo
            album={data}
            title={decodeBrokenUnicode(data?.title)}
            artist={decodeBrokenUnicode(data?.artist)}
            genre={data?.genres}
            country={data?.country ?? undefined}
            social={data?.links}
            year={data?.released?.split('-')[0]}
          />
          {data?.description && (
            <AlbumDescription
              title={data?.title}
              description={data?.description}
            />
          )}
          <AlbumSpotifyEmbed
            url={data?.spotify_embed}
            albumTitle={data?.title}
          />
        </article>
        {data?.credits?.length ? <AlbumCredits credits={data.credits} /> : null}
        {data?.tracklist && (
          <AlbumTracklist album={data} list={data?.tracklist} />
        )}
        {data?.similar?.length ? <AlbumSimilar albums={data.similar} /> : null}
        <DisqusComments
          slug={data?.slug}
          id={data?.slug}
          title={data?.title}
        ></DisqusComments>
      </S.AlbumContent>
    </>
  )
}
