
import { useState } from 'react';
import type { Draw } from '../types/lottery';

type Props = {
  draws: Draw[];
  onChange: (draws: Draw[]) => void;
};

export function HistoricalReplay({ draws, onChange }: Props) {
  const [position, setPosition] = useState(100);

  function handleChange(value: number) {
    setPosition(value);

    const chronological = [...draws].reverse();

    const count = Math.max(
      1,
      Math.round((value / 100) * chronological.length)
    );

    const selected = chronological.slice(0, count).reverse();

    onChange(selected);
  }

  const chronological = [...draws].reverse();
  const currentIndex = Math.max(
    0,
    Math.round((position / 100) * chronological.length) - 1
  );
  const currentDate = chronological[currentIndex]?.date;

  return (
    <div className="panel">
      <h2>Historical Replay</h2>

      <p className="muted">
        Move the slider to explore historical lottery results.
      </p>

      <input
        type="range"
        min="1"
        max="100"
        value={position}
        onChange={(event) =>
          handleChange(Number(event.target.value))
        }
        style={{ width: '100%' }}
      />

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: 12
      }}>
        <span>
          {chronological[0]?.date.toLocaleDateString()}
        </span>

        <strong>
          {currentDate?.toLocaleDateString()}
        </strong>

        <span>
          {chronological[
            chronological.length - 1
          ]?.date.toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
