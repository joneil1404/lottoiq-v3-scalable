import type { Draw, LotteryGame, NumberMetric, WindowOption } from '../types/lottery';

export function selectWindow(draws: Draw[], option: WindowOption): Draw[] {
  if (option === 'all') return draws;
  if (option === '365') {
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 1);
    return draws.filter((draw) => draw.date >= cutoff);
  }
  return draws.slice(0, Number(option));
}

export function countNumbers(draws: Draw[], game: LotteryGame): number[] {
  const counts = Array(game.primaryMax + 1).fill(0) as number[];
  draws.forEach((draw) => draw.primary.forEach((number) => counts[number]++));
  return counts;
}

export function getNumberMetrics(draws: Draw[], game: LotteryGame): NumberMetric[] {
  const counts = countNumbers(draws, game);
  const half = Math.max(1, Math.floor(draws.length / 2));
  const recentCounts = countNumbers(draws.slice(0, half), game);
  const earlierCounts = countNumbers(draws.slice(half), game);

  return Array.from(
    { length: game.primaryMax - game.primaryMin + 1 },
    (_, index): NumberMetric => {
      const number = game.primaryMin + index;
      const appearances = draws
        .map((draw, drawIndex) => (draw.primary.includes(number) ? drawIndex : -1))
        .filter((drawIndex) => drawIndex >= 0);

      const gaps = appearances.slice(1).map((value, i) => value - appearances[i] - 1);

      return {
        number,
        hits: counts[number],
        lastSeen: appearances[0] ?? -1,
        momentum:
          recentCounts[number] / half -
          earlierCounts[number] / Math.max(1, draws.length - half),
        averageGap: gaps.length
          ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
          : null,
        longestGap: gaps.length ? Math.max(...gaps) : appearances[0] ?? draws.length,
      };
    },
  );
}

export function rowColumnTotals(
  counts: number[],
  game: LotteryGame,
  columns = 7,
): { rows: number[]; columns: number[] } {
  const columnTotals = Array(columns).fill(0) as number[];
  const rowCount = Math.ceil((game.primaryMax - game.primaryMin + 1) / columns);
  const rowTotals = Array(rowCount).fill(0) as number[];

  for (let number = game.primaryMin; number <= game.primaryMax; number++) {
    const zeroBased = number - game.primaryMin;
    columnTotals[zeroBased % columns] += counts[number];
    rowTotals[Math.floor(zeroBased / columns)] += counts[number];
  }

  return { rows: rowTotals, columns: columnTotals };
}

export function topPairs(draws: Draw[]): Array<[string, number]> {
  const pairs = new Map<string, number>();

  draws.forEach((draw) => {
    for (let i = 0; i < draw.primary.length - 1; i++) {
      for (let j = i + 1; j < draw.primary.length; j++) {
        const key = `${draw.primary[i]}-${draw.primary[j]}`;
        pairs.set(key, (pairs.get(key) ?? 0) + 1);
      }
    }
  });

  return [...pairs.entries()].sort((a, b) => b[1] - a[1]);
}
