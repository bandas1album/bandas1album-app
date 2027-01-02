import { styled } from 'styled-components'

export const Card = styled.article`
  display: flex;
  align-items: center;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s background-color ease, 0.2s box-shadow ease;
  gap: 0 12px;

  &:has(img):hover {
    background-color: var(--color-primary-700);
    box-shadow: 0 0 0 4px var(--color-primary-700);
  }

  &:hover .card-title {
    text-decoration: underline;
  }
`

export const CardImage = styled.figure`
  position: relative;
  display: block;
  width: 48px;
  height: 48px;
  margin: 0;
  overflow: hidden;
`

export const CardTitle = styled.strong`
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  line-height: 120%;
`

export const CardSubtitle = styled.span`
  display: block;
  font-size: 14px;
  font-weight: 400;
  margin: 0;
  line-height: 120%;
  opacity: 0.5;
`
