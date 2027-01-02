import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import Image from 'next/image'
import {
  Add,
  Pause,
  Play,
  PlaySkipBack,
  PlaySkipForward
} from '@styled-icons/ionicons-solid'
import { Deezer, Spotify } from '@styled-icons/fa-brands'
import { useMessages } from '@/i18n'
import type { Album } from '@/api/types/Album'
import type { Playlist, PlaylistTrackInput } from '@/api/Playlists/types'
import PlaylistPicker from '@/components/PlaylistPicker'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import type {
  CoverPlayState,
  PlayerAlbumMeta,
  PlayerQueueTrack,
  PlayerState
} from './types'
import {
  extractYouTubeId,
  extractYouTubePlaylistId,
  resolveTrackYouTubeId
} from '@/utils/youtube'
import {
  buildChapters,
  findChapter,
  hasDurations,
  type Chapter
} from '@/utils/chapters'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import type Plyr from 'plyr'
import 'plyr/dist/plyr.css'
import { getMusicApp } from '@/utils/musicApp'
import { Marquee } from './Marquee'
import { useSwipe } from './useSwipe'
import * as S from './styles'

const PlayerContext = createContext<PlayerState | undefined>(undefined)

/**
 * Só o que os botões das capas usam. Separado do `PlayerContext` porque aquele
 * muda várias vezes por segundo, e uma listagem pode ter centenas de capas.
 */
const CoverPlayContext = createContext<CoverPlayState | undefined>(undefined)

const PLYR_OPTIONS = {
  controls: [] as string[],
  clickToPlay: false,
  hideControls: true,
  keyboard: { focused: false, global: false },
  captions: { active: false },
  tooltips: { controls: false, seek: false },
  youtube: {
    noCookie: false,
    rel: 0,
    showinfo: 0,
    iv_load_policy: 3,
    modestbranding: 1,
    controls: 0,
    fs: 0,
    disablekb: 1,
    playsinline: 1,
    customControls: true
  }
}

export function buildQueue(
  album: Pick<Album, 'tracklist'>
): PlayerQueueTrack[] {
  return (album.tracklist ?? [])
    .map((track, index) => ({
      youtubeId: resolveTrackYouTubeId(track),
      name: track.name,
      duration: track.duration,
      index
    }))
    .filter((track) => track.youtubeId !== '')
}

/** Faixas com vídeo, playlist ou vídeo único do álbum: algo dá para tocar. */
export function canPlayAlbum(
  album: Pick<Album, 'links' | 'tracklist'>
): boolean {
  const url = album.links?.youtube
  return (
    buildQueue(album).length > 0 ||
    extractYouTubePlaylistId(url) !== '' ||
    extractYouTubeId(url) !== ''
  )
}

/**
 * Casa os vídeos da playlist com a lista de faixas, pela posição. O que sobra
 * (bônus) leva o nome do álbum, assim como o vídeo único com várias faixas.
 */
export function buildPlaylistQueue(
  videoIds: string[],
  album: Pick<Album, 'title' | 'tracklist'>
): PlayerQueueTrack[] {
  const tracks = album.tracklist ?? []
  const isSingleVideo = videoIds.length === 1 && tracks.length > 1

  return videoIds.map((youtubeId, index) => {
    const track = isSingleVideo ? undefined : tracks[index]
    return {
      youtubeId,
      name: track?.name ?? album.title,
      duration: track?.duration ?? '',
      index: track ? index : -1
    }
  })
}

/** Fila de uma playlist da conta: cada faixa traz o próprio álbum. */
export function buildUserPlaylistQueue(playlist: Playlist): PlayerQueueTrack[] {
  return playlist.tracks.map((track) => ({
    youtubeId: track.youtube_id,
    name: track.name,
    duration: track.duration,
    index: track.index,
    trackId: track.id,
    start: track.start,
    end: track.end,
    album: {
      slug: track.album.slug,
      title: track.album.title,
      artist: track.album.artist,
      cover: track.album.cover,
      app: getMusicApp(track.album.links)
    }
  }))
}

/** A faixa dá para tocar? Antes de abrir a playlist, supõe que sim. */
export function isTrackInQueue(
  album: Pick<Album, 'links' | 'tracklist'>,
  queue: PlayerQueueTrack[],
  trackIndex: number
): boolean {
  if (!queue.length)
    return extractYouTubePlaylistId(album.links?.youtube) !== ''
  if (queue.length === 1 && queue[0]?.index === -1) {
    return hasDurations(album.tracklist)
  }
  return queue.some((track) => track.index === trackIndex)
}

export function formatPlayerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function isValidYouTubeId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{11}$/.test(id)
}

const albumPlaylistId = (album: Album) =>
  extractYouTubePlaylistId(album.links?.youtube)

const albumMeta = (album: Album): PlayerAlbumMeta => ({
  slug: album.slug,
  title: album.title,
  artist: album.artist,
  cover: album.cover,
  app: getMusicApp(album.links)
})

