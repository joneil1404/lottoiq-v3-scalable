import type { Draw, LotteryGame } from '../types/lottery';

export async function fetchDraws(game: LotteryGame): Promise<Draw[]> {
  const response = await fetch(game.dataSource.url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Data service returned ${response.status}`);
  }

  const rows = (await response.json()) as Record<string, unknown>[];
  return rows
    .map(game.dataSource.parser)
    .filter((draw): draw is Draw => draw !== null)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
