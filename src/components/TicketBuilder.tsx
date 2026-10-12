import { useMemo, useState } from 'react';
import type { LotteryGame, NumberMetric } from '../types/lottery';

type Props = { game: LotteryGame; metrics: NumberMetric[] };

function randomFrom<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)];
}

export function TicketBuilder({ game, metrics }: Props) {
  const [strategy, setStrategy] = useState('balanced');
  const [ticket, setTicket] = useState<number[]>([]);

  const rankedHot = useMemo(
    () => [...metrics].sort((a, b) => b.hits - a.hits),
    [metrics],
  );
  const rankedCold = useMemo(
    () => [...metrics].sort((a, b) => a.hits - b.hits),
    [metrics],
  );
  const rankedMomentum = useMemo(
    () => [...metrics].sort((a, b) => b.momentum - a.momentum),
    [metrics],
  );

  function generate() {
    let pool = metrics.map((metric) => metric.number);
    if (strategy === 'hot') pool = rankedHot.slice(0, 25).map((m) => m.number);
    if (strategy === 'cold') pool = rankedCold.slice(0, 25).map((m) => m.number);
    if (strategy === 'momentum')
      pool = rankedMomentum.slice(0, 25).map((m) => m.number);

    const generated: number[] = [];
    while (generated.length < game.primaryCount) {
      const number = randomFrom(pool);
      if (!generated.includes(number)) generated.push(number);
    }
    setTicket(generated.sort((a, b) => a - b));
  }

  return (
    <div className="panel">
      <h2>Ticket Lab</h2>
      <p className="muted">
        Strategies describe historical structure only and do not improve the odds.
      </p>
      <label>
        Strategy
        <select value={strategy} onChange={(event) => setStrategy(event.target.value)}>
          <option value="balanced">Balanced</option>
          <option value="hot">Hot numbers</option>
          <option value="cold">Cold numbers</option>
          <option value="momentum">Momentum</option>
          <option value="random">Pure random</option>
        </select>
      </label>
      <button className="primary-button" onClick={generate}>
        Generate ticket
      </button>
      <div className="ticket">
        {ticket.map((number) => (
          <span className="ticket-ball" key={number}>
            {number}
          </span>
        ))}
      </div>
    </div>
  );
}
