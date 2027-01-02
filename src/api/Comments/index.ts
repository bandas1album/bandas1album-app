import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import type { AlbumComment, CommentVote, GetCommentsResponse } from './types'

type RequestOptions = {
  method?: string
  token?: string | null
  body?: unknown
}

async function request<T>(
  path: string,
  { method = 'GET', token, body }: RequestOptions
): Promise<T> {
  const res = await fetch(`${apiBaseUrl}/api/${path}`, {
    method,
    credentials: 'omit',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    // As mensagens da API já vêm no idioma da página.
    throw new Error(data?.code === 'error' ? data.message : '')
  }
  return data as T
}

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
      request<GetCommentsResponse>(`album/${slug}/comments?lang=${locale}`, {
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
      request(`album/${slug}/comments?lang=${locale}`, {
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
      request(`comments/${comment.id}/vote?lang=${locale}`, {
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
      request(`comments/${id}?lang=${locale}`, { method: 'DELETE', token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key })
  })

  return { post, vote, remove }
}
