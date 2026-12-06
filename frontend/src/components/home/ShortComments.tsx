import { Prediction, Race } from '@/lib/api-client'
import { pastFormSummary } from '@/lib/paper-utils'
import SectionHead from '@/components/paper/SectionHead'

interface ShortCommentsProps {
  race: Race
  prediction: Prediction | null
}

/**
 * AI短評。記者はAI、根拠はデータのみ。
 * 文章は出馬表・予想の実項目（オッズ・近走着順・斤量・騎手）から
 * その場で組み立てる事実文だけにする。
 */
export default function ShortComments({ race, prediction }: ShortCommentsProps) {
  if (!prediction) return null
  const entries = race.entries
  const byNumber = (n: number) => entries.find((e) => e.horse_number === n)
  const first = byNumber(prediction.first)
  const second = byNumber(prediction.second)
  const third = byNumber(prediction.third)
  if (!first || !second || !third) return null

  const withOdds = entries
    .filter((e) => e.odds != null)
    .sort((a, b) => (a.odds as number) - (b.odds as number))
  const favorite = withOdds[0]
  const runnerUp = withOdds[1]

  return (
    <>
      <SectionHead title="AI短評" sub="記者はAI。根拠はデータのみ。" />
      <p className="np-byline">By the Model — {prediction.model_version}</p>
      <div className="np-cols">
        {favorite && (
          <p>
            <span className="np-tm">展開。</span>
            人気の中心は{favorite.horse_number}番{favorite.horse.name}（単勝
            {(favorite.odds as number).toFixed(1)}倍）
            {runnerUp &&
              `、${runnerUp.horse_number}番${runnerUp.horse.name}（${(runnerUp.odds as number).toFixed(1)}倍）が続く`}
            。本紙の頭は{prediction.first}番{first.horse.name}で、人気順そのままの組み立てにはしていない。
          </p>
        )}
        <p>
          <span className="np-tm">本命。</span>
          {prediction.first}番{first.horse.name}は{pastFormSummary(first)}。騎手は
          {first.jockey}、斤量は{first.weight.toFixed(1)}キロ。本紙はこの馬を頭に据えた。
        </p>
        <p>
          <span className="np-tm">対抗。</span>
          {prediction.second}番{second.horse.name}は{pastFormSummary(second)}。騎手は
          {second.jockey}、斤量は{second.weight.toFixed(1)}キロで、2着に置いた。
        </p>
        <p>
          <span className="np-tm">穴。</span>
          {prediction.third}番{third.horse.name}は{pastFormSummary(third)}。騎手は
          {third.jockey}、斤量は{third.weight.toFixed(1)}キロ。3着の1点に絞ったのはこの馬だ。
        </p>
      </div>
    </>
  )
}
