import { Pause, Play } from '@styled-icons/ionicons-solid'
import { canPlayAlbum, useCoverPlay, usePlayer } from '@/contexts/PlayerContext'
import { useMessages } from '@/i18n'
import { Album } from '@/api/types/Album'
import {
  Card,
  CardImage,
  CardInfo,
  CardLink,
  CardPlay,
  CardProgress,
  CardTitle,
  CardWrapper
} from './styles'

const PlayButton = ({ album }: { album: Album }) => {
  const t = useMessages()
  const { activeSlug, isPlaying, playAlbum } = useCoverPlay()
  const playing = isPlaying && activeSlug === album.slug

  return (
    <CardPlay
      type="button"
      aria-label={
        playing ? t.album.pause(album.title) : t.album.play(album.title)
      }
      onClick={() => playAlbum(album)}
    >
      {playing ? <Pause /> : <Play />}
    </CardPlay>
  )
}

/** À parte para só o álbum tocando acompanhar o tempo, e não a lista toda. */
const PlayingProgress = () => {
  const { progress } = usePlayer()
  return (
    <CardProgress aria-hidden="true">
      <span style={{ transform: `scaleX(${progress / 100})` }} />
    </CardProgress>
  )
}

const CardAlbum = (album: Album) => {
  const { artist, cover, cover_card, slug, title } = album
  const details = [album.released?.slice(0, 4), album.country?.title]
    .filter(Boolean)
    .join(' · ')
  const t = useMessages()
  const { activeSlug } = useCoverPlay()
  const isActive = Boolean(slug) && activeSlug === slug
  if (!slug) return null

  return (
    <CardWrapper data-active={isActive || undefined}>
      <CardLink prefetch={false} href={`/album/${slug}`}>
        <Card>
          <CardImage>
            {cover ? (
              // next/image está em modo unoptimized e descartaria o srcset.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                srcSet={
                  cover_card ? `${cover} 176w, ${cover_card} 400w` : undefined
                }
                sizes="(max-width: 520px) 50vw, 190px"
                alt={t.album.cardAlt(title ?? '', artist ?? '')}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <CardTitle>
                <strong>{title}</strong>
                <span>{artist}</span>
              </CardTitle>
            )}
          </CardImage>
          {cover ? (
            <CardInfo aria-hidden="true">
              <strong>{title}</strong>
              <span>{artist}</span>
              {details ? <span>{details}</span> : null}
            </CardInfo>
          ) : null}
          {isActive ? <PlayingProgress /> : null}
        </Card>
      </CardLink>
      {canPlayAlbum(album) ? <PlayButton album={album} /> : null}
    </CardWrapper>
  )
}

export default CardAlbum
