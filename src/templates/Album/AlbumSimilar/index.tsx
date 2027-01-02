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
            <S.Cover>
              <CardAlbum {...album} />
            </S.Cover>
            {/* A capa já é um link com o nome do álbum para leitores de tela. */}
            <S.Caption
              prefetch={false}
              href={`/album/${album.slug}`}
              aria-hidden="true"
              tabIndex={-1}
            >
              <strong>{album.title}</strong>
              <span>{album.released?.slice(0, 4)}</span>
              <span>{album.genres?.[0]?.title}</span>
            </S.Caption>
          </li>
        ))}
      </S.List>
    </S.Wrapper>
  )
}
