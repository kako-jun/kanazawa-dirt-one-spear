import { Entry, Prediction, Race } from '@/lib/api-client'

interface EntriesTableProps {
  race: Race
  prediction: Prediction | null
}

/** 予想に基づく印（◎=1着予想、○=2着予想、▲=3着予想） */
export function markFor(horseNumber: number, prediction: Prediction | null): string {
  if (!prediction) return ''
  if (horseNumber === prediction.first) return '◎'
  if (horseNumber === prediction.second) return '○'
  if (horseNumber === prediction.third) return '▲'
  return ''
}

function EntryRows({ entries, prediction }: { entries: Entry[]; prediction: Prediction | null }) {
  return (
    <>
      {entries.map((entry) => {
        const mark = markFor(entry.horse_number, prediction)
        const picked = mark !== ''
        return (
          <tr key={entry.entry_id} className={picked ? 'np-pick' : undefined}>
            <td className="np-ctr">
              <span className={`np-waku np-w${entry.gate_number}`}>{entry.gate_number}</span>
            </td>
            <td className="np-umaban">{entry.horse_number}</td>
            <td className={`np-mark${mark === '◎' ? ' np-top' : ''}`}>{mark}</td>
            <td className="np-name">{entry.horse.name}</td>
            <td className="np-ctr">
              {entry.horse.gender}
              {entry.horse.age}
            </td>
            <td className="np-num">{entry.weight.toFixed(1)}</td>
            <td>{entry.jockey}</td>
            <td className="np-recent">
              {entry.past_results && entry.past_results.length > 0
                ? entry.past_results.map((r, i) => (
                    <span key={i}>
                      {i > 0 ? ' ' : ''}
                      {r === 1 ? <b>1</b> : r}
                    </span>
                  ))
                : '—'}
            </td>
            <td className="np-num">{entry.odds != null ? entry.odds.toFixed(1) : '—'}</td>
          </tr>
        )
      })}
    </>
  )
}

function EntriesTableHead() {
  return (
    <thead>
      <tr>
        <th className="np-ctr">枠</th>
        <th className="np-ctr">馬番</th>
        <th className="np-ctr">印</th>
        <th>馬名</th>
        <th className="np-ctr">性齢</th>
        <th className="np-num">斤量</th>
        <th>騎手</th>
        <th>近走</th>
        <th className="np-num">単勝</th>
      </tr>
    </thead>
  )
}

/**
 * 出馬表。項目は出馬表APIの実項目だけ（枠番・馬番・馬名・性齢・
 * 斤量・騎手・近走着順・単勝オッズ）。PC幅では前半／後半の
 * 2ペインに割り、スマホでは縦に積む（1行＝1頭の対応は
 * 表の中だけで完結するので、分割しても対応は崩れない）。
 */
export default function EntriesTable({ race, prediction }: EntriesTableProps) {
  const entries = [...race.entries].sort((a, b) => a.horse_number - b.horse_number)
  const gates = Array.from(new Set(entries.map((e) => e.gate_number))).sort((a, b) => a - b)
  const half = Math.ceil(entries.length / 2)
  const firstHalf = entries.slice(0, half)
  const secondHalf = entries.slice(half)

  return (
    <>
      <div className="np-waku-band" aria-hidden="true">
        {gates.map((g) => (
          <span key={g} className={`np-w${g}`}>
            {g}
          </span>
        ))}
      </div>
      <div className="np-uma-panes">
        <div className="np-table-wrap">
          <table className="np-umabashira">
            <caption>
              第{race.race_number}R {race.name} — ダート{race.distance}m
              {secondHalf.length > 0 &&
                `（${firstHalf[0]?.horse_number}〜${firstHalf[firstHalf.length - 1]?.horse_number}番）`}
            </caption>
            <EntriesTableHead />
            <tbody>
              <EntryRows entries={firstHalf} prediction={prediction} />
            </tbody>
          </table>
        </div>
        {secondHalf.length > 0 && (
          <div className="np-table-wrap">
            <table className="np-umabashira">
              <caption>
                出馬表（続き）— {secondHalf[0].horse_number}〜
                {secondHalf[secondHalf.length - 1].horse_number}番
              </caption>
              <EntriesTableHead />
              <tbody>
                <EntryRows entries={secondHalf} prediction={prediction} />
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
