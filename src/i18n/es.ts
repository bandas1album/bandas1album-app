import type { Messages } from './pt'

const CATEGORY_TITLES: Record<string, (title: string) => string> = {
  genre: (title) => `Bandas de ${title} con un solo álbum`,
  country: (title) => `Bandas de ${title} con un solo álbum`,
  year: (title) => `Bandas de ${title} con un solo álbum`,
  person: (title) => `${title}: álbumes y créditos`
}

export const es: Messages = {
  lang: 'es',
  languageName: 'Español',
  ogLocale: 'es_LA',
  siteName: 'Bandas 1 Álbum',
  roles: {
    musician: 'Músico',
    producer: 'Productor',
    engineer: 'Ingeniero',
    mixer: 'Mezcla',
    mastering: 'Masterización',
    composer: 'Compositor',
    other: 'Otro'
  },
  seo: {
    siteDescription:
      'Descubre bandas y artistas que lanzaron un solo álbum en su carrera. Explora discos, historias, géneros y rarezas en Bandas 1 Álbum.',
    homeTitle: 'Bandas y artistas con un solo álbum | Bandas 1 Álbum',
    homeDescription:
      'Bandas 1 Álbum es un catálogo de bandas y artistas que lanzaron un solo álbum. Explora joyas ocultas por género, país y década.',
    categoryTitle: (type, title) =>
      `${CATEGORY_TITLES[type]?.(title) ?? title} | Bandas 1 Álbum`,
    coverAlt: (title, artist) => `Portada del álbum ${title} de ${artist}`,
    personAlt: 'Persona'
  },
  common: {
    decade: (start) => `Años ${start < 2000 ? String(start).slice(2) : start}`,
    loading: 'Cargando…',
    retry: 'Reintentar',
    signIn: 'Entrar',
    privacy: 'Privacidad',
    back: 'Volver',
    noAlbums: 'No se encontró ningún álbum.',
    loadMore: 'Cargar más',
    introText: 'Texto introductorio'
  },
  album: {
    album: 'Álbum',
    invalid: 'Álbum no válido.',
    error: 'Error',
    notFound: 'Álbum no encontrado.',
    loadFailed: 'No se pudo cargar el álbum.',
    cardAlt: (title, artist) => `Álbum ${title} de ${artist}`,
    description: (title) => `Sobre el álbum “${title}”`,
    credits: 'Créditos',
    similar: 'Álbumes parecidos',
    tracklist: 'Lista de canciones',
    play: (title) => `Reproducir ${title}`,
    pause: (title) => `Pausar ${title}`,
    fallbackName: 'álbum',
    spotifyReview: 'Reseña en Spotify (en portugués)',
    spotifyFrame: (title) =>
      title
        ? `Pódcast con la reseña del álbum ${title}`
        : 'Pódcast con la reseña del álbum',
    favorite: 'Añadir a favoritos',
    unfavorite: 'Quitar de favoritos',
    listened: 'Marcar como escuchado',
    unlistened: 'Desmarcar como escuchado'
  },
  comments: {
    title: 'Comentarios',
    placeholder: '¿Qué te parece este álbum?',
    signInText: 'Entra en tu cuenta para comentar, responder y valorar.',
    signIn: 'Entrar',
    empty: 'Todavía no hay comentarios.',
    loadFailed: 'No se pudieron cargar los comentarios.',
    retry: 'Intentar de nuevo',
    failed: 'Algo salió mal. Vuelve a intentarlo en un momento.',
    send: 'Comentar',
    sending: 'Enviando…',
    cancel: 'Cancelar',
    reply: 'Responder',
    replyTo: (name) => `Responder a ${name}`,
    like: (n) => `Me gusta (${n})`,
    dislike: (n) => `No me gusta (${n})`,
    remove: 'Eliminar',
    confirmRemove: 'Confirmar: ¿eliminar?',
    removed: 'Comentario eliminado.',
    pending: 'Pendiente de aprobación. Por ahora, solo tú ves este comentario.',
    formatting: 'Formato',
    formats: {
      bold: 'Negrita',
      italic: 'Cursiva',
      strike: 'Tachado',
      link: 'Enlace',
      quote: 'Cita',
      list: 'Lista'
    }
  },
  notFound: {
    title: 'Página no encontrada',
    text: 'Esta página no existe o cambió de lugar. ¿Qué tal si descubres un álbum?',
    home: 'Ir al inicio'
  },
  header: {
    openNumbers: 'Ver números',
    closeNumbers: 'Ocultar números'
  },
  insights: {
    error: 'No se pudo cargar en este momento.',
    albums: (n) => (n === 1 ? 'álbum' : 'álbumes'),
    tracks: (n) => (n === 1 ? 'canción' : 'canciones'),
    countries: (n) => (n === 1 ? 'país' : 'países'),
    genres: (n) => (n === 1 ? 'género' : 'géneros'),
    peakYear: 'año con más álbumes',
    byDecade: 'Álbumes por década',
    byYear: 'Álbumes por año',
    pearl: 'Joya del día',
    relatedGenres: 'Suele aparecer con',
    topGenres: 'Géneros más comunes',
    origins: 'De dónde vienen',
    labels: 'Sellos',
    nearbyYears: 'Años cercanos'
  },
  player: {
    backToAlbum: 'Volver al álbum',
    previous: 'Canción anterior',
    next: 'Canción siguiente',
    play: 'Reproducir',
    pause: 'Pausar',
    continueOn: (app) => `Continuar en ${app}`,
    nowPlaying: 'Reproduciendo'
  },
  tabs: {
    search: 'Pestaña de búsqueda',
    menu: 'Pestaña de menú',
    openSearch: 'Abrir búsqueda',
    closeSearch: 'Cerrar búsqueda',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    home: 'Volver a la página de inicio'
  },
  menu: {
    random: 'Sorpréndeme',
    account: 'Mi cuenta',
    albums: 'Álbumes',
    support: 'Apoya el proyecto en Livepix',
    language: 'Idioma',
    genres: 'Géneros',
    countries: 'Países',
    decades: 'Décadas',
    loadFailed: 'No se pudo cargar.'
  },
  search: {
    label: 'Buscar por álbum, banda, género o país',
    placeholder: 'Buscar',
    help: 'Puedes buscar por álbum, banda/artista, género o país.',
    failed: 'La búsqueda no responde. Inténtalo de nuevo en un momento.',
    empty:
      'Ningún álbum, banda/artista, género o país coincide con tu búsqueda.',
    albums: 'Álbumes',
    genres: 'Géneros',
    country: 'País'
  },
  playlists: {
    add: 'Añadir a la playlist',
    title: 'Mis playlists',
    empty:
      'Todavía no tienes playlists. Reproduce una canción y usa el + del reproductor.',
    emptyList:
      'Esta playlist está vacía. Reproduce una canción y usa el + del reproductor.',
    signInFirst: 'Entra en tu cuenta para ver tus playlists.',
    failed: 'Algo salió mal. Vuelve a intentarlo en un momento.',
    newName: 'Nombre de la nueva playlist',
    create: 'Crear',
    rename: 'Renombrar',
    save: 'Guardar',
    cancel: 'Cancelar',
    remove: 'Eliminar',
    confirmRemove: 'Confirmar: ¿eliminar?',
    removeTrack: 'Quitar de la playlist',
    moveUp: 'Subir',
    moveDown: 'Bajar',
    close: 'Cerrar',
    added: 'Añadida',
    count: (n) => `${n} ${n === 1 ? 'canción' : 'canciones'}`,
    play: (name) => `Reproducir ${name}`,
    pause: (name) => `Pausar ${name}`
  },
  changelog: {
    title: 'Novedades',
    description:
      'Qué cambió en Bandas 1 Álbum, versión por versión, desde el primer commit.',
    intro:
      'Lo que se creó, mejoró y corrigió en cada versión, desde el primer commit, en mayo de 2021.',
    added: 'Nuevo',
    improved: 'Mejorado',
    fixed: 'Corregido'
  },
  userAlbums: {
    favoritedTitle: 'Mis favoritos',
    favoritedEmpty:
      'Aún no tienes favoritos. Toca la estrella de un álbum para guardarlo aquí.',
    listenedTitle: 'Mis escuchados',
    listenedEmpty:
      'Ningún álbum marcado como escuchado. Toca los auriculares de un álbum para guardarlo aquí.',
    signInFirst: 'Entra en tu cuenta para ver tus álbumes.',
    failed: 'No se pudieron cargar tus álbumes.'
  },
  consent: {
    label: 'Aviso de cookies',
    text: 'Usamos cookies para entender las visitas. Tú eliges.',
    learnMore: 'Más información',
    reject: 'Rechazar',
    accept: 'Aceptar'
  },
  auth: {
    openModal: 'Abrir ventana de acceso',
    closeModal: 'Cerrar ventana de acceso',
    close: 'Cerrar',
    titles: {
      profile: 'Tu cuenta',
      signup: 'Crear cuenta',
      lost: 'Recuperar contraseña',
      reset: 'Nueva contraseña',
      login: 'Entrar'
    },
    about:
      'Bandas 1 Álbum es un proyecto sin fines de lucro dedicado a preservar y dar visibilidad a bandas y artistas que lanzaron un solo álbum, manteniendo esas obras accesibles para quienes aman la música.',
    createAccount: 'Crea tu cuenta',
    aboutFavorites: 'para guardar tus favoritos y',
    contribute: 'contribuye',
    aboutContribute: 'para que el proyecto siga existiendo.',
    username: 'Usuario',
    usernameOrEmail: 'Usuario o correo',
    password: 'Contraseña',
    signIn: 'Entrar',
    signUp: 'Registrarse',
    backToLogin: 'Volver al acceso',
    signInToAccount: 'Entrar en la cuenta',
    login: {
      title: 'Hola de nuevo',
      description: 'Escribe tus datos para entrar',
      submitting: 'Entrando...',
      forgot: '¿Olvidaste tu contraseña?',
      failed:
        'No pudimos entrar en tu cuenta. Revisa tus datos e inténtalo de nuevo.'
    },
    signup: {
      done: '¡Cuenta creada!',
      doneText:
        'Entra con el botón de abajo para guardar favoritos y marcar álbumes como escuchados.',
      description: 'Completa tus datos',
      fullName: 'Nombre completo',
      email: 'Correo electrónico',
      password: (min) => `Contraseña (mínimo ${min} caracteres)`,
      submit: 'Crear cuenta',
      submitting: 'Creando cuenta...',
      failed:
        'No pudimos crear tu cuenta. Revisa tus datos e inténtalo de nuevo.'
    },
    lost: {
      doneText:
        'Revisa tu correo y haz clic en el enlace para cambiar tu contraseña.',
      description:
        'Escribe tu correo o usuario para recibir un enlace de recuperación.',
      submit: 'Enviar enlace de recuperación',
      submitting: 'Enviando...',
      failed: 'No se pudo enviar el enlace. Inténtalo de nuevo en un momento.'
    },
    reset: {
      title: 'Escribe tu nueva contraseña',
      doneText: 'Vuelve a la página de acceso para entrar en tu cuenta.',
      doneButton: 'Entrar',
      submit: 'Crear nueva contraseña',
      submitting: 'Guardando...',
      failed:
        'No se pudo cambiar la contraseña. Es posible que el enlace haya caducado; pide uno nuevo.'
    },
    profile: {
      title: 'Perfil',
      listened: 'Álbumes escuchados',
      favorited: 'Álbumes favoritos',
      published: 'Álbumes publicados',
      signOut: 'Salir'
    }
  },
  privacy: {
    description:
      'Qué datos usa Bandas 1 Álbum, para qué, y cómo cambiar tu elección de cookies.',
    intro:
      'Esta página explica qué datos usa Bandas 1 Álbum y cómo puedes controlarlos.',
    browsingTitle: 'Si solo navegas',
    browsing:
      'Con tu consentimiento, usamos Google Analytics para saber qué páginas se visitan y qué se busca en el sitio. Sin él, Google Analytics no se carga.',
    accountTitle: 'Si creas una cuenta',
    account:
      'Guardamos tu nombre, usuario, correo electrónico, contraseña (cifrada), los álbumes que marcas como favoritos o escuchados, las playlists que creas y los comentarios que publicas, que aparecen con tu nombre y tu foto. Puedes eliminar tus comentarios. Usamos esos datos para mantener tu cuenta y recuperar tu contraseña. Tu acceso queda guardado en el navegador hasta que salgas. La foto de perfil viene de Gravatar, a partir de tu correo electrónico.',
    thirdPartyTitle: 'Servicios de terceros',
    thirdParty:
      'Estos servicios pueden usar sus propias cookies y siguen sus propias políticas:',
    thirdPartyList: [
      'YouTube, cuando reproduces una canción o, en el móvil, abres la página de un álbum (sin cookies hasta que la reproduces).',
      'Spotify, en las páginas que tienen una reseña en pódcast.'
    ],
    affiliate:
      'Los enlaces de compra llevan a tiendas externas y algunos son de afiliado: el proyecto puede recibir una comisión, sin costo adicional para ti.',
    rightsTitle: 'Tus derechos',
    rights:
      'Puedes pedir el acceso, la corrección o la eliminación de tus datos a través del',
    instagram: 'Instagram del proyecto',
    choiceTitle: 'Tu elección de cookies',
    accepted: 'Aceptaste las cookies.',
    rejected: 'Rechazaste las cookies.',
    change: 'Cambiar mi elección'
  }
}
