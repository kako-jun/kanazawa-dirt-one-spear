import { Prediction, Race, Result, Statistics } from '@/lib/api-client'
import {
  aggregateMonthly,
  cumulativeRoiSeries,
  formatDateJP,
  formatDateShort,
  MonthlyStat,
} from '@/lib/paper-utils'
import SectionHead from '@/components/paper/SectionHead'

/** '2026-04' → '2026年4月' */
const monthLabel = (key: string) => {
  const [y, m] = key.split('-')
  return `${y}年${Number(m)}月`
}

interface RecordsSectionProps {
  results: Result[]
  racesById: Map<string, Race>
  predictionsById: Map<string, Prediction>
  statistics: Statistics | null
}

const INK = '#1B1815'
const RED = '#B5121B'
const PAPER = '#F5EDD8'

/** 累計回収率の折れ線グラフ（月末時点、実購入分の積み上げ） */
function CumulativeChart({ monthly }: { monthly: MonthlyStat[] }) {
  const points = cumulativeRoiSeries(monthly)
  if (points.length === 0) {
    return (
      <p>
        回収率は実購入の記録（購入金額と払戻金額）がある分だけで集計する。まだ実購入の記録がないため、累計回収率のグラフは出せない。
      </p>
    )
  }
  const W = 520
  const base = 104
  const top = 10
  const x0 = 44
  const x1 = 494
  const maxRoi = Math.max(...points.map((p) => p.roi))
  const yMax = Math.max(125, Math.ceil(maxRoi / 25) * 25)
  const y = (v: number) => base - (v / yMax) * (base - top)
  const x = (i: number) =>
    points.length === 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (points.length - 1)
  const last = points[points.length - 1]

  return (
    <svg
      viewBox={`0 0 ${W} 132`}
      role="img"
      aria-label={`累計回収率の推移グラフ。最新は${last.roi.toFixed(0)}%`}
    >
      <line x1={x0 - 6} y1={base} x2={x1 + 6} y2={base} stroke={INK} strokeWidth={1.4} />
      <line
        x1={x0 - 6}
        y1={y(yMax / 2)}
        x2={x1 + 6}
        y2={y(yMax / 2)}
        stroke={INK}
        strokeWidth={0.7}
        strokeDasharray="2 3"
        opacity={0.55}
      />
      <line
        x1={x0 - 6}
        y1={y(100)}
        x2={x1 + 6}
        y2={y(100)}
        stroke={RED}
        strokeWidth={1}
        strokeDasharray="5 3"
      />
      <g fontSize={9.5} fill={INK} fontFamily="sans-serif">
        <text x={x0 - 12} y={y(yMax) + 3} textAnchor="end">
          {Math.round(yMax)}
        </text>
        <text x={x0 - 12} y={y(yMax / 2) + 3} textAnchor="end">
          {Math.round(yMax / 2)}
        </text>
        <text x={x0 - 12} y={base + 3} textAnchor="end">
          0
        </text>
      </g>
      {points.length > 1 && (
        <polyline
          points={points.map((p, i) => `${x(i)},${y(p.roi)}`).join(' ')}
          fill="none"
          stroke={RED}
          strokeWidth={1.8}
        />
      )}
      <g fill={PAPER} stroke={RED} strokeWidth={1.8}>
        {points.map((p, i) => (
          <circle key={p.key} cx={x(i)} cy={y(p.roi)} r={3} />
        ))}
      </g>
      <text
        x={x(points.length - 1)}
        y={y(last.roi) + 18}
        fontSize={12}
        fontWeight={700}
        fill={RED}
        textAnchor="end"
        fontFamily="Georgia, serif"
      >
        {last.roi.toFixed(0)}%
      </text>
      <g fontSize={10} fill={INK} textAnchor="middle" fontFamily="sans-serif">
        {points.map((p, i) => (
          <text key={p.key} x={x(i)} y={122}>
            {p.label}
          </text>
        ))}
      </g>
    </svg>
  )
}

