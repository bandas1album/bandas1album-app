import { useMessages } from '@/i18n'
import { AlbumContentTitle } from '../AlbumDescription/style'
import { safeSpotifyEmbedUrl } from '@/utils/safeSpotifyEmbedUrl'
import { EmbedFrame, EmbedWrapper } from './styles'

type AlbumSpotifyEmbedProps = {
  url: string | null | undefined
  albumTitle?: string
}

export default function AlbumSpotifyEmbed({
  url,
  albumTitle
}: AlbumSpotifyEmbedProps) {
  const t = useMessages()
  const embedUrl = safeSpotifyEmbedUrl(url)
  if (!embedUrl) return null

  return (
    <EmbedWrapper>
      <AlbumContentTitle>{t.album.spotifyReview}</AlbumContentTitle>
      <EmbedFrame
        src={embedUrl}
        title={t.album.spotifyFrame(albumTitle)}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        allowFullScreen
      />
    </EmbedWrapper>
  )
}
