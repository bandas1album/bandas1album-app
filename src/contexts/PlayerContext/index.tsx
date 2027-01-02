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
  Pause,
  Play,
  PlaySkipBack,
  PlaySkipForward
} from '@styled-icons/ionicons-solid'
import { Deezer, Spotify } from '@styled-icons/fa-brands'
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
import { getMusicApp } from '@/utils/musicApp'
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

const albumMeta = (album: Album): PlayerAlbumMeta => ({
  slug: album.slug,
  title: album.title,
  artist: album.artist,
  cover: album.cover,
  app: getMusicApp(album.links)
})

type PlayerSource = { videoId: string } | { playlistId: string }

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
  if ('videoId' in source) embed.loadVideoById?.(source.videoId)
  else embed.loadPlaylist?.({ listType: 'playlist', list: source.playlistId })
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
  /** Intenção do usuário: deve continuar tocando se o SO/YouTube pausar sozinho. */
  const wantPlayingRef = useRef(false)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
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
            : {})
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
        // Se ainda estiver abrindo, toca assim que ficar pronto.
        if (readyRef.current) void player.play()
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
      setProgress(0)
      setElapsedSeconds(0)
      setRemainingSeconds(null)

      const source = { videoId: next.youtubeId }
      if (loadedKeyRef.current !== sourceKey(source)) {
        playlistAlbumRef.current = null
      }
      openSource(source)
    },
    [openSource]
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
    (nextAlbum: Album, playlistId: string) => {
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
      unmatchedAlbumRef.current = nextAlbum
      openSource({ playlistId })
    },
    [openSource, trackSingleVideo]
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
        toggle()
        return
      }

      // index -1 fora de playlist é o vídeo único do álbum.
      trackSingleVideo(next.index < 0 ? nextAlbum : null)
      if (albumPlaylistId(nextAlbum)) unmatchedAlbumRef.current = nextAlbum
      playQueueIndex(queueIndex)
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
      if (playlistId) playPlaylist(nextAlbum, playlistId)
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
   * Deixa o vídeo do álbum aberto e parado, para o primeiro toque já sair com
   * som. Só em telas de toque: no computador o navegador não bloqueia.
   */
  const prepareAlbum = useCallback(
    (nextAlbum: Album) => {
      if (
        currentIndexRef.current != null ||
        !canPlayAlbum(nextAlbum) ||
        !window.matchMedia('(pointer: coarse)').matches
      ) {
        return
      }

      const first = resolveQueue(nextAlbum)[0]
      const playlistId = albumPlaylistId(nextAlbum)
      const source: PlayerSource =
        first && (first.index >= 0 || !playlistId)
          ? { videoId: first.youtubeId }
          : { playlistId }
      if (loadedKeyRef.current === sourceKey(source)) return

      void import('plyr').then((mod) => {
        plyrCtorRef.current = mod.default
        // Alguém já pode ter tocado algo; um player aberto serve para todos.
        if (currentIndexRef.current != null || playerRef.current) return
        createPlayer(source, false)
      })
    },
    [createPlayer, resolveQueue]
  )

  useEffect(() => {
    playNextRef.current = advanceQueue
  }, [advanceQueue])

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

  // Esquerda volta e direita avança.
  const { offset, handlers } = useSwipe({ onLeft: playPrev, onRight: playNext })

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
