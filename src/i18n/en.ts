import type { Messages } from './pt'

/** "the Netherlands", "the United States": só dentro de frases. */
const WITH_ARTICLE = new Set([
  'Czech Republic',
  'Netherlands',
  'Philippines',
  'Soviet Union',
  'United Kingdom',
  'United States'
])

const CATEGORY_TITLES: Record<string, (title: string) => string> = {
  genre: (title) => `${title} bands with only one album`,
  country: (title) =>
    `One-album bands from ${WITH_ARTICLE.has(title) ? 'the ' : ''}${title}`,
  year: (title) => `One-album bands from ${title}`,
  person: (title) => `${title}: albums and credits`
}

export const en: Messages = {
  lang: 'en',
  languageName: 'English',
  ogLocale: 'en_US',
  siteName: 'One Album Bands',
  roles: {
    musician: 'Musician',
    producer: 'Producer',
    engineer: 'Engineer',
    mixer: 'Mixing',
    mastering: 'Mastering',
    composer: 'Composer',
    other: 'Other'
  },
  seo: {
    siteDescription:
      'Discover bands and artists who released only one album in their career. Explore records, stories, genres and rarities on One Album Bands.',
    homeTitle: 'One Album Bands: bands and artists with only one album',
    homeDescription:
      'One Album Bands is a catalogue of one-album wonders: bands and artists who released only one album. Explore hidden gems by genre, country and decade.',
    categoryTitle: (type, title) =>
      `${CATEGORY_TITLES[type]?.(title) ?? title} | One Album Bands`,
    coverAlt: (title, artist) => `Cover of the album ${title} by ${artist}`,
    personAlt: 'Person'
  },
  common: {
    decade: (start) => `${start}s`,
    loading: 'Loading…',
    retry: 'Try again',
    signIn: 'Sign in',
    privacy: 'Privacy',
    back: 'Go back',
    noAlbums: 'No albums found.',
    loadMore: 'Load more',
    introText: 'Introduction'
  },
  album: {
    album: 'Album',
    invalid: 'Invalid album.',
    error: 'Error',
    notFound: 'Album not found.',
    loadFailed: 'The album could not be loaded.',
    cardAlt: (title, artist) => `Album ${title} by ${artist}`,
    description: (title) => `About the album “${title}”`,
    credits: 'Credits',
    similar: 'Similar albums',
    tracklist: 'Tracklist',
    play: (title) => `Play ${title}`,
    pause: (title) => `Pause ${title}`,
    fallbackName: 'album',
    spotifyReview: 'Review on Spotify (in Portuguese)',
    spotifyFrame: (title) =>
      title
        ? `Podcast review of the album ${title}`
        : 'Podcast review of the album',
    favorite: 'Add to favorites',
    unfavorite: 'Remove from favorites',
    listened: 'Mark as listened',
    unlistened: 'Unmark as listened'
  },
  comments: {
    title: 'Comments',
    placeholder: 'What do you think of this album?',
    signInText: 'Sign in to comment, reply and rate.',
    signIn: 'Sign in',
    empty: 'No comments yet.',
    loadFailed: 'The comments could not be loaded.',
    retry: 'Try again',
    failed: 'Something went wrong. Try again in a moment.',
    send: 'Comment',
    sending: 'Sending…',
    cancel: 'Cancel',
    reply: 'Reply',
    replyTo: (name) => `Reply to ${name}`,
    like: (n) => `Like (${n})`,
    dislike: (n) => `Dislike (${n})`,
    remove: 'Delete',
    confirmRemove: 'Confirm: delete?',
    removed: 'Comment deleted.',
    pending: 'Awaiting approval. For now, only you can see this comment.',
    formatting: 'Formatting',
    formats: {
      bold: 'Bold',
      italic: 'Italic',
      strike: 'Strikethrough',
      link: 'Link',
      quote: 'Quote',
      list: 'List'
    }
  },
  notFound: {
    title: 'Page not found',
    text: 'This page doesn’t exist or has moved. How about discovering an album?',
    home: 'Go to the home page'
  },
  header: {
    openNumbers: 'Show numbers',
    closeNumbers: 'Hide numbers'
  },
  insights: {
    error: 'This could not be loaded right now.',
    albums: (n) => (n === 1 ? 'album' : 'albums'),
    tracks: (n) => (n === 1 ? 'track' : 'tracks'),
    countries: (n) => (n === 1 ? 'country' : 'countries'),
    genres: (n) => (n === 1 ? 'genre' : 'genres'),
    peakYear: 'year with the most albums',
    byDecade: 'Albums by decade',
    byYear: 'Albums by year',
    pearl: 'Gem of the day',
    relatedGenres: 'Often paired with',
    topGenres: 'Top genres',
    origins: 'Where they come from',
    labels: 'Labels',
    nearbyYears: 'Nearby years'
  },
  player: {
    backToAlbum: 'Back to the album',
    previous: 'Previous track',
    next: 'Next track',
    play: 'Play',
    pause: 'Pause',
    continueOn: (app) => `Continue on ${app}`,
    nowPlaying: 'Now playing'
  },
  tabs: {
    search: 'Search tab',
    menu: 'Menu tab',
    openSearch: 'Open search',
    closeSearch: 'Close search',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    home: 'Back to the homepage'
  },
  menu: {
    random: 'Surprise me',
    account: 'My account',
    albums: 'Albums',
    support: 'Support the project on Livepix',
    language: 'Language',
    genres: 'Genres',
    countries: 'Countries',
    decades: 'Decades',
    loadFailed: 'This could not be loaded.'
  },
  search: {
    label: 'Search by album, band, genre or country',
    placeholder: 'Search',
    help: 'You can search by album, band/artist, genre or country.',
    failed: 'Search is not responding. Try again in a moment.',
    empty: 'No album, band/artist, genre or country matches your search.',
    albums: 'Albums',
    genres: 'Genres',
    country: 'Country'
  },
  playlists: {
    add: 'Add to playlist',
    title: 'My playlists',
    empty:
      'You have no playlists yet. Play a song and use the + in the player.',
    emptyList:
      'This playlist is empty. Play a song and use the + in the player.',
    signInFirst: 'Sign in to see your playlists.',
    failed: 'Something went wrong. Try again in a moment.',
    newName: 'New playlist name',
    create: 'Create',
    rename: 'Rename',
    save: 'Save',
    cancel: 'Cancel',
    remove: 'Delete',
    confirmRemove: 'Confirm: delete?',
    removeTrack: 'Remove from playlist',
    moveUp: 'Move up',
    moveDown: 'Move down',
    close: 'Close',
    added: 'Added',
    count: (n) => `${n} ${n === 1 ? 'song' : 'songs'}`,
    play: (name) => `Play ${name}`,
    pause: (name) => `Pause ${name}`
  },
  changelog: {
    title: 'Changelog',
    description:
      'What changed on Bandas 1 Álbum, version by version, since the first commit.',
    intro:
      'What was built, improved and fixed in each version, since the first commit in May 2021.',
    added: 'New',
    improved: 'Improved',
    fixed: 'Fixed'
  },
  userAlbums: {
    favoritedTitle: 'My favorites',
    favoritedEmpty:
      'You have no favorites yet. Tap the star on an album to save it here.',
    listenedTitle: 'My listened albums',
    listenedEmpty:
      'No albums marked as listened. Tap the headphones on an album to save it here.',
    signInFirst: 'Sign in to see your albums.',
    failed: 'Your albums could not be loaded.'
  },
  consent: {
    label: 'Cookie notice',
    text: 'We use cookies to understand visits. You choose.',
    learnMore: 'Learn more',
    reject: 'Reject',
    accept: 'Accept'
  },
  auth: {
    openModal: 'Open sign-in window',
    closeModal: 'Close sign-in window',
    close: 'Close',
    titles: {
      profile: 'Your account',
      signup: 'Create account',
      lost: 'Recover password',
      reset: 'New password',
      login: 'Sign in'
    },
    about:
      'One Album Bands is a non-profit project dedicated to preserving and giving visibility to bands and artists who released only one album, keeping their work accessible to music lovers.',
    createAccount: 'Create your account',
    aboutFavorites: 'to save your favorites and',
    contribute: 'contribute',
    aboutContribute: 'to keep the project alive.',
    username: 'Username',
    usernameOrEmail: 'Username or email',
    password: 'Password',
    signIn: 'Sign in',
    signUp: 'Sign up',
    backToLogin: 'Back to sign in',
    signInToAccount: 'Sign in',
    login: {
      title: 'Welcome back',
      description: 'Enter your details to sign in',
      submitting: 'Signing in...',
      forgot: 'Forgot your password?',
      failed: 'We could not sign you in. Check your details and try again.'
    },
    signup: {
      done: 'Account created!',
      doneText: 'Sign in below to save favorites and mark albums as listened.',
      description: 'Fill in your details',
      fullName: 'Full name',
      email: 'Email',
      password: (min) => `Password (at least ${min} characters)`,
      submit: 'Create account',
      submitting: 'Creating account...',
      failed:
        'We could not create your account. Check your details and try again.'
    },
    lost: {
      doneText: 'Check your email and click the link to change your password.',
      description: 'Enter your email or username to receive a recovery link.',
      submit: 'Send recovery link',
      submitting: 'Sending...',
      failed: 'The link could not be sent. Try again in a moment.'
    },
    reset: {
      title: 'Enter your new password',
      doneText: 'Go back to the sign-in page to access your account.',
      doneButton: 'Sign in',
      submit: 'Create new password',
      submitting: 'Saving...',
      failed:
        'Your password could not be changed. The link may have expired; request a new one.'
    },
    profile: {
      title: 'Profile',
      listened: 'Albums listened',
      favorited: 'Favorite albums',
      published: 'Albums published',
      signOut: 'Sign out'
    }
  },
  privacy: {
    description:
      'What data One Album Bands uses, why, and how to change your cookie choice.',
    intro:
      'This page explains what data One Album Bands uses and how you can control it.',
    browsingTitle: 'If you are just browsing',
    browsing:
      'With your consent, we use Google Analytics to learn which pages are visited and what is searched for on the site. Without it, Google Analytics is not loaded.',
    accountTitle: 'If you create an account',
    account:
      'We store your name, username, email, password (encrypted), the albums you mark as favorites or listened, the playlists you create, and the comments you post, which appear with your name and picture. You can delete your comments. We use this data to maintain your account and recover your password. You stay signed in on your browser until you sign out. Your profile picture comes from Gravatar, based on your email.',
    thirdPartyTitle: 'Third-party services',
    thirdParty:
      'These services may use their own cookies and follow their own policies:',
    thirdPartyList: [
      'YouTube, when you play a song or, on a phone, open an album page (no cookies until you press play).',
      'Spotify, on pages that have a podcast review.'
    ],
    affiliate:
      'Purchase links lead to external stores and some are affiliate links: the project may receive a commission, at no extra cost to you.',
    rightsTitle: 'Your rights',
    rights:
      'You can request access to, correction of or deletion of your data through the',
    instagram: 'project’s Instagram',
    choiceTitle: 'Your cookie choice',
    accepted: 'You accepted cookies.',
    rejected: 'You rejected cookies.',
    change: 'Change my choice'
  }
}
