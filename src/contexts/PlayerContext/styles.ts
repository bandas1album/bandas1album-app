import Link from 'next/link'
import { css, styled, createGlobalStyle } from 'styled-components'
import { Button } from '@/styles/resets'

export const PlayerChromeReset = createGlobalStyle`
  .album-persistent-player {
    .plyr,
    .plyr__video-wrapper,
    .plyr__poster {
      width: 100% !important;
      height: 100% !important;
      background: transparent !important;
    }

    .plyr {
      --plyr-video-background: transparent;
    }

    .plyr__controls,
    .plyr__control,
    .plyr__control--overlaid,
    .plyr__poster,
    .plyr__captions,
    .plyr__menu,
    .plyr__tooltip,
    .plyr__progress,
    .plyr__volume,
    .plyr__time {
      display: none !important;
    }

    .plyr,
    .plyr__video-wrapper,
    .plyr iframe {
      pointer-events: none !important;
    }

    .plyr__video-embed,
    .plyr__video-embed iframe {
      width: 100% !important;
      height: 100% !important;
    }

    .plyr__video-embed {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
  }
`

type PlayerShellProps = {
  $visible: boolean
  $mode: 'pip' | 'cover'
  $top: number
  $left: number
  $width: number
  $height: number
}

/*
 * "cover": o vídeo fica sobre a capa, na página do álbum.
 * "pip": faixa encaixada no topo da tab bar, atrás do logo (z-index menor).
 */
export const PlayerShell = styled.div.attrs<PlayerShellProps>(
  ({ $mode, $top, $left, $width, $height }) => ({
    style:
      $mode === 'cover'
        ? { top: $top, left: $left, width: $width, height: $height }
        : undefined
  })
)<PlayerShellProps>`
  position: fixed;
  z-index: 1;
  overflow: hidden;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: none;
  transition: opacity 0.2s ease;

  ${({ $mode, $visible }) =>
    $mode === 'pip' &&
    css`
      bottom: calc(96px + var(--keyboard-offset, 0px));
      left: 0;
      right: 0;
      z-index: 4;
      display: ${$visible ? 'flex' : 'none'};
      align-items: flex-start;
      width: calc(100% - 32px);
      max-width: 768px;
      height: 104px;
      margin: 0 auto;
      padding: 8px;
      border-radius: 16px 16px 0 0;
      background: var(--color-primary-900);
      color: var(--color-light);
      pointer-events: auto;

      /* A busca e o menu abrem no mesmo lugar; a música continua. */
      html[data-tab-open] & {
        opacity: 0;
        pointer-events: none;
      }

      @media (min-width: 720px) {
        align-items: center;
        height: 64px;
        padding: 8px 16px 8px 8px;
      }
    `}
`

export const PlayerVideo = styled.div<{ $mode: 'pip' | 'cover' }>`
  position: relative;
  flex: none;
  overflow: hidden;
  background: #000;

  ${({ $mode }) =>
    $mode === 'pip'
      ? css`
          width: 48px;
          height: 48px;
          border-radius: 8px;
        `
      : css`
          width: 100%;
          height: 100%;
        `}
`

export const MiniText = styled(Link)`
  flex: 1;
  min-width: 0;
  padding: 4px 12px;
  color: var(--color-light);
  text-decoration: none;

  strong,
  > span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 14px;
    font-weight: 600;
  }

  > span {
    margin-top: 2px;
    font-size: 12px;
    color: var(--color-primary-200);
  }

  &:hover strong {
    text-decoration: underline;
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  /* O logo passa no meio da faixa: o texto fica só do lado esquerdo. */
  @media (min-width: 720px) {
    flex: none;
    width: calc(50% - 48px - 68px);
  }
`

export const MiniClock = styled.small`
  margin-left: 8px;
  font-size: inherit;
  font-variant-numeric: tabular-nums;
`

export const MiniControls = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  height: 48px;
  margin-left: auto;

  @media (min-width: 720px) {
    gap: 12px;
  }
`

export const MiniButton = styled(Button)<{
  $main?: boolean
  $wideOnly?: boolean
}>`
  display: ${({ $wideOnly }) => ($wideOnly ? 'none' : 'inline-flex')};
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: var(--color-light);
  background-color: ${({ $main }) =>
    $main ? 'var(--color-primary-400)' : 'transparent'};

  &:disabled {
    opacity: 0.4;
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  @media (min-width: 720px) {
    display: inline-flex;
  }
`

export const MiniProgress = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;

  span {
    display: block;
    height: 100%;
    background: var(--color-warning-500);
    transform-origin: left;
  }
`
