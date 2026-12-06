'use client'

import { useState, useEffect } from 'react'
import { Race, Prediction, apiClient } from '@/lib/api-client'
import RaceHeadline from './paper/RaceHeadline'
import SpearBox from './paper/SpearBox'
import EntriesTable from './paper/EntriesTable'
import SectionHead from './paper/SectionHead'
import ResultForm from './ResultForm'

interface RaceDetailProps {
  race: Race
  onBack: () => void
}

/**
 * レース詳細（紙面版）。
 * 見出し帯＋一本槍ボックス＋出馬表を、ホームの一面と同じ
 * 競馬新聞の組版で出す。項目はAPIの実項目だけ。
 */
export default function RaceDetail({ race, onBack }: RaceDetailProps) {
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showResultForm, setShowResultForm] = useState(false)

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        setLoading(true)
        const pred = await apiClient.getPrediction(race.race_id)
        setPrediction(pred)
      } catch (err) {
        setError('予想データの取得に失敗しました')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchPrediction()
  }, [race.race_id])

  return (
    <div className="np-root">
      <div className="np-sheet">
        {/* 結果登録フォーム */}
        {showResultForm && (
          <ResultForm
            race={race}
            onSubmitted={() => {
              setShowResultForm(false)
              alert('結果を登録しました！')
            }}
            onCancel={() => setShowResultForm(false)}
          />
        )}

        {/* 操作行 */}
        <div className="np-detail-actions">
          <button onClick={onBack} className="np-btn" aria-label="レース一覧に戻る">
            ← 戻る
          </button>
          <button onClick={() => setShowResultForm(true)} className="np-btn np-btn-red">
            結果を記録する
          </button>
        </div>

        {/* レース見出し */}
        <RaceHeadline race={race} kicker="レース詳細" />

        {/* 一本槍ボックス */}
        <main>
          {loading && <p style={{ padding: '16px 0' }}>予想を生成中...</p>}
          {error && (
            <p style={{ padding: '16px 0', color: 'var(--np-red)' }}>{error}</p>
          )}
          {!loading && !error && (
            <SpearBox prediction={prediction} entries={race.entries} />
          )}

          {/* 出馬表 */}
          <SectionHead
            title="出馬表"
            sub="印は本紙AIの予想。近走は左が直近、数字は着順（赤は1着）。"
          />
          <EntriesTable race={race} prediction={prediction} />

          <div className="np-notes">
            <p>
              ※
              本紙の印はAI予想の着順に基づく独自の付け方です（◎＝1着予想、○＝2着予想、▲＝3着予想）。一般の競馬新聞の印の意味とは異なります。
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
