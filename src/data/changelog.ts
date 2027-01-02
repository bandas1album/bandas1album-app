import type { Locale } from '@/i18n'

type Text = Record<Locale, string>
const text = (pt: string, en: string, es: string): Text => ({ pt, en, es })

export type Release = {
  version: string
  /** AAAA-MM-DD */
  date: string
  title: Text
  added?: Text[]
  improved?: Text[]
  fixed?: Text[]
}

/**
 * Da mais nova para a mais antiga. Até a 3.4.0, só 2.0.0, 2.0.4, 2.0.5 e 2.0.15
 * são números da época; os outros foram dados depois, pelo histórico. A primeira tem de ser a versão do
 * `package.json` (há um teste): ao lançar, mude os dois juntos.
 */
export const changelog: Release[] = [
  {
    version: '4.2.4',
    date: '2027-01-02',
    title: text(
      'Contagem regressiva no player',
      'Countdown in the player',
      'Cuenta regresiva en el reproductor'
    ),
    improved: [
      text(
        'O player agora mostra só quanto falta para a faixa acabar.',
        'The player now shows only how much is left of the track.',
        'El reproductor ahora muestra solo cuánto falta para que termine la pista.'
      )
    ]
  },
  {
    version: '4.2.3',
    date: '2027-01-02',
    title: text(
      'Carrosséis alinhados',
      'Aligned carousels',
      'Carruseles alineados'
    ),
    fixed: [
      text(
        'No celular, os carrosséis de créditos e de álbuns parecidos agora começam alinhados à margem da página.',
        'On phones, the credits and similar albums carousels now start aligned with the page margin.',
        'En el celular, los carruseles de créditos y de álbumes similares ahora empiezan alineados al margen de la página.'
      )
    ]
  },
  {
    version: '4.2.2',
    date: '2027-01-02',
    title: text('Links de compra', 'Purchase links', 'Enlaces de compra'),
    improved: [
      text(
        'Os links de compra passaram por uma revisão geral: agora só levam à Amazon e ao Mercado Livre.',
        'Purchase links went through a full review: they now lead only to Amazon and Mercado Livre.',
        'Los enlaces de compra pasaron por una revisión general: ahora solo llevan a Amazon y Mercado Livre.'
      )
    ]
  },
  {
    version: '4.2.1',
    date: '2027-01-02',
    title: text(
      'Ajustes no celular',
      'Phone adjustments',
      'Ajustes en el celular'
    ),
    improved: [
      text(
        'Créditos e álbuns parecidos viram carrosséis de ponta a ponta da tela, com título, ano e gênero nos parecidos.',
        'Credits and similar albums are now edge-to-edge carousels, with title, year and genre on similar albums.',
        'Los créditos y los álbumes similares ahora son carruseles de borde a borde, con título, año y género en los similares.'
      ),
      text(
        'No player, o nome da faixa que não cabe na linha agora rola sozinho.',
        'In the player, track names that do not fit the line now scroll by themselves.',
        'En el reproductor, los nombres de canción que no caben en la línea ahora se desplazan solos.'
      )
    ],
    fixed: [
      text(
        'No player, arraste para a esquerda para avançar e para a direita para voltar.',
        'In the player, swipe left for the next track and right for the previous one.',
        'En el reproductor, desliza a la izquierda para avanzar y a la derecha para volver.'
      )
    ]
  },
  {
    version: '4.2.0',
    date: '2027-01-02',
    title: text(
      'Playlists e um player que não para',
      'Playlists and a player that keeps going',
      'Playlists y un reproductor que no se detiene'
    ),
    added: [
      text(
        'Playlists na sua conta: o + do player guarda a música, e dá para tocar, reordenar, renomear e apagar.',
        'Playlists in your account: the + in the player saves the song, and you can play, reorder, rename and delete them.',
        'Playlists en tu cuenta: el + del reproductor guarda la canción, y puedes reproducirlas, reordenarlas, renombrarlas y eliminarlas.'
      ),
      text(
        'Play em cada faixa dos álbuns com minutagem, mesmo quando o vídeo é um só.',
        'Play button on every track of albums with track times, even when there is a single video.',
        'Botón de reproducir en cada canción de los álbumes con duración, aunque haya un solo video.'
      ),
      text(
        'No celular, arraste o player para trocar de faixa e continue o álbum no Spotify ou no Deezer.',
        'On phones, swipe the player to change tracks and continue the album on Spotify or Deezer.',
        'En el celular, desliza el reproductor para cambiar de canción y continúa el álbum en Spotify o Deezer.'
      ),
      text(
        'O álbum que está tocando fica destacado nas listas, com o progresso da música.',
        'The album being played stands out in the lists, with the song progress.',
        'El álbum que suena se destaca en las listas, con el progreso de la canción.'
      ),
      text(
        'Esta página, com o histórico do projeto desde 2021.',
        'This page, with the project history since 2021.',
        'Esta página, con la historia del proyecto desde 2021.'
      )
    ],
    improved: [
      text(
        'As listas não mostram mais linhas incompletas enquanto há álbuns para carregar.',
        'Lists no longer show incomplete rows while there are albums left to load.',
        'Las listas ya no muestran filas incompletas mientras quedan álbumes por cargar.'
      ),
      text(
        'Gêneros repetidos levam a uma página só.',
        'Duplicated genres now lead to a single page.',
        'Los géneros repetidos llevan a una sola página.'
      )
    ],
    fixed: [
      text(
        'No celular, a música começa no primeiro toque.',
        'On phones, music starts on the first tap.',
        'En el celular, la música empieza al primer toque.'
      ),
      text(
        'Ao trocar de álbum, o anterior para na hora; antes o som antigo podia continuar.',
        'When you switch albums, the previous one stops right away; the old sound could keep playing before.',
        'Al cambiar de álbum, el anterior se detiene al instante; antes el sonido podía continuar.'
      )
    ]
  },
  {
    version: '4.1.0',
    date: '2027-01-02',
    title: text(
      'Comentários próprios e álbuns parecidos',
      'Our own comments and similar albums',
      'Comentarios propios y álbumes similares'
    ),
    added: [
      text(
        'Comentários do próprio site no lugar do Disqus, com respostas e votos.',
        'Our own comments instead of Disqus, with replies and votes.',
        'Comentarios propios en lugar de Disqus, con respuestas y votos.'
      ),
      text(
        'Álbuns parecidos na página de cada álbum e home sorteada a cada visita.',
        'Similar albums on every album page and a home page shuffled on each visit.',
        'Álbumes similares en cada página y una portada aleatoria en cada visita.'
      ),
      text(
        'Play direto da capa e detalhes ao passar o mouse.',
        'Play straight from the cover and see details on hover.',
        'Reproducir desde la portada y ver detalles al pasar el mouse.'
      )
    ],
    improved: [
      text(
        'Página de erro 404 traduzida e páginas de pessoas mais organizadas.',
        'Translated 404 page and tidier people pages.',
        'Página de error 404 traducida y páginas de personas más ordenadas.'
      )
    ]
  },
  {
    version: '4.0.0',
    date: '2027-01-02',
    title: text('Site em três idiomas', 'Three languages', 'Tres idiomas'),
    added: [
      text(
        'Inglês como idioma principal, português em /pt e espanhol em /es.',
        'English as the main language, Portuguese under /pt and Spanish under /es.',
        'Inglés como idioma principal, portugués en /pt y español en /es.'
      ),
      text(
        'Troca de idioma no topo de todas as páginas.',
        'Language switch at the top of every page.',
        'Cambio de idioma en la parte superior de todas las páginas.'
      )
    ]
  },
  {
    version: '3.4.0',
    date: '2027-01-01',
    title: text(
      'Miniplayer, listas da conta e menu novo',
      'Miniplayer, account lists and a new menu',
      'Minirreproductor, listas de la cuenta y menú nuevo'
    ),
    added: [
      text(
        'Álbuns tocam por playlists inteiras do YouTube, com o miniplayer junto à barra de navegação.',
        'Albums play from full YouTube playlists, with the miniplayer docked to the navigation bar.',
        'Los álbumes suenan desde playlists completas de YouTube, con el minirreproductor junto a la barra de navegación.'
      ),
      text(
        'Páginas com os seus álbuns favoritos e ouvidos.',
        'Pages with your favorite and listened albums.',
        'Páginas con tus álbumes favoritos y escuchados.'
      )
    ],
    improved: [
      text(
        'Menu reorganizado por gênero, país e década, busca com várias palavras e painel com números do catálogo.',
        'Menu reorganized by genre, country and decade, multi-word search and a panel with catalogue numbers.',
        'Menú reorganizado por género, país y década, búsqueda con varias palabras y un panel con números del catálogo.'
      ),
      text(
        'Voltar de um álbum mantém a posição na lista.',
        'Going back from an album keeps your place in the list.',
        'Al volver de un álbum se mantiene la posición en la lista.'
      ),
      text(
        'Links de download de álbuns removidos.',
        'Album download links removed.',
        'Se eliminaron los enlaces de descarga de álbumes.'
      )
    ]
  },
  {
    version: '3.3.2',
    date: '2026-12-31',
    title: text(
      'Mais estável e mais rápido',
      'More stable and faster',
      'Más estable y más rápido'
    ),
    improved: [
      text(
        'Páginas de álbum guardadas por 24 horas, com atualização refeita em caso de falha.',
        'Album pages cached for 24 hours, with failed updates retried.',
        'Páginas de álbum guardadas por 24 horas, con reintento si falla la actualización.'
      )
    ],
    fixed: [
      text(
        'A conta continua conectada quando o servidor falha por um momento.',
        'You stay signed in when the server fails for a moment.',
        'La sesión se mantiene cuando el servidor falla por un momento.'
      ),
      text(
        'O play some quando não há vídeo, e o cadastro não perde mais dados ao salvar ou importar.',
        'The play button is hidden when there is no video, and the catalogue no longer loses data when saving or importing.',
        'El botón de reproducir se oculta si no hay video, y el catálogo ya no pierde datos al guardar o importar.'
      )
    ]
  },
  {
    version: '3.3.1',
    date: '2026-09-27',
    title: text('Ajustes de SEO', 'SEO adjustments', 'Ajustes de SEO'),
    improved: [
      text(
        'Títulos e descrições das páginas nos buscadores.',
        'Page titles and descriptions in search engines.',
        'Títulos y descripciones de las páginas en los buscadores.'
      )
    ]
  },
  {
    version: '3.3.0',
    date: '2026-09-08',
    title: text(
      'Player no site e créditos dos discos',
      'On-site player and album credits',
      'Reproductor en el sitio y créditos de los discos'
    ),
    added: [
      text(
        'Player próprio, com as faixas tocando dentro do site e o tempo de cada uma.',
        'Our own player, with tracks playing on the site and the time of each one.',
        'Reproductor propio, con las canciones sonando en el sitio y el tiempo de cada una.'
      ),
      text(
        'Créditos de cada disco e página para cada pessoa.',
        'Credits for each album and a page for each person.',
        'Créditos de cada disco y una página para cada persona.'
      ),
      text(
        'Podcast do Spotify na página do álbum.',
        'Spotify podcast on the album page.',
        'Podcast de Spotify en la página del álbum.'
      )
    ],
    improved: [
      text(
        'Acessibilidade do login, dos títulos e das listas.',
        'Accessibility of the sign-in, headings and lists.',
        'Accesibilidad del inicio de sesión, los títulos y las listas.'
      ),
      text(
        'Páginas atualizadas assim que o cadastro muda.',
        'Pages updated as soon as the catalogue changes.',
        'Páginas actualizadas en cuanto cambia el catálogo.'
      )
    ],
    fixed: [
      text(
        'Alertas críticos de segurança resolvidos.',
        'Critical security alerts resolved.',
        'Alertas críticas de seguridad resueltas.'
      )
    ]
  },
  {
    version: '3.2.0',
    date: '2026-08-28',
    title: text(
      'Páginas mais rápidas e mais fáceis de achar',
      'Faster pages that are easier to find',
      'Páginas más rápidas y fáciles de encontrar'
    ),
    added: [
      text(
        'Descrição dos álbuns, link para a playlist e dados estruturados para os buscadores.',
        'Album descriptions, a link to the playlist and structured data for search engines.',
        'Descripción de los álbumes, enlace a la playlist y datos estructurados para los buscadores.'
      ),
      text(
        'Rodapé, apoio pelo LivePix e destaque do termo buscado.',
        'Footer, support through LivePix and highlighted search terms.',
        'Pie de página, apoyo por LivePix y término buscado destacado.'
      ),
      text(
        'Importação de álbuns por planilha no cadastro.',
        'Spreadsheet album import in the admin.',
        'Importación de álbumes por planilla en la administración.'
      )
    ],
    fixed: [
      text(
        'Ordem dos álbuns na home, rolagem infinita, imagens e mapa do site.',
        'Home album order, infinite scroll, images and sitemap.',
        'Orden de los álbumes en la portada, desplazamiento infinito, imágenes y mapa del sitio.'
      )
    ]
  },
  {
    version: '3.1.1',
    date: '2026-05-16',
    title: text('Arrumação da casa', 'Housekeeping', 'Puesta en orden'),
    improved: [
      text(
        'Ferramentas e estrutura do código reorganizadas.',
        'Code tooling and structure reorganized.',
        'Herramientas y estructura del código reorganizadas.'
      )
    ],
    fixed: [
      text(
        'Recuperação de senha, posição do topo e SEO.',
        'Password recovery, header position and SEO.',
        'Recuperación de contraseña, posición del encabezado y SEO.'
      )
    ]
  },
  {
    version: '3.1.0',
    date: '2026-01-04',
    title: text('Contas', 'Accounts', 'Cuentas'),
    added: [
      text(
        'Cadastro, login e perfil.',
        'Sign-up, sign-in and profile.',
        'Registro, inicio de sesión y perfil.'
      )
    ],
    fixed: [
      text(
        'Fechamento e rolagem da janela de login.',
        'Closing and scrolling of the sign-in panel.',
        'Cierre y desplazamiento del panel de inicio de sesión.'
      )
    ]
  },
  {
    version: '3.0.0',
    date: '2025-12-26',
    title: text('API própria', 'Our own API', 'API propia'),
    added: [
      text(
        'Rolagem infinita na home e nas categorias.',
        'Infinite scroll on the home and category pages.',
        'Desplazamiento infinito en la portada y las categorías.'
      )
    ],
    improved: [
      text(
        'Home, álbuns, categorias, busca e menu passam a usar uma API feita para o projeto.',
        'Home, albums, categories, search and menu now use an API built for the project.',
        'Portada, álbumes, categorías, búsqueda y menú pasan a usar una API hecha para el proyecto.'
      )
    ],
    fixed: [
      text(
        'Acentos e símbolos quebrados nos textos.',
        'Broken accents and symbols in texts.',
        'Acentos y símbolos rotos en los textos.'
      )
    ]
  },
  {
    version: '2.2.0',
    date: '2024-07-09',
    title: text(
      'Páginas por ano e SEO',
      'Year pages and SEO',
      'Páginas por año y SEO'
    ),
    added: [
      text(
        'Página de cada ano, com mapa do site gerado sozinho.',
        'A page for each year, with an automatic sitemap.',
        'Una página para cada año, con mapa del sitio automático.'
      ),
      text(
        'Topo nas páginas e álbuns em ordem aleatória na home.',
        'Page header and albums in random order on the home page.',
        'Encabezado en las páginas y álbumes en orden aleatorio en la portada.'
      )
    ],
    improved: [
      text(
        'Artista nos títulos e na busca, paginação e etiquetas.',
        'Artist in titles and search, pagination and tags.',
        'Artista en los títulos y la búsqueda, paginación y etiquetas.'
      )
    ]
  },
  {
    version: '2.1.0',
    date: '2024-06-26',
    title: text(
      'Categorias, textos e comentários',
      'Categories, texts and comments',
      'Categorías, textos y comentarios'
    ),
    added: [
      text(
        'Página de categoria, paginação no menu, data de lançamento e texto dos álbuns.',
        'Category page, menu pagination, release date and album texts.',
        'Página de categoría, paginación en el menú, fecha de lanzamiento y texto de los álbumes.'
      ),
      text(
        'Comentários pelo Disqus e fundo desfocado com a capa.',
        'Disqus comments and a blurred cover backdrop.',
        'Comentarios con Disqus y fondo desenfocado con la portada.'
      )
    ],
    fixed: [
      text(
        'Álbuns com dados incompletos não derrubam mais a página.',
        'Albums with incomplete data no longer break the page.',
        'Los álbumes con datos incompletos ya no rompen la página.'
      ),
      text(
        'Campo de busca, menu e paginação da home.',
        'Search field, menu and home pagination.',
        'Campo de búsqueda, menú y paginación de la portada.'
      )
    ]
  },
  {
    version: '2.0.15',
    date: '2023-07-08',
    title: text(
      'Carregamento mais leve',
      'Lighter loading',
      'Carga más ligera'
    ),
    improved: [
      text(
        'Dados guardados em cache e medição de visitas.',
        'Cached data and visit analytics.',
        'Datos en caché y medición de visitas.'
      ),
      text(
        'Tamanho das capas, ícones e primeira carga das listas.',
        'Cover sizes, icons and first load of the lists.',
        'Tamaño de las portadas, íconos y primera carga de las listas.'
      )
    ]
  },
  {
    version: '2.0.5',
    date: '2023-07-07',
    title: text(
      'Atualização do número da versão',
      'Version number update',
      'Actualización del número de versión'
    )
  },
  {
    version: '2.0.4',
    date: '2023-07-07',
    title: text(
      'Primeiros reparos do site novo',
      'First repairs to the new site',
      'Primeros arreglos del sitio nuevo'
    ),
    fixed: [
      text(
        'Rolagem infinita, cor do tema e dados repetidos.',
        'Infinite scroll, theme color and duplicated data.',
        'Desplazamiento infinito, color del tema y datos repetidos.'
      )
    ]
  },
  {
    version: '2.0.0',
    date: '2023-07-06',
    title: text(
      'Site refeito do zero',
      'Rebuilt from scratch',
      'Sitio rehecho desde cero'
    ),
    added: [
      text(
        'Abas de busca e menu, lista de álbuns e página de cada álbum.',
        'Search and menu tabs, album list and a page for each album.',
        'Pestañas de búsqueda y menú, lista de álbumes y página de cada álbum.'
      )
    ],
    improved: [
      text(
        'Troca do Angular por Next.js, com componentes novos e testes.',
        'Moved from Angular to Next.js, with new components and tests.',
        'Cambio de Angular a Next.js, con componentes nuevos y pruebas.'
      ),
      text(
        'Álbum sem capa passa a mostrar o título.',
        'Albums without a cover now show their title.',
        'Los álbumes sin portada ahora muestran su título.'
      )
    ]
  },
  {
    version: '1.2.0',
    date: '2022-09-23',
    title: text('Redesenho', 'Redesign', 'Rediseño'),
    added: [
      text(
        'Tema novo, barra com abas de busca e menu, e página do álbum com capa, faixas e links.',
        'New theme, a bar with search and menu tabs, and an album page with cover, tracks and links.',
        'Tema nuevo, barra con pestañas de búsqueda y menú, y página del álbum con portada, canciones y enlaces.'
      ),
      text(
        'Busca por gêneros e países e rolagem infinita.',
        'Search by genre and country, and infinite scroll.',
        'Búsqueda por géneros y países, y desplazamiento infinito.'
      )
    ],
    improved: [
      text(
        'Angular atualizado até a versão 14.',
        'Angular upgraded to version 14.',
        'Angular actualizado a la versión 14.'
      )
    ]
  },
  {
    version: '1.1.0',
    date: '2021-09-10',
    title: text(
      'Consultas mais rápidas',
      'Faster queries',
      'Consultas más rápidas'
    ),
    improved: [
      text(
        'Home, álbuns e gêneros com GraphQL, e mapa do site.',
        'Home, albums and genres on GraphQL, and a sitemap.',
        'Portada, álbumes y géneros con GraphQL, y mapa del sitio.'
      ),
      text(
        'Compartilhamento, descrição das capas e SEO.',
        'Sharing, cover descriptions and SEO.',
        'Compartir, descripción de las portadas y SEO.'
      )
    ]
  },
  {
    version: '1.0.0',
    date: '2021-07-06',
    title: text(
      'Primeira versão de produção',
      'First production release',
      'Primera versión de producción'
    ),
    added: [
      text(
        'Busca com sugestões e páginas geradas no servidor.',
        'Search with suggestions and server-rendered pages.',
        'Búsqueda con sugerencias y páginas generadas en el servidor.'
      )
    ],
    fixed: [
      text(
        'Fontes, rolagem da barra lateral e remoção dos anúncios.',
        'Fonts, sidebar scrolling and ads removed.',
        'Fuentes, desplazamiento de la barra lateral y anuncios eliminados.'
      )
    ]
  },
  {
    version: '0.1.0',
    date: '2021-06-21',
    title: text('O começo', 'The beginning', 'El comienzo'),
    added: [
      text(
        'Primeiro commit em 10 de maio de 2021, em Angular.',
        'First commit on May 10, 2021, in Angular.',
        'Primer commit el 10 de mayo de 2021, en Angular.'
      ),
      text(
        'Lista de álbuns, página do álbum com faixas e links, menu por gênero, país e ano.',
        'Album list, album page with tracks and links, menu by genre, country and year.',
        'Lista de álbumes, página del álbum con canciones y enlaces, menú por género, país y año.'
      ),
      text(
        'Indicação aleatória, filtros e compartilhamento.',
        'Random pick, filters and sharing.',
        'Sugerencia aleatoria, filtros y compartir.'
      )
    ],
    fixed: [
      text(
        'Carregamento das imagens, modais e lista de faixas.',
        'Image loading, modals and track list.',
        'Carga de imágenes, modales y lista de canciones.'
      )
    ]
  }
]
