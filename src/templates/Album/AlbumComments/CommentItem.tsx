import { useState } from 'react'
import {
  ThumbsDown,
  ThumbsUp,
  ReturnUpBack
} from '@styled-icons/ionicons-solid'
import type { AlbumComment, CommentVote } from '@/api/Comments/types'
import { useLocale, useMessages } from '@/i18n'
import type { CommentNode } from '@/utils/commentTree'
import CommentBody from './CommentBody'
import CommentForm from './CommentForm'
import * as S from './styles'

/** Daqui para dentro as respostas não recuam mais, para caber no celular. */
const MAX_INDENT = 3

type CommentItemProps = {
  comment: CommentNode
  depth?: number
  /** Devolve false (e abre o login) para quem não entrou. */
  requireAuth: () => boolean
  onReply: (content: string, parent: number) => Promise<unknown>
  onVote: (comment: AlbumComment, vote: CommentVote) => void
  onDelete: (id: number) => void
}

export default function CommentItem({
  comment,
  depth = 0,
  ...actions
}: CommentItemProps) {
  const t = useMessages().comments
  const locale = useLocale()
  const [isReplying, setIsReplying] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const { requireAuth, onReply, onVote, onDelete } = actions
  const { author } = comment

  const vote = (value: 1 | -1) => {
    if (!requireAuth()) return
    onVote(comment, comment.my_vote === value ? 0 : value)
  }

  return (
    <S.Item>
      {author ? (
        <S.Comment>
          <S.Avatar>
            {author.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={author.avatar} alt="" loading="lazy" />
            ) : null}
          </S.Avatar>
          <S.Content>
            <S.Meta>
              <strong>{author.name}</strong>
              {comment.date ? (
                <time dateTime={comment.date}>
                  {new Date(comment.date).toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </time>
              ) : null}
            </S.Meta>
            <CommentBody content={comment.content} />
            {comment.pending ? <S.Notice>{t.pending}</S.Notice> : null}
            <S.Actions>
              {comment.pending ? null : (
                <>
                  <S.Action
                    type="button"
                    disabled={comment.mine}
                    aria-pressed={comment.my_vote === 1}
                    aria-label={t.like(comment.likes)}
                    $active={comment.my_vote === 1}
                    onClick={() => vote(1)}
                  >
                    <ThumbsUp size={16} />
                    {comment.likes}
                  </S.Action>
                  <S.Action
                    type="button"
                    disabled={comment.mine}
                    aria-pressed={comment.my_vote === -1}
                    aria-label={t.dislike(comment.dislikes)}
                    $active={comment.my_vote === -1}
                    onClick={() => vote(-1)}
                  >
                    <ThumbsDown size={16} />
                    {comment.dislikes}
                  </S.Action>
                  <S.Action
                    type="button"
                    aria-expanded={isReplying}
                    onClick={() => {
                      if (requireAuth()) setIsReplying((open) => !open)
                    }}
                  >
                    <ReturnUpBack size={16} />
                    {t.reply}
                  </S.Action>
                </>
              )}
              {comment.mine ? (
                <S.Action
                  type="button"
                  // O primeiro toque só pergunta; sair do botão desiste.
                  onBlur={() => setIsConfirming(false)}
                  onClick={() => {
                    if (isConfirming) onDelete(comment.id)
                    setIsConfirming(!isConfirming)
                  }}
                >
                  {isConfirming ? t.confirmRemove : t.remove}
                </S.Action>
              ) : null}
            </S.Actions>
            {isReplying ? (
              <CommentForm
                autoFocus
                label={t.replyTo(author.name)}
                onSubmit={(content) => onReply(content, comment.id)}
                onCancel={() => setIsReplying(false)}
              />
            ) : null}
          </S.Content>
        </S.Comment>
      ) : (
        <S.Notice>{t.removed}</S.Notice>
      )}
      {comment.replies.length ? (
        <S.Replies $indent={depth < MAX_INDENT}>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              {...actions}
            />
          ))}
        </S.Replies>
      ) : null}
    </S.Item>
  )
}
