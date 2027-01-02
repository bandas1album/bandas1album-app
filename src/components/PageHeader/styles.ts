import styled from 'styled-components'
import { Button } from '@/styles/resets'

export const Header = styled.header`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  height: 64px;
  padding: 0 32px;
  background-color: var(--color-primary-400);
  text-align: center;
`

export const HeaderActions = styled.div`
  width: 32px;
  height: 32px;
`

export const HeaderTitle = styled.h1`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  font-size: 14px;

  @media (min-width: 768px) {
    font-size: 18px;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`

export const HeaderToggle = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
  min-height: 40px;
  padding: 0 8px;
  font: inherit;
  color: inherit;

  svg {
    flex: none;
    transition: 0.2s transform ease;
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }

  &:focus-visible {
    outline-offset: -2px;
  }
`

/* Desce colado na navbar e empurra a lista, um tom abaixo da navbar. */
export const HeaderPanel = styled.div<{ $opened: boolean }>`
  display: grid;
  flex: none;
  grid-template-rows: ${({ $opened }) => ($opened ? '1fr' : '0fr')};
  background-color: color-mix(
    in srgb,
    var(--color-primary-400),
    var(--color-primary-500)
  );
  transition: 0.25s grid-template-rows ease;

  > div {
    min-height: 0;
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

export const HeaderImage = styled.img`
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--color-primary-500, rgba(0, 0, 0, 0.15));
`

export const Playlists = styled.nav`
  display: flex;
  gap: 8px;
  min-width: 32px;
`

export const PlaylistLink = styled.a`
  color: var(--color-light);

  &:hover,
  &:focus-visible {
    opacity: 0.8;
  }

  svg {
    width: 32px;
    height: 32px;
  }
`
