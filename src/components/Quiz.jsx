import { useState } from 'react'
import Checkpoint from './Checkpoint.jsx'

/**
 * 選択式クイズ付きのチェックポイント
 * questions: [{ label, q, options: [...], answer: 正解の番号, explain }]
 */
export default function QuizCheckpoint({ id, title, lead, questions }) {
  const [picked, setPicked] = useState(() => questions.map(() => null))

  const pick = (qi, oi) => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))

  return (
    <Checkpoint
      id={id}
      title={title}
      lead={lead}
      tasks={questions.map((q, i) => ({ label: q.label, done: picked[i] === q.answer }))}
    >
      <div className="quiz">
        {questions.map((q, qi) => {
          const p = picked[qi]
          const correct = p === q.answer
          return (
            <div key={qi} className="quiz__q">
              <p className="quiz__text"><b>Q{qi + 1}.</b> {q.q}</p>
              <div className="quiz__opts">
                {q.options.map((o, oi) => (
                  <button
                    key={oi}
                    className={`quiz__opt ${p === oi ? (correct ? 'is-correct' : 'is-wrong') : ''}`}
                    onClick={() => pick(qi, oi)}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {p !== null && (
                <p className={`quiz__explain ${correct ? 'is-correct' : 'is-wrong'}`}>
                  {correct ? '⭕ 正解！ ' : '❌ ざんねん、もう一度考えてみよう。 '}
                  {correct && q.explain}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </Checkpoint>
  )
}
