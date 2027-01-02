import type { Album, AlbumTrack } from '@/api/types/Album'
import type { MusicApp } from '@/utils/musicApp'

export type PlayerQueueTrack = {
  youtubeId: string
  name: string
  duration: string
  /** Posição na lista de faixas; -1 quando o vídeo não casa com uma faixa. */
  index: number
}

export type PlayerAlbumMeta = {
  slug: string
  title: string
  artist?: string
  cover: string
  /** Onde o álbum continua com a tela bloqueada. */
  app: MusicApp | null
}

export type PlayerState = {
  album: PlayerAlbumMeta | null
  queue: PlayerQueueTrack[]
  currentIndex: number | null
  isPlaying: boolean
  progress: number
  remainingSeconds: number | null
  /** Abre o vídeo do álbum sem tocar, para o primeiro toque já ter som. */
  prepareAlbum: (album: Album) => void
  playAlbum: (album: Album) => void
  playAlbumTrack: (album: Album, trackIndex: number) => void
  toggle: () => void
  pause: () => void
  playNext: () => void
  playPrev: () => void
  seekToPercent: (percent: number) => void
  isTrackActive: (albumSlug: string, trackIndex: number) => boolean
  isAlbumActive: (albumSlug: string) => boolean
  getTrackProgress: (albumSlug: string, trackIndex: number) => number
  getTrackRemainingLabel: (
    albumSlug: string,
    trackIndex: number
  ) => string | null
  /** true se a faixa tem vídeo próprio ou foi casada com a playlist do álbum */
  isTrackPlayable: (album: Album, trackIndex: number) => boolean
}

export type CoverPlayState = {
  /** Álbum aberto no player, tocando ou pausado. */
  activeSlug: string | null
  isPlaying: boolean
  playAlbum: (album: Album) => void
}

export type PlayableTrack = AlbumTrack & { youtube_id: string }
