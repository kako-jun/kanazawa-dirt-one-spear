import { Race } from '@/lib/api-client'
import { formatDateJP } from '@/lib/paper-utils'

interface RaceHeadlineProps {
  race: Race
  /** キッカー行の文言（「本紙予想」札の後ろ） */
  kicker: string
}

/**
 * レース見出し帯。左にレース名、右に事実グリッドを詰める。
 * 事実は Race の実項目だけ（日付・コース・出走頭数・天候・馬場）。
 * 発走時刻・条件・賞金はAPIの型に無いので載せない。
 */
export default function RaceHeadline({ race, kicker }: RaceHeadlineProps) {
  return (
    <div className="np-race-head">
      <p className="np-race-kicker">
        <span className="np-honsi">本紙予想</span>
        {kicker}
      </p>
      <div className="np-race-band">
        <h2 className="np-race-headline">
          <span className="np-rno">第{race.race_number}R</span> {race.name}
        </h2>
        <div className="np-race-facts">
          <span className="np-rf">
            <span className="np-rf-k">日付</span>
            <b>{formatDateJP(race.date)}</b>
          </span>
          <span className="np-rf">
            <span className="np-rf-k">コース</span>
            <b>ダート {race.distance}m</b>
          </span>
          <span className="np-rf">
            <span className="np-rf-k">出走</span>
            <b>{race.entries.length}頭立て</b>
          </span>
          <span className="np-rf">
            <span className="np-rf-k">天候</span>
            <b>{race.weather}</b>
          </span>
          <span className="np-rf">
            <span className="np-rf-k">馬場</span>
            <b>{race.track_condition}</b>
          </span>
        </div>
      </div>
    </div>
  )
}
