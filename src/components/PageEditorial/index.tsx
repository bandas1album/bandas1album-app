import { useMessages } from '@/i18n'
import Markdown from 'react-markdown'
import * as S from './styles'

type PageEditorialProps = {
  /** WP editor content (home) or taxonomy meta description (category). */
  content?: string | null
  variant?: 'intro' | 'content'
}

export default function PageEditorial({
  content,
  variant = 'content'
}: PageEditorialProps) {
  const t = useMessages()
  if (!content?.trim()) return null

  return (
    <S.Wrapper $variant={variant} aria-label={t.common.introText}>
      <Markdown skipHtml={true}>{content}</Markdown>
    </S.Wrapper>
  )
}
