import { styled } from 'styled-components'

export const CoverFrame = styled.figure<{ $bg: string }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1/1;
  max-height: 480px;
  margin: 0;
  overflow: hidden;

  &::before {
    content: '';
    display: block;
    position: absolute;
    z-index: 0;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: url(${(props) => props.$bg});
    background-repeat: no-repeat;
    background-size: cover;
    filter: blur(20px);
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    display: block;
    background-color: rgba(0, 0, 0, 0.25);
    pointer-events: none;
  }
`

export const CoverImageWrap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
`
