import type { AlbumComment } from '@/api/Comments/types'

export type CommentNode = AlbumComment & { replies: CommentNode[] }

const time = (comment: AlbumComment) => Date.parse(comment.date ?? '') || 0

/**
 * Monta as conversas a partir da lista plana. Os comentários principais vão do
 * mais bem avaliado ao menos (empate: o mais novo); as respostas, em ordem.
 */
export function buildCommentTree(comments: AlbumComment[]): CommentNode[] {
  const nodes: CommentNode[] = comments.map((comment) => ({
    ...comment,
    replies: []
  }))
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const roots: CommentNode[] = []

  for (const node of nodes) {
    const parent = node.parent ? byId.get(node.parent) : undefined
    ;(parent ? parent.replies : roots).push(node)
  }
  for (const node of nodes) {
    node.replies.sort((a, b) => time(a) - time(b) || a.id - b.id)
  }

  const score = (node: CommentNode) => node.likes - node.dislikes
  return roots.sort(
    (a, b) => score(b) - score(a) || time(b) - time(a) || b.id - a.id
  )
}