/** 月別の回収率（棒）と的中率（折れ線）の複合グラフ */
function MonthlyChart({ monthly }: { monthly: MonthlyStat[] }) {
  const W = 520
  const base = 156
  const top = 25
  const x0 = 44
  const x1 = 484
  const roiValues = monthly.map((m) => m.roi).filter((v): v is number => v != null)
  const maxRoi = roiValues.length > 0 ? Math.max(...roiValues) : 0
  const roiMax = Math.max(150, Math.ceil(maxRoi / 50) * 50)
  const maxHit = Math.max(...monthly.map((m) => m.hitRate), 0)
  const hitMax = Math.max(15, Math.ceil(maxHit / 5) * 5)
  const yRoi = (v: number) => base - (v / roiMax) * (base - top)
  const yHit = (v: number) => base - (v / hitMax) * (base - top)
  const slot = (x1 - x0) / monthly.length
  const barW = Math.min(32, slot * 0.55)
  const cx = (i: number) => x0 + slot * i + slot / 2
  const ticks = [0, roiMax / 3, (roiMax * 2) / 3, roiMax]

  return (
    <svg
      viewBox={`0 0 ${W} 180`}
      role="img"
      aria-label="月別回収率の棒グラフと的中率の折れ線グラフ"
    >
      <line x1={x0 - 8} y1={base} x2={x1 + 30} y2={base} stroke={INK} strokeWidth={1.4} />
      {ticks.slice(1, 3).map((t) => (
        <line
          key={t}
          x1={x0 - 8}
          y1={yRoi(t)}
          x2={x1 + 30}
          y2={yRoi(t)}
          stroke={INK}
          strokeWidth={0.7}
          strokeDasharray="2 3"
          opacity={0.55}
        />
      ))}
      <line
        x1={x0 - 8}
        y1={yRoi(100)}
        x2={x1 + 30}
        y2={yRoi(100)}
        stroke={RED}
        strokeWidth={1}
        strokeDasharray="5 3"
      />
      <g fontSize={9} fill={INK} fontFamily="sans-serif">
        {ticks.map((t) => (
          <text key={t} x={x0 - 14} y={yRoi(t) + 3} textAnchor="end">
            {Math.round(t)}
          </text>
        ))}
        {ticks.map((t, i) => (
          <text key={t} x={x1 + 34} y={yRoi(t) + 3}>
            {Math.round((hitMax * i) / 3)}%
          </text>
        ))}
      </g>
      <g>
        {monthly.map((m, i) =>
          m.roi != null ? (
            <rect
              key={m.key}
              x={cx(i) - barW / 2}
              y={yRoi(m.roi)}
              width={barW}
              height={base - yRoi(m.roi)}
              fill={m.roi >= 100 ? RED : INK}
            />
          ) : null,
        )}
      </g>
      <g fontSize={10} fontWeight={700} fill={INK} textAnchor="middle" fontFamily="Georgia, serif">
        {monthly.map((m, i) =>
          m.roi != null ? (
            <text key={m.key} x={cx(i)} y={yRoi(m.roi) - 5}>
              {Math.round(m.roi)}
            </text>
          ) : null,
        )}
      </g>
      {monthly.length > 1 && (
        <polyline
          points={monthly.map((m, i) => `${cx(i)},${yHit(m.hitRate)}`).join(' ')}
          fill="none"
          stroke={RED}
          strokeWidth={1.6}
        />
      )}
      <g fill={PAPER} stroke={RED} strokeWidth={1.6}>
        {monthly.map((m, i) => (
          <circle key={m.key} cx={cx(i)} cy={yHit(m.hitRate)} r={2.6} />
        ))}
      </g>
      <g fontSize={10} fill={INK} textAnchor="middle" fontFamily="sans-serif">
        {monthly.map((m, i) => (
          <text key={m.key} x={cx(i)} y={170}>
            {m.label}
          </text>
        ))}
      </g>
    </svg>
  )
}

/**
 * 「本紙の成績」の面（過去のまとまり）。
 * 前号の成績＋累計回収率グラフ、月別グラフ・集計表、直近の成績、
 * 通算の数字帯。すべて統計APIと結果履歴の実項目から組み立てる。
 */
