import styled from 'styled-components'
import { Button, Input as InputReset } from '@/styles/resets'

/** No celular sobe do rodapé, como o menu; no computador, centralizado. */
export const Dialog = styled.dialog`
  width: calc(100% - 32px);
  max-width: 400px;
  max-height: 70dvh;
  margin: auto auto 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 16px 16px 0 0;
  background-color: var(--color-primary-700);
  color: var(--color-light);

  &::backdrop {
    background-color: rgba(0, 0, 0, 0.5);
  }

  @media (min-width: 720px) {
    margin: auto;
    border-radius: 16px;
  }
`

export const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 70dvh;
  padding: 24px;
`

export const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  div {
    min-width: 0;
  }

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }

  p {
    margin: 4px 0 0;
    overflow: hidden;
    font-size: 14px;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-primary-200);
  }
`

export const IconButton = styled(Button)`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: var(--color-light);

  &:disabled {
    opacity: 0.3;
  }

  &:focus-visible {
    outline-offset: -2px;
  }
`

export const Form = styled.form`
  display: flex;
  gap: 8px;
`

export const Input = styled(InputReset)`
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0 16px;
  border-radius: 20px;
  background-color: var(--color-primary-500);
  font: inherit;
  /* Abaixo de 16px o iPhone aproxima a tela ao focar. */
  font-size: 16px;
  color: var(--color-light);

  &::placeholder {
    color: var(--color-light);
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
  }
`

export const Submit = styled(Button)`
  flex: none;
  height: 40px;
  padding: 0 20px;
  border-radius: 20px;
  background-color: var(--color-primary-400);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-light);

  &:disabled {
    opacity: 0.5;
  }
`

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
`

export const Option = styled(Button)`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  padding: 8px 16px;
  border-radius: 24px;
  background-color: var(--color-primary-500);
  text-align: left;
  color: var(--color-light);

  strong {
    flex: 1;
    overflow: hidden;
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
  }

  &[aria-pressed='true'] {
    background-color: var(--color-primary-400);
  }

  &:focus-visible {
    outline-offset: -2px;
  }
`

export const Notice = styled.p`
  margin: 0;
  font-size: 14px;
  color: var(--color-primary-100);
`
