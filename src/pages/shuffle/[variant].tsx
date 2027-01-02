import type { GetStaticPaths, GetStaticProps } from 'next'
import { HOME_VARIANTS } from '@/lib/homeShuffle'
import Home, { getHomeProps, type HomePageProps } from '..'

export default Home

export const getStaticPaths: GetStaticPaths = () => ({
  paths: Array.from({ length: HOME_VARIANTS }, (_, variant) => ({
    params: { variant: String(variant) }
  })),
  fallback: 'blocking'
})

export const getStaticProps: GetStaticProps<HomePageProps> = async ({
  locale,
  params
}) => {
  const variant = Number(params?.variant)
  if (!Number.isInteger(variant) || variant < 0 || variant >= HOME_VARIANTS) {
    return { notFound: true }
  }
  return getHomeProps(locale)
}
