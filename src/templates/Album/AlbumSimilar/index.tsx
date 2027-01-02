import type { Album } from '@/api/types/Album'
import CardAlbum from '@/components/CardAlbum'
import { useMessages } from '@/i18n'
import * as S from './styles'

export default function AlbumSimilar({ albums }: { albums: Album[] }) {
  const t = useMessages()

  return (
    <S.Wrapper>
      <S.Title>{t.album.similar}</S.Title>
      <S.List>
        {albums.map((album) => (
          <li key={album.slug}>
            <CardAlbum {...album} />
          </li>
        ))}
      </S.List>
    </S.Wrapper>
  )
}
