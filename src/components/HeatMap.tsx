import type { NumberMetric } from '../types/lottery';

type Props = {
  metrics: NumberMetric[];
  selected?: number;
  onSelect: (number: number) => void;
  mode?: 'frequency' | 'momentum';
};

function quantile(values: number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const base = Math.floor(position);
  const rest = position - base;
  return sorted[base + 1] === undefined
    ? sorted[base]
    : sorted[base] + rest * (sorted[base + 1] - sorted[base]);
}

export function HeatMap({ metrics, selected, onSelect, mode = 'frequency' }: Props) {
  const values = metrics.map((metric) =>
    mode === 'frequency' ? metric.hits : metric.momentum,
  );
  const thresholds = [0.2, 0.4, 0.6, 0.8].map((q) => quantile(values, q));

  return (
    <div className="number-grid" aria-label={`${mode} heat map`}>
      {metrics.map((metric) => {
        const value = mode === 'frequency' ? metric.hits : metric.momentum;
        const level =
          value <= thresholds[0]
            ? 0
            : value <= thresholds[1]
              ? 1
              : value <= thresholds[2]
                ? 2
                : value <= thresholds[3]
                  ? 3
                  : 4;

        return (
          <button
            key={metric.number}
            className={`number-cell level-${level} ${
              selected === metric.number ? 'selected' : ''
            }`}
            onClick={() => onSelect(metric.number)}
            title={`Number ${metric.number}: ${metric.hits} appearances`}
          >
            <span className="number">{metric.number}</span>
            <span className="count">
              {mode === 'frequency'
                ? metric.hits
                : metric.momentum > 0
                  ? '▲'
                  : metric.momentum < 0
                    ? '▼'
                    : '■'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
