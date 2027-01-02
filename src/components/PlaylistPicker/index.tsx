import { useEffect, useRef, useState } from 'react'
import { Add, Checkmark, Close } from '@styled-icons/ionicons-solid'
import { useGetPlaylists, usePlaylistActions } from '@/api/Playlists'
import type { Playlist, PlaylistTrackInput } from '@/api/Playlists/types'
import { useAuth } from '@/contexts/AuthContext'
import { useMessages } from '@/i18n'
import * as S from './styles'

/** Limite da API. */
export const PLAYLIST_NAME_MAX = 60

type PlaylistPickerProps = {
  track: PlaylistTrackInput
  onClose: () => void
}

/** Painel do "+" do miniplayer: escolher uma playlist ou criar outra. */
export default function PlaylistPicker({
  track,
  onClose
}: PlaylistPickerProps) {
  const messages = useMessages()
  const t = messages.playlists
  const { token } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const { data, isError, refetch } = useGetPlaylists(token)
  const { create, addTrack, removeTrack } = usePlaylistActions(token)
  const isBusy = create.isPending || addTrack.isPending || removeTrack.isPending
  const error = create.error ?? addTrack.error ?? removeTrack.error

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const savedTrack = (playlist: Playlist) =>
    playlist.tracks.find(
      (item) =>
        item.youtube_id === track.youtube_id &&
        Math.abs(item.start - track.start) < 1
    )

  const togglePlaylist = (playlist: Playlist) => {
    const saved = savedTrack(playlist)
    if (saved) removeTrack.mutate({ id: playlist.id, trackId: saved.id })
    else addTrack.mutate({ id: playlist.id, track })
  }

  return (
    <S.Dialog
      ref={dialogRef}
      aria-labelledby="playlist-picker"
      onClose={onClose}
      onClick={(event) => {
        // Só o fundo escuro é o próprio <dialog>; o conteúdo fica dentro.
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <S.Panel>
        <S.Header>
          <div>
            <h2 id="playlist-picker">{t.add}</h2>
            <p>{track.name}</p>
          </div>
          <S.IconButton
            type="button"
            aria-label={t.close}
            onClick={() => dialogRef.current?.close()}
          >
            <Close size={24} />
          </S.IconButton>
        </S.Header>

        <S.Form
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim() || isBusy) return
            create.mutate(
              { name: name.trim(), track },
              { onSuccess: () => setName('') }
            )
          }}
        >
          <S.Input
            value={name}
            maxLength={PLAYLIST_NAME_MAX}
            placeholder={t.newName}
            aria-label={t.newName}
            onChange={(event) => setName(event.target.value)}
          />
          <S.Submit type="submit" disabled={!name.trim() || isBusy}>
            {t.create}
          </S.Submit>
        </S.Form>

        {error ? (
          <S.Notice role="alert">{error.message || t.failed}</S.Notice>
        ) : null}

        {data ? (
          <S.List>
            {data.map((playlist) => {
              const isSaved = Boolean(savedTrack(playlist))
              return (
                <li key={playlist.id}>
                  <S.Option
                    type="button"
                    aria-pressed={isSaved}
                    disabled={isBusy}
                    onClick={() => togglePlaylist(playlist)}
                  >
                    <strong>{playlist.name}</strong>
                    <span>
                      {isSaved ? t.added : t.count(playlist.tracks.length)}
                    </span>
                    {isSaved ? <Checkmark size={20} /> : <Add size={20} />}
                  </S.Option>
                </li>
              )
            })}
          </S.List>
        ) : (
          <S.Notice aria-live="polite">
            {isError ? (
              <S.Submit type="button" onClick={() => void refetch()}>
                {messages.common.retry}
              </S.Submit>
            ) : (
              messages.common.loading
            )}
          </S.Notice>
        )}
      </S.Panel>
    </S.Dialog>
  )
}
