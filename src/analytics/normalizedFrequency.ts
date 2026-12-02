
import type { Draw } from '../types/lottery';
import type { GameRulePeriod } from '../config/gameRules';
import { getRulesForDate } from '../config/gameRules';

export type NormalizedNumberMetric = {
  number: number;
  actualHits: number;
  eligibleDraws: number;
  expectedHits: number;
  performanceIndex: number | null;
};

export function calculateNormalizedFrequency(
  draws: Draw[],
  periods: GameRulePeriod[],
  displayMin: number,
  displayMax: number
): NormalizedNumberMetric[] {
  const metrics: NormalizedNumberMetric[] = [];

  for (let number = displayMin; number <= displayMax; number++) {
    metrics.push({
      number,
      actualHits: 0,
      eligibleDraws: 0,
      expectedHits: 0,
      performanceIndex: null,
    });
  }

  const metricByNumber = new Map(
    metrics.map((metric) => [metric.number, metric])
  );

  for (const draw of draws) {
    const rules = getRulesForDate(draw.date, periods);

    if (!rules) {
      throw new Error(
        `No lottery rules found for ${draw.date.toISOString()}`
      );
    }

    const poolSize =
      rules.primaryMax - rules.primaryMin + 1;

    const probability = rules.primaryCount / poolSize;

    // Each eligible number has the same expected probability
    // of appearing in this drawing.
    for (
      let number = Math.max(displayMin, rules.primaryMin);
      number <= Math.min(displayMax, rules.primaryMax);
      number++
    ) {
      const metric = metricByNumber.get(number);

      if (!metric) continue;

      metric.eligibleDraws += 1;
      metric.expectedHits += probability;
    }

    // Count actual appearances independently of eligibility.
    for (const number of draw.primary) {
      const metric = metricByNumber.get(number);

      if (metric) {
        metric.actualHits += 1;
      }
    }
  }

  for (const metric of metrics) {
    metric.performanceIndex =
      metric.expectedHits > 0
        ? metric.actualHits / metric.expectedHits
        : null;
  }

  return metrics;
}
