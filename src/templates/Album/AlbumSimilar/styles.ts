import Link from 'next/link'
import styled from 'styled-components'
import { carousel } from '@/styles/carousel'

export const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 32px 0 0;
`

export const Title = styled.h3`
  margin: 0;
  padding: 0 32px;
  font-size: 18px;
  font-weight: 600;
`

/* São seis álbuns: carrossel no celular, uma fileira no desktop. */
export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 767px) {
    ${carousel}

    > li {
      width: 160px;
    }
  }

  @media (min-width: 768px) {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 8px;
    max-width: 1280px;
    padding: 0 32px;
  }
`

export const Cover = styled.div`
  aspect-ratio: 1/1;
`

/** No desktop estes dados aparecem ao passar o mouse na capa. */
export const Caption = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 8px 0;
  font-size: 14px;
  color: inherit;
  text-decoration: none;

  strong,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-weight: 600;
  }

  span {
    opacity: 0.75;
  }

  @media (min-width: 768px) {
    display: none;
  }
`