export default function RecordsSection({
  results,
  racesById,
  predictionsById,
  statistics,
}: RecordsSectionProps) {
  const monthlyAll = aggregateMonthly(results)
  const monthly = monthlyAll.slice(-8)
  const latest = results[0]
  const latestRace = latest ? racesById.get(latest.race_id) : undefined
  const latestPrediction = latest ? predictionsById.get(latest.race_id) : undefined

  const totals = statistics
    ? {
        predictions: statistics.total_predictions,
        hits: statistics.hit_count,
        hitRate: statistics.hit_rate,
        roi: statistics.roi,
        maxPayout: statistics.max_payout,
        races: statistics.total_races,
      }
    : {
        predictions: results.length,
        hits: results.filter((r) => r.prediction_hit).length,
        hitRate:
          results.length > 0
            ? (results.filter((r) => r.prediction_hit).length / results.length) * 100
            : 0,
        roi: cumulativeRoiSeries(monthlyAll).slice(-1)[0]?.roi ?? 0,
        maxPayout: Math.max(0, ...results.map((r) => r.payout_trifecta ?? 0)),
        races: racesById.size,
      }

  const maxPayoutResult = results.find(
    (r) => totals.maxPayout > 0 && r.payout_trifecta === totals.maxPayout,
  )
  const bestMonth = monthlyAll
    .filter((m) => m.roi != null)
    .sort((a, b) => (b.roi as number) - (a.roi as number))[0]
  const latestHit = results.find((r) => r.prediction_hit)
  const dateOf = (r: Result) => {
    const race = racesById.get(r.race_id)
    return race ? race.date : r.recorded_at
  }

  return (
    <>
      <SectionHead
        title="本紙の成績"
        sub="前号の結果と累計の推移、月別と直近の成績。集計は本紙の予想のみ。"
      />
      {results.length === 0 ? (
        <div className="np-seiseki-panes">
          <section className="np-seiseki-pane" aria-label="本紙の成績">
            <p>結果データがまだありません。結果が記録され次第、この面に成績を載せます。</p>
          </section>
        </div>
      ) : (
        <>
          <div className="np-seiseki-panes">
            <section className="np-seiseki-pane" aria-label="前号の成績">
              <h3>
                前号の成績{' '}
                <span className="np-h3-sub">
                  {latestRace
                    ? `${formatDateJP(latestRace.date)} 第${latestRace.race_number}R`
                    : latest
                      ? formatDateJP(latest.recorded_at)
                      : ''}
                </span>
              </h3>
              {latest && (
                <>
                  <p>
                    この日の一本槍は{' '}
                    {latestPrediction ? (
                      <span className="np-big">
                        {latestPrediction.first} → {latestPrediction.second} →{' '}
                        {latestPrediction.third}
                      </span>
                    ) : (
                      '（記録なし）'
                    )}{' '}
                    で{latest.prediction_hit ? '的中' : '不的中'}。結果は{' '}
                    <span className="np-big">
                      {latest.first} → {latest.second} → {latest.third}
                    </span>
                    。
                    {latest.payout_trifecta != null &&
                      `三連単の配当は ${latest.payout_trifecta.toLocaleString()}円。`}
                  </p>
                  {latestPrediction && latest.payout_trifecta != null && (
                    <table>
                      <tbody>
                        <tr>
                          <td>
                            三連単 {latestPrediction.first}→{latestPrediction.second}→
                            {latestPrediction.third}
                          </td>
                          <td className="np-num">
                            {latest.payout_trifecta.toLocaleString()}円
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                  {latest.memo && <p className="np-kaiko">回顧: {latest.memo}</p>}
                </>
              )}
            </section>
            <section className="np-seiseki-pane" aria-label="累計回収率の推移">
              <h3>
                累計回収率の推移{' '}
                <span className="np-h3-sub">
                  {monthlyAll.length > 0
                    ? `${monthLabel(monthlyAll[0].key)}〜${monthLabel(monthlyAll[monthlyAll.length - 1].key)}・月末時点`
                    : ''}
                </span>
              </h3>
              <CumulativeChart monthly={monthlyAll} />
              <p className="np-ruikei-note">
                通算 <b>{totals.predictions}戦{totals.hits}中</b>・的中率{' '}
                <b>{totals.hitRate.toFixed(1)}%</b>・回収率 <b>{totals.roi.toFixed(1)}%</b>
                。赤破線（100%）が損益分岐で、本紙はまだその
                {totals.roi >= 100 ? '上' : '下'}にある。
              </p>
            </section>
          </div>

          <div className="np-seiseki-panes">
            <section className="np-seiseki-pane" aria-label="月別の回収率と的中率">
              <h3>
                月別の回収率と的中率{' '}
                <span className="np-h3-sub">直近{monthly.length}か月</span>
              </h3>
              <MonthlyChart monthly={monthly} />
              <table className="np-monthly">
                <thead>
                  <tr>
                    <th>月</th>
                    <th>予想</th>
                    <th>的中</th>
                    <th>的中率</th>
                    <th>回収率</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.map((m) => (
                    <tr key={m.key}>
                      <td>{m.label}</td>
                      <td>{m.count}</td>
                      <td>{m.hits}</td>
                      <td>{m.hitRate.toFixed(1)}%</td>
                      <td>{m.roi != null ? `${Math.round(m.roi)}%` : '—'}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>通算</td>
                    <td>{totals.predictions}</td>
                    <td>{totals.hits}</td>
                    <td>{totals.hitRate.toFixed(1)}%</td>
                    <td>{Math.round(totals.roi)}%</td>
                  </tr>
                </tbody>
              </table>
            </section>
            <section className="np-seiseki-pane" aria-label="直近の成績">
              <h3>
                直近の成績 <span className="np-h3-sub">新しい順・{Math.min(10, results.length)}件</span>
              </h3>
              <table className="np-results">
                <thead>
                  <tr>
                    <th>日付</th>
                    <th className="np-ctr">R</th>
                    <th className="np-c">本紙予想</th>
                    <th className="np-c">結果</th>
                    <th className="np-ctr">判定</th>
                    <th className="np-num">三連単配当</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 10).map((r) => {
                    const race = racesById.get(r.race_id)
                    const pred = predictionsById.get(r.race_id)
                    return (
                      <tr key={r.result_id}>
                        <td>{formatDateShort(dateOf(r))}</td>
                        <td className="np-ctr">{race ? race.race_number : '—'}</td>
                        <td className="np-c">
                          {pred ? `${pred.first}→${pred.second}→${pred.third}` : '—'}
                        </td>
                        <td className="np-c">
                          {r.first}→{r.second}→{r.third}
                        </td>
                        <td className={r.prediction_hit ? 'np-hit' : 'np-miss'}>
                          {r.prediction_hit ? '的中' : '×'}
                        </td>
                        <td className="np-num">
                          {r.payout_trifecta != null
                            ? `${r.payout_trifecta.toLocaleString()}円`
                            : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <div className="np-records">
                <table>
                  <tbody>
                    {maxPayoutResult && (
                      <tr>
                        <td>最高配当</td>
                        <td className="np-num">
                          <b>{totals.maxPayout.toLocaleString()}円</b>（
                          {formatDateShort(dateOf(maxPayoutResult))}
                          {racesById.get(maxPayoutResult.race_id)
                            ? ` 第${racesById.get(maxPayoutResult.race_id)?.race_number}R`
                            : ''}
                          、{maxPayoutResult.first}→{maxPayoutResult.second}→
                          {maxPayoutResult.third}
                          {maxPayoutResult.prediction_hit ? 'で的中' : ''}）
                        </td>
                      </tr>
                    )}
                    {bestMonth && (
                      <tr>
                        <td>月間ベスト</td>
                        <td className="np-num">
                          回収率 <b>{Math.round(bestMonth.roi as number)}%</b>（{bestMonth.label}）
                        </td>
                      </tr>
                    )}
                    {latestHit && (
                      <tr>
                        <td>直近の的中</td>
                        <td className="np-num">
                          {formatDateShort(dateOf(latestHit))}
                          {latestHit.payout_trifecta != null &&
                            `（${latestHit.payout_trifecta.toLocaleString()}円）`}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="np-seiseki-total" aria-label="通算成績">
            <div className="np-cell">
              <div className="np-lbl">総予想数</div>
              <div className="np-val">{totals.predictions}</div>
            </div>
            <div className="np-cell">
              <div className="np-lbl">的中</div>
              <div className="np-val">{totals.hits}</div>
            </div>
            <div className="np-cell">
              <div className="np-lbl">的中率</div>
              <div className="np-val np-red">{totals.hitRate.toFixed(1)}%</div>
            </div>
            <div className="np-cell">
              <div className="np-lbl">回収率</div>
              <div className="np-val">{totals.roi.toFixed(1)}%</div>
            </div>
            <div className="np-cell">
              <div className="np-lbl">最高配当</div>
              <div className="np-val">
                {totals.maxPayout.toLocaleString()}
                <small>円</small>
              </div>
            </div>
            <div className="np-cell">
              <div className="np-lbl">総レース数</div>
              <div className="np-val">{totals.races}</div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
