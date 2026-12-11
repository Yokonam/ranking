export interface Song {
  title: string;
  artist: string;
  img: string;
  href: string;
}

export interface Ranking {
  id: string;
  title: string;
  items: Song[];
}

const SECONDS_PER_SONG = 12;

const modules = import.meta.glob<Ranking>('../data/*.json', {
  eager: true,
  import: 'default',
});

export const rankings: Ranking[] = Object.values(modules).sort((a, b) =>
  b.id.localeCompare(a.id, undefined, { numeric: true }),
);

export const durationOf = (ranking: Ranking): number =>
  ranking.items.length * SECONDS_PER_SONG;
