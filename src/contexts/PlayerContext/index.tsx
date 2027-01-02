import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import Image from 'next/image'
import {
  Close,
  Pause,
  Play,
  PlaySkipBack,
  PlaySkipForward
} from '@styled-icons/ionicons-solid'
import { useMessages } from '@/i18n'
import type { Album } from '@/api/types/Album'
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
  matchesTrackDuration,
  type Chapter
} from '@/utils/chapters'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import type Plyr from 'plyr'
import 'plyr/dist/plyr.css'
import * as S from './styles'

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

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
 * Casa os vídeos da playlist com a lista de faixas. Só quando a quantidade é
 * igual; senão (faixas bônus, outra edição) o nome exibido poderia ser errado.
 */
export function buildPlaylistQueue(
  videoIds: string[],
  album: Pick<Album, 'title' | 'tracklist'>
): PlayerQueueTrack[] {
  const tracks = album.tracklist ?? []
  const matches = tracks.length === videoIds.length

  return videoIds.map((youtubeId, index) => ({
    youtubeId,
    name: matches ? tracks[index].name : album.title,
    duration: matches ? tracks[index].duration : '',
    index: matches ? index : -1
  }))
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

type PlayerSource = { videoId: string } | { playlistId: string }

type CoverRect = { top: number; left: number; width: number; height: number }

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
  const [coverRect, setCoverRect] = useState<CoverRect | null>(null)
  const [coverSlug, setCoverSlug] = useState<string | null>(null)

  const playerRef = useRef<Plyr | null>(null)
  const playerHostRef = useRef<HTMLDivElement | null>(null)
  const coverHostRef = useRef<HTMLElement | null>(null)
  const coverSlugRef = useRef<string | null>(null)
  const albumRef = useRef<PlayerAlbumMeta | null>(null)
  const queueRef = useRef<PlayerQueueTrack[]>([])
  const currentIndexRef = useRef<number | null>(null)
  const isPlayingRef = useRef(false)
  const loadedVideoIdRef = useRef<string | null>(null)
  const creatingRef = useRef<Promise<Plyr | null> | null>(null)
  const coverRectRafRef = useRef<number | null>(null)
  const playNextRef = useRef<() => void>(() => undefined)
  /** Intenção do usuário: deve continuar tocando se o SO/YouTube pausar sozinho. */
  const wantPlayingRef = useRef(false)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevModeRef = useRef<'pip' | 'cover' | null>(null)
  /** Construtor do Plyr pré-carregado — evita await no primeiro toque (gesto mobile). */
  const plyrCtorRef = useRef<typeof Plyr | null>(null)
  /** Álbum tocando pela playlist do YouTube (ela avança as faixas sozinha). */
  const playlistAlbumRef = useRef<Album | null>(null)
  /** Filas descobertas ao abrir as playlists, por slug. */
  const playlistQueuesRef = useRef(new Map<string, PlayerQueueTrack[]>())

  /** Álbum tocando em um vídeo só, candidato a ser dividido em faixas. */
  const singleVideoAlbumRef = useRef<Album | null>(null)
  /** Álbum aberto pela playlist, para conferir cada vídeo com sua faixa. */
  const unmatchedAlbumRef = useRef<Album | null>(null)
  const chaptersRef = useRef<Chapter[]>([])
  const chaptersDurationRef = useRef(0)

  const hasSession = currentIndex != null
  const isCoverMode = Boolean(
    hasSession && album?.slug && coverSlug === album.slug && coverRect
  )
  const isPipMode = hasSession && !isCoverMode
  const playerMode: 'pip' | 'cover' = isCoverMode ? 'cover' : 'pip'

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
        void player.play()?.then(
          () => setPlayingState(true),
          () => undefined
        )
      }

      if (delayMs <= 0) {
        run()
        return
      }
      resumeTimerRef.current = setTimeout(run, delayMs)
    },
    [clearResumeTimer, setPlayingState]
  )

  const syncProgress = useCallback(() => {
    const player = playerRef.current
    if (!player) return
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
    }

    const unmatched = unmatchedAlbumRef.current
    const queueIndex = currentIndexRef.current ?? -1
    const item = queueRef.current[queueIndex]
    const track = unmatched?.tracklist?.[queueIndex]
    if (
      unmatched &&
      track &&
      item?.youtubeId &&
      item.index < 0 &&
      matchesTrackDuration(unmatched.tracklist, queueIndex, duration)
    ) {
      const nextQueue = queueRef.current.map((entry, index) =>
        index === queueIndex
          ? {
              ...entry,
              name: track.name,
              duration: track.duration,
              index: queueIndex
            }
          : entry
      )
      playlistQueuesRef.current.set(unmatched.slug, nextQueue)
      queueRef.current = nextQueue
      setQueue(nextQueue)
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
  }, [])

  /** Define (ou limpa) o álbum cujo vídeo único será dividido em faixas. */
  const trackSingleVideo = useCallback((nextAlbum: Album | null) => {
    singleVideoAlbumRef.current = nextAlbum
    unmatchedAlbumRef.current = null
    chaptersRef.current = []
    chaptersDurationRef.current = 0
    setChapters([])
    setChapterPosition(-1)
    setElapsedSeconds(0)
  }, [])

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

  const updateCoverRect = useCallback(() => {
    if (coverRectRafRef.current != null) return

    coverRectRafRef.current = window.requestAnimationFrame(() => {
      coverRectRafRef.current = null

      const host = coverHostRef.current
      const playingSlug = albumRef.current?.slug
      if (
        !host ||
        !playingSlug ||
        coverSlugRef.current !== playingSlug ||
        currentIndexRef.current == null
      ) {
        setCoverRect((prev) => (prev == null ? prev : null))
        return
      }

      const rect = host.getBoundingClientRect()
      const next = {
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      }

      setCoverRect((prev) => {
        if (
          prev &&
          prev.top === next.top &&
          prev.left === next.left &&
          prev.width === next.width &&
          prev.height === next.height
        ) {
          return prev
        }
        return next
      })
    })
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

  useIsomorphicLayoutEffect(() => {
    updateCoverRect()
    const host = coverHostRef.current
    if (!host) return

    const onScrollOrResize = () => updateCoverRect()
    window.addEventListener('resize', onScrollOrResize)
    window.addEventListener('scroll', onScrollOrResize, true)
    const ro = new ResizeObserver(onScrollOrResize)
    ro.observe(host)

    return () => {
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
      ro.disconnect()
    }
  }, [album?.slug, currentIndex, coverSlug, updateCoverRect])

  /** A playlist só revela seus vídeos depois de aberta; aí vira uma fila normal. */
  const syncPlaylist = useCallback((player: Plyr) => {
    const playlistAlbum = playlistAlbumRef.current
    if (!playlistAlbum || playerRef.current !== player) return

    const videoIds = player.embed?.getPlaylist?.()
    if (!videoIds?.length) return

    const { slug } = playlistAlbum
    let nextQueue = playlistQueuesRef.current.get(slug)
    if (!nextQueue) {
      nextQueue = buildPlaylistQueue(videoIds, playlistAlbum)
      playlistQueuesRef.current.set(slug, nextQueue)
    }
    if (queueRef.current !== nextQueue) {
      queueRef.current = nextQueue
      setQueue(nextQueue)
    }

    const index = player.embed?.getPlaylistIndex?.() ?? 0
    const current = nextQueue[index]
    if (!current) return
    loadedVideoIdRef.current = current.youtubeId
    if (currentIndexRef.current !== index) {
      currentIndexRef.current = index
      setCurrentIndex(index)
    }
  }, [])

  const bindPlayerEvents = useCallback(
    (player: Plyr) => {
      player.on('playing', () => syncPlaylist(player))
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

  /**
   * Cria o Plyr de forma síncrona (sem await) para preservar o gesto de toque no mobile.
   * O iframe do YouTube precisa nascer no mesmo tick do click para o autoplay funcionar.
   */
  const createPlayerSync = useCallback(
    (source: PlayerSource, autoplay: boolean): Plyr | null => {
      const PlyrCtor = plyrCtorRef.current
      const host = playerHostRef.current
      const youtubeId = 'videoId' in source ? source.videoId : ''
      const playlistId = 'playlistId' in source ? source.playlistId : ''
      if (!PlyrCtor || !host) return null
      if (!playlistId && !isValidYouTubeId(youtubeId)) return null

      const target = document.createElement('div')
      target.dataset.plyrProvider = 'youtube'
      // "videoseries" é o ID que o YouTube usa para embutir uma playlist.
      target.dataset.plyrEmbedId = youtubeId || 'videoseries'
      host.replaceChildren(target)

      const player = new PlyrCtor(target, {
        ...PLYR_OPTIONS,
        autoplay,
        youtube: {
          ...PLYR_OPTIONS.youtube,
          autoplay: autoplay ? 1 : 0,
          ...(playlistId ? { listType: 'playlist', list: playlistId } : {})
        }
      })

      playerRef.current = player
      loadedVideoIdRef.current = youtubeId || null
      host.dataset.youtubeId = youtubeId
      bindPlayerEvents(player)
      return player
    },
    [bindPlayerEvents]
  )

  /** Troca source ou cria player; preferir createPlayerSync no caminho do click. */
  const ensurePlayer = useCallback(
    async (youtubeId: string, autoplay = false): Promise<Plyr | null> => {
      if (!isValidYouTubeId(youtubeId)) return null
      const host = playerHostRef.current
      if (!host) return null

      if (creatingRef.current) {
        await creatingRef.current
      }

      if (playerRef.current && loadedVideoIdRef.current === youtubeId) {
        return playerRef.current
      }

      if (playerRef.current) {
        const player = playerRef.current
        loadedVideoIdRef.current = youtubeId
        host.dataset.youtubeId = youtubeId

        const ready = new Promise<Plyr>((resolve) => {
          const onReady = () => {
            player.off('ready', onReady)
            resolve(player)
          }
          player.on('ready', onReady)
          player.source = {
            type: 'video',
            sources: [{ src: youtubeId, provider: 'youtube' }]
          }
        })

        creatingRef.current = ready
        const result = await ready
        creatingRef.current = null
        if (autoplay) {
          try {
            await result.play()
          } catch {
            /* mobile pode bloquear se o gesto já expirou */
          }
        }
        return result
      }

      if (!plyrCtorRef.current) {
        const mod = await import('plyr')
        plyrCtorRef.current = mod.default
      }

      const player = createPlayerSync({ videoId: youtubeId }, autoplay)
      if (!player) return null

      await new Promise<void>((resolve) => {
        player.once('ready', () => resolve())
      })

      if (autoplay) {
        try {
          await player.play()
        } catch {
          /* autoplay do embed pode ter coberto */
        }
      }

      return player
    },
    [createPlayerSync]
  )

  const playQueueIndex = useCallback(
    async (queueIndex: number) => {
      const next = queueRef.current[queueIndex]
      if (!next || !isValidYouTubeId(next.youtubeId)) return

      currentIndexRef.current = queueIndex
      setCurrentIndex(queueIndex)
      setProgress(0)
      setElapsedSeconds(0)
      setRemainingSeconds(null)
      wantPlayingRef.current = true

      // Já carregado: play ainda no mesmo turno do click (antes de qualquer await).
      if (playerRef.current && loadedVideoIdRef.current === next.youtubeId) {
        try {
          const playResult = playerRef.current.play()
          setPlayingState(true)
          updateCoverRect()
          await playResult
        } catch {
          setPlayingState(false)
        }
        return
      }

      playlistAlbumRef.current = null

      // Troca de faixa: recria o embed no mesmo gesto (source async perde autoplay no mobile).
      if (playerRef.current && plyrCtorRef.current) {
        try {
          playerRef.current.destroy()
        } catch {
          /* ignore */
        }
        playerRef.current = null
        loadedVideoIdRef.current = null
      }

      // Criação síncrona — preserva gesto no iOS/Android.
      if (plyrCtorRef.current) {
        const player = createPlayerSync({ videoId: next.youtubeId }, true)
        if (player) {
          setPlayingState(true)
          updateCoverRect()
          player.once('ready', () => {
            if (!wantPlayingRef.current) return
            void player.play()?.then(
              () => setPlayingState(true),
              () => undefined
            )
          })
          return
        }
      }

      // Fallback (Plyr ainda carregando).
      const player = await ensurePlayer(next.youtubeId, true)
      if (!player) {
        wantPlayingRef.current = false
        setPlayingState(false)
        return
      }

      try {
        await player.play()
        setPlayingState(true)
        updateCoverRect()
      } catch {
        if (!player.playing) {
          setPlayingState(false)
        }
      }
    },
    [createPlayerSync, ensurePlayer, setPlayingState, updateCoverRect]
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

    // Só pausa se estiver de fato tocando — evita 2º toque virar pause após falha de autoplay.
    if (isPlayingRef.current) {
      wantPlayingRef.current = false
      clearResumeTimer()
      player.pause()
      setPlayingState(false)
      return
    }

    wantPlayingRef.current = true
    void player.play()?.then(
      () => setPlayingState(true),
      () => setPlayingState(false)
    )
  }, [clearResumeTimer, setPlayingState])

  const resolveQueue = useCallback((nextAlbum: Album): PlayerQueueTrack[] => {
    const tracks = buildQueue(nextAlbum)
    if (tracks.length) return tracks

    const url = nextAlbum.links?.youtube
    if (extractYouTubePlaylistId(url)) {
      return playlistQueuesRef.current.get(nextAlbum.slug) ?? []
    }

    const youtubeId = extractYouTubeId(url)
    if (!youtubeId) return []
    return [{ youtubeId, name: nextAlbum.title, duration: '', index: -1 }]
  }, [])

  const isTrackPlayable = useCallback(
    (nextAlbum: Album, trackIndex: number) =>
      (album?.slug === nextAlbum.slug &&
        chapters.some((chapter) => chapter.index === trackIndex)) ||
      resolveQueue(nextAlbum).some((track) => track.index === trackIndex),
    [album?.slug, chapters, resolveQueue]
  )

  const playPlaylist = useCallback(
    async (nextAlbum: Album, playlistId: string) => {
      trackSingleVideo(null)
      const meta = {
        slug: nextAlbum.slug,
        title: nextAlbum.title,
        artist: nextAlbum.artist,
        cover: nextAlbum.cover
      }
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
      unmatchedAlbumRef.current = nextAlbum
      wantPlayingRef.current = true

      try {
        playerRef.current?.destroy()
      } catch {
        /* ignore */
      }
      playerRef.current = null
      loadedVideoIdRef.current = null

      // Com o Plyr já carregado não há await: preserva o gesto no mobile.
      if (!plyrCtorRef.current) {
        const mod = await import('plyr')
        plyrCtorRef.current = mod.default
        // Outro álbum pode ter sido aberto enquanto o Plyr carregava.
        if (playlistAlbumRef.current !== nextAlbum) return
      }

      const player = createPlayerSync({ playlistId }, true)
      if (!player) {
        wantPlayingRef.current = false
        setPlayingState(false)
        return
      }

      setPlayingState(true)
      updateCoverRect()
      player.once('ready', () => {
        if (!wantPlayingRef.current || playerRef.current !== player) return
        void player.play()
      })
    },
    [createPlayerSync, setPlayingState, trackSingleVideo, updateCoverRect]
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

      const nextQueue = resolveQueue(nextAlbum)
      const queueIndex = nextQueue.findIndex(
        (track) => track.index === trackIndex
      )
      if (queueIndex < 0) return

      const sameAlbum = albumRef.current?.slug === nextAlbum.slug
      if (!sameAlbum) {
        const meta = {
          slug: nextAlbum.slug,
          title: nextAlbum.title,
          artist: nextAlbum.artist,
          cover: nextAlbum.cover
        }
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
        loadedVideoIdRef.current === next.youtubeId &&
        playerRef.current
      ) {
        toggle()
        return
      }

      // index -1 fora de playlist é o vídeo único do álbum.
      trackSingleVideo(next.index < 0 ? nextAlbum : null)
      if (albumPlaylistId(nextAlbum)) unmatchedAlbumRef.current = nextAlbum
      void playQueueIndex(queueIndex)
    },
    [playQueueIndex, resolveQueue, seekToSeconds, toggle, trackSingleVideo]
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
      // Faixas casadas (ou vídeo único) tocam pela fila; o resto, pela playlist.
      if (first && (first.index >= 0 || !albumPlaylistId(nextAlbum))) {
        playAlbumTrack(nextAlbum, first.index)
        return
      }

      const playlistId = albumPlaylistId(nextAlbum)
      if (playlistId) void playPlaylist(nextAlbum, playlistId)
    },
    [playAlbumTrack, playPlaylist, resolveQueue, toggle]
  )

  /** Próximo vídeo da fila (também quando o atual termina). */
  const advanceQueue = useCallback(() => {
    const index = currentIndexRef.current
    if (index == null) return
    if (index >= queueRef.current.length - 1) {
      wantPlayingRef.current = false
      setPlayingState(false)
      setProgress(100)
      return
    }
    void playQueueIndex(index + 1)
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
    void playQueueIndex(index - 1)
  }, [playQueueIndex, seekToSeconds])

  /** Encerra a sessão: para o vídeo e some com o miniplayer. */
  const close = useCallback(() => {
    wantPlayingRef.current = false
    clearResumeTimer()
    try {
      playerRef.current?.destroy()
    } catch {
      /* ignore */
    }
    playerRef.current = null
    playerHostRef.current?.replaceChildren()
    loadedVideoIdRef.current = null
    playlistAlbumRef.current = null
    albumRef.current = null
    queueRef.current = []
    currentIndexRef.current = null
    trackSingleVideo(null)
    setAlbum(null)
    setQueue([])
    setCurrentIndex(null)
    setProgress(0)
    setRemainingSeconds(null)
    setPlayingState(false)
  }, [clearResumeTimer, setPlayingState, trackSingleVideo])

  useEffect(() => {
    playNextRef.current = advanceQueue
  }, [advanceQueue])

  // Mobile: YouTube pausa ao trocar capa ↔ PiP (resize do iframe). Retoma se ainda deve tocar.
  useEffect(() => {
    const prev = prevModeRef.current
    prevModeRef.current = playerMode
    if (!prev || prev === playerMode) return
    if (!wantPlayingRef.current) return
    resumeIfWanted(300)
  }, [playerMode, resumeIfWanted])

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
    }
  }, [clearResumeTimer, resumeIfWanted])

  const registerPlayerHost = useCallback(
    (element: HTMLElement | null, albumSlug?: string) => {
      if (element) {
        coverHostRef.current = element
        coverSlugRef.current = albumSlug ?? null
        setCoverSlug(albumSlug ?? null)
      } else if (!albumSlug || coverSlugRef.current === albumSlug) {
        coverHostRef.current = null
        coverSlugRef.current = null
        setCoverSlug(null)
        setCoverRect(null)
      }
      updateCoverRect()
    },
    [updateCoverRect]
  )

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
    root.toggleAttribute('data-miniplayer', isPipMode)
    return () => root.removeAttribute('data-miniplayer')
  }, [isPipMode])

  const activeSlug = hasSession ? album?.slug ?? null : null
  const coverPlay = useMemo<CoverPlayState>(
    () => ({ activeSlug, isPlaying, playAlbum }),
    [activeSlug, isPlaying, playAlbum]
  )

  const value = useMemo<PlayerState>(
    () => ({
      album,
      queue,
      currentIndex,
      isPlaying,
      progress,
      remainingSeconds,
      isPipMode,
      registerPlayerHost,
      playAlbum,
      playAlbumTrack,
      toggle,
      pause,
      playNext,
      playPrev,
      close,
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
      isPipMode,
      registerPlayerHost,
      playAlbum,
      playAlbumTrack,
      toggle,
      pause,
      playNext,
      playPrev,
      close,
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

  return (
    <PlayerContext.Provider value={value}>
      <S.PlayerChromeReset />
      <CoverPlayContext.Provider value={coverPlay}>
        {children}
      </CoverPlayContext.Provider>
      <S.PlayerShell
        $visible={hasSession}
        $mode={playerMode}
        $top={coverRect?.top ?? 0}
        $left={coverRect?.left ?? 0}
        $width={coverRect?.width ?? 0}
        $height={coverRect?.height ?? 0}
        aria-hidden={!hasSession}
      >
        <S.PlayerVideo $mode={playerMode} className="album-persistent-player">
          <div
            ref={(node) => {
              playerHostRef.current = node
              if (node && loadedVideoIdRef.current) {
                node.dataset.youtubeId = loadedVideoIdRef.current
              }
            }}
            style={{ width: '100%', height: '100%', position: 'relative' }}
          />
          {isPipMode && album?.cover ? (
            <Image
              src={album.cover}
              alt=""
              fill
              sizes="48px"
              style={{ objectFit: 'cover' }}
            />
          ) : null}
        </S.PlayerVideo>
        {isPipMode ? (
          <>
            <S.MiniText
              href={`/album/${album?.slug ?? ''}`}
              title={t.player.backToAlbum}
            >
              <strong>{trackName}</strong>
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
              <S.MiniButton
                type="button"
                aria-label={t.player.close}
                onClick={close}
              >
                <Close size={20} />
              </S.MiniButton>
            </S.MiniControls>
            <S.MiniProgress aria-hidden="true">
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </S.MiniProgress>
          </>
        ) : null}
      </S.PlayerShell>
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
