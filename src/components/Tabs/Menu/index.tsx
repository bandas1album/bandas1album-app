import {
  MenuAction,
  MenuFooter,
  MenuList,
  MenuNav,
  MenuSocial,
  MenuTitle,
  Submenu
} from './styles'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import {
  ChevronDownCircle,
  PersonCircle,
  Shuffle
} from '@styled-icons/ionicons-outline'
import { CardMenu } from '@/components/CardMenu'
import { useGetMenu } from '@/api/Menu/GetMenu'
import { handleScroll } from '@/utils/handleScroll'
import { Instagram, Spotify, Tiktok, Youtube } from '@styled-icons/fa-brands'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { getRandomAlbumSlug } from '@/api/Albums/GetRandomAlbum'
import { gaEvent } from '@/lib/gtag'
import { Heart } from '@styled-icons/ionicons-solid'

export default function TabsMenu({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { token } = useAuth()
  const { open: openAuth } = useAuthUI()
  // Cada lista só é buscada quando a pessoa abre a seção pela primeira vez.
  const [opened, setOpened] = useState<Record<string, boolean>>({})
  const [random, setRandom] = useState<'idle' | 'loading' | 'error'>('idle')

  const markOpened = (type: string, isOpen: boolean) => {
    if (isOpen) setOpened((prev) => ({ ...prev, [type]: true }))
  }

  const goToRandomAlbum = async () => {
    setRandom('loading')
    try {
      const slug = await getRandomAlbumSlug(router.query.slug)
      gaEvent('random_album', { album_slug: slug })
      await router.push(`/album/${slug}`)
      setRandom('idle')
      onClose()
    } catch {
      setRandom('error')
    }
  }

  const {
    data: albums,
    isFetching: albumsIsLoading,
    fetchNextPage: getAlbumsNextPage
  } = useGetMenu('album', !!opened.album)
  const {
    data: genres,
    isFetching: genresIsLoading,
    fetchNextPage: getGenresNextPage
  } = useGetMenu('genre', !!opened.genre)
  const {
    data: countries,
    isFetching: countriesIsLoading,
    fetchNextPage: getCountriesNextPage
  } = useGetMenu('country', !!opened.country)
  const {
    data: years,
    isFetching: yearsIsLoading,
    fetchNextPage: getYearsNextPage
  } = useGetMenu('released', !!opened.released)

  const year = new Date().getFullYear()

  return (
    <MenuNav>
      <MenuList>
        <details
          name="menu"
          onToggle={(e) => markOpened('album', e.currentTarget.open)}
        >
          <MenuTitle>
            <span>Álbuns</span>
            <ChevronDownCircle />
          </MenuTitle>

          <Submenu
            $loading={albumsIsLoading}
            onScroll={(e) => handleScroll(e.target, () => getAlbumsNextPage())}
          >
            {albums?.pages?.map((page) =>
              page.data
                ?.filter((album) => album.slug)
                .map((album) => (
                  <li key={album.slug}>
                    <Link prefetch={false} href={`/album/${album.slug}`}>
                      <CardMenu
                        image={album.cover || ''}
                        title={album.title || ''}
                        subtitle={album?.artist || ''}
                      />
                    </Link>
                  </li>
                ))
            )}
          </Submenu>
        </details>

        <details
          name="menu"
          onToggle={(e) => markOpened('genre', e.currentTarget.open)}
        >
          <MenuTitle>
            <span>Gêneros</span>
            <ChevronDownCircle />
          </MenuTitle>

          <Submenu
            $loading={genresIsLoading}
            onScroll={(e) => handleScroll(e.target, () => getGenresNextPage())}
          >
            {genres?.pages.map((page) =>
              page.data?.map((genre) => (
                <li key={genre.slug}>
                  <Link href={`/genre/${genre.slug}`}>
                    <CardMenu title={genre.title || ''} />
                  </Link>
                </li>
              ))
            )}
          </Submenu>
        </details>

        <details
          name="menu"
          onToggle={(e) => markOpened('country', e.currentTarget.open)}
        >
          <MenuTitle>
            <span>País de lançamento</span>
            <ChevronDownCircle />
          </MenuTitle>

          <Submenu
            $loading={countriesIsLoading}
            onScroll={(e) =>
              handleScroll(e.target, () => getCountriesNextPage())
            }
          >
            {countries?.pages.map((page) =>
              page.data?.map((country) => (
                <li key={country.slug}>
                  <Link href={`/country/${country.slug}`}>
                    <CardMenu title={country?.title || ''} />
                  </Link>
                </li>
              ))
            )}
          </Submenu>
        </details>

        <details
          name="menu"
          onToggle={(e) => markOpened('released', e.currentTarget.open)}
        >
          <MenuTitle>
            <span>Ano de lançamento</span>
            <ChevronDownCircle />
          </MenuTitle>

          <Submenu
            $loading={yearsIsLoading}
            onScroll={(e) => handleScroll(e.target, () => getYearsNextPage())}
          >
            {years?.pages.map((page) =>
              page.data?.map((year) => (
                <li key={year.slug}>
                  <Link href={`/year/${year.slug}`}>
                    <CardMenu title={year?.title || ''} />
                  </Link>
                </li>
              ))
            )}
          </Submenu>
        </details>

        <MenuAction
          type="button"
          disabled={random === 'loading'}
          onClick={goToRandomAlbum}
        >
          <span aria-live="polite">
            {random === 'error' ? 'Tentar de novo' : 'Álbum aleatório'}
          </span>
          <Shuffle aria-hidden="true" />
        </MenuAction>

        <MenuAction
          type="button"
          onClick={() => {
            onClose()
            openAuth()
          }}
        >
          <span>{token ? 'Minha conta' : 'Entrar'}</span>
          <PersonCircle aria-hidden="true" />
        </MenuAction>
      </MenuList>

      <MenuSocial>
        <li>
          <a
            href="https://instagram.com/bandas1album"
            target="_blank"
            rel="noopener noreferrer"
            title="Instagram"
          >
            <Instagram />
          </a>
        </li>
        <li>
          <a
            href="https://tiktok.com/@bandas1album"
            target="_blank"
            rel="noopener noreferrer"
            title="TikTok"
          >
            <Tiktok />
          </a>
        </li>
        <li>
          <a
            href="https://www.youtube.com/@bandas1album"
            target="_blank"
            rel="noopener noreferrer"
            title="YouTube"
          >
            <Youtube />
          </a>
        </li>
        <li>
          <a
            href="https://open.spotify.com/user/ryyq8vjpuf4vgfgll9zoecplr?si=09LFT22HQaaRIgfIkIatEw"
            target="_blank"
            rel="noopener noreferrer"
            title="Spotify"
          >
            <Spotify />
          </a>
        </li>
        <li>
          <a
            href="https://livepix.gg/bandas1album"
            target="_blank"
            rel="noopener noreferrer"
            title="Apoie o projeto com Livepix"
          >
            <Heart />
          </a>
        </li>
      </MenuSocial>

      <MenuFooter>
        <Link href="/sobre/privacidade">Privacidade</Link>
        <strong>Bandas 1 Álbum © 2021-{year}</strong>
      </MenuFooter>
    </MenuNav>
  )
}
