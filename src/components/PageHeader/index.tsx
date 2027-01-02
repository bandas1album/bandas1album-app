import { useMessages } from '@/i18n'
import React, { useId, useState } from 'react'
import { ChevronDown } from '@styled-icons/ionicons-solid'
import ButtonBack from '../Buttons/ButtonBack'
import {
  Header,
  HeaderActions,
  HeaderImage,
  HeaderPanel,
  HeaderTitle,
  HeaderToggle,
  PlaylistLink,
  Playlists
} from './styles'
import { ListingPagePlaylists } from '@/api/Albums/GetAlbums/types'
import { Spotify, Youtube } from '@styled-icons/fa-brands'
import { safeExternalUrl } from '@/utils/safeExternalUrl'
import { gaEvent } from '@/lib/gtag'
import type { InsightsScope } from '@/api/Insights/GetInsights'
import Insights from './Insights'

export default function PageHeader({
  children,
  hideBack,
  playlists,
  image,
  imageAlt,
  insights
}: {
  children: React.ReactNode
  hideBack?: boolean
  playlists?: ListingPagePlaylists
  image?: string | null
  imageAlt?: string
  /** Página com números do acervo: o título abre um painel com eles. */
  insights?: InsightsScope
}) {
  const t = useMessages()
  const panelId = useId()
  const [opened, setOpened] = useState(false)
  const spotify = safeExternalUrl(playlists?.spotify)
  const youtube = safeExternalUrl(playlists?.youtube)

  const title = (
    <>
      {image ? (
        <HeaderImage src={image} alt={imageAlt || ''} width={40} height={40} />
      ) : null}
      <span>{children}</span>
    </>
  )

  const header = (
    <Header>
      <HeaderActions>
        <ButtonBack disabled={hideBack || false}></ButtonBack>
      </HeaderActions>
      <HeaderTitle>
        {insights ? (
          <HeaderToggle
            type="button"
            title={opened ? t.header.closeNumbers : t.header.openNumbers}
            aria-expanded={opened}
            aria-controls={panelId}
            onClick={() => {
              if (!opened) gaEvent('open_panel', { panel: 'insights' })
              setOpened(!opened)
            }}
          >
            {title}
            <ChevronDown aria-hidden="true" size={16} />
          </HeaderToggle>
        ) : (
          title
        )}
      </HeaderTitle>
      <Playlists aria-label="Playlists">
        <PlaylistLink
          href={
            spotify ||
            'https://open.spotify.com/playlist/5kJipc06T3cpu4nHSyt3J3?si=16a5d3ec3c13436a'
          }
          target="_blank"
          rel="noopener noreferrer"
          title={t.header.spotifyPlaylist}
        >
          <Spotify />
        </PlaylistLink>
        {youtube ? (
          <PlaylistLink
            href={youtube}
            target="_blank"
            rel="noopener noreferrer"
            title={t.header.youtubePlaylist}
          >
            <Youtube />
          </PlaylistLink>
        ) : null}
      </Playlists>
    </Header>
  )

  if (!insights) return header

  return (
    <>
      {header}
      <HeaderPanel id={panelId} $opened={opened} inert={!opened}>
        <div>
          <Insights scope={insights} opened={opened} />
        </div>
      </HeaderPanel>
    </>
  )
}
