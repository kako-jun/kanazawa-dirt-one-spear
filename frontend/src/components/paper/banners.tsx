import Image from 'next/image'
import Link from 'next/link'

/**
 * 広告枠バナー（新聞の広告枠をバナー風リンク置き場にする）。
 * 背景は画像生成のアートを固定配置し、文字を重ねる。
 * リンク先は実在コーナー3系統:
 * - 解説コーナー → /ai「アヤメ × アルゴの解説コーナー」
 * - オカルト検証コーナー → /strategies
 * - 理論の説明「予想の10の作戦」→ /strategies
 */

/** 題字脇の耳広告2枠（ヘッダー用） */
export function EarAds() {
  return (
    <div className="np-top-ears">
      <aside className="np-ad-ear np-ad-art" aria-label="広告 アヤメとアルゴの解説コーナー">
        <Image
          src="/images/kanazawa-ad-ear-ai.webp"
          alt=""
          fill
          sizes="228px"
          className="np-img-ai"
        />
        <div className="np-ad-copy">
          <span className="np-ad-tag">本紙広告</span>
          <p className="np-ad-catch">アヤメ × アルゴ、対談中。</p>
          <p className="np-ad-body">統計担当とAI擬人化の二人が、予想の仕組みを会話でほぐす読みもの。</p>
          <Link className="np-ad-go" href="/ai">
            解説コーナー →
          </Link>
        </div>
      </aside>
      <aside className="np-ad-ear np-ad-art" aria-label="広告 オカルト検証コーナー">
        <Image
          src="/images/kanazawa-ad-ear-moon.webp"
          alt=""
          fill
          sizes="228px"
          className="np-img-moon"
        />
        <div className="np-ad-copy">
          <span className="np-ad-tag">本紙広告</span>
          <p className="np-ad-catch">満月の日は、荒れる？</p>
          <p className="np-ad-body">迷信もジンクスも、統計で検証。結果とp値まで載せるコーナー。</p>
          <Link className="np-ad-go" href="/strategies">
            オカルト検証コーナー →
          </Link>
        </div>
      </aside>
    </div>
  )
}

/** 記事の間の横長広告: 理論の説明 → /strategies「予想の10の作戦」 */
export function AdBand() {
  return (
    <aside className="np-ad-band np-ad-art" aria-label="広告 予想の10の作戦">
      <Image
        src="/images/kanazawa-ad-band-strategies.webp"
        alt=""
        fill
        sizes="(max-width: 1180px) 100vw, 1180px"
      />
      <div className="np-ad-copy">
        <span className="np-ad-tag">本紙広告</span>
        <p className="np-ad-catch">仮説が違えば、作戦も違う。</p>
        <p className="np-ad-body">
          本紙の作戦は10通り。それぞれ違う仮説とアルゴリズムで三連単を1点に絞り、並べて走らせて比べます。どの仮説が当たるのか——それが理論の説明の面です。
        </p>
        <Link className="np-ad-go" href="/strategies">
          理論の説明「予想の10の作戦」→
        </Link>
      </div>
    </aside>
  )
}

/** 面の下部の広告帯3枠 */
export function AdFoot() {
  return (
    <div className="np-ad-foot">
      <aside className="np-ad-cell np-ad-art" aria-label="広告 検証記事 馬名に王">
        <Image
          src="/images/kanazawa-ad-cell-crown.webp"
          alt=""
          fill
          sizes="(max-width: 620px) 100vw, 380px"
        />
        <div className="np-ad-copy">
          <span className="np-ad-tag">本紙広告</span>
          <p className="np-ad-catch">馬名に「王」が入ると強い？</p>
          <p className="np-ad-body">
            「王」の付く馬127頭を集計した結果は p=0.54。ジンクスは迷信と結論づけた検証記事です。
          </p>
          <Link className="np-ad-go" href="/strategies">
            仮説ごとの結果を読む →
          </Link>
        </div>
      </aside>
      <aside className="np-ad-cell np-ad-art" aria-label="広告 作戦のバリエーション比較">
        <Image
          src="/images/kanazawa-ad-cell-odds.webp"
          alt=""
          fill
          sizes="(max-width: 620px) 100vw, 380px"
        />
        <div className="np-ad-copy">
          <span className="np-ad-tag">本紙広告</span>
          <p className="np-ad-catch">オッズありと、なしと。</p>
          <p className="np-ad-body">
            各作戦にはオッズを使う版と使わない版。2つのバリエーションを並べ、時系列交差検証で比べます。
          </p>
          <Link className="np-ad-go" href="/strategies">
            作戦の比較表 →
          </Link>
        </div>
      </aside>
      <aside className="np-ad-cell np-ad-art" aria-label="広告 解説コーナー">
        <Image
          src="/images/kanazawa-ad-cell-why.webp"
          alt=""
          fill
          sizes="(max-width: 620px) 100vw, 380px"
        />
        <div className="np-ad-copy">
          <span className="np-ad-tag">本紙広告</span>
          <p className="np-ad-catch">その作戦、なぜそう考えるのか。</p>
          <p className="np-ad-body">
            アヤメとアルゴに聞いてみた。二人の対談で読む解説コーナーは、予想の仕組みの面にあります。
          </p>
          <Link className="np-ad-go" href="/ai">
            解説コーナー →
          </Link>
        </div>
      </aside>
    </div>
  )
}
