import { css } from 'styled-components'

/**
 * Lista que corre de ponta a ponta da tela, arrastada com o dedo. O primeiro
 * item começa alinhado à margem do site (32px).
 */
export const carousel = css`
  display: flex;
  gap: 16px;
  padding: 0 32px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scroll-padding: 0 32px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  > li {
    flex: none;
    scroll-snap-align: start;
  }
`
