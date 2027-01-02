import type { Playlist } from '@/api/Playlists/types'
import { buildUserPlaylistQueue } from '@/contexts/PlayerContext'

describe('buildUserPlaylistQueue', () => {
  it('leva o álbum e o trecho de cada faixa', () => {
    const playlist: Playlist = {
      id: 'p1',
      name: 'Teste',
      tracks: [
        {
          id: 't1',
          index: 2,
          name: 'Faixa',
          duration: '3:00',
          youtube_id: 'NDbGQ9Rrd6U',
          start: 100,
          end: 280,
          album: {
            slug: 'kak',
            title: 'Kak',
            artist: 'Kak',
            cover: '',
            links: { spotify: 'https://open.spotify.com/album/1', deezer: '' }
          }
        }
      ]
    }
    expect(buildUserPlaylistQueue(playlist)[0]).toMatchObject({
      youtubeId: 'NDbGQ9Rrd6U',
      trackId: 't1',
      start: 100,
      end: 280,
      album: { slug: 'kak', app: { name: 'Spotify' } }
    })
  })
})
