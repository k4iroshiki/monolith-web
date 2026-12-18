'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DashCard } from './dash-card';
import { WidgetBody } from './widget-body';
import type { VisitorRange } from '../../lib/api/analytics';
import styles from './dashboard.module.css';

const W = 720;
const H = 260;
const PAD_L = 44;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 30;

interface RangeLink {
  label: string;
  href: string;
  active: boolean;
}

interface VisitorsChartProps {
  className?: string;
  index?: number;
  dates: string[];
  oracle: number[];
  aether: number[];
  aetherEmpty: boolean;
  range: VisitorRange;
  rangeLinks: RangeLink[];
  error?: string | null;
}

function xAt(i: number, n: number): number {
  if (n <= 1) return PAD_L;
  return PAD_L + (i / (n - 1)) * (W - PAD_L - PAD_R);
}

function yAt(value: number, max: number): number {
  const usable = H - PAD_T - PAD_B;
  return PAD_T + usable - (value / max) * usable;
}

function polyPoints(values: number[], max: number): string {
  const n = values.length;
  return values
    .map((v, i) => `${xAt(i, n).toFixed(1)},${yAt(v, max).toFixed(1)}`)
    .join(' ');
}

function labelFor(date: string): string {
  return date.slice(5);
}

export function VisitorsChart({
  className,
  index = 4,
  dates,
  oracle,
  aether,
  aetherEmpty,
  range,
  rangeLinks,
  error,
}: VisitorsChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const n = dates.length;
  const max = Math.max(1, ...oracle, ...aether);
  const oracleTotal = oracle.reduce((a, b) => a + b, 0);
  const oraclePeak = Math.max(...oracle, 0);
  const aetherTotal = aether.reduce((a, b) => a + b, 0);
  const summary = `Estimated unique visitors per day, last ${range.replace('d', ' days')}: ORACLE total ${oracleTotal}, peak ${oraclePeak}; AETHER total ${aetherTotal}.`;

  const mid = Math.round(max / 2);
  const tickValues = max <= 1 ? [0, max] : [0, mid, max];

  function moveFromClientX(clientX: number, svg: SVGSVGElement) {
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < n; i += 1) {
      const dist = Math.abs(xAt(i, n) - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHoverIdx(best);
  }

  function onKeyDown(e: React.KeyboardEvent<SVGSVGElement>) {
    if (n === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      setHoverIdx((prev) => {
        const base = prev ?? 0;
        return Math.min(n - 1, Math.max(0, base + dir));
      });
    } else if (e.key === 'Home') {
      setHoverIdx(0);
    } else if (e.key === 'End') {
      setHoverIdx(n - 1);
    }
  }

  const hoverX = hoverIdx !== null ? xAt(hoverIdx, n) : null;
  const tooltipLeft = hoverX !== null ? `${((hoverX / W) * 100).toFixed(2)}%` : '0';

  return (
    <DashCard
      title="Visitors per day"
      tag="estimate"
      index={index}
      className={className}
    >
      <div className={styles.rangeRow} role="group" aria-label="Chart range">
        {rangeLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.chip} ${link.active ? styles.chipActive : ''}`}
            aria-current={link.active ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <WidgetBody
        error={error ?? undefined}
        skeleton={
          <div className={styles.skelChart}>
            <div className={styles.skelChartBars} />
          </div>
        }
        isEmpty={n === 0}
        emptyText="No visitor series available"
        emptyHint="The analytics series could not be built for this range."
      >
        <div className={styles.chartWrap}>
          <svg
            className={styles.chartSvg}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={summary}
            tabIndex={0}
            onPointerMove={(e) => moveFromClientX(e.clientX, e.currentTarget)}
            onPointerLeave={() => setHoverIdx(null)}
            onKeyDown={onKeyDown}
            onFocus={() => setHoverIdx(0)}
            onBlur={() => setHoverIdx(null)}
          >
            {tickValues.map((tv) => (
              <g key={tv}>
                <line
                  className={styles.chartGrid}
                  x1={PAD_L}
                  x2={W - PAD_R}
                  y1={yAt(tv, max)}
                  y2={yAt(tv, max)}
                />
                <text className={styles.chartTick} x={4} y={yAt(tv, max) + 4}>
                  {tv}
                </text>
              </g>
            ))}

            {dates.map((d, i) => {
              const step = Math.max(1, Math.ceil(n / 6));
              if (i % step !== 0 && i !== n - 1) return null;
              return (
                <text
                  key={d}
                  className={styles.chartTick}
                  x={xAt(i, n)}
                  y={H - 8}
                  textAnchor="middle"
                >
                  {labelFor(d)}
                </text>
              );
            })}

            {hoverX !== null && (
              <line
                className={styles.chartGuide}
                x1={hoverX}
                x2={hoverX}
                y1={PAD_T}
                y2={H - PAD_B}
              />
            )}

            <polyline
              className={`${styles.seriesLine} ${styles.seriesOracle}`}
              points={polyPoints(oracle, max)}
              fill="none"
            />
            <polyline
              className={`${styles.seriesLine} ${styles.seriesAether}`}
              points={polyPoints(aether, max)}
              fill="none"
            />

            {oracle.map((v, i) => (
              <circle
                key={`o-${dates[i]}`}
                className={hoverIdx === i ? styles.pointActive : styles.point}
                cx={xAt(i, n)}
                cy={yAt(v, max)}
                r={hoverIdx === i ? 4 : 2.5}
              />
            ))}
            {aether.map((v, i) => (
              <circle
                key={`a-${dates[i]}`}
                className={`${styles.point} ${styles.pointAether}`}
                cx={xAt(i, n)}
                cy={yAt(v, max)}
                r={hoverIdx === i ? 4 : 2.5}
              />
            ))}
          </svg>

          {hoverIdx !== null && (
            <div className={styles.chartTooltip} style={{ left: tooltipLeft }}>
              <p className={styles.tooltipDate}>{dates[hoverIdx]}</p>
              <p className={styles.tooltipRow}>
                <span className={styles.swatchOracle} aria-hidden="true" />
                ORACLE {oracle[hoverIdx]}
              </p>
              <p className={styles.tooltipRow}>
                <span className={styles.swatchAether} aria-hidden="true" />
                AETHER {aether[hoverIdx]}
              </p>
            </div>
          )}
        </div>

        <ul className={styles.legend} role="list">
          <li className={styles.legendItem}>
            <span className={styles.swatchOracle} aria-hidden="true" />
            ORACLE
          </li>
          <li className={styles.legendItem}>
            <span className={styles.swatchAether} aria-hidden="true" />
            AETHER
            {aetherEmpty && (
              <span className={styles.legendNote}>no data yet (tracker not installed)</span>
            )}
          </li>
        </ul>
        <p className={styles.metricNote}>
          Estimated unique visitors per day. Values are deduplicated per day per site.
        </p>

        <table className="sr-only">
          <caption>Estimated unique visitors per day</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">ORACLE</th>
              <th scope="col">AETHER</th>
            </tr>
          </thead>
          <tbody>
            {dates.map((d, i) => (
              <tr key={d}>
                <td>{d}</td>
                <td>{oracle[i]}</td>
                <td>{aether[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </WidgetBody>
    </DashCard>
  );
}
