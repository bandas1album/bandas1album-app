import { useMessages } from '@/i18n'
import { AlbumContentTitle, AlbumDescriptionContainer } from './style'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

type AlbumDescriptionProps = {
  title: string
  description: string
}

const AlbumDescription = ({ title, description }: AlbumDescriptionProps) => {
  const t = useMessages()
  const safeHtml = sanitizeHtml(description)

  if (!safeHtml) return null

  return (
    <AlbumDescriptionContainer>
      <AlbumContentTitle>{t.album.description(title)}</AlbumContentTitle>
      <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </AlbumDescriptionContainer>
  )
}

export default AlbumDescription
