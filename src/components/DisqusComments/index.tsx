import { useMessages } from '@/i18n'
import { DiscussionEmbed } from 'disqus-react'
import { CommentsWrapper } from './styles'
import { useEffect, useRef, useState } from 'react'
import { useConsent } from '@/lib/consent'
import { ButtonFull } from '@/components/Buttons/ButtonFull'

type TDisqusComments = {
  slug: string | undefined
  id: string | undefined
  title: string | undefined
}

type DisqusWindow = Window & {
  DISQUS?: {
    reset: (options: {
      reload: boolean
      config: (this: {
        page: { identifier?: string; url?: string; title?: string }
      }) => void
    }) => void
  }
}

export default function DisqusComments({ slug, id, title }: TDisqusComments) {
  const t = useMessages()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  // O Disqus usa cookies próprios: sem aceite, só carrega no clique.
  const canAutoLoad = useConsent() === 'accepted'
  const disqusShortname = 'bandas1album'
  // Um endereço só: a conversa é a mesma em todos os idiomas.
  const pageUrl = `https://bandas1album.com.br/album/${slug}`
  const disqusConfig = {
    url: pageUrl,
    identifier: id as string | undefined,
    title: title as string | undefined
  }

  useEffect(() => {
    if (!canAutoLoad || shouldLoad || !containerRef.current) return

    const node = containerRef.current
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [canAutoLoad, shouldLoad])

  // Navegação SPA: se o embed já existe, reset em vez de reinjetar embed.js
  useEffect(() => {
    if (!shouldLoad || !id) return

    const w = window as DisqusWindow
    if (!w.DISQUS) return

    w.DISQUS.reset({
      reload: true,
      config() {
        this.page.identifier = id
        this.page.url = pageUrl
        this.page.title = title
      }
    })
  }, [shouldLoad, id, pageUrl, title])

  return (
    <CommentsWrapper ref={containerRef}>
      <style>
        {`
          #disqus_thread a {
            color: #fff;
          }
        `}
      </style>
      {shouldLoad ? (
        <DiscussionEmbed shortname={disqusShortname} config={disqusConfig} />
      ) : (
        <ButtonFull
          type="button"
          label={t.album.showComments}
          onClick={() => setShouldLoad(true)}
        />
      )}
    </CommentsWrapper>
  )
}
