import { getMusicApp } from '@/utils/musicApp'

describe('getMusicApp', () => {
  it('prefere o Spotify e usa o Deezer na falta dele', () => {
    const spotify = 'https://open.spotify.com/album/1'
    const deezer = 'https://www.deezer.com/br/album/1'
    expect(getMusicApp({ spotify, deezer })?.name).toBe('Spotify')
    expect(getMusicApp({ spotify: '', deezer })).toEqual({
      name: 'Deezer',
      url: deezer
    })
  })

  it('ignora links vazios, inválidos ou de outro site', () => {
    expect(getMusicApp(undefined)).toBeNull()
    expect(getMusicApp({ spotify: 'javascript:alert(1)' })).toBeNull()
    expect(getMusicApp({ spotify: 'https://notspotify.com/a' })).toBeNull()
  })
})
