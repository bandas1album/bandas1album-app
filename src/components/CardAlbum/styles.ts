import Link from 'next/link'
import styled from 'styled-components'
import { Button } from '@/styles/resets'

/** Só telas com mouse: no toque, a capa apenas abre o álbum. */
const MOUSE = '@media (hover: hover) and (pointer: fine)'

export const CardWrapper = styled.div`
  position: relative;
  height: 100%;
`

export const Card = styled.article`
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  background-color: var(--color-primary-700);

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: block;
    background-color: transparent;
    transition: 0.2s background-color ease;
  }

  &:hover::after,
  ${CardWrapper}[data-active] &::after {
    background-color: rgba(0, 0, 0, 0.25);
  }
`

export const CardLink = styled(Link)`
  text-decoration: none;
`

export const CardImage = styled.figure`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1/1;
  margin: 0;
  overflow: hidden;

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`

export const CardTitle = styled.figcaption`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  text-align: center;
  text-decoration: none;
  color: var(--color-light);

  strong {
    font-size: 1rem;
  }

  span {
    font-size: 0.75rem;
  }
`

/*
 * Sobe por dentro da capa, sem ocupar espaço: os outros álbuns não se mexem.
 * No toque, só aparece no álbum que está no player.
 */
export const CardInfo = styled.div`
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  display: none;
  flex-direction: column;
  gap: 2px;
  padding: 48px 64px 12px 12px;
  color: var(--color-light);
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.85) 60%);

  ${MOUSE} {
    display: flex;
    opacity: 0;
    transform: translateY(24px);
    transition: 0.25s ease;
    transition-property: opacity, transform;

    ${CardWrapper}:hover &, ${CardWrapper}:focus-within & {
      opacity: 1;
      transform: none;
    }
  }

  ${CardWrapper}[data-active] & {
    display: flex;
    opacity: 1;
    transform: none;
  }

  strong,
  span {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    font-size: 0.75rem;
    line-height: 1.3;
  }

  strong {
    font-size: 0.875rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

/** Progresso da faixa, na borda de baixo do álbum que está no player. */
export const CardProgress = styled.div`
  position: absolute;
  inset: auto 0 0;
  z-index: 2;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.5);

  span {
    display: block;
    height: 100%;
    background-color: var(--color-warning-500);
    transform-origin: left;
  }
`

/* Irmão do link, e não filho: o resto da capa continua abrindo o álbum. */
export const CardPlay = styled(Button)`
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 2;
  display: none;
  align-items: center;
  justify-content: center;
  width: clamp(36px, 28%, 48px);
  aspect-ratio: 1/1;
  padding: 0;
  border-radius: 50%;
  color: var(--color-primary-500);
  background-color: var(--color-light);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  transition: 0.2s ease;

  svg {
    width: 50%;
  }

  ${MOUSE} {
    display: flex;
    opacity: 0;
    transform: translateY(8px);
    transition-property: opacity, transform;

    ${CardWrapper}:hover &, ${CardWrapper}:focus-within & {
      opacity: 1;
      transform: none;
    }

    ${CardWrapper} &&:hover {
      transform: scale(1.06);
    }
  }

  ${CardWrapper}[data-active] & {
    display: flex;
    opacity: 1;
    transform: none;
  }

  &:focus-visible {
    outline: 2px solid var(--color-light);
    outline-offset: 2px;
  }
`
