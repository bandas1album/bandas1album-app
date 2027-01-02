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

/** Com alguma minutagem já dá para achar as faixas num vídeo único. */
export const hasDurations = (
  tracks: Pick<AlbumTrack, 'duration'>[] | undefined
): boolean => Boolean(tracks?.some((track) => parseDuration(track.duration)))

/**
 * Divide o vídeo nas faixas do álbum somando as durações. Os pontos podem não
 * ser exatos: quem ajusta é o cadastro.
 *
 * - Faixa sem duração: fica com a parte do vídeo que sobra.
 * - Soma parecida (até 3%, ou 15s) ou maior que o vídeo: ajusta por igual.
 * - Vídeo bem maior (bônus no fim): usa as durações como estão.
 */
export function buildChapters(
  tracks: Pick<AlbumTrack, 'name' | 'duration'>[] | undefined,
  videoSeconds: number
): Chapter[] {
  if (!tracks || !hasDurations(tracks) || !(videoSeconds > 0)) return []

  const parsed = tracks.map((track) => parseDuration(track.duration) || null)
  const known = parsed.filter((seconds) => seconds != null)
  const knownTotal = known.reduce((sum, seconds) => sum + seconds, 0)
  const missing = parsed.length - known.length
  const left = videoSeconds - knownTotal
  const guess = left > 0 ? left / missing : knownTotal / known.length
  const durations = parsed.map((seconds) => seconds ?? guess)

  const total = durations.reduce((sum, seconds) => sum + seconds, 0)
  const tolerance = Math.max(15, videoSeconds * 0.03)
  const scale = videoSeconds - total > tolerance ? 1 : videoSeconds / total
  let elapsed = 0
  return tracks.map((track, index) => {
    const start = elapsed * scale
    elapsed += durations[index] ?? 0
    const isLast = index === tracks.length - 1
    return {
      index,
      name: track.name,
      start,
      end: isLast ? videoSeconds : elapsed * scale
    }
  })
}

/** Posição da faixa que está tocando em `time`; -1 sem faixas. */
export function findChapter(chapters: Chapter[], time: number): number {
  for (let i = chapters.length - 1; i >= 0; i -= 1) {
    if (time >= (chapters[i]?.start ?? 0)) return i
  }
  return chapters.length ? 0 : -1
}
