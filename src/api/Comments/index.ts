import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocale } from '@/i18n'
import { apiRequest } from '@/lib/apiRequest'
import type { AlbumComment, CommentVote, GetCommentsResponse } from './types'

/** O `token` entra na chave porque a resposta traz os votos de quem pede. */
const commentsKey = (slug: string, token: string | null) => [
  'comments',
  slug,
  token
]

export const useGetComments = (
  slug: string,
  token: string | null,
  enabled: boolean
) => {
  const locale = useLocale()
  return useQuery({
    queryKey: commentsKey(slug, token),
    queryFn: () =>
      apiRequest<GetCommentsResponse>(`album/${slug}/comments?lang=${locale}`, {
        token
      }),
    enabled: enabled && Boolean(slug),
    staleTime: 60 * 1000
  })
}

/** Publicar, votar e apagar: cada um atualiza a lista já carregada. */
export const useCommentActions = (slug: string, token: string | null) => {
  const locale = useLocale()
  const queryClient = useQueryClient()
  const key = commentsKey(slug, token)

  const update = (id: number, changes: Partial<AlbumComment>) =>
    queryClient.setQueryData<GetCommentsResponse>(
      key,
      (current) =>
        current && {
          ...current,
          data: current.data.map((comment) =>
            comment.id === id ? { ...comment, ...changes } : comment
          )
        }
    )

  const post = useMutation<
    AlbumComment,
    Error,
    { content: string; parent: number }
  >({
    mutationFn: (body) =>
      apiRequest(`album/${slug}/comments?lang=${locale}`, {
        method: 'POST',
        token,
        body
      }),
    onSuccess: (comment) => {
      queryClient.setQueryData<GetCommentsResponse>(key, (current) => ({
        data: [comment, ...(current?.data ?? [])],
        total: (current?.total ?? 0) + 1
      }))
    }
  })

  const vote = useMutation<
    Pick<AlbumComment, 'id' | 'likes' | 'dislikes' | 'my_vote'>,
    Error,
    { comment: AlbumComment; vote: CommentVote },
    AlbumComment
  >({
    mutationFn: ({ comment, vote: value }) =>
      apiRequest(`comments/${comment.id}/vote?lang=${locale}`, {
        method: 'PUT',
        token,
        body: { vote: value }
      }),
    // O número muda no toque; se a API recusar, volta ao que era.
    onMutate: ({ comment, vote: value }) => {
      update(comment.id, {
        my_vote: value,
        likes: comment.likes - +(comment.my_vote === 1) + +(value === 1),
        dislikes: comment.dislikes - +(comment.my_vote === -1) + +(value === -1)
      })
      return comment
    },
    onSuccess: ({ id, likes, dislikes, my_vote }) =>
      update(id, { likes, dislikes, my_vote }),
    onError: (_error, _variables, previous) => {
      if (!previous) return
      const { id, likes, dislikes, my_vote } = previous
      update(id, { likes, dislikes, my_vote })
    }
  })

  const remove = useMutation<{ id: number }, Error, number>({
    mutationFn: (id) =>
      apiRequest(`comments/${id}?lang=${locale}`, { method: 'DELETE', token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key })
  })

  return { post, vote, remove }
}
