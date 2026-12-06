const GUIDANCE =
  '本紙は趣味・無料・応援目的のAI予想紙であり、的中を保証するものではありません。馬券の購入は自己責任でお願いします。'

/**
 * 紙面の最下部: 奥付＋発行行＋固定の案内帯。
 * 固定帯と同じ文面の不可視ツインを流れの中に置き、
 * 帯の高さぶんを確保して本文が隠れないようにする。
 */
export default function Footer() {
  return (
    <div className="np-root">
      <footer className="np-colophon">
        <p>
          金沢ダート一本槍 — 金沢競馬の三連単を1点だけ予想するAI予想サイト。データ出典はNAR公式（
          <a href="https://www.keiba.go.jp/" target="_blank" rel="noopener noreferrer">
            keiba.go.jp
          </a>
          ）。趣味・無料・応援目的のプロジェクトです。予想は必ず当たるものではありません。参考情報としてご覧ください。ギャンブル依存に注意し、余剰資金の範囲で楽しみましょう。20歳未満の方は馬券を購入できません。
        </p>
      </footer>
      <div className="np-site-foot">
        <span>金沢ダート一本槍 編集部</span>
        <span className="np-build-version">© 金沢ダート一本槍</span>
      </div>
      <div className="np-guidance-clear" aria-hidden="true">
        {GUIDANCE}
      </div>
      <div className="np-guidance-bar">{GUIDANCE}</div>
    </div>
  )
}
