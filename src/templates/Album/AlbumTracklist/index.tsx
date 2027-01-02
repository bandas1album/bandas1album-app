import { useMessages } from '@/i18n'
import { decodeBrokenUnicode } from '@/utils/decodeUnicode'
import { List, ListTitle, ListWrapper, TrackPlay } from './styles'
import type { Album, AlbumTrack } from '@/api/types/Album'
import { Pause, Play } from '@styled-icons/ionicons-solid'
import { usePlayer } from '@/contexts/PlayerContext'
import type { CSSProperties } from 'react'

type AlbumTrackListProps = {
  album: Album
  list: AlbumTrack[] | undefined
}

export default function AlbumTracklist({ album, list }: AlbumTrackListProps) {
  const t = useMessages()
  const {
    playAlbumTrack,
    isPlaying,
    isTrackActive,
    isTrackPlayable,
    getTrackProgress,
    getTrackRemainingLabel
  } = usePlayer()

  return (
    <ListWrapper>
      <ListTitle>{t.album.tracklist}</ListTitle>
      <List>
        {list?.map((track, index) => {
          const playable = isTrackPlayable(album, index)
          const active = isTrackActive(album.slug, index)
          const progress = getTrackProgress(album.slug, index)
          const remainingLabel = getTrackRemainingLabel(album.slug, index)
          const showPause = active && isPlaying

          return (
            <li
              key={`track-${index}`}
              data-progress={`${progress}%`}
              data-active={active ? 'true' : undefined}
              style={
                {
                  '--progress': `${progress}%`
                } as CSSProperties
              }
            >
              {playable ? (
                <TrackPlay
                  type="button"
                  aria-label={
                    showPause
                      ? t.album.pause(decodeBrokenUnicode(track.name))
                      : t.album.play(decodeBrokenUnicode(track.name))
                  }
                  onClick={() => playAlbumTrack(album, index)}
                >
                  {showPause ? <Pause size={16} /> : <Play size={16} />}
                </TrackPlay>
              ) : null}
              <strong className="track-name">
                {decodeBrokenUnicode(track.name)}
              </strong>
              <span className="track-duration">
                {remainingLabel ?? track.duration}
              </span>
            </li>
          )
        })}
      </List>
    </ListWrapper>
  )
}
