import type { AlbumLinks } from '@/api/types/Album'
import { safeExternalUrl } from './safeExternalUrl'

export type MusicApp = { name: 'Spotify' | 'Deezer'; url: string }

const isFrom = (url: string, domain: string) => {
  const { hostname } = new URL(url)
  return hostname === domain || hostname.endsWith(`.${domain}`)
}

/** App onde o álbum continua com a tela bloqueada: Spotify ou, sem ele, Deezer. */
export function getMusicApp(
  links: Partial<AlbumLinks> | undefined
): MusicApp | null {
  const spotify = safeExternalUrl(links?.spotify)
  if (spotify && isFrom(spotify, 'spotify.com')) {
    return { name: 'Spotify', url: spotify }
  }
  const deezer = safeExternalUrl(links?.deezer)
  if (
    deezer &&
    (isFrom(deezer, 'deezer.com') || isFrom(deezer, 'deezer.page.link'))
  ) {
    return { name: 'Deezer', url: deezer }
  }
  return null
}
