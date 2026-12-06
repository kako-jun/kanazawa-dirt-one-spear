import { Race } from '@/lib/api-client'

interface TrackMemoProps {
  race: Race
}

/**
 * 本日の馬場メモ（ヒーロー右欄の小箱）。
 * 中身は Race の実項目だけ（馬場・天候・コース・出走頭数）。
 * 含水率や脚質別勝率はAPIの型に無いので載せない。
 */
export default function TrackMemo({ race }: TrackMemoProps) {
  return (
    <section className="np-mini-box" aria-label="本日の馬場メモ">
      <h3>
        本日の馬場メモ <span className="np-red">第{race.race_number}R</span>
      </h3>
      <table>
        <tbody>
          <tr>
            <td>馬場</td>
            <td className="np-num">{race.track_condition}</td>
            <td>天候</td>
            <td className="np-num">{race.weather}</td>
          </tr>
          <tr>
            <td>コース</td>
            <td className="np-num">ダート{race.distance}m</td>
            <td>出走</td>
            <td className="np-num">{race.entries.length}頭</td>
          </tr>
        </tbody>
      </table>
      <p className="np-pin-bottom">
        第{race.race_number}R {race.name}はダート{race.distance}m、{race.entries.length}
        頭立て。馬場は「{race.track_condition}」、天候は{race.weather}の発表。
      </p>
    </section>
  )
}
