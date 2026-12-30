import '../../styles/components/ExpressionList.scss'

/** 예문에 나온 표현이나 전치사 설명. expressions: [{ expression, meaning, explanation }] (없으면 아무것도 보여 주지 않는다) */
export default function ExpressionList({ title, expressions }) {
  if (!expressions?.length) return null

  return (
    <section className="expression-list">
      <h4>{title}</h4>
      <ul>
        {expressions.map(({ expression, meaning, explanation }, i) => (
          <li key={i}>
            <strong lang="en">{expression}</strong> <span>{meaning}</span>
            {explanation && <p>{explanation}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
