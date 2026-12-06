interface SectionHeadProps {
  title: string
  sub?: string
}

/** 紙面の節見出し（太罫＋細罫の帯） */
export default function SectionHead({ title, sub }: SectionHeadProps) {
  return (
    <div className="np-section-head">
      <h2 className="np-section-title">{title}</h2>
      {sub && <p className="np-section-sub">{sub}</p>}
    </div>
  )
}
