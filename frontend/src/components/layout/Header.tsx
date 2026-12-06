'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { apiClient, Race } from '@/lib/api-client'
import { formatDateJP } from '@/lib/paper-utils'
import { EarAds } from '@/components/paper/banners'

const NAV_ITEMS = [
  { href: '/', label: 'ホーム' },
  { href: '/ai', label: '予想の仕組み' },
  { href: '/strategies', label: '作戦と検証' },
  { href: '/stats', label: '統計' },
  { href: '/racecourse', label: '競馬場' },
  { href: '/history', label: '履歴' },
]

/**
 * 紙面上部（題字ブロック）。
 * ロゴは左上隅に「塊」で置き、日付・天候馬場を周りに詰め、
 * 右に耳広告2枠を並べる。一本槍串刺しの絵は地紋として固定で敷く。
 * 発行情報は直近の開催日（APIの最新レース日）の実データで組む。
 */
export default function Header() {
  const [latestDate, setLatestDate] = useState<string | null>(null)
  const [dayRaces, setDayRaces] = useState<Race[]>([])

  useEffect(() => {
    let cancelled = false
    apiClient
      .getRaces()
      .then((races) => {
        if (cancelled || races.length === 0) return
        const maxDate = races.reduce(
          (max, r) => (r.date > max ? r.date : max),
          races[0].date,
        )
        const day = races.filter(
          (r) => r.date.slice(0, 10) === maxDate.slice(0, 10),
        )
        setLatestDate(maxDate)
        setDayRaces(day)
      })
      .catch(() => {
        /* 発行情報が取れない場合は日付のみで組む */
      })
    return () => {
      cancelled = true
    }
  }, [])

  const feature = dayRaces.find((r) => r.race_number === 10) ?? dayRaces[0]
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <header className="np-root">
      <div className="np-top-block">
        {/* 題字の地紋: 絵は文字の無い領域にだけ収まる専用ストリップ */}
        <div className="np-masthead-art" aria-hidden="true" />
        <div className="np-brand">
          <h1 className="np-visually-hidden">金沢ダート一本槍</h1>
          <Link href="/" aria-label="金沢ダート一本槍 ホーム">
            <Image
              src="/images/kanazawa-logo-v2.webp"
              alt="金沢ダート一本槍"
              width={1100}
              height={196}
              priority
              className="np-logo"
            />
          </Link>
          <div className="np-brand-sub">KANAZAWA DIRT ONE SPEAR</div>
          <p className="np-brand-slogan">三連単、一点勝負。</p>
          <p className="np-brand-foot">発行 金沢ダート一本槍 編集部 ／ 開催日に発行</p>
        </div>
        <div className="np-top-info">
          <p>
            <b>{formatDateJP(latestDate ?? todayStr)}</b>
            {latestDate ? '　直近の開催日' : ''}
          </p>
          {feature ? (
            <p>
              金沢競馬・全{dayRaces.length}R　天候 <b>{feature.weather}</b>　馬場{' '}
              <b>{feature.track_condition}</b>（ダート）
            </p>
          ) : (
            <p>金沢競馬専門 AI予想紙</p>
          )}
          <p>
            定価 <b>無料</b>（Web版）　金沢競馬専門 AI予想紙
          </p>
        </div>
        <EarAds />
      </div>

      {/* 紙面の目次（サイト内ナビゲーション） */}
      <nav className="np-nav" aria-label="サイト内メニュー">
        <span className="np-nav-k">目次</span>
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
