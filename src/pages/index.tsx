import type { GetStaticProps } from 'next'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import { toLocale } from '@/i18n'
import HomeTemplate from '@/templates/Home'
import { fetchAlbumsFirstPage } from '@/lib/seo/serverAlbum'

export type HomePageProps = {
  initialPage: GetAlbumsResponse
}

export default function Home({ initialPage }: HomePageProps) {
  return <HomeTemplate initialPage={initialPage} />
}

export const getStaticProps: GetStaticProps<HomePageProps> = async ({
  locale
}) => {
  try {
    const initialPage = await fetchAlbumsFirstPage(toLocale(locale))

    return {
      props: { initialPage },
      revalidate: 3600
    }
  } catch (e) {
    // Não transformar blip da API em 404 da homepage (Google desindexa).
    console.error('[home isr]', e)
    throw e
  }
}
