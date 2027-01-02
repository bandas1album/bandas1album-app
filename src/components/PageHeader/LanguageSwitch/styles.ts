import styled from 'styled-components'
import { Button } from '@/styles/resets'

export const Wrapper = styled.div`
  position: relative;
  flex: none;
`

/* Mesmo círculo do botão de voltar, do outro lado da navbar. */
export const Toggle = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--color-primary-500);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-light);
`

export const Languages = styled.ul`
  position: absolute;
  z-index: 5;
  top: 48px;
  right: 0;
  margin: 0;
  padding: 8px;
  list-style: none;
  text-align: left;
  border-radius: 16px;
  background-color: var(--color-primary-700);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);

  a {
    display: block;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-light);
    text-decoration: none;

    &:hover,
    &[aria-current] {
      background-color: var(--color-primary-500);
    }
  }
`
