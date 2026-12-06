import { Race } from '@/lib/api-client'

interface TodayPanesProps {
  /** 特集レースと同じ開催日の全レース */
  dayRaces: Race[]
  /** 特集レース（本日の一本槍） */
  featureRace: Race
}

/**
 * 本日の情報の小箱2つ。
 * 左は当日の全レース一覧（Race の実項目。発走時刻は型に無いので載せない）、
 * 右は天気・馬場と出馬表から数えた事実（前走1着馬・連勝中の頭数）。
 */
export default function TodayPanes({ dayRaces, featureRace }: TodayPanesProps) {
  const entries = featureRace.entries
  const prevWinners = entries.filter((e) => (e.past_results ?? [])[0] === 1)
  const streaks = entries.filter((e) => {
    const r = e.past_results ?? []
    return r.length >= 2 && r[0] === 1 && r[1] === 1
  })
  const withOdds = entries.filter((e) => e.odds != null)
  const favorite =
    withOdds.length > 0
      ? withOdds.reduce((min, e) => ((e.odds ?? Infinity) < (min.odds ?? Infinity) ? e : min))
      : null

  return (
    <div className="np-info-panes">
      <section className="np-mini-box" aria-label="本日の全レース">
        <h3>
          本日の全レース <span className="np-red">金沢 全{dayRaces.length}R</span>
        </h3>
        <table>
          <tbody>
            {dayRaces.map((r) => (
              <tr key={r.race_id} className={r.race_id === featureRace.race_id ? 'np-today' : undefined}>
                <td>
                  {r.race_number}R{r.race_id === featureRace.race_id ? ' ◎' : ''}
                </td>
                <td>{r.name}</td>
                <td className="np-num">{r.distance}m</td>
                <td className="np-num">{r.entries.length}頭</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="np-pin-bottom">
          第{featureRace.race_number}Rが本紙の勝負レース。本紙の予想は第
          {featureRace.race_number}R {featureRace.name}の1点だけ。
        </p>
      </section>
      <section className="np-mini-box" aria-label="天気・馬場">
        <h3>
          天気・馬場 <span className="np-red">本日</span>
        </h3>
        <p>
          金沢競馬場: 天候は{featureRace.weather}、ダート馬場は「{featureRace.track_condition}」の発表。
        </p>
        <table>
          <tbody>
            <tr>
              <td>天候</td>
              <td className="np-num">{featureRace.weather}</td>
              <td>馬場</td>
              <td className="np-num">{featureRace.track_condition}</td>
            </tr>
            <tr>
              <td>前走1着馬</td>
              <td className="np-num">{prevWinners.length}頭</td>
              <td>連勝中</td>
              <td className="np-num">{streaks.length}頭</td>
            </tr>
          </tbody>
        </table>
        <p className="np-pin-bottom">
          {favorite
            ? `単勝の支持は${favorite.horse_number}番${favorite.horse.name}（${(favorite.odds as number).toFixed(1)}倍）が中心。前走1着馬は${prevWinners.length}頭出走する。`
            : `前走1着馬は${prevWinners.length}頭、連勝中の馬は${streaks.length}頭が出走する。`}
        </p>
      </section>
    </div>
  )
}
