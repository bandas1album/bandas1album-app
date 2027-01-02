import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAuthError } from '@/api/Auth/GetUser'
import { useLocale } from '@/i18n'
import { apiRequest } from '@/lib/apiRequest'
import type { Playlist, PlaylistTrackInput } from './types'

const PATH = 'user/playlists'
const playlistsKey = (token: string | null) => ['playlists', token]

export const useGetPlaylists = (token: string | null, enabled = true) =>
  useQuery({
    queryKey: playlistsKey(token),
    queryFn: async () => {
      const { data } = await apiRequest<{ data: Playlist[] }>(PATH, { token })
      return data
    },
    enabled: enabled && !!token,
    staleTime: 60 * 1000,
    retry: (count, error) => !isAuthError(error) && count < 2
  })

/** Cada ação devolve a playlist como ficou, e a lista já carregada acompanha. */
export const usePlaylistActions = (token: string | null) => {
  const locale = useLocale()
  const queryClient = useQueryClient()
  const key = playlistsKey(token)
  const url = (path = '') => `${PATH}${path}?lang=${locale}`

  const setPlaylists = (update: (playlists: Playlist[]) => Playlist[]) =>
    queryClient.setQueryData<Playlist[]>(
      key,
      (current) => current && update(current)
    )
  const replace = (next: Playlist) =>
    setPlaylists((playlists) =>
      playlists.map((playlist) => (playlist.id === next.id ? next : playlist))
    )

  const create = useMutation<
    Playlist,
    Error,
    { name: string; track?: PlaylistTrackInput }
  >({
    mutationFn: (body) => apiRequest(url(), { method: 'POST', token, body }),
    onSuccess: (playlist) =>
      setPlaylists((playlists) => [playlist, ...playlists])
  })

  const update = useMutation<
    Playlist,
    Error,
    { id: string; name?: string; order?: string[] }
  >({
    mutationFn: ({ id, ...body }) =>
      apiRequest(url(`/${id}`), { method: 'PUT', token, body }),
    onSuccess: replace
  })

  const remove = useMutation<{ id: string }, Error, string>({
    mutationFn: (id) => apiRequest(url(`/${id}`), { method: 'DELETE', token }),
    onSuccess: ({ id }) =>
      setPlaylists((playlists) =>
        playlists.filter((playlist) => playlist.id !== id)
      )
  })

  const addTrack = useMutation<
    Playlist,
    Error,
    { id: string; track: PlaylistTrackInput }
  >({
    mutationFn: ({ id, track }) =>
      apiRequest(url(`/${id}/tracks`), { method: 'POST', token, body: track }),
    onSuccess: replace
  })

  const removeTrack = useMutation<
    Playlist,
    Error,
    { id: string; trackId: string }
  >({
    mutationFn: ({ id, trackId }) =>
      apiRequest(url(`/${id}/tracks/${trackId}`), { method: 'DELETE', token }),
    onSuccess: replace
  })

  return { create, update, remove, addTrack, removeTrack }
}
