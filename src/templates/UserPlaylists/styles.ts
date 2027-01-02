import styled from 'styled-components'
import { Button } from '@/styles/resets'

export const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  /* Embaixo, espaço para a barra e o miniplayer. */
  padding: 32px 16px 216px;

  /* O fundo da página é da cor padrão do campo. */
  > form input {
    background-color: var(--color-primary-700);
  }
`

export const Card = styled.article`
  border-radius: 16px;
  background-color: var(--color-primary-700);
  color: var(--color-light);
`

export const CardHeader = styled.header`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;

  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 16px;
  }
`

export const PlayButton = styled(Button)`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--color-primary-400);
  color: var(--color-light);

  &:disabled {
    opacity: 0.4;
  }
`

export const Toggle = styled(Button)`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  text-align: left;
  color: inherit;

  strong {
    flex: 1;
    overflow: hidden;
    font-size: 16px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    flex: none;
    font-size: 12px;
    color: var(--color-primary-200);
  }

  svg {
    flex: none;
    transition: transform 0.2s ease;
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 16px 16px;
`

export const Tracks = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border-radius: 8px;

    &[data-active='true'] {
      background-color: var(--color-primary-500);
    }
  }
`

export const TrackButton = styled(Button)`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  min-width: 0;
  text-align: left;
  color: inherit;
`

export const Cover = styled.span`
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: 4px;
  background-color: var(--color-primary-900);

  img {
    position: absolute;
    inset: 0;
    object-fit: cover;
    opacity: 0.6;
  }

  svg {
    position: relative;
  }
`

export const TrackText = styled.span`
  min-width: 0;

  strong,
  span {
    display: block;
    overflow: hidden;
    line-height: 1.4;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 14px;
    font-weight: 600;
  }

  span {
    font-size: 12px;
    color: var(--color-primary-200);
  }
`

export const TrackActions = styled.div`
  display: flex;
  flex: none;

  button {
    width: 32px;
  }
`

export const CardActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`
