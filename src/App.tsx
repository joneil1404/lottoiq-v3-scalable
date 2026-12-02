import { useEffect, useMemo, useState } from 'react';
import './styles.css';
import { games, defaultGame } from './config/games';
import { fetchDraws } from './services/drawService';
import {
  countNumbers,
  getNumberMetrics,
  rowColumnTotals,
  selectWindow,
  topPairs,
} from './analytics/engine';
import type { Draw, WindowOption } from './types/lottery';
import { HeatMap } from './components/HeatMap';
import { MetricCard } from './components/MetricCard';
import { TicketBuilder } from './components/TicketBuilder';
import { HistoricalReplay } from './components/HistoricalReplay';
import { megaMillionsRulePeriods } from './config/gameRules';
import { calculateNormalizedFrequency } from './analytics/normalizedFrequency';
import { NormalizedHeatMap } from './components/NormalizedHeatMap';

type View =
  | 'dashboard'
  | 'heat'
  | 'trends'
  | 'matrix'
  | 'replay'
  | 'ticket'
  | 'stats';

export default function App() {
  const [gameId, setGameId] = useState(defaultGame.id);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [windowOption, setWindowOption] = useState<WindowOption>('365');
  const [view, setView] = useState<View>('dashboard');
  const [selectedNumber, setSelectedNumber] = useState<number>();
  const [replayDraws, setReplayDraws] = useState<Draw[] | null>(null);
  const [status, setStatus] = useState('Loading official results…');

  const game = games.find((item) => item.id === gameId) ?? defaultGame;

  useEffect(() => {
    setStatus('Loading official results…');
    fetchDraws(game)
      .then((results) => {
        setDraws(results);
        setStatus(
          `Loaded ${results.length.toLocaleString()} drawings · latest ${results[0]?.date.toLocaleDateString() ?? 'unknown'}`,
        );
      })
      .catch((error: unknown) => {
        setStatus(
          `Could not load live data: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
        );
      });
  }, [game]);

  const selectedDraws = useMemo(
    () => selectWindow(draws, windowOption),
    [draws, windowOption],
  );
  const metrics = useMemo(
    () => getNumberMetrics(selectedDraws, game),
    [selectedDraws, game],
  );
  const counts = useMemo(
    () => countNumbers(selectedDraws, game),
    [selectedDraws, game],
  );
  const matrix = useMemo(
    () => rowColumnTotals(counts, game),
    [counts, game],
  );

  const hottest = [...metrics].sort((a, b) => b.hits - a.hits)[0];
  const coldest = [...metrics].sort((a, b) => a.hits - b.hits)[0];
  const fastest = [...metrics].sort((a, b) => b.momentum - a.momentum)[0];
  const detail = metrics.find((metric) => metric.number === selectedNumber);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="logo">LQ</div>
          <div>
            <h1>LottoIQ</h1>
            <span>See the story behind every draw</span>
          </div>
        </div>

        <div className="controls">
          <select value={gameId} onChange={(event) => setGameId(event.target.value)}>
            {games.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={windowOption}
            onChange={(event) => setWindowOption(event.target.value as WindowOption)}
          >
            <option value="365">Past 12 months</option>
            <option value="50">Last 50 draws</option>
            <option value="20">Last 20 draws</option>
            <option value="10">Last 10 draws</option>
            <option value="all">All available</option>
          </select>
        </div>
      </header>

      <nav className="nav">
        {(
          [
            ['dashboard', 'Dashboard'],
            ['heat', 'Heat Map'],
            ['trends', 'Trends'],
            ['matrix', 'Matrix Lab'],
            ['replay', 'Historical Replay'],
            ['ticket', 'Ticket Lab'],
            ['stats', 'Statistics'],
          ] as Array<[View, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            className={view === id ? 'active' : ''}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="status">{status}</div>

      <main>
        {view === 'dashboard' && (
          <>
            <section className="hero panel">
              <div className="eyebrow">Scalable lottery intelligence</div>
              <h2>One analytics engine. Any lottery game.</h2>
              <p>
                The game configuration, data source and analytics engine are now
                separated, making new lotteries an extension rather than a rewrite.
              </p>
            </section>
            <section className="metrics">
              <MetricCard label="Draws analyzed" value={selectedDraws.length} />
              <MetricCard
                label="Balls counted"
                value={selectedDraws.length * game.primaryCount}
              />
              <MetricCard
                label="Hottest number"
                value={hottest ? `${hottest.number} · ${hottest.hits}` : '—'}
              />
              <MetricCard
                label="Fastest momentum"
                value={fastest ? fastest.number : '—'}
              />
            </section>
            <section className="two-column">
              <div className="panel">
                <h2>Latest draw</h2>
                <div className="ticket">
                  {selectedDraws[0]?.primary.map((number) => (
                    <span className="ticket-ball" key={number}>
                      {number}
                    </span>
                  ))}
                  {selectedDraws[0]?.bonus && (
                    <span className="ticket-ball bonus">
                      {selectedDraws[0].bonus}
                    </span>
                  )}
                </div>
              </div>
              <div className="panel">
                <h2>Quick insight</h2>
                <p>
                  Column{' '}
                  {matrix.columns.indexOf(Math.max(...matrix.columns)) + 1} is the
                  strongest vertical lane in the selected window.
                </p>
              </div>
            </section>
          </>
        )}

        {view === 'heat' && (
          <section className="two-column">
            <div className="panel">
              <h2>Frequency Heat Map</h2>
              <HeatMap
                metrics={metrics}
                selected={selectedNumber}
                onSelect={setSelectedNumber}
              />
            </div>
            <div className="panel">
              <h2>Number profile</h2>
              {detail ? (
                <>
                  <div className="profile-number">{detail.number}</div>
                  <p>{detail.hits} appearances</p>
                  <p>
                    Last seen:{' '}
                    {detail.lastSeen < 0
                      ? 'not in this window'
                      : detail.lastSeen === 0
                        ? 'latest draw'
                        : `${detail.lastSeen} draws ago`}
                  </p>
                  <p>
                    Average gap:{' '}
                    {detail.averageGap === null
                      ? 'not enough data'
                      : detail.averageGap.toFixed(1)}
                  </p>
                  <p>Longest gap: {detail.longestGap}</p>
                </>
              ) : (
                <p className="muted">Select a number in the grid.</p>
              )}
            </div>
          </section>
        )}

        {view === 'trends' && (
          <section className="panel">
            <h2>Momentum Heat Map</h2>
            <HeatMap
              metrics={metrics}
              selected={selectedNumber}
              onSelect={setSelectedNumber}
              mode="momentum"
            />
          </section>
        )}

        {view === 'matrix' && (
          <section className="two-column">
            <div className="panel">
              <h2>Vertical lanes</h2>
              {matrix.columns.map((total, index) => (
                <div className="bar-row" key={index}>
                  <span>Column {index + 1}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${
                          (total / Math.max(...matrix.columns, 1)) * 100
                        }%`,
                      }}
                    />
                  </div>
                  <strong>{total}</strong>
                </div>
              ))}
            </div>
            <div className="panel">
              <h2>Horizontal bands</h2>
              {matrix.rows.map((total, index) => (
                <div className="bar-row" key={index}>
                  <span>
                    {index * 7 + 1}–{Math.min(index * 7 + 7, game.primaryMax)}
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(total / Math.max(...matrix.rows, 1)) * 100}%` }}
                    />
                  </div>
                  <strong>{total}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {view === 'replay' && (
          <div className="replay-layout">
            <HistoricalReplay
              draws={draws}
              onChange={setReplayDraws}
            />

            <div className="panel">
              <h2>Historical Heat Map</h2>

              <p className="muted">
                Number frequencies through the selected drawing date.
              </p>

              <HeatMap
                metrics={getNumberMetrics(replayDraws ?? draws, game)}
                onSelect={setSelectedNumber}
                selected={selectedNumber}
              />
            </div>
            <div className="panel">
              <h2>Normalized Historical Heat Map</h2>

              <p className="muted">
                Colors represent actual appearances relative to expected
                appearances under the rules in effect at each drawing.
              </p>

              <NormalizedHeatMap
                metrics={calculateNormalizedFrequency(
                  replayDraws ?? draws,
                  megaMillionsRulePeriods,
                  1,
                  70
                )}
              />
            </div>
            <div className="panel">
              <h2>Normalized Frequency Validation</h2>

              <p className="muted">
                Actual appearances compared with expected appearances
                under the historical lottery rules.
              </p>

              <table style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                  <tr>
                    <th>Number</th>
                    <th>Actual</th>
                    <th>Eligible</th>
                    <th>Expected</th>
                    <th>Index</th>
                  </tr>
                </thead>
                <tbody>
                  {calculateNormalizedFrequency(
                    replayDraws ?? draws,
                    megaMillionsRulePeriods,
                    1,
                    70
                  )
                    .filter((metric) =>
                      [2, 48, 56, 65, 70].includes(metric.number)
                    )
                    .map((metric) => (
                      <tr key={metric.number}>
                        <td>{metric.number}</td>
                        <td>{metric.actualHits}</td>
                        <td>{metric.eligibleDraws}</td>
                        <td>{metric.expectedHits.toFixed(2)}</td>
                        <td>
                          {metric.performanceIndex === null
                            ? 'N/A'
                            : metric.performanceIndex.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'ticket' && <TicketBuilder game={game} metrics={metrics} />}

        {view === 'stats' && (
          <section className="two-column">
            <div className="panel">
              <h2>Top co-occurring pairs</h2>
              {topPairs(selectedDraws)
                .slice(0, 15)
                .map(([pair, total]) => (
                  <div className="pair-row" key={pair}>
                    <span>{pair}</span>
                    <strong>{total}</strong>
                  </div>
                ))}
            </div>
            <div className="panel">
              <h2>Range summary</h2>
              <p>
                Hottest: {hottest?.number ?? '—'} with {hottest?.hits ?? 0} hits
              </p>
              <p>
                Coldest: {coldest?.number ?? '—'} with {coldest?.hits ?? 0} hits
              </p>
              <p>
                Average frequency:{' '}
                {selectedDraws.length
                  ? (
                      (selectedDraws.length * game.primaryCount) /
                      (game.primaryMax - game.primaryMin + 1)
                    ).toFixed(1)
                  : '0'}
              </p>
            </div>
          </section>
        )}
      </main>

      <footer>
        Historical analytics only. Past results do not change the probability of
        independent future drawings.
      </footer>
    </div>
  );
}
