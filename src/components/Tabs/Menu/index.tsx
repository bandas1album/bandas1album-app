import { useMessages } from '@/i18n'
import {
  MenuFooter,
  MenuList,
  MenuNav,
  MenuShortcut,
  MenuShortcuts,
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
import FacetSection from './FacetSection'
import { CardMenu } from '@/components/CardMenu'
import { useGetMenu } from '@/api/Menu/GetMenu'
import { handleScroll } from '@/utils/handleScroll'
import { Instagram, Spotify, Tiktok, Youtube } from '@styled-icons/fa-brands'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { getRandomAlbumSlug } from '@/api/Albums/GetRandomAlbum'
import { gaEvent } from '@/lib/gtag'
import { Heart } from '@styled-icons/ionicons-solid'

type TabsMenuProps = {
  onClose: () => void
}

export default function TabsMenu({ onClose }: TabsMenuProps) {
  const t = useMessages()
  const router = useRouter()
  const { token } = useAuth()
  const { open: openAuth } = useAuthUI()
  // A lista de álbuns só é buscada quando a pessoa abre a seção.
  const [albumsOpened, setAlbumsOpened] = useState(false)
  const [random, setRandom] = useState<'idle' | 'loading' | 'error'>('idle')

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
  } = useGetMenu('album', albumsOpened)
  const year = new Date().getFullYear()

  return (
    <MenuNav>
      <MenuShortcuts>
        <MenuShortcut
          type="button"
          disabled={random === 'loading'}
          onClick={goToRandomAlbum}
        >
          <Shuffle aria-hidden="true" />
          <span aria-live="polite">
            {random === 'error' ? t.common.retry : t.menu.random}
          </span>
        </MenuShortcut>

        <MenuShortcut
          type="button"
          onClick={() => {
            onClose()
            openAuth()
          }}
        >
          <span>{token ? t.menu.account : t.common.signIn}</span>
          <PersonCircle aria-hidden="true" />
        </MenuShortcut>
      </MenuShortcuts>

      <MenuList>
        <details
          name="menu"
          onToggle={(e) => {
            if (e.currentTarget.open) setAlbumsOpened(true)
          }}
        >
          <MenuTitle>
            <span>{t.menu.albums}</span>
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

        <FacetSection type="genre" title={t.menu.genres} />
        <FacetSection type="country" title={t.menu.countries} />
        <FacetSection type="released" title={t.menu.decades} />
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
            title={t.menu.support}
          >
            <Heart />
          </a>
        </li>
      </MenuSocial>

      <MenuFooter>
        <div>
          <small>
            <span>{t.siteName} </span>© 2021-{year}
          </small>
          <Link href="/changelog">{t.changelog.title}</Link>
        </div>
        <Link href="/about/privacy">{t.common.privacy}</Link>
      </MenuFooter>
    </MenuNav>
  )
}
