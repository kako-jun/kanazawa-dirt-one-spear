import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '金沢ダート一本槍 | Kanazawa Dirt One Spear',
  description:
    '金沢競馬の三連単を1点だけ予想するAI予想紙。データ分析で選ぶ三連単一点予想。',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
