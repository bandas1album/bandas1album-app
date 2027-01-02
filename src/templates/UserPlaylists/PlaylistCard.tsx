import { useState } from 'react'
import Image from 'next/image'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Close,
  Pause,
  Play
} from '@styled-icons/ionicons-solid'
import type { usePlaylistActions } from '@/api/Playlists'
import type { Playlist } from '@/api/Playlists/types'
import { PLAYLIST_NAME_MAX } from '@/components/PlaylistPicker'
import {
  Form,
  IconButton,
  Input,
  Notice,
  Submit
} from '@/components/PlaylistPicker/styles'
import { usePlayer } from '@/contexts/PlayerContext'
import { useMessages } from '@/i18n'
import * as S from './styles'

type PlaylistCardProps = {
  playlist: Playlist
  actions: ReturnType<typeof usePlaylistActions>
}

export default function PlaylistCard({ playlist, actions }: PlaylistCardProps) {
  const t = useMessages().playlists
  const { playPlaylist, toggle, activePlaylistTrack, isPlaying } = usePlayer()
  const { update, remove, removeTrack } = actions
  const [isOpen, setIsOpen] = useState(false)
  const [newName, setNewName] = useState<string | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const { id, name, tracks } = playlist
  const isBusy = update.isPending || remove.isPending || removeTrack.isPending

  const activeTrackId =
    activePlaylistTrack?.playlistId === id ? activePlaylistTrack.trackId : null
  const isPlayingThis = activeTrackId != null && isPlaying

  const move = (index: number, step: 1 | -1) => {
    const order = tracks.map((track) => track.id)
    const [moved] = order.splice(index, 1)
    if (!moved) return
    order.splice(index + step, 0, moved)
    update.mutate({ id, order })
  }

  return (
    <S.Card>
      <S.CardHeader>
        <S.PlayButton
          type="button"
          disabled={!tracks.length}
          aria-label={isPlayingThis ? t.pause(name) : t.play(name)}
          onClick={() => (activeTrackId ? toggle() : playPlaylist(playlist, 0))}
        >
          {isPlayingThis ? <Pause size={20} /> : <Play size={20} />}
        </S.PlayButton>
        <h2>
          <S.Toggle
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            <strong>{name}</strong>
            <span>{t.count(tracks.length)}</span>
            <ChevronDown size={20} />
          </S.Toggle>
        </h2>
      </S.CardHeader>

      {isOpen ? (
        <S.CardBody>
          {tracks.length ? (
            <S.Tracks>
              {tracks.map((track, index) => {
                const isActive = track.id === activeTrackId
                const isTrackPlaying = isActive && isPlaying
                return (
                  <li key={track.id} data-active={isActive}>
                    <S.TrackButton
                      type="button"
                      aria-label={
                        isTrackPlaying
                          ? t.pause(track.name)
                          : t.play(track.name)
                      }
                      onClick={() => playPlaylist(playlist, index)}
                    >
                      <S.Cover>
                        {track.album.cover ? (
                          <Image
                            src={track.album.cover}
                            alt=""
                            width={40}
                            height={40}
                          />
                        ) : null}
                        {isTrackPlaying ? (
                          <Pause size={16} />
                        ) : (
                          <Play size={16} />
                        )}
                      </S.Cover>
                      <S.TrackText>
                        <strong>{track.name}</strong>
                        <span>{track.album.artist}</span>
                      </S.TrackText>
                    </S.TrackButton>
                    <S.TrackActions>
                      <IconButton
                        type="button"
                        aria-label={`${t.moveUp}: ${track.name}`}
                        disabled={index === 0 || isBusy}
                        onClick={() => move(index, -1)}
                      >
                        <ArrowUp size={16} />
                      </IconButton>
                      <IconButton
                        type="button"
                        aria-label={`${t.moveDown}: ${track.name}`}
                        disabled={index === tracks.length - 1 || isBusy}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown size={16} />
                      </IconButton>
                      <IconButton
                        type="button"
                        aria-label={`${t.removeTrack}: ${track.name}`}
                        disabled={isBusy}
                        onClick={() =>
                          removeTrack.mutate({ id, trackId: track.id })
                        }
                      >
                        <Close size={16} />
                      </IconButton>
                    </S.TrackActions>
                  </li>
                )
              })}
            </S.Tracks>
          ) : (
            <Notice>{t.emptyList}</Notice>
          )}

          {newName != null ? (
            <Form
              onSubmit={(event) => {
                event.preventDefault()
                if (!newName.trim() || isBusy) return
                update.mutate(
                  { id, name: newName.trim() },
                  { onSuccess: () => setNewName(null) }
                )
              }}
            >
              <Input
                autoFocus
                value={newName}
                maxLength={PLAYLIST_NAME_MAX}
                aria-label={t.rename}
                onChange={(event) => setNewName(event.target.value)}
              />
              <Submit type="submit" disabled={!newName.trim() || isBusy}>
                {t.save}
              </Submit>
            </Form>
          ) : null}

          <S.CardActions>
            {newName != null || isConfirming ? (
              <Submit
                type="button"
                onClick={() => {
                  setNewName(null)
                  setIsConfirming(false)
                }}
              >
                {t.cancel}
              </Submit>
            ) : (
              <Submit type="button" onClick={() => setNewName(name)}>
                {t.rename}
              </Submit>
            )}
            {newName == null ? (
              <Submit
                type="button"
                disabled={isBusy}
                onClick={() =>
                  isConfirming ? remove.mutate(id) : setIsConfirming(true)
                }
              >
                {isConfirming ? t.confirmRemove : t.remove}
              </Submit>
            ) : null}
          </S.CardActions>
        </S.CardBody>
      ) : null}
    </S.Card>
  )
}
