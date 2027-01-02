import type { AlbumLinks } from '@/api/types/Album'
import { getMusicApp } from '@/utils/musicApp'

const links = (values: Partial<AlbumLinks>) => values as AlbumLinks

describe('getMusicApp', () => {
  it('prefere o Spotify e usa o Deezer na falta dele', () => {
    const spotify = 'https://open.spotify.com/album/1'
    const deezer = 'https://www.deezer.com/br/album/1'
    expect(getMusicApp(links({ spotify, deezer }))?.name).toBe('Spotify')
    expect(getMusicApp(links({ spotify: '', deezer }))).toEqual({
      name: 'Deezer',
      url: deezer
    })
  })

  it('ignora links vazios, inválidos ou de outro site', () => {
    expect(getMusicApp(undefined)).toBeNull()
    expect(getMusicApp(links({ spotify: 'javascript:alert(1)' }))).toBeNull()
    expect(
      getMusicApp(links({ spotify: 'https://notspotify.com/a' }))
    ).toBeNull()
  })
})
