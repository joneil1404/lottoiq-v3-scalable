
export type GameRulePeriod = {
  effectiveFrom: string;
  effectiveTo?: string;
  primaryMin: number;
  primaryMax: number;
  primaryCount: number;
  bonusMin: number;
  bonusMax: number;
};

export const megaMillionsRulePeriods: GameRulePeriod[] = [
  {
    effectiveFrom: '2002-05-17',
    effectiveTo: '2005-06-21',
    primaryMin: 1,
    primaryMax: 52,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 52,
  },
  {
    effectiveFrom: '2005-06-22',
    effectiveTo: '2013-10-21',
    primaryMin: 1,
    primaryMax: 56,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 46,
  },
  {
    effectiveFrom: '2013-10-22',
    effectiveTo: '2017-10-30',
    primaryMin: 1,
    primaryMax: 75,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 15,
  },
  {
    effectiveFrom: '2017-10-31',
    effectiveTo: '2025-04-07',
    primaryMin: 1,
    primaryMax: 70,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 25,
  },
  {
    effectiveFrom: '2025-04-08',
    primaryMin: 1,
    primaryMax: 70,
    primaryCount: 5,
    bonusMin: 1,
    bonusMax: 24,
  },
];

export function getRulesForDate(
  date: Date,
  periods: GameRulePeriod[]
): GameRulePeriod | undefined {
  const drawDate = date.toISOString().slice(0, 10);

  return periods.find((period) => {
    const afterStart = drawDate >= period.effectiveFrom;
    const beforeEnd =
      !period.effectiveTo || drawDate <= period.effectiveTo;

    return afterStart && beforeEnd;
  });
}
