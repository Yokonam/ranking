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

export const CHANNEL_NAME = '本日のおすすめ曲';
export const PLAYLIST_TITLE = '【最強】「本日のおすすめ曲」人気曲ランキング【総集編】';

const SECONDS_PER_SONG = 12;
const END_SCREEN_SECONDS = 20;

const modules = import.meta.glob<Ranking>('../data/*.json', {
  eager: true,
  import: 'default',
});

export const rankings: Ranking[] = Object.values(modules).sort((a, b) =>
  b.id.localeCompare(a.id, undefined, { numeric: true }),
);

export const slideSecondsOf = (ranking: Ranking): number =>
  ranking.items.length * SECONDS_PER_SONG;

export const durationOf = (ranking: Ranking): number =>
  slideSecondsOf(ranking) + END_SCREEN_SECONDS;

export const TOP_THUMBNAIL_PATH = '/assets/img/top/thumb_01.jpg';

export const thumbnailPathOf = ({ id }: Ranking): string => `/assets/img/${id}/thumb_01.jpg`;
