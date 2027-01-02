import Image from 'next/image'
import { CoverFrame, CoverImageWrap } from './styles'

type AlbumCoverProps = {
  image: string | undefined
  title: string | undefined
}

export default function AlbumCover({ image, title }: AlbumCoverProps) {
  return (
    <CoverFrame $bg={image || ''}>
      <CoverImageWrap>
        <Image
          src={image || ''}
          alt={title || ''}
          fill
          sizes="(max-width: 768px) 100vw, 428px"
          style={{ objectFit: 'contain' }}
          preload
          fetchPriority="high"
        />
      </CoverImageWrap>
    </CoverFrame>
  )
}
