import { useMessages } from '@/i18n'
import { Album } from '@/api/types/Album'
import { Card, CardImage, CardLink, CardTitle } from './styles'

const CardAlbum = ({ artist, cover, cover_card, slug, title }: Album) => {
  const t = useMessages()
  if (!slug) return null

  return (
    <CardLink prefetch={false} href={`/album/${slug}`} title={title}>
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
      </Card>
    </CardLink>
  )
}

export default CardAlbum
