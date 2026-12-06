import { Entry, Result } from './api-client'

/** 近走着順（past_results）の要約文。例: 近5走 1・2・1・3・2着（1着2回・3着以内4回） */
export function pastFormSummary(entry: Entry): string {
  const results = entry.past_results ?? []
  if (results.length === 0) return '近走の記録なし'
  const wins = results.filter((r) => r === 1).length
  const top3 = results.filter((r) => r <= 3).length
  return `近${results.length}走 ${results.join('・')}着（1着${wins}回・3着以内${top3}回）`
}

/** 日付を「2026年12月6日（日）」形式にする */
export function formatDateJP(dateStr: string): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  const dow = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()]
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${dow}）`
}

/** 日付を「12/5」形式にする */
export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export interface MonthlyStat {
  key: string // '2026-04'
  label: string // '4月'
  count: number // その月の結果（予想）数
  hits: number
  hitRate: number // %
  investment: number // 実購入の投資額合計（円）
  returns: number // 実購入の払戻額合計（円）
  roi: number | null // % （投資額が無い月は null）
}

/**
 * 結果履歴を月別に集計する（記録日 recorded_at 基準）。
 * 回収率の定義はバックエンドの Statistics.roi と同じ
 * （実購入分の払戻合計 ÷ 投資合計 × 100）。
 */
export function aggregateMonthly(results: Result[]): MonthlyStat[] {
  const map = new Map<string, MonthlyStat>()
  for (const r of results) {
    const d = new Date(r.recorded_at)
    if (Number.isNaN(d.getTime())) continue
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    let m = map.get(key)
    if (!m) {
      m = {
        key,
        label: `${d.getMonth() + 1}月`,
        count: 0,
        hits: 0,
        hitRate: 0,
        investment: 0,
        returns: 0,
        roi: null,
      }
      map.set(key, m)
    }
    m.count += 1
    if (r.prediction_hit) m.hits += 1
    if (r.purchased) {
      m.investment += r.bet_amount || 0
      m.returns += r.return_amount || 0
    }
  }
  const list = Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key))
  for (const m of list) {
    m.hitRate = m.count > 0 ? (m.hits / m.count) * 100 : 0
    m.roi = m.investment > 0 ? (m.returns / m.investment) * 100 : null
  }
  return list
}

export interface CumulativePoint {
  key: string
  label: string
  roi: number // その月末時点の累計回収率（%）
}

/** 月別集計から累計回収率の系列を作る（投資が発生した月だけ点を持つ） */
export function cumulativeRoiSeries(monthly: MonthlyStat[]): CumulativePoint[] {
  const points: CumulativePoint[] = []
  let inv = 0
  let ret = 0
  for (const m of monthly) {
    inv += m.investment
    ret += m.returns
    if (inv > 0) {
      points.push({ key: m.key, label: m.label, roi: (ret / inv) * 100 })
    }
  }
  return points
}
