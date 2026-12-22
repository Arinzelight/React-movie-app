import { slugify } from "./slug";

/**
 * TMDB genres (ids have been stable for years, so they live here instead of
 * being fetched: genre pages can be generated at build time and unknown
 * genres return a real 404). Each gets a landing page such as
 * /movies/genre/horror with its own heading and intro text.
 */

const MOVIE = [
  [
    28,
    "Action",
    "Car chases, shoot-outs and heroes against impossible odds. These are the action movies people are watching right now, from big-budget blockbusters to lean, hard-hitting thrillers.",
  ],
  [
    12,
    "Adventure",
    "Treasure hunts, lost worlds and journeys that change everyone who takes them. Pick an adventure movie for a night of escapism.",
  ],
  [
    16,
    "Animation",
    "Animated movies for every age, from family favourites and Pixar-style crowd-pleasers to anime and grown-up stop-motion.",
  ],
  [
    35,
    "Comedy",
    "When you just need to laugh: romantic comedies, buddy comedies, satires and the feel-good films everyone is recommending.",
  ],
  [
    80,
    "Crime",
    "Heists, gangsters, detectives and the people caught between them. Crime movies ranked by what's popular and what critics rate highest.",
  ],
  [
    99,
    "Documentary",
    "True stories about music, sport, nature, crime and history, told by the people who lived them.",
  ],
  [
    18,
    "Drama",
    "Character-driven stories that stay with you: award winners, true stories and quiet films worth your full attention.",
  ],
  [
    10751,
    "Family",
    "Movies the whole family can agree on, with something for the kids and enough wit to keep the adults watching too.",
  ],
  [
    14,
    "Fantasy",
    "Magic, myths, dragons and other worlds. Fantasy movies from sweeping epics to fairy tales.",
  ],
  [
    36,
    "History",
    "Real events brought to the screen: wars, revolutions, royal courts and the people who shaped them.",
  ],
  [
    27,
    "Horror",
    "Slashers, ghosts, possession and slow-burn dread. Horror movies for a night with the lights off, from new releases to cult classics.",
  ],
  [
    10402,
    "Music",
    "Biopics, concert films and stories about musicians chasing the sound in their head.",
  ],
  [
    9648,
    "Mystery",
    "Whodunits, puzzles and twists you won't see coming. Mystery movies that keep you guessing until the final scene.",
  ],
  [
    10749,
    "Romance",
    "Love stories in every form: sweeping romances, romantic comedies and heartbreakers worth the tears.",
  ],
  [
    878,
    "Science Fiction",
    "Space, time travel, artificial intelligence and possible futures. Sci-fi movies, from mind-bending originals to big-screen spectacles.",
  ],
  [
    10770,
    "TV Movie",
    "Movies made for television and streaming, including holiday films, true-crime dramas and network specials.",
    "TV Movies",
  ],
  [
    53,
    "Thriller",
    "Tense, twisty and impossible to pause: psychological thrillers, spy stories and edge-of-your-seat suspense.",
  ],
  [
    10752,
    "War",
    "Stories from the front lines and the home front, from epic battle films to intimate portraits of soldiers and survivors.",
  ],
  [
    37,
    "Western",
    "Outlaws, sheriffs and the open frontier. Classic and modern westerns, from spaghetti westerns to revisionist takes.",
  ],
];

const TV = [
  [
    10759,
    "Action & Adventure",
    "High-stakes series full of missions, fights and cliffhangers that make you start the next episode straight away.",
    "Action & Adventure Series",
  ],
  [
    16,
    "Animation",
    "Animated series for every age, from anime and adult animation to family cartoons.",
    "Animated Series",
  ],
  [
    35,
    "Comedy",
    "Sitcoms, sketch shows and comedy-dramas to binge or rewatch for the tenth time.",
    "Comedy Series",
  ],
  [
    80,
    "Crime",
    "Detectives, cartels, con artists and courtroom battles. Crime series built for bingeing.",
    "Crime Series",
  ],
  [
    99,
    "Documentary",
    "Documentary series that go deep on true crime, sport, nature, music and history.",
    "Documentary Series",
  ],
  [
    18,
    "Drama",
    "Prestige dramas, family sagas and slow-burn stories with characters you'll miss when the finale ends.",
    "Drama Series",
  ],
  [
    10751,
    "Family",
    "Shows the whole household can watch together.",
    "Family Shows",
  ],
  [
    10762,
    "Kids",
    "Safe, fun picks for children, from preschool favourites to shows for older kids.",
    "Kids' Shows",
  ],
  [
    9648,
    "Mystery",
    "Series built on secrets, from small-town murders to puzzle-box shows that keep fans theorising.",
    "Mystery Series",
  ],
  [
    10763,
    "News",
    "News programmes and current-affairs shows from around the world.",
    "News Shows",
  ],
  [
    10764,
    "Reality",
    "Competitions, dating shows and real lives on camera. Reality TV ranked by what people are watching.",
    "Reality Shows",
  ],
  [
    10765,
    "Sci-Fi & Fantasy",
    "Spaceships, magic, dystopias and alternate worlds. The sci-fi and fantasy series everyone is talking about.",
    "Sci-Fi & Fantasy Series",
  ],
  [
    10766,
    "Soap",
    "Long-running serials full of family feuds, secret affairs and dramatic reveals.",
    "Soap Operas",
  ],
  [
    10767,
    "Talk",
    "Late-night shows, interviews and panel shows.",
    "Talk Shows",
  ],
  [
    10768,
    "War & Politics",
    "Political thrillers, war dramas and the power struggles behind them.",
    "War & Politics Series",
  ],
  [
    37,
    "Western",
    "Frontier stories for the small screen, from ranch family sagas to gritty outlaw dramas.",
    "Western Series",
  ],
];

const build = (rows, type) =>
  rows.map(([id, name, intro, plural]) => ({
    id,
    name,
    slug: slugify(name),
    intro,
    plural: plural || `${name} ${type === "tv" ? "Series" : "Movies"}`,
  }));

export const GENRES = { movie: build(MOVIE, "movie"), tv: build(TV, "tv") };

/** id + name only: what the client-side genre chips need. */
export const genreChips = (type) =>
  GENRES[type].map(({ id, name }) => ({ id, name }));

export const genreBySlug = (type, slug) =>
  GENRES[type]?.find((g) => g.slug === slug) || null;

export const genreById = (type, id) =>
  GENRES[type]?.find((g) => g.id === Number(id)) || null;

/** /movies/genre/horror, /series/genre/sci-fi-and-fantasy */
export const genrePath = (type, genre) =>
  `/${type === "tv" ? "series" : "movies"}/genre/${genre.slug}`;
