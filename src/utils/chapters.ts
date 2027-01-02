import type { AlbumTrack } from '@/api/types/Album'

/** Faixa dentro de um vídeo único com o álbum inteiro. Tempos em segundos. */
export type Chapter = {
  /** Posição na lista de faixas do álbum. */
  index: number
  name: string
  start: number
  end: number
}

/** "3:45" ou "1:02:03" em segundos; null quando não dá para ler. */
export function parseDuration(value: string | undefined | null): number | null {
  const text = (value ?? '').trim()
  if (!/^\d+(:\d{1,2}){1,2}$/.test(text)) return null
  return text.split(':').reduce((total, part) => total * 60 + Number(part), 0)
}

/**
 * Divide o vídeo nas faixas do álbum somando as durações. Só quando a soma
 * bate com o vídeo (até 3%, ou 15s): se ele tem faixas bônus ou é outra
 * edição, o nome exibido poderia ser o da faixa errada, então não divide.
 * A diferença (silêncio entre faixas) é distribuída por igual.
 */
export function buildChapters(
  tracks: Pick<AlbumTrack, 'name' | 'duration'>[] | undefined,
  videoSeconds: number
): Chapter[] {
  if (!tracks?.length || !(videoSeconds > 0)) return []

  const durations: number[] = []
  for (const track of tracks) {
    const seconds = parseDuration(track.duration)
    if (!seconds) return []
    durations.push(seconds)
  }

  const total = durations.reduce((sum, seconds) => sum + seconds, 0)
  const tolerance = Math.max(15, videoSeconds * 0.03)
  if (Math.abs(videoSeconds - total) > tolerance) return []

  const scale = videoSeconds / total
  let elapsed = 0
  return tracks.map((track, index) => {
    const start = elapsed * scale
    elapsed += durations[index] ?? 0
    return { index, name: track.name, start, end: elapsed * scale }
  })
}

/** Posição da faixa que está tocando em `time`; -1 sem faixas. */
export function findChapter(chapters: Chapter[], time: number): number {
  for (let i = chapters.length - 1; i >= 0; i -= 1) {
    if (time >= (chapters[i]?.start ?? 0)) return i
  }
  return chapters.length ? 0 : -1
}

/**
 * Confirma se o vídeo na posição `position` da playlist é a faixa da mesma
 * posição no álbum. Serve às playlists com vídeos a mais (faixas bônus).
 */
export function matchesTrackDuration(
  tracks: Pick<AlbumTrack, 'duration'>[] | undefined,
  position: number,
  videoSeconds: number
): boolean {
  const seconds = parseDuration(tracks?.[position]?.duration)
  return seconds != null && Math.abs(seconds - videoSeconds) <= 5
}
