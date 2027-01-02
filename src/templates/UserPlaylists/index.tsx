import { useEffect, useState } from 'react'
import { NextSeo } from 'next-seo'
import { useGetPlaylists, usePlaylistActions } from '@/api/Playlists'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import PageHeader from '@/components/PageHeader'
import { PLAYLIST_NAME_MAX } from '@/components/PlaylistPicker'
import { Form, Input, Notice, Submit } from '@/components/PlaylistPicker/styles'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { usePlayer } from '@/contexts/PlayerContext'
import { useMessages } from '@/i18n'
import { Message } from '@/templates/UserAlbums/styles'
import PlaylistCard from './PlaylistCard'
import * as S from './styles'

export default function UserPlaylistsTemplate() {
  const messages = useMessages()
  const t = messages.playlists
  const { token } = useAuth()
  const { open } = useAuthUI()
  const { preparePlaylist } = usePlayer()
  const { data, isError, refetch } = useGetPlaylists(token)
  const actions = usePlaylistActions(token)
  const { create, update, remove, removeTrack } = actions
  const [name, setName] = useState('')
  const error =
    create.error ?? update.error ?? remove.error ?? removeTrack.error

  const first = data?.find((playlist) => playlist.tracks.length)
  useEffect(() => {
    if (first) preparePlaylist(first)
  }, [first, preparePlaylist])

  return (
    <>
      <NextSeo title={`${t.title} | ${messages.siteName}`} noindex />
      <PageHeader>{t.title}</PageHeader>

      {!token ? (
        <Message>
          <p>{t.signInFirst}</p>
          <ButtonFull
            type="button"
            label={messages.common.signIn}
            onClick={() => open()}
          />
        </Message>
      ) : isError && !data ? (
        <Message role="alert">
          <p>{t.failed}</p>
          <ButtonFull
            type="button"
            label={messages.common.retry}
            onClick={() => refetch()}
          />
        </Message>
      ) : !data ? (
        <Message role="status">
          <p>{messages.common.loading}</p>
        </Message>
      ) : (
        <S.Wrapper>
          <Form
            onSubmit={(event) => {
              event.preventDefault()
              if (!name.trim() || create.isPending) return
              create.mutate(
                { name: name.trim() },
                { onSuccess: () => setName('') }
              )
            }}
          >
            <Input
              value={name}
              maxLength={PLAYLIST_NAME_MAX}
              placeholder={t.newName}
              aria-label={t.newName}
              onChange={(event) => setName(event.target.value)}
            />
            <Submit type="submit" disabled={!name.trim() || create.isPending}>
              {t.create}
            </Submit>
          </Form>
          {error ? (
            <Notice role="alert">{error.message || t.failed}</Notice>
          ) : null}
          {data.length ? (
            data.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                actions={actions}
              />
            ))
          ) : (
            <Notice>{t.empty}</Notice>
          )}
        </S.Wrapper>
      )}
    </>
  )
}
