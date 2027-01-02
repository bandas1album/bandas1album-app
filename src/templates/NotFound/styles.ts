import Link from 'next/link'
import styled, { css } from 'styled-components'
import { Button } from '@/styles/resets'

export const Wrapper = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  /* Embaixo, o espaço da tab bar. */
  padding: 32px 32px 136px;
  text-align: center;

  p {
    max-width: 360px;
    margin: 0;
    line-height: 1.6;
  }
`

export const Code = styled.strong`
  font-size: 96px;
  line-height: 1;
  color: var(--color-primary-400);
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
`

const pill = css`
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 24px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  color: var(--color-light);
  background-color: var(--color-primary-400);

  &:hover {
    background-color: var(--color-primary-300);
  }

  &:disabled {
    opacity: 0.5;
  }
`

export const HomeLink = styled(Link)`
  ${pill}
`

export const RandomButton = styled(Button)`
  ${pill}
`
