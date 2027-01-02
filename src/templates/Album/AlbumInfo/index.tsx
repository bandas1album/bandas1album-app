import { useMessages } from '@/i18n'
import {
  Infos,
  InfosArtist,
  InfosHeader,
  InfosLink,
  InfosLinks,
  InfosLinksButton,
  InfosLinksList,
  InfosTag,
  InfosTags,
  InfosTitle
} from './styles'
import {
  CalendarClear,
  Cart,
  Location,
  PauseCircle,
  PlayCircle,
  Pricetag
} from '@styled-icons/ionicons-solid'
import {
  Deezer,
  Lastfm,
  Spotify,
  WikipediaW,
  Youtube
} from '@styled-icons/fa-brands'
import Link from 'next/link'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import { safeExternalUrl } from '@/utils/safeExternalUrl'
import type {
  Album,
  AlbumCountry,
  AlbumGenre,
  AlbumLinks
} from '@/api/types/Album'
import { useEffect, type ReactNode } from 'react'
import { canPlayAlbum, usePlayer } from '@/contexts/PlayerContext'

type AlbumInfoProps = {
  album: Album
  title: string | undefined
  artist: string | undefined
  year: string | undefined
  country: AlbumCountry | undefined
  genre: AlbumGenre[] | undefined
  social: AlbumLinks | undefined
}

type SocialLink = {
  key: keyof AlbumLinks
  title: string
  icon: ReactNode
}

const SOCIAL_LINKS: SocialLink[] = [
  { key: 'amazon', title: 'Amazon', icon: <Cart /> },
  { key: 'deezer', title: 'Deezer', icon: <Deezer /> },
  { key: 'lastfm', title: 'Last.fm', icon: <Lastfm /> },
  { key: 'spotify', title: 'Spotify', icon: <Spotify /> },
  { key: 'youtube', title: 'YouTube', icon: <Youtube /> },
  { key: 'wikipedia', title: 'Wikipedia', icon: <WikipediaW /> }
]

/** O campo `amazon` guarda o link de compra, que também pode ser do Mercado Livre. */
const isMercadoLivre = (href: string) =>
  /^https?:\/\/(meli\.la|([a-z0-9-]+\.)*mercadoli[vb]re\.com(\.[a-z]{2})?)\//i.test(
    href
  )

export default function AlbumInfo({
  album,
  title,
  artist,
  country,
  genre,
  year,
  social
}: AlbumInfoProps) {
  const t = useMessages()
  const { playAlbum, prepareAlbum, isAlbumActive, isPlaying } = usePlayer()

  // Depois que a página termina de carregar, para não disputar com a capa.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const prepare = () => {
      timer = setTimeout(() => prepareAlbum(album), 300)
    }
    if (document.readyState === 'complete') prepare()
    else window.addEventListener('load', prepare, { once: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', prepare)
    }
  }, [album, prepareAlbum])

  const canPlay = canPlayAlbum(album)
  const showPause = canPlay && isAlbumActive(album.slug) && isPlaying

  return (
    <Infos>
      <InfosLinks>
        {canPlay ? (
          <InfosLinksButton
            type="button"
            aria-label={
              showPause
                ? t.album.pause(title || t.album.fallbackName)
                : t.album.play(title || t.album.fallbackName)
            }
            onClick={() => playAlbum(album)}
          >
            {showPause ? <PauseCircle /> : <PlayCircle />}
          </InfosLinksButton>
        ) : null}
        <InfosLinksList $opened={true}>
          {SOCIAL_LINKS.map(({ key, title: linkTitle, icon }) => {
            const href = safeExternalUrl(social?.[key])
            if (!href) return null

            return (
              <li key={key}>
                <InfosLink
                  target="_blank"
                  rel="noopener noreferrer"
                  href={href}
                  title={isMercadoLivre(href) ? 'Mercado Livre' : linkTitle}
                >
                  {icon}
                </InfosLink>
              </li>
            )
          })}
        </InfosLinksList>
      </InfosLinks>
      <InfosHeader>
        <InfosTitle>{title}</InfosTitle>
        <InfosArtist>
          <span>{artist}</span>
        </InfosArtist>
      </InfosHeader>
      <InfosTags>
        {year ? (
          <InfosTag>
            <CalendarClear />
            <Link href={`/year/${year}`}>{year}</Link>
          </InfosTag>
        ) : null}
        {country?.slug ? (
          <InfosTag>
            <Location />
            <Link href={`/country/${country.slug}`}>{country.title}</Link>
          </InfosTag>
        ) : null}
        {genre?.length ? (
          <InfosTag>
            <Pricetag />
            {genre
              .filter((item) => item?.slug)
              .map((item, index, items) => (
                <Link key={item.slug} href={`/genre/${item.slug}`}>
                  {decodeBrokenUnicode(item?.title)}
                  {index + 1 < items.length && ', '}
                </Link>
              ))}
          </InfosTag>
        ) : null}
      </InfosTags>
    </Infos>
  )
}
