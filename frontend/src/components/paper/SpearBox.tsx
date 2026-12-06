import { Entry, Prediction } from '@/lib/api-client'
import { pastFormSummary } from '@/lib/paper-utils'

interface SpearBoxProps {
  prediction: Prediction | null
  entries: Entry[]
}

/**
 * 一本槍ボックス（黒い反転ボックス）。
 * 予想の組み合わせ・信頼度・モデル名は Prediction の実項目、
 * 3頭の馬名・騎手・単勝オッズは出馬表（Entry）から引く。
 * 下段の注記も近走着順（past_results）から組み立てる事実文だけにする。
 */
export default function SpearBox({ prediction, entries }: SpearBoxProps) {
  if (!prediction) {
    return (
      <section className="np-spear" aria-label="AI予想 一本槍">
        <div className="np-spear-head">
          <h2>
            <span className="np-toku-tag">特選</span>本紙の一本槍 — 三連単 1点予想
          </h2>
        </div>
        <p>予想はまだ生成されていません。レースデータが登録され次第、予想を生成します。</p>
      </section>
    )
  }

  const byNumber = (n: number) => entries.find((e) => e.horse_number === n)
  const picks = [
    { place: '1着 ◎', mark: prediction.first },
    { place: '2着 ○', mark: prediction.second },
    { place: '3着 ▲', mark: prediction.third },
  ].map((p) => ({ ...p, entry: byNumber(p.mark) }))
  const confidencePercent = Math.round(prediction.confidence * 100)
  const [first, second, third] = picks

  return (
    <section className="np-spear" aria-label="AI予想 一本槍">
      <div className="np-spear-head">
        <h2>
          <span className="np-toku-tag">特選</span>本紙の一本槍 — 三連単 1点予想
        </h2>
        <span className="np-conf">
          AI信頼度 <b>{confidencePercent}%</b>（{prediction.model_version}）
        </span>
      </div>
      <div className="np-combo">
        {prediction.first} <span className="np-arrow">→</span> {prediction.second}{' '}
        <span className="np-arrow">→</span> {prediction.third}
      </div>
      <table>
        <thead>
          <tr>
            <th>着順予想</th>
            <th className="np-ctr">馬番</th>
            <th>馬名</th>
            <th>騎手</th>
            <th className="np-num">単勝オッズ</th>
          </tr>
        </thead>
        <tbody>
          {picks.map((p) => (
            <tr key={p.place}>
              <td className="np-place">{p.place}</td>
              <td className="np-ctr">{p.mark}</td>
              <td>{p.entry ? p.entry.horse.name : '—'}</td>
              <td>{p.entry ? p.entry.jockey : '—'}</td>
              <td className="np-num">
                {p.entry?.odds != null ? p.entry.odds.toFixed(1) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {first.entry && second.entry && third.entry && (
        <div className="np-spear-note">
          <p>
            本命は{prediction.first}番{first.entry.horse.name}（{pastFormSummary(first.entry)}）。
            相手は{prediction.second}番{second.entry.horse.name}（{pastFormSummary(second.entry)}）、
            3着に{prediction.third}番{third.entry.horse.name}（{pastFormSummary(third.entry)}）。
            本紙の予想はこの1点のみ。他の買い目は載せない。
          </p>
        </div>
      )}
    </section>
  )
}
