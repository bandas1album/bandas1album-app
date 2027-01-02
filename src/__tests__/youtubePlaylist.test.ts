import { buildPlaylistQueue, canPlayAlbum } from '@/contexts/PlayerContext'
import { extractYouTubePlaylistId } from '@/utils/youtube'
import type { Album } from '@/api/types/Album'

const album = (youtube: string, names: string[] = []) =>
  ({
    slug: 'alamo',
    title: 'Alamo',
    cover: '',
    links: { youtube },
    tracklist: names.map((name) => ({ name, duration: '3:00' }))
  } as unknown as Album)

const PLAYLIST =
  'https://youtube.com/playlist?list=OLAK5uy_mdDevCGlInHY10lhrkNv7c9TOJP4F68Xo'

describe('playlists do YouTube', () => {
  it('extrai o ID da playlist e ignora mixes', () => {
    expect(extractYouTubePlaylistId(PLAYLIST)).toBe(
      'OLAK5uy_mdDevCGlInHY10lhrkNv7c9TOJP4F68Xo'
    )
    expect(
      extractYouTubePlaylistId(
        'https://www.youtube.com/watch?v=abcdefghijk&list=RDabcdefghijk'
      )
    ).toBe('')
    expect(extractYouTubePlaylistId(undefined)).toBe('')
  })

  it('sabe quando o álbum pode tocar', () => {
    expect(canPlayAlbum(album(PLAYLIST))).toBe(true)
    expect(canPlayAlbum(album('https://youtu.be/abcdefghijk'))).toBe(true)
    expect(canPlayAlbum(album(''))).toBe(false)
  })

  it('casa vídeos com faixas pela posição', () => {
    const ids = ['aaaaaaaaaaa', 'bbbbbbbbbbb']
    const same = buildPlaylistQueue(ids, album(PLAYLIST, ['Um', 'Dois']))
    expect(same.map((t) => [t.name, t.index])).toEqual([
      ['Um', 0],
      ['Dois', 1]
    ])

    const other = buildPlaylistQueue(ids, album(PLAYLIST, ['Um']))
    expect(other.map((t) => [t.name, t.index])).toEqual([
      ['Um', 0],
      ['Alamo', -1]
    ])

    // Um vídeo só com o álbum inteiro: quem divide é a minutagem.
    const single = buildPlaylistQueue(
      ids.slice(0, 1),
      album(PLAYLIST, ['Um', 'Dois'])
    )
    expect(single.map((t) => [t.name, t.index])).toEqual([['Alamo', -1]])
  })
})
