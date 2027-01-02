export type CommentVote = -1 | 0 | 1

export type AlbumComment = {
  id: number
  /** 0 quando não é resposta. */
  parent: number
  /** null quando o comentário foi apagado e só guarda o lugar das respostas. */
  author: { name: string; avatar: string | null } | null
  content: string
  date: string | null
  mine: boolean
  /** Esperando aprovação: só quem escreveu vê. */
  pending: boolean
  deleted: boolean
  likes: number
  dislikes: number
  my_vote: CommentVote
}

export type GetCommentsResponse = {
  data: AlbumComment[]
  total: number
}
