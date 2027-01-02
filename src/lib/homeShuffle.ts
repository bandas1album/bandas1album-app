/**
 * A home muda de ordem a cada visita sem perder o cache: existem várias versões
 * prontas dela, cada uma com um sorteio, e o proxy entrega uma por vez.
 */
export const HOME_VARIANTS = 12

export const randomSeed = () => 1 + Math.floor(Math.random() * 1e9)
