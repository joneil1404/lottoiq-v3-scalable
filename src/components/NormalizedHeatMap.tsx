
import type { NormalizedNumberMetric } from '../analytics/normalizedFrequency';

type Props = {
  metrics: NormalizedNumberMetric[];
};

export function NormalizedHeatMap({ metrics }: Props) {
  function getHeatLevel(index: number | null): string {
    if (index === null) return 'not-eligible';
    if (index < 0.70) return 'level-0';
    if (index < 0.90) return 'level-1';
    if (index < 1.10) return 'level-2';
    if (index < 1.30) return 'level-3';
    return 'level-4';
  }

  return (
    <div className="number-grid">
      {metrics.map((metric) => (
        <div
          key={metric.number}
          className={`number-cell ${getHeatLevel(
            metric.performanceIndex
          )}`}
          title={`Number ${metric.number}: ${
            metric.actualHits
          } actual, ${metric.expectedHits.toFixed(2)} expected`}
        >
          <span className="number">{metric.number}</span>

          <span className="count">
            {metric.performanceIndex === null
              ? 'N/A'
              : metric.performanceIndex.toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  );
}
