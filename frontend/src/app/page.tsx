'use client'

import { useEffect, useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import RaceHeadline from '@/components/paper/RaceHeadline'
import SpearBox from '@/components/paper/SpearBox'
import EntriesTable from '@/components/paper/EntriesTable'
import SectionHead from '@/components/paper/SectionHead'
import { AdBand, AdFoot } from '@/components/paper/banners'
import TrackMemo from '@/components/home/TrackMemo'
import TodayPanes from '@/components/home/TodayPanes'
import ShortComments from '@/components/home/ShortComments'
import RecordsSection from '@/components/home/RecordsSection'
import {
  apiClient,
  Prediction,
  Race,
  Result,
  Statistics,
} from '@/lib/api-client'

interface HomeData {
  dayRaces: Race[]
  featureRace: Race | null
  racesById: Map<string, Race>
  predictionsById: Map<string, Prediction>
  statistics: Statistics | null
  results: Result[]
}

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [races, stats, results] = await Promise.all([
          apiClient.getRaces(),
          apiClient.getStatistics(),
          apiClient.getResults(),
        ])

        const racesById = new Map(races.map((r) => [r.race_id, r]))

        // 特集は直近の開催日の第10R（無ければその日の最終レース）。
        // 予想はこの1点だけに決め打ちし、レース切替の要素は置かない。
        let dayRaces: Race[] = []
        let featureRace: Race | null = null
        if (races.length > 0) {
          const maxDate = races.reduce(
            (max, r) => (r.date > max ? r.date : max),
            races[0].date,
          )
          dayRaces = races
            .filter((r) => r.date.slice(0, 10) === maxDate.slice(0, 10))
            .sort((a, b) => a.race_number - b.race_number)
          featureRace =
            dayRaces.find((r) => r.race_number === 10) ??
            dayRaces[dayRaces.length - 1] ??
            null
        }

        // 特集レースと直近の結果10件ぶんの予想を取得
        const predictionTargets = new Set<string>()
        if (featureRace) predictionTargets.add(featureRace.race_id)
        for (const r of results.slice(0, 10)) predictionTargets.add(r.race_id)
        const predictionsById = new Map<string, Prediction>()
        await Promise.all(
          Array.from(predictionTargets).map(async (raceId) => {
            try {
              const pred = await apiClient.getPrediction(raceId)
              predictionsById.set(raceId, pred)
            } catch {
              /* 予想がまだ無いレースは地図に入れない */
            }
          }),
        )

        setData({
          dayRaces,
          featureRace,
          racesById,
          predictionsById,
          statistics: stats,
          results,
        })
      } catch (error) {
        console.error('Failed to fetch data:', error)
        setData({
          dayRaces: [],
          featureRace: null,
          racesById: new Map(),
          predictionsById: new Map(),
          statistics: null,
          results: [],
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const featurePrediction = data?.featureRace
    ? (data.predictionsById.get(data.featureRace.race_id) ?? null)
    : null

  return (
    <div className="np-root np-sheet">
      <Header />

      <main>
        {loading && <p style={{ padding: '24px 0' }}>読み込み中...</p>}

        {!loading && data && (
          <>
            {data.featureRace ? (
              <>
                {/* レース見出し（本日） */}
                <RaceHeadline
                  race={data.featureRace}
                  kicker={`本日の一本槍 — 予想は第${data.featureRace.race_number}Rの1点だけ`}
                />

                {/* 一本槍ボックス＋本日の馬場メモ（本日） */}
                <div className="np-hero-panes">
                  <SpearBox
                    prediction={featurePrediction}
                    entries={data.featureRace.entries}
                  />
                  <div className="np-hero-side">
                    <TrackMemo race={data.featureRace} />
                  </div>
                </div>

                {/* 本日の情報（本日） */}
                <TodayPanes dayRaces={data.dayRaces} featureRace={data.featureRace} />

                {/* 出馬表（本日） */}
                <SectionHead
                  title="出馬表"
                  sub="印は本紙AIの予想。近走は左が直近、数字は着順（赤は1着）。"
                />
                <EntriesTable race={data.featureRace} prediction={featurePrediction} />

                {/* AI短評（本日） */}
                <ShortComments race={data.featureRace} prediction={featurePrediction} />
              </>
            ) : (
              <div className="np-info-panes">
                <section className="np-mini-box" aria-label="お知らせ">
                  <h3>レースデータがまだありません</h3>
                  <p>
                    レースデータが登録され次第、その日の第10Rの一本槍予想をこの面に載せます。
                  </p>
                </section>
              </div>
            )}

            {/* 記事の間の横長広告 */}
            <AdBand />

            {/* 本紙の成績（過去のまとまり） */}
            <RecordsSection
              results={data.results}
              racesById={data.racesById}
              predictionsById={data.predictionsById}
              statistics={data.statistics}
            />

            {/* 脚注 */}
            <div className="np-notes">
              <p>
                ※
                本紙の印はAI予想の着順に基づく独自の付け方です（◎＝1着予想、○＝2着予想、▲＝3着予想）。一般の競馬新聞の印の意味とは異なります。
              </p>
              <p>
                ※ 予想は必ず当たるものではありません。馬券の購入は自己責任で、適度に楽しみましょう。
              </p>
            </div>
          </>
        )}
      </main>

      {/* 面の下部の広告帯 */}
      {!loading && <AdFoot />}

      <Footer />
    </div>
  )
}
