const unsplash = (id, width = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=82`;

export const CATEGORY_VISUALS = {
  concert: {
    label: 'Concerts',
    image: unsplash('1470229722913-7c0e2dbbafd3'),
    alt: 'Crowd silhouetted under warm concert lights',
  },
  conference: {
    label: 'Conferences',
    image: unsplash('1540575467063-178a50c2df87'),
    alt: 'Speaker presenting to a large conference audience',
  },
  sports: {
    label: 'Sports',
    image: unsplash('1461896836934-ffe607ba8211'),
    alt: 'Athletes competing under stadium lights',
  },
  theatre: {
    label: 'Theatre',
    image: unsplash('1503095396549-807759245b35'),
    alt: 'Dramatic theatre stage under spotlights',
  },
};

export const HERO_IMAGES = {
  main: CATEGORY_VISUALS.concert,
  secondary: CATEGORY_VISUALS.conference,
  detail: CATEGORY_VISUALS.theatre,
};

export const GALLERY_IMAGES = [
  { src: unsplash('1492684223066-81342ee5ff30', 900), alt: 'Audience celebrating at a live event', caption: 'Afterglow nights' },
  { src: unsplash('1514525253161-7a46d19cd819', 900), alt: 'Crowd with hands raised at a concert', caption: 'Front row energy' },
  { src: unsplash('1501386761578-eac5c94b800a', 900), alt: 'Festival crowd beneath stage lighting', caption: 'Festival season' },
  { src: unsplash('1524368535928-5b5e00ddc76b', 900), alt: 'Live band performing on a lit stage', caption: 'Live sessions' },
  { src: unsplash('1496596634762-c92dca7d13a4', 900), alt: 'Concert stage glowing in purple light', caption: 'Main stage' },
  { src: unsplash('1511578314322-379afb476865', 900), alt: 'Conference audience in a modern auditorium', caption: 'Big ideas' },
  { src: unsplash('1556962021-9d0303621643', 900), alt: 'Football stadium packed with fans', caption: 'Match day' },
  { src: unsplash('1599467556534-6a0cfcb0daf8', 900), alt: 'Musician performing with dramatic stage light', caption: 'Encore moments' },
];

export const ARCHIVE_EVENTS = [
  {
    id: 'archive-neon-bloom',
    name: 'Neon Bloom: Afterglow',
    category: 'concert',
    venue: 'Skyline Arena, Mumbai',
    dateTime: '2026-11-15T19:30:00+05:30',
    attendance: 18400,
    image: unsplash('1492684223066-81342ee5ff30'),
    alt: 'Confetti falling over a packed concert crowd',
    highlight: 'A sold-out arena, three encores, and a crowd that refused to leave.',
  },
  {
    id: 'archive-futurestack',
    name: 'FutureStack Summit',
    category: 'conference',
    venue: 'Bombay Exhibition Centre',
    dateTime: '2026-10-08T09:00:00+05:30',
    attendance: 3200,
    image: unsplash('1540575467063-178a50c2df87'),
    alt: 'Conference speaker on a large stage',
    highlight: 'Two days of product thinking, live demos, and hallway conversations.',
  },
  {
    id: 'archive-courtside',
    name: 'Courtside Finals',
    category: 'sports',
    venue: 'NSCI Dome, Mumbai',
    dateTime: '2026-09-21T18:00:00+05:30',
    attendance: 7600,
    image: unsplash('1461896836934-ffe607ba8211'),
    alt: 'Athletes racing under stadium floodlights',
    highlight: 'A final decided in the last twelve seconds of the fourth quarter.',
  },
  {
    id: 'archive-last-encore',
    name: 'The Last Encore',
    category: 'theatre',
    venue: 'Royal Opera House, Mumbai',
    dateTime: '2026-08-30T19:00:00+05:30',
    attendance: 1100,
    image: unsplash('1503095396549-807759245b35'),
    alt: 'Theatre stage under a single spotlight',
    highlight: 'An intimate closing night with a standing ovation that lasted minutes.',
  },
  {
    id: 'archive-midnight',
    name: 'Midnight Frequencies',
    category: 'concert',
    venue: 'AntiSocial, New Delhi',
    dateTime: '2026-07-12T21:00:00+05:30',
    attendance: 800,
    image: unsplash('1524368535928-5b5e00ddc76b'),
    alt: 'Live band performing beneath warm stage lights',
    highlight: 'A sweaty, brilliant club show from four bands on the rise.',
  },
  {
    id: 'archive-design-live',
    name: 'Design Systems Live',
    category: 'conference',
    venue: 'Taj Lands End, Mumbai',
    dateTime: '2026-06-18T10:00:00+05:30',
    attendance: 1400,
    image: unsplash('1511578314322-379afb476865'),
    alt: 'Audience seated in a modern conference hall',
    highlight: 'Designers and engineers sharing the systems behind great products.',
  },
  {
    id: 'archive-city-run',
    name: 'City Marathon Expo',
    category: 'sports',
    venue: 'Marine Drive, Mumbai',
    dateTime: '2026-05-05T06:00:00+05:30',
    attendance: 12000,
    image: unsplash('1556962021-9d0303621643'),
    alt: 'Stadium crowd watching a live sports event',
    highlight: 'A sunrise start, twelve thousand runners, and one electric finish line.',
  },
  {
    id: 'archive-makers',
    name: 'Makers After Dark',
    category: 'theatre',
    venue: 'Phoenix Courtyard, Bengaluru',
    dateTime: '2026-04-14T18:30:00+05:30',
    attendance: 2300,
    image: unsplash('1501386761578-eac5c94b800a'),
    alt: 'Crowd gathered under festival lights at night',
    highlight: 'An open-air evening of performance, food, and local makers.',
  },
];

export function visualForCategory(category) {
  return CATEGORY_VISUALS[String(category || '').toLowerCase()] || CATEGORY_VISUALS.concert;
}
