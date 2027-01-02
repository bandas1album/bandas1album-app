const roles: Record<string, string> = {
  musician: 'Músico',
  producer: 'Produtor',
  engineer: 'Engenheiro',
  mixer: 'Mixagem',
  mastering: 'Masterização',
  composer: 'Compositor',
  other: 'Outro'
}

const COUNTRY_PREPOSITION: Record<string, string> = {
  Brasil: 'do',
  Canadá: 'do',
  Chile: 'do',
  Cuba: 'de',
  'Estados Unidos': 'dos',
  Japão: 'do',
  México: 'do',
  'País de Gales': 'do',
  Peru: 'do',
  Uruguai: 'do'
}

const fromCountry = (title: string) =>
  `${
    COUNTRY_PREPOSITION[title] ?? (title.endsWith('a') ? 'da' : 'de')
  } ${title}`

const CATEGORY_TITLES: Record<string, (title: string) => string> = {
  genre: (title) => `Bandas de ${title} com apenas um álbum`,
  country: (title) => `Bandas ${fromCountry(title)} com apenas um álbum`,
  year: (title) => `Bandas de ${title} com apenas um álbum`,
  person: (title) => `${title}: álbuns e créditos`
}

export const pt = {
  lang: 'pt-BR',
  languageName: 'Português',
  ogLocale: 'pt_BR',
  siteName: 'Bandas 1 Álbum',
  roles,
  seo: {
    siteDescription:
      'Descubra e conheça mais sobre bandas e artistas que lançaram apenas um álbum na carreira. Descubra discos, histórias, gêneros e raridades no Bandas 1 Álbum.',
    homeTitle:
      'Bandas e artistas que lançaram apenas um álbum | Bandas 1 Álbum',
    homeDescription:
      'O projeto Bandas 1 Álbum eterniza bandas e artistas que lançaram apenas um álbum na carreira.',
    categoryTitle: (type: string, title: string): string =>
      `${CATEGORY_TITLES[type]?.(title) ?? title} | Bandas 1 Álbum`,
    coverAlt: (title: string, artist: string) =>
      `Capa do álbum ${title} de ${artist}`,
    personAlt: 'Pessoa'
  },
  common: {
    decade: (start: number) =>
      `Anos ${start < 2000 ? String(start).slice(2) : start}`,
    loading: 'Carregando…',
    retry: 'Tentar de novo',
    signIn: 'Entrar',
    privacy: 'Privacidade',
    back: 'Voltar página',
    noAlbums: 'Nenhum álbum foi encontrado.',
    loadMore: 'Carregar mais',
    introText: 'Texto introdutório'
  },
  album: {
    album: 'Álbum',
    invalid: 'Álbum inválido.',
    error: 'Erro',
    notFound: 'Álbum não encontrado.',
    loadFailed: 'Não foi possível carregar o álbum.',
    cardAlt: (title: string, artist: string) => `Álbum ${title} de ${artist}`,
    description: (title: string) => `Descrição do álbum “${title}”`,
    credits: 'Créditos',
    similar: 'Álbuns parecidos',
    tracklist: 'Lista de faixas',
    play: (title: string) => `Tocar ${title}`,
    pause: (title: string) => `Pausar ${title}`,
    fallbackName: 'álbum',
    spotifyReview: 'Review no Spotify',
    spotifyFrame: (title?: string) =>
      title
        ? `Podcast de review do álbum ${title}`
        : 'Podcast de review do álbum',
    favorite: 'Marcar como favorito',
    unfavorite: 'Desmarcar como favorito',
    listened: 'Marcar como ouvido',
    unlistened: 'Desmarcar como ouvido'
  },
  comments: {
    title: 'Comentários',
    placeholder: 'O que você acha deste álbum?',
    signInText: 'Entre na sua conta para comentar, responder e avaliar.',
    signIn: 'Entrar',
    empty: 'Ninguém comentou ainda.',
    loadFailed: 'Não foi possível carregar os comentários.',
    retry: 'Tentar de novo',
    failed: 'Não deu certo. Tente de novo em instantes.',
    send: 'Comentar',
    sending: 'Enviando…',
    cancel: 'Cancelar',
    reply: 'Responder',
    replyTo: (name: string) => `Responder a ${name}`,
    like: (n: number) => `Gostei (${n})`,
    dislike: (n: number) => `Não gostei (${n})`,
    remove: 'Apagar',
    confirmRemove: 'Confirmar: apagar?',
    removed: 'Comentário apagado.',
    pending: 'Aguardando aprovação. Por enquanto, só você vê este comentário.',
    formatting: 'Formatação',
    formats: {
      bold: 'Negrito',
      italic: 'Itálico',
      strike: 'Tachado',
      link: 'Link',
      quote: 'Citação',
      list: 'Lista'
    }
  },
  notFound: {
    title: 'Página não encontrada',
    text: 'Esta página não existe ou mudou de lugar. Que tal descobrir um álbum?',
    home: 'Ir para o início'
  },
  header: {
    openNumbers: 'Ver números',
    closeNumbers: 'Fechar números'
  },
  insights: {
    error: 'Não deu para carregar agora.',
    albums: (n: number): string => (n === 1 ? 'álbum' : 'álbuns'),
    tracks: (n: number): string => (n === 1 ? 'faixa' : 'faixas'),
    countries: (n: number): string => (n === 1 ? 'país' : 'países'),
    genres: (n: number): string => (n === 1 ? 'gênero' : 'gêneros'),
    peakYear: 'ano com mais álbuns',
    byDecade: 'Álbuns por década',
    byYear: 'Álbuns por ano',
    pearl: 'Pérola do dia',
    relatedGenres: 'Aparece junto com',
    topGenres: 'Gêneros mais comuns',
    origins: 'De onde vem',
    labels: 'Gravadoras',
    nearbyYears: 'Anos vizinhos'
  },
  player: {
    backToAlbum: 'Voltar ao álbum',
    previous: 'Faixa anterior',
    next: 'Próxima faixa',
    play: 'Tocar',
    pause: 'Pausar',
    continueOn: (app: string) => `Continuar no ${app}`,
    nowPlaying: 'Tocando'
  },
  tabs: {
    search: 'Aba de busca',
    menu: 'Aba de menu',
    openSearch: 'Abrir aba de busca',
    closeSearch: 'Fechar aba de busca',
    openMenu: 'Abrir aba de menu',
    closeMenu: 'Fechar aba de menu',
    home: 'Voltar para a homepage'
  },
  menu: {
    random: 'Me surpreenda',
    account: 'Minha conta',
    albums: 'Álbuns',
    support: 'Apoie o projeto com Livepix',
    language: 'Idioma',
    genres: 'Gêneros',
    countries: 'Países',
    decades: 'Décadas',
    loadFailed: 'Não foi possível carregar.'
  },
  search: {
    label: 'Buscar por álbum, banda, gênero ou país',
    placeholder: 'Faça sua busca',
    help: 'Você pode pesquisar por álbum, banda/artista, gênero ou país.',
    failed: 'A busca não respondeu. Tente de novo em instantes.',
    empty:
      'Não foi possível encontrar o álbum, banda/artista, gênero ou país buscado.',
    albums: 'Álbuns',
    genres: 'Gêneros',
    country: 'País'
  },
  playlists: {
    add: 'Adicionar à playlist',
    title: 'Minhas playlists',
    empty:
      'Você ainda não tem playlists. Toque uma música e use o + do player.',
    emptyList:
      'Esta playlist está vazia. Toque uma música e use o + do player.',
    signInFirst: 'Entre na sua conta para ver suas playlists.',
    failed: 'Não deu certo. Tente de novo em instantes.',
    newName: 'Nome da nova playlist',
    create: 'Criar',
    rename: 'Renomear',
    save: 'Salvar',
    cancel: 'Cancelar',
    remove: 'Apagar',
    confirmRemove: 'Confirmar: apagar?',
    removeTrack: 'Remover da playlist',
    moveUp: 'Mover para cima',
    moveDown: 'Mover para baixo',
    close: 'Fechar',
    added: 'Adicionada',
    count: (n: number) => `${n} ${n === 1 ? 'música' : 'músicas'}`,
    play: (name: string) => `Tocar ${name}`,
    pause: (name: string) => `Pausar ${name}`
  },
  changelog: {
    title: 'Novidades',
    description:
      'O que mudou no Bandas 1 Álbum, versão por versão, desde o primeiro commit.',
    intro:
      'O que foi criado, melhorado e corrigido em cada versão, desde o primeiro commit, em maio de 2021.',
    added: 'Novo',
    improved: 'Melhorado',
    fixed: 'Corrigido'
  },
  userAlbums: {
    favoritedTitle: 'Meus favoritos',
    favoritedEmpty:
      'Você ainda não tem favoritos. Toque na estrela de um álbum para guardá-lo aqui.',
    listenedTitle: 'Meus ouvidos',
    listenedEmpty:
      'Nenhum álbum marcado como ouvido. Toque no fone de um álbum para guardá-lo aqui.',
    signInFirst: 'Entre na sua conta para ver seus álbuns.',
    failed: 'Não foi possível carregar seus álbuns.'
  },
  consent: {
    label: 'Aviso de cookies',
    text: 'Usamos cookies para entender as visitas. Você escolhe.',
    learnMore: 'Saiba mais',
    reject: 'Recusar',
    accept: 'Aceitar'
  },
  auth: {
    openModal: 'Abrir modal de login',
    closeModal: 'Fechar modal de login',
    close: 'Fechar',
    titles: {
      profile: 'Sua conta',
      signup: 'Criar conta',
      lost: 'Recuperar senha',
      reset: 'Nova senha',
      login: 'Entrar'
    },
    about:
      'Bandas 1 Álbum é um projeto sem fins lucrativos dedicado a preservar e dar visibilidade a bandas e artistas que lançaram apenas um álbum, mantendo essas obras acessíveis para quem ama música.',
    createAccount: 'Crie sua conta',
    aboutFavorites: 'para guardar seus favoritos e',
    contribute: 'contribua',
    aboutContribute: 'para que o projeto continue existindo.',
    username: 'Usuário',
    usernameOrEmail: 'Usuário ou e-mail',
    password: 'Senha',
    signIn: 'Entrar',
    signUp: 'Registrar',
    backToLogin: 'Voltar para o login',
    signInToAccount: 'Entrar na conta',
    login: {
      title: 'Bem-vindo de volta',
      description: 'Digite seus dados para fazer login',
      submitting: 'Entrando...',
      forgot: 'Esqueceu sua senha?',
      failed:
        'Não foi possível entrar na sua conta, confira seus dados e tente novamente.'
    },
    signup: {
      done: 'Usuário cadastrado!',
      doneText:
        'Faça login no botão abaixo para favoritar e marcar álbuns como ouvidos.',
      description: 'Cadastre seus dados no formulário',
      fullName: 'Nome completo',
      email: 'E-mail',
      password: (min: number) => `Senha (mínimo de ${min} caracteres)`,
      submit: 'Criar conta',
      submitting: 'Criando conta...',
      failed:
        'Não foi possível criar a sua conta, confira seus dados e tente novamente.'
    },
    lost: {
      doneText:
        'Verifique o teu e-mail e clique no link para trocar sua senha.',
      description:
        'Digite seu e-mail ou usuário para receber um link de recuperação.',
      submit: 'Enviar link de recuperação',
      submitting: 'Enviando...',
      failed: 'Não foi possível enviar o link. Tente de novo em instantes.'
    },
    reset: {
      title: 'Digite sua nova senha',
      doneText: 'Volte para a página de login para entrar em sua conta.',
      doneButton: 'Fazer login',
      submit: 'Criar nova senha',
      submitting: 'Criando...',
      failed:
        'Não foi possível trocar a senha. O link pode ter expirado; peça um novo.'
    },
    profile: {
      title: 'Perfil',
      listened: 'Álbuns ouvidos',
      favorited: 'Álbuns favoritados',
      published: 'Álbuns publicados',
      signOut: 'Sair'
    }
  },
  privacy: {
    description:
      'Quais dados o Bandas 1 Álbum usa, para quê, e como mudar sua escolha de cookies.',
    intro:
      'Esta página explica quais dados o Bandas 1 Álbum usa e como você pode controlá-los.',
    browsingTitle: 'Se você só navega',
    browsing:
      'Com o seu aceite, usamos o Google Analytics para saber quais páginas são visitadas e o que é buscado no site. Sem o aceite, ele não é carregado.',
    accountTitle: 'Se você cria uma conta',
    account:
      'Guardamos nome, usuário, e-mail, senha (de forma cifrada), os álbuns que você marca como favoritos ou ouvidos, as playlists que cria e os comentários que publica, que aparecem com o seu nome e a sua foto. Você pode apagar os seus comentários. Usamos esses dados para manter a sua conta e recuperar a sua senha. Seu acesso fica salvo no navegador até você sair. A foto do perfil vem do Gravatar, a partir do seu e-mail.',
    thirdPartyTitle: 'Serviços de terceiros',
    thirdParty:
      'Estes serviços podem usar cookies próprios e seguem suas próprias políticas:',
    thirdPartyList: [
      'YouTube, quando você toca uma música ou, no celular, abre a página de um álbum (sem cookies até você tocar).',
      'Spotify, nas páginas que têm review em podcast.'
    ],
    affiliate:
      'Os links de compra levam a lojas externas e alguns são de afiliado: o projeto pode receber uma comissão, sem custo extra para você.',
    rightsTitle: 'Seus direitos',
    rights: 'Você pode pedir acesso, correção ou exclusão dos seus dados pelo',
    instagram: 'Instagram do projeto',
    choiceTitle: 'Sua escolha de cookies',
    accepted: 'Você aceitou os cookies.',
    rejected: 'Você recusou os cookies.',
    change: 'Mudar minha escolha'
  }
}

export type Messages = typeof pt
