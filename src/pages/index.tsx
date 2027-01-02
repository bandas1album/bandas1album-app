import type { GetStaticProps } from 'next'
import type { GetAlbumsResponse } from '@/api/Albums/GetAlbums/types'
import { toLocale, useLocale } from '@/i18n'
import HomeTemplate from '@/templates/Home'
import { randomSeed } from '@/lib/homeShuffle'
import { fetchAlbumsFirstPage } from '@/lib/seo/serverAlbum'

export type HomePageProps = {
  initialPage: GetAlbumsResponse
  /** Sorteio da ordem dos álbuns; as próximas páginas usam o mesmo. */
  seed: number
}

export default function Home(props: HomePageProps) {
  // Trocar de idioma é outra lista: a key descarta a anterior.
  return <HomeTemplate key={useLocale()} {...props} />
}

export const getHomeProps = async (locale?: string) => {
  try {
    const seed = randomSeed()
    const initialPage = await fetchAlbumsFirstPage(toLocale(locale), seed)

    return {
      props: { initialPage, seed },
      // A cada hora a versão é refeita com outro sorteio.
      revalidate: 3600
    }
  } catch (e) {
    // Não transformar blip da API em 404 da homepage (Google desindexa).
    console.error('[home isr]', e)
    throw e
  }
}

export const getStaticProps: GetStaticProps<HomePageProps> = ({ locale }) =>
  getHomeProps(locale)
