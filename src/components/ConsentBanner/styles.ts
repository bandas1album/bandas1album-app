import styled from 'styled-components'
import { Button } from '@/styles/resets'

export const Banner = styled.section`
  position: absolute;
  bottom: 144px;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  width: calc(100% - 32px);
  max-width: 768px;
  margin: 0 auto;
  padding: 16px 24px;
  border-radius: 16px;
  background-color: var(--color-primary-700);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.25);
  color: var(--color-light);

  html[data-miniplayer] & {
    bottom: 216px;
  }

  p {
    flex: 1 1 280px;
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  a {
    color: inherit;
  }
`

export const Actions = styled.div`
  display: flex;
  flex: 1 0 auto;
  justify-content: flex-end;
  gap: 8px;
`

export const Choice = styled(Button)`
  height: 40px;
  padding: 0 24px;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-light);
  background-color: var(--color-primary-400);

  &:hover {
    background-color: var(--color-primary-300);
  }
`
