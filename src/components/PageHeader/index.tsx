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
  HeaderToggle
} from './styles'
import { gaEvent } from '@/lib/gtag'
import type { InsightsScope } from '@/api/Insights/GetInsights'
import LanguageSwitch from './LanguageSwitch'
import Insights from './Insights'

export default function PageHeader({
  children,
  hideBack,
  image,
  imageAlt,
  insights,
  languagePath
}: {
  children: React.ReactNode
  hideBack?: boolean
  image?: string | null
  imageAlt?: string
  /** Página com números do acervo: o título abre um painel com eles. */
  insights?: InsightsScope
  /** Destino da troca de idioma; sem isto, a própria página. */
  languagePath?: string
}) {
  const t = useMessages()
  const panelId = useId()
  const [opened, setOpened] = useState(false)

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
      <LanguageSwitch path={languagePath} />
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
