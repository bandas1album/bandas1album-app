import type { AlbumLinks } from '@/api/types/Album'

/** Faixa a guardar: o vídeo e, se ele traz o álbum inteiro, o trecho. */
export type PlaylistTrackInput = {
  /** Slug do álbum. */
  album: string
  /** Posição na lista de faixas; -1 quando o vídeo não casa com uma faixa. */
  index: number
  name: string
  duration: string
  youtube_id: string
  /** Segundos; `end` 0 é "até o fim do vídeo". */
  start: number
  end: number
}

export type PlaylistTrack = Omit<PlaylistTrackInput, 'album'> & {
  id: string
  album: {
    slug: string
    title: string
    artist: string
    cover: string
    links: Pick<AlbumLinks, 'spotify' | 'deezer'>
  }
}

export type Playlist = { id: string; name: string; tracks: PlaylistTrack[] }
