import type { Draw, LotteryGame } from '../types/lottery';

function parseMegaMillions(row: Record<string, unknown>): Draw | null {
  const raw = String(row.winning_numbers ?? row.winningnumbers ?? '');
  const values = raw.match(/\d+/g)?.map(Number) ?? [];
  const date = new Date(String(row.draw_date ?? row.drawdate ?? ''));
  const primary = values.slice(0, 5);
  const bonus = Number(row.mega_ball ?? row.megaball ?? values[5]);

  if (
    Number.isNaN(date.getTime()) ||
    primary.length !== 5 ||
    primary.some((n) => n < 1 || n > 70)
  ) {
    return null;
  }

  return {
    date,
    primary,
    bonus: Number.isFinite(bonus) ? bonus : undefined,
  };
}

export const games: LotteryGame[] = [
  {
    id: 'mega-millions',
    name: 'Mega Millions',
    primaryMin: 1,
    primaryMax: 70,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 24,
    drawDays: ['Tuesday', 'Friday'],
    dataSource: {
      type: 'socrata',
      url: 'https://data.ny.gov/resource/5xaw-6ayf.json?$limit=5000&$order=draw_date%20DESC',
      parser: parseMegaMillions,
    },
  },
];

export const defaultGame = games[0];
