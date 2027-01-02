import { useEffect, useMemo, useRef, useState } from 'react'
import { useCommentActions, useGetComments } from '@/api/Comments'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { useMessages } from '@/i18n'
import { buildCommentTree } from '@/utils/commentTree'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'
import * as S from './styles'

export default function AlbumComments({ slug }: { slug: string }) {
  const messages = useMessages()
  const t = messages.comments
  const { token, isAuthenticated } = useAuth()
  const { open } = useAuthUI()
  const sectionRef = useRef<HTMLElement>(null)
  const [isNear, setIsNear] = useState(false)
  const { data, isError, isPending, refetch } = useGetComments(
    slug,
    token,
    isNear
  )
  const { post, vote, remove } = useCommentActions(slug, token)
  const comments = useMemo(() => buildCommentTree(data?.data ?? []), [data])

  // Fica no fim da página: só busca quando a pessoa chega perto.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || isNear) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setIsNear(true)
      },
      { rootMargin: '200px 0px' }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [isNear])

  const requireAuth = () => {
    if (!isAuthenticated) open('login')
    return isAuthenticated
  }

  const send = (content: string, parent = 0) =>
    post.mutateAsync({ content, parent })

  return (
    <S.Wrapper ref={sectionRef} aria-labelledby="album-comments">
      <S.Title id="album-comments">
        {t.title}
        {data?.total ? <span>{data.total}</span> : null}
      </S.Title>

      {isAuthenticated ? (
        <CommentForm label={t.placeholder} onSubmit={(text) => send(text)} />
      ) : (
        <S.SignIn>
          <p>{t.signInText}</p>
          <div>
            <ButtonFull
              type="button"
              label={t.signIn}
              onClick={() => open('login')}
            />
          </div>
        </S.SignIn>
      )}

      {isError ? (
        <S.Notice role="alert">
          {t.loadFailed}{' '}
          <S.Action type="button" onClick={() => void refetch()}>
            {t.retry}
          </S.Action>
        </S.Notice>
      ) : isPending ? null : comments.length ? (
        <S.List>
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              requireAuth={requireAuth}
              onReply={send}
              onVote={(item, value) =>
                vote.mutate({ comment: item, vote: value })
              }
              onDelete={(id) => remove.mutate(id)}
            />
          ))}
        </S.List>
      ) : (
        <S.Notice>{t.empty}</S.Notice>
      )}
      {vote.isError || remove.isError ? (
        <S.Notice role="alert">
          {vote.error?.message || remove.error?.message || t.failed}
        </S.Notice>
      ) : null}
    </S.Wrapper>
  )
}
