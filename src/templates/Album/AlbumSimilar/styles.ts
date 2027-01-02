import styled from 'styled-components'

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

/* São seis álbuns: duas fileiras de três no celular, uma só no desktop. */
export const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 0;
  padding: 0 32px;
  list-style: none;

  @media (min-width: 768px) {
    grid-template-columns: repeat(6, 1fr);
    max-width: 1280px;
  }

  li {
    aspect-ratio: 1/1;
  }
`