type PlayerSource =
  | { videoId: string; start?: number }
  | { playlistId: string; index?: number }

const sourceKey = (source: PlayerSource) =>
  'videoId' in source ? `video:${source.videoId}` : `list:${source.playlistId}`

/** Troca o que está aberto no player, já tocando. */
function loadIntoPlayer(player: Plyr, source: PlayerSource) {
  const { embed, media } = player
  if (!embed) return
  // Sem isto o Plyr pausa o que não foi ele quem mandou tocar, e só avisa do
  // primeiro erro.
  embed.hasPlayed = true
  if (media) media.error = undefined
  if ('videoId' in source) {
    embed.loadVideoById?.({
      videoId: source.videoId,
      startSeconds: source.start ?? 0
    })
  } else {
    // Sem parar antes, o YouTube segue com o som antigo e abre a playlist do
    // pedido anterior, não a deste.
    embed.stopVideo?.()
    embed.loadPlaylist?.({
      listType: 'playlist',
      list: source.playlistId,
      index: source.index ?? 0
    })
  }
}

/** Sem som depois deste tempo, o navegador bloqueou: o botão volta a "tocar". */
const START_TIMEOUT_MS = 4000

/** Estado "carregando" do YouTube. */
const YT_BUFFERING = 3

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const [album, setAlbum] = useState<PlayerAlbumMeta | null>(null)
  const [queue, setQueue] = useState<PlayerQueueTrack[]>([])
  const [currentIndex, setCurrentIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  /** Faixas do vídeo único, pela minutagem. Vazio quando não se aplica. */
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [chapterPosition, setChapterPosition] = useState(-1)
  const [playlistId, setPlaylistId] = useState<string | null>(null)

  const playerRef = useRef<Plyr | null>(null)
  const playerHostRef = useRef<HTMLDivElement | null>(null)
  const albumRef = useRef<PlayerAlbumMeta | null>(null)
  const queueRef = useRef<PlayerQueueTrack[]>([])
  const currentIndexRef = useRef<number | null>(null)
  const isPlayingRef = useRef(false)
  /** O que está aberto no player: `video:ID` ou `list:ID`. */
  const loadedKeyRef = useRef<string | null>(null)
  /** O player responde a comandos; antes disso, o play fica só na intenção. */
  const readyRef = useRef(false)
  /** O que está aberto já tocou de fato (não só foi pedido). */
  const startedRef = useRef(false)
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const playNextRef = useRef<() => void>(() => undefined)
  const playQueueIndexRef = useRef<(index: number) => void>(() => undefined)
  /** Intenção do usuário: deve continuar tocando se o SO/YouTube pausar sozinho. */
  const wantPlayingRef = useRef(false)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  /** Construtor do Plyr pré-carregado — evita await no primeiro toque (gesto mobile). */
  const plyrCtorRef = useRef<typeof Plyr | null>(null)
  /** Álbum tocando pela playlist do YouTube (ela avança as faixas sozinha). */
  const playlistAlbumRef = useRef<Album | null>(null)
  /** Última playlist aberta: serve para notar quando o YouTube a repete. */
  const lastPlaylistRef = useRef({ slug: '', videos: '' })
  /** Filas descobertas ao abrir as playlists, por slug. */
  const playlistQueuesRef = useRef(new Map<string, PlayerQueueTrack[]>())

  /** Álbum tocando em um vídeo só, candidato a ser dividido em faixas. */
  const singleVideoAlbumRef = useRef<Album | null>(null)
  /** Faixa pedida antes de se saber onde ela fica no vídeo ou na playlist. */
  const pendingTrackRef = useRef<number | null>(null)
  const chaptersRef = useRef<Chapter[]>([])
  /** Playlist da conta que está tocando; null quando é um álbum. */
  const playlistIdRef = useRef<string | null>(null)
  /** O trecho pedido já começou: só aí o fim dele vale. */
  const segmentStartedRef = useRef(false)
  const chaptersDurationRef = useRef(0)

  const hasSession = currentIndex != null

  const setPlayingState = useCallback((next: boolean) => {
    isPlayingRef.current = next
    setIsPlaying(next)
  }, [])

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current != null) {
      clearTimeout(resumeTimerRef.current)
      resumeTimerRef.current = null
    }
  }, [])

  /** Tenta retomar após pause forçado (troca de layout / voltar do background). */
  const resumeIfWanted = useCallback(
    (delayMs = 0) => {
      clearResumeTimer()
      if (!wantPlayingRef.current || currentIndexRef.current == null) return

      const run = () => {
        resumeTimerRef.current = null
        if (!wantPlayingRef.current) return
        const player = playerRef.current
        if (!player) return
        void player.play()
      }

      if (delayMs <= 0) {
        run()
        return
      }
      resumeTimerRef.current = setTimeout(run, delayMs)
    },
    [clearResumeTimer]
  )

  const seekToSeconds = useCallback((seconds: number) => {
    const player = playerRef.current
    if (!player) return
    player.currentTime = seconds
    const position = findChapter(chaptersRef.current, seconds)
    setChapterPosition(position)
    setProgress(0)
    setElapsedSeconds(0)
    setRemainingSeconds(null)
  }, [])

  const syncProgress = useCallback(() => {
    const player = playerRef.current
    // Antes de tocar, a duração ainda é a do vídeo anterior.
    if (!player || !startedRef.current) return
    const duration = player.duration
    if (!duration || Number.isNaN(duration)) return
    const current = player.currentTime

    // A duração do vídeo só chega depois de carregar (e pode mudar num anúncio).
    if (
      singleVideoAlbumRef.current &&
      Math.abs(chaptersDurationRef.current - duration) > 1
    ) {
      chaptersDurationRef.current = duration
      chaptersRef.current = buildChapters(
        singleVideoAlbumRef.current.tracklist,
        duration
      )
      setChapters(chaptersRef.current)

      const pending = chaptersRef.current.find(
        (chapter) => chapter.index === pendingTrackRef.current
      )
      pendingTrackRef.current = null
      if (pending && pending.start > 0) {
        seekToSeconds(pending.start)
        return
      }
    }

    const item = queueRef.current[currentIndexRef.current ?? -1]
    // Faixa de playlist que é um trecho de vídeo: acaba antes do vídeo.
    if (item?.end) {
      if (!segmentStartedRef.current) {
        segmentStartedRef.current =
          current >= (item.start ?? 0) - 2 && current < item.end - 1
        return
      }
      if (current >= item.end - 0.2) {
        segmentStartedRef.current = false
        playNextRef.current()
        return
      }
    }

    const position = findChapter(chaptersRef.current, current)
    const chapter = chaptersRef.current[position]
    const start = chapter?.start ?? 0
    const end = chapter?.end ?? duration
    setChapterPosition(position)
    setProgress(
      Math.min(100, Math.max(0, ((current - start) / (end - start)) * 100))
    )
    setElapsedSeconds(Math.max(0, current - start))
    setRemainingSeconds(Math.max(0, end - current))
  }, [seekToSeconds])

  /** Define (ou limpa) o álbum cujo vídeo único será dividido em faixas. */
  const trackSingleVideo = useCallback((nextAlbum: Album | null) => {
    singleVideoAlbumRef.current = nextAlbum
    chaptersRef.current = []
    chaptersDurationRef.current = 0
    setChapters([])
    setChapterPosition(-1)
    setElapsedSeconds(0)
  }, [])

  /** Troca o que toca: um álbum (null) ou uma playlist da conta. */
  const startSession = useCallback((nextPlaylistId: string | null) => {
    playlistIdRef.current = nextPlaylistId
    pendingTrackRef.current = null
    setPlaylistId(nextPlaylistId)
  }, [])

  useEffect(() => {
    albumRef.current = album
  }, [album])

  useEffect(() => {
    queueRef.current = queue
  }, [queue])

  useEffect(() => {
    currentIndexRef.current = currentIndex
  }, [currentIndex])

  useEffect(() => {
    void import('plyr').then((mod) => {
      plyrCtorRef.current = mod.default
    })
  }, [])

  /** A playlist só revela seus vídeos depois de aberta; aí vira uma fila normal. */
  const syncPlaylist = useCallback((player: Plyr) => {
    const playlistAlbum = playlistAlbumRef.current
    if (!playlistAlbum || playerRef.current !== player) return

    const videoIds = player.embed?.getPlaylist?.()
    if (!videoIds?.length) return

    const { slug } = playlistAlbum
    const last = lastPlaylistRef.current
    const videos = videoIds.join()
    lastPlaylistRef.current = { slug, videos }
    if (last.slug !== slug && last.videos === videos) {
      // Ainda é a playlist do álbum anterior: pede de novo, uma vez.
      loadIntoPlayer(player, { playlistId: albumPlaylistId(playlistAlbum) })
      return
    }
    let nextQueue = playlistQueuesRef.current.get(slug)
    if (!nextQueue) {
      nextQueue = buildPlaylistQueue(videoIds, playlistAlbum)
      playlistQueuesRef.current.set(slug, nextQueue)
    }
    if (queueRef.current !== nextQueue) {
      queueRef.current = nextQueue
      setQueue(nextQueue)
      // Playlist de um vídeo só com o álbum inteiro.
      if (nextQueue.length === 1 && nextQueue[0]?.index === -1) {
        singleVideoAlbumRef.current = playlistAlbum
      }
    }

    const index = player.embed?.getPlaylistIndex?.() ?? 0
    if (!singleVideoAlbumRef.current) {
      const pending = pendingTrackRef.current
      pendingTrackRef.current = null
      if (pending != null && pending !== index && nextQueue[pending]) {
        playQueueIndexRef.current(pending)
        return
      }
    }
    const current = nextQueue[index]
    if (!current) return
    loadedKeyRef.current = sourceKey({ videoId: current.youtubeId })
    if (currentIndexRef.current !== index) {
      currentIndexRef.current = index
      setCurrentIndex(index)
    }
  }, [])

  const bindPlayerEvents = useCallback(
    (player: Plyr) => {
      player.on('ready', () => {
        if (playerRef.current !== player) return
        readyRef.current = true
        if (wantPlayingRef.current) void player.play()
      })
      player.on('playing', () => {
        startedRef.current = true
        setPlayingState(true)
        syncPlaylist(player)
      })
      player.on('error', () => {
        if (playerRef.current !== player) return
        const index = currentIndexRef.current ?? 0
        if (playlistAlbumRef.current && index < queueRef.current.length - 1) {
          player.embed?.nextVideo?.()
          return
        }
        wantPlayingRef.current = false
        setPlayingState(false)
      })
      player.on('play', () => {
        wantPlayingRef.current = true
        setPlayingState(true)
      })
      player.on('pause', () => {
        setPlayingState(false)
        syncProgress()
      })
      player.on('ended', () => {
        // No meio da playlist, o próprio YouTube passa para a próxima.
        if (
          playlistAlbumRef.current &&
          (currentIndexRef.current ?? 0) < queueRef.current.length - 1
        ) {
          return
        }
        wantPlayingRef.current = true
        playNextRef.current()
      })
      player.on('timeupdate', () => {
        syncProgress()
      })
    },
    [setPlayingState, syncPlaylist, syncProgress]
  )

  /** Cria o player; sem await, para o play continuar valendo como toque. */
  const createPlayer = useCallback(
    (source: PlayerSource, autoplay: boolean) => {
      const PlyrCtor = plyrCtorRef.current
      const host = playerHostRef.current
      if (!PlyrCtor || !host) return

      try {
        playerRef.current?.destroy()
      } catch {
        /* ignore */
      }

      const target = document.createElement('div')
      target.dataset.plyrProvider = 'youtube'
      // "videoseries" é o ID que o YouTube usa para embutir uma playlist.
      target.dataset.plyrEmbedId =
        'videoId' in source ? source.videoId : 'videoseries'
      host.replaceChildren(target)

      const player = new PlyrCtor(target, {
        ...PLYR_OPTIONS,
        autoplay,
        youtube: {
          ...PLYR_OPTIONS.youtube,
          // Aberto antes de alguém tocar: sem cookies do YouTube.
          noCookie: !autoplay,
          autoplay: autoplay ? 1 : 0,
          ...('playlistId' in source
            ? { listType: 'playlist', list: source.playlistId }
            : { start: Math.floor(source.start ?? 0) })
        }
      })

      playerRef.current = player
      loadedKeyRef.current = sourceKey(source)
      readyRef.current = false
      startedRef.current = false
      bindPlayerEvents(player)
    },
    [bindPlayerEvents]
  )

  /**
   * Toca um vídeo ou playlist. O mesmo player atende a todos: no celular, o
   * navegador só libera o som para um player que já estava aberto no toque.
   */
  const openSource = useCallback(
    (source: PlayerSource) => {
      const key = sourceKey(source)
      const player = playerRef.current
      wantPlayingRef.current = true
      setPlayingState(true)

      if (player && loadedKeyRef.current === key) {
        const start = 'videoId' in source ? source.start ?? 0 : 0
        const isAway = Math.abs(player.currentTime - start) > 3
        if (!readyRef.current) {
          // Ainda abrindo: toca assim que ficar pronto.
        } else if (isAway && !startedRef.current) {
          loadIntoPlayer(player, source)
        } else {
          if (isAway) player.currentTime = start
          void player.play()
        }
      } else if (player && readyRef.current) {
        loadedKeyRef.current = key
        startedRef.current = false
        loadIntoPlayer(player, source)
      } else if (plyrCtorRef.current) {
        createPlayer(source, true)
      } else {
        loadedKeyRef.current = key
        void import('plyr').then((mod) => {
          plyrCtorRef.current = mod.default
          // Outro álbum pode ter sido aberto enquanto o Plyr carregava.
          if (loadedKeyRef.current === key) createPlayer(source, true)
        })
      }

      if (startTimerRef.current) clearTimeout(startTimerRef.current)
      const check = () => {
        startTimerRef.current = null
        if (startedRef.current || !wantPlayingRef.current) return
        if (playerRef.current?.embed?.getPlayerState?.() === YT_BUFFERING) {
          startTimerRef.current = setTimeout(check, START_TIMEOUT_MS)
          return
        }
        setPlayingState(false)
      }
      startTimerRef.current = setTimeout(check, START_TIMEOUT_MS)
    },
    [createPlayer, setPlayingState]
  )

  const playQueueIndex = useCallback(
    (queueIndex: number) => {
      const next = queueRef.current[queueIndex]
      if (!next || !isValidYouTubeId(next.youtubeId)) return

      currentIndexRef.current = queueIndex
      setCurrentIndex(queueIndex)

      if (next.album) {
        trackSingleVideo(null)
        albumRef.current = next.album
        setAlbum(next.album)
        segmentStartedRef.current = false
        if (next.end) {
          const { index, name, start = 0, end } = next
          chaptersRef.current = [{ index, name, start, end }]
          setChapters(chaptersRef.current)
          setChapterPosition(0)
        }
      }
      setProgress(0)
      setElapsedSeconds(0)
      setRemainingSeconds(null)

      const source = { videoId: next.youtubeId, start: next.start }
      if (loadedKeyRef.current !== sourceKey(source)) {
        playlistAlbumRef.current = null
      }
      openSource(source)
    },
    [openSource, trackSingleVideo]
  )

  const pause = useCallback(() => {
    wantPlayingRef.current = false
    clearResumeTimer()
    playerRef.current?.pause()
    setPlayingState(false)
  }, [clearResumeTimer, setPlayingState])

  const toggle = useCallback(() => {
    const player = playerRef.current
    if (!player || currentIndexRef.current == null) return

    // Só pausa o que tocou de fato: se o navegador bloqueou, o toque toca.
    if (isPlayingRef.current && startedRef.current) {
      pause()
      return
    }

    wantPlayingRef.current = true
    setPlayingState(true)
    void player.play()
  }, [pause, setPlayingState])

  const resolveQueue = useCallback((nextAlbum: Album): PlayerQueueTrack[] => {
    // O vídeo ou a playlist do álbum vale mais que vídeos avulsos por faixa.
    const url = nextAlbum.links?.youtube
    if (extractYouTubePlaylistId(url)) {
      return playlistQueuesRef.current.get(nextAlbum.slug) ?? []
    }

    const youtubeId = extractYouTubeId(url)
    if (!youtubeId) return buildQueue(nextAlbum)
    return [{ youtubeId, name: nextAlbum.title, duration: '', index: -1 }]
  }, [])

  const isTrackPlayable = useCallback(
    (nextAlbum: Album, trackIndex: number) =>
      isTrackInQueue(nextAlbum, resolveQueue(nextAlbum), trackIndex),
    // A fila muda quando a playlist é aberta e seus vídeos são conhecidos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queue, resolveQueue]
  )

  const playYouTubePlaylist = useCallback(
    (nextAlbum: Album, playlistId: string, trackIndex = 0) => {
      startSession(null)
      pendingTrackRef.current = trackIndex
      trackSingleVideo(null)
      const meta = albumMeta(nextAlbum)
      const pending = [
        { youtubeId: '', name: nextAlbum.title, duration: '', index: -1 }
      ]
      albumRef.current = meta
      setAlbum(meta)
      queueRef.current = pending
      setQueue(pending)
      currentIndexRef.current = 0
      setCurrentIndex(0)
      setProgress(0)
      setRemainingSeconds(null)
      playlistAlbumRef.current = nextAlbum
      openSource({ playlistId, index: trackIndex })
    },
    [openSource, startSession, trackSingleVideo]
  )

  const playAlbumTrack = useCallback(
    (nextAlbum: Album, trackIndex: number) => {
      // Vídeo único já aberto: a faixa é um ponto dele, basta pular até lá.
      const chapter =
        albumRef.current?.slug === nextAlbum.slug
          ? chaptersRef.current.find((item) => item.index === trackIndex)
          : undefined
      const openPlayer = playerRef.current
      if (chapter && openPlayer) {
        const active =
          chaptersRef.current[
            findChapter(chaptersRef.current, openPlayer.currentTime)
          ]
        if (active?.index !== trackIndex) {
          seekToSeconds(chapter.start)
          if (isPlayingRef.current) return
        }
        toggle()
        return
      }

      const isPlaylist = playlistIdRef.current != null
      const current = queueRef.current[currentIndexRef.current ?? -1]
      if (
        isPlaylist &&
        albumRef.current?.slug === nextAlbum.slug &&
        current?.index === trackIndex
      ) {
        toggle()
        return
      }

      const nextQueue = resolveQueue(nextAlbum)
      const youtubePlaylist = albumPlaylistId(nextAlbum)
      if (!nextQueue.length && youtubePlaylist) {
        playYouTubePlaylist(nextAlbum, youtubePlaylist, trackIndex)
        return
      }

      const isSingleVideo = nextQueue.length === 1 && nextQueue[0]?.index === -1
      const queueIndex = isSingleVideo
        ? 0
        : nextQueue.findIndex((track) => track.index === trackIndex)
      if (queueIndex < 0) return

      const sameAlbum = !isPlaylist && albumRef.current?.slug === nextAlbum.slug
      startSession(null)
      if (!sameAlbum) {
        const meta = albumMeta(nextAlbum)
        albumRef.current = meta
        setAlbum(meta)
        queueRef.current = nextQueue
        setQueue(nextQueue)
      } else if (queueRef.current.length !== nextQueue.length) {
        queueRef.current = nextQueue
        setQueue(nextQueue)
      }

      const next = nextQueue[queueIndex]
      if (!next) return

      // Mesma faixa carregada: só pause / play.
      if (
        sameAlbum &&
        currentIndexRef.current === queueIndex &&
        loadedKeyRef.current === sourceKey({ videoId: next.youtubeId }) &&
        playerRef.current
      ) {
        // Vídeo único ainda carregando: pula para a faixa assim que der.
        if (isSingleVideo) pendingTrackRef.current = trackIndex
        if (!isSingleVideo || !isPlayingRef.current) toggle()
        return
      }

      // index -1 é o vídeo único do álbum.
      trackSingleVideo(next.index < 0 ? nextAlbum : null)
      pendingTrackRef.current = isSingleVideo ? trackIndex : null
      playQueueIndex(queueIndex)
    },
    [
      playQueueIndex,
      playYouTubePlaylist,
      resolveQueue,
      seekToSeconds,
      startSession,
      toggle,
      trackSingleVideo
    ]
  )

  const playAlbum = useCallback(
    (nextAlbum: Album) => {
      if (
        albumRef.current?.slug === nextAlbum.slug &&
        currentIndexRef.current != null
      ) {
        toggle()
        return
      }

      const first = resolveQueue(nextAlbum)[0]
      // Playlist ainda não aberta não tem fila.
      if (first) {
        playAlbumTrack(nextAlbum, first.index)
        return
      }

      const playlistId = albumPlaylistId(nextAlbum)
      if (playlistId) playYouTubePlaylist(nextAlbum, playlistId)
    },
    [playAlbumTrack, playYouTubePlaylist, resolveQueue, toggle]
  )

  const playPlaylist = useCallback(
    (playlist: Playlist, index: number) => {
      const track = playlist.tracks[index]
      if (!track) return
      const current = queueRef.current[currentIndexRef.current ?? -1]
      if (
        playlistIdRef.current === playlist.id &&
        current?.trackId === track.id
      ) {
        toggle()
        return
      }

      startSession(playlist.id)
      const nextQueue = buildUserPlaylistQueue(playlist)
      queueRef.current = nextQueue
      setQueue(nextQueue)
      playQueueIndex(index)
    },
    [playQueueIndex, startSession, toggle]
  )

  /** Próximo vídeo da fila (também quando o atual termina). */
  const advanceQueue = useCallback(() => {
    const index = currentIndexRef.current
    if (index == null) return
    if (index >= queueRef.current.length - 1) {
      // Trecho de um vídeo maior: ele continuaria tocando.
      if (queueRef.current[index]?.end) playerRef.current?.pause()
      wantPlayingRef.current = false
      setPlayingState(false)
      setProgress(100)
      return
    }
    playQueueIndex(index + 1)
  }, [playQueueIndex, setPlayingState])

  const playNext = useCallback(() => {
    const time = playerRef.current?.currentTime ?? 0
    const next = chaptersRef.current[findChapter(chaptersRef.current, time) + 1]
    if (next) {
      seekToSeconds(next.start)
      return
    }
    // Na última faixa não há para onde ir: deixa tocar até o fim.
    if ((currentIndexRef.current ?? 0) >= queueRef.current.length - 1) return
    advanceQueue()
  }, [advanceQueue, seekToSeconds])

  const playPrev = useCallback(() => {
    const index = currentIndexRef.current
    if (index == null) return
    const time = playerRef.current?.currentTime ?? 0
    const position = findChapter(chaptersRef.current, time)
    const start = chaptersRef.current[position]?.start ?? 0

    // Como em todo player: depois de 3s, "anterior" volta ao começo da faixa.
    if (time - start > 3) {
      seekToSeconds(start)
      return
    }
    const previous = chaptersRef.current[position - 1]
    if (previous || index <= 0) {
      seekToSeconds(previous?.start ?? 0)
      return
    }
    playQueueIndex(index - 1)
  }, [playQueueIndex, seekToSeconds])

  /**
   * Deixa um vídeo aberto e parado, para o primeiro toque já sair com som. Só
   * em telas de toque: no computador o navegador não bloqueia.
   */
  const prepareSource = useCallback(
    (source: PlayerSource) => {
      if (
        currentIndexRef.current != null ||
        playerRef.current ||
        !window.matchMedia('(pointer: coarse)').matches
      ) {
        return
      }

      void import('plyr').then((mod) => {
        plyrCtorRef.current = mod.default
        // Alguém já pode ter tocado algo; um player aberto serve para todos.
        if (currentIndexRef.current != null || playerRef.current) return
        createPlayer(source, false)
      })
    },
    [createPlayer]
  )

  const prepareAlbum = useCallback(
    (nextAlbum: Album) => {
      if (!canPlayAlbum(nextAlbum)) return
      const first = resolveQueue(nextAlbum)[0]
      const youtubePlaylist = albumPlaylistId(nextAlbum)
      prepareSource(
        first ? { videoId: first.youtubeId } : { playlistId: youtubePlaylist }
      )
    },
    [prepareSource, resolveQueue]
  )

  const preparePlaylist = useCallback(
    (playlist: Playlist) => {
      const [first] = playlist.tracks
      if (first)
        prepareSource({ videoId: first.youtube_id, start: first.start })
    },
    [prepareSource]
  )

  useEffect(() => {
    playNextRef.current = advanceQueue
    playQueueIndexRef.current = playQueueIndex
  }, [advanceQueue, playQueueIndex])

  // Ao voltar do background / desbloquear, tenta retomar (playback em background
  // com embed YouTube no mobile não é permitido pelo SO/Chrome/Safari).
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        resumeIfWanted(200)
      }
    }
    const onPageShow = () => resumeIfWanted(200)

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pageshow', onPageShow)
      clearResumeTimer()
      if (startTimerRef.current) clearTimeout(startTimerRef.current)
    }
  }, [clearResumeTimer, resumeIfWanted])

  const seekToPercent = useCallback((percent: number) => {
    const player = playerRef.current
    if (!player?.duration) return
    const next = Math.min(100, Math.max(0, percent))
    const chapter =
      chaptersRef.current[findChapter(chaptersRef.current, player.currentTime)]
    const start = chapter?.start ?? 0
    const end = chapter?.end ?? player.duration
    player.currentTime = start + (next / 100) * (end - start)
    setProgress(next)
  }, [])

  const isTrackActive = useCallback(
    (albumSlug: string, trackIndex: number) => {
      if (!album || currentIndex == null) return false
      const activeIndex =
        chapters[chapterPosition]?.index ?? queue[currentIndex]?.index
      return album.slug === albumSlug && activeIndex === trackIndex
    },
    [album, chapterPosition, chapters, currentIndex, queue]
  )

  const isAlbumActive = useCallback(
    (albumSlug: string) =>
      Boolean(album?.slug === albumSlug && currentIndex != null),
    [album?.slug, currentIndex]
  )

  const getTrackProgress = useCallback(
    (albumSlug: string, trackIndex: number) =>
      isTrackActive(albumSlug, trackIndex) ? progress : 0,
    [isTrackActive, progress]
  )

  const getTrackRemainingLabel = useCallback(
    (albumSlug: string, trackIndex: number) => {
      if (!isTrackActive(albumSlug, trackIndex) || remainingSeconds == null) {
        return null
      }
      return formatPlayerClock(remainingSeconds)
    },
    [isTrackActive, remainingSeconds]
  )

  // A tab bar encosta no miniplayer, e páginas ganham espaço no fim (CSS).
  useEffect(() => {
    const root = document.documentElement
    root.toggleAttribute('data-miniplayer', hasSession)
    return () => root.removeAttribute('data-miniplayer')
  }, [hasSession])

  const activeSlug = hasSession ? album?.slug ?? null : null
  const coverPlay = useMemo<CoverPlayState>(
    () => ({ activeSlug, isPlaying, playAlbum }),
    [activeSlug, isPlaying, playAlbum]
  )

  const activeTrackId =
    (currentIndex != null && queue[currentIndex]?.trackId) || null
  const activePlaylistTrack = useMemo(
    () =>
      playlistId && activeTrackId
        ? { playlistId, trackId: activeTrackId }
        : null,
    [activeTrackId, playlistId]
  )

  const value = useMemo<PlayerState>(
    () => ({
      album,
      queue,
      currentIndex,
      isPlaying,
      progress,
      remainingSeconds,
      prepareAlbum,
      playAlbum,
      playAlbumTrack,
      playPlaylist,
      preparePlaylist,
      activePlaylistTrack,
      toggle,
      pause,
      playNext,
      playPrev,
      seekToPercent,
      isTrackActive,
      isAlbumActive,
      getTrackProgress,
      getTrackRemainingLabel,
      isTrackPlayable
    }),
    [
      album,
      queue,
      currentIndex,
      isPlaying,
      progress,
      remainingSeconds,
      prepareAlbum,
      playAlbum,
      playAlbumTrack,
      playPlaylist,
      preparePlaylist,
      activePlaylistTrack,
      toggle,
      pause,
      playNext,
      playPrev,
      seekToPercent,
      isTrackActive,
      isAlbumActive,
      getTrackProgress,
      getTrackRemainingLabel,
      isTrackPlayable
    ]
  )

  const t = useMessages()
  const currentTrack = currentIndex != null ? queue[currentIndex] ?? null : null
  const trackName = decodeBrokenUnicode(
    chapters[chapterPosition]?.name ||
      currentTrack?.name ||
      album?.title ||
      t.player.nowPlaying
  )
  const artistName = album?.artist || album?.title || ''
  const hasNext =
    chapterPosition < chapters.length - 1 ||
    (currentIndex ?? 0) < queue.length - 1

  const { token } = useAuth()
  const { open: openAuth } = useAuthUI()
  /** Faixa escolhida no "+": fica a mesma, ainda que a música avance. */
  const [trackToSave, setTrackToSave] = useState<PlaylistTrackInput | null>(
    null
  )

  const saveTrack = () => {
    if (!token) {
      openAuth('login')
      return
    }
    if (!album || !currentTrack?.youtubeId) return
    const chapter = chapters[chapterPosition]
    setTrackToSave({
      album: album.slug,
      index: chapter?.index ?? currentTrack.index,
      name: trackName,
      duration: currentTrack.duration,
      youtube_id: currentTrack.youtubeId,
      start: chapter?.start ?? 0,
      end: chapter?.end ?? 0
    })
  }

  // Como virar página: esquerda avança e direita volta.
  const { offset, handlers } = useSwipe({ onLeft: playNext, onRight: playPrev })

  return (
    <PlayerContext.Provider value={value}>
      <S.PlayerChromeReset />
      <CoverPlayContext.Provider value={coverPlay}>
        {children}
      </CoverPlayContext.Provider>
      <S.PlayerShell $visible={hasSession} inert={!hasSession} {...handlers}>
        <S.PlayerVideo className="album-persistent-player">
          <div
            ref={playerHostRef}
            style={{ width: '100%', height: '100%', position: 'relative' }}
          />
          {album?.cover ? (
            <Image
              src={album.cover}
              alt=""
              fill
              sizes="48px"
              style={{ objectFit: 'cover' }}
            />
          ) : null}
        </S.PlayerVideo>
        {hasSession ? (
          <>
            <S.MiniText
              href={`/album/${album?.slug ?? ''}`}
              title={t.player.backToAlbum}
              style={{ transform: `translateX(${offset}px)` }}
            >
              {/* A chave faz a faixa nova começar a rolar do início. */}
              <Marquee key={trackName}>{trackName}</Marquee>
              <span>
                {artistName}
                {remainingSeconds != null ? (
                  <S.MiniClock>
                    {formatPlayerClock(elapsedSeconds)} /{' '}
                    {formatPlayerClock(elapsedSeconds + remainingSeconds)}
                  </S.MiniClock>
                ) : null}
              </span>
            </S.MiniText>
            <S.MiniControls>
              {album?.app ? (
                <S.MiniAppLink
                  href={album.app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t.player.continueOn(album.app.name)}
                  aria-label={t.player.continueOn(album.app.name)}
                  // Os dois não tocam juntos.
                  onClick={pause}
                >
                  {album.app.name === 'Spotify' ? (
                    <Spotify size={20} />
                  ) : (
                    <Deezer size={20} />
                  )}
                </S.MiniAppLink>
              ) : null}
              <S.MiniButton
                type="button"
                title={t.playlists.add}
                aria-label={t.playlists.add}
                // Antes de tocar ainda não se sabe qual é a faixa.
                disabled={!currentTrack?.youtubeId || remainingSeconds == null}
                onClick={saveTrack}
              >
                <Add size={24} />
              </S.MiniButton>
              <S.MiniButton
                type="button"
                aria-label={t.player.previous}
                $wideOnly
                onClick={playPrev}
              >
                <PlaySkipBack size={18} />
              </S.MiniButton>
              <S.MiniButton
                type="button"
                aria-label={isPlaying ? t.player.pause : t.player.play}
                $main
                onClick={toggle}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </S.MiniButton>
              <S.MiniButton
                type="button"
                aria-label={t.player.next}
                $wideOnly
                disabled={!hasNext}
                onClick={playNext}
              >
                <PlaySkipForward size={18} />
              </S.MiniButton>
            </S.MiniControls>
            <S.MiniProgress aria-hidden="true">
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </S.MiniProgress>
          </>
        ) : null}
      </S.PlayerShell>
      {trackToSave ? (
        <PlaylistPicker
          track={trackToSave}
          onClose={() => setTrackToSave(null)}
        />
      ) : null}
    </PlayerContext.Provider>
  )
}

export const usePlayer = () => {
  const context = useContext(PlayerContext)
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider')
  }
  return context
}

export const useCoverPlay = () => {
  const context = useContext(CoverPlayContext)
  if (!context) {
    throw new Error('useCoverPlay must be used within PlayerProvider')
  }
  return context
}
