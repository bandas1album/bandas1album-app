import { css } from 'styled-components'

/** Lista que corre de ponta a ponta da tela, arrastada com o dedo. */
export const carousel = css`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  > li {
    flex: none;
    scroll-snap-align: start;
  }
`
