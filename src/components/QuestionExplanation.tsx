import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { lessonMap } from "../content";
import { exampleRefs } from "../content/final";
import type { Question } from "../types";
import { Sources } from "./Materials";
import { PastProvenance } from "./PastQuestion";

export function answerText(q: Question, value: string | undefined) {
  return !value?.trim()
    ? "미응답"
    : q.kind === "choice"
      ? (q.choices!.find((c) => c.id === value)?.text ?? "유효하지 않은 선지")
      : value;
}
export function correctText(q: Question) {
  return q.kind === "choice"
    ? q.choices!.find((c) => c.id === q.correctId)!.text
    : q.kind === "numeric"
      ? `${q.numeric!.value} ${q.numeric!.unit}`
      : q.modelAnswer;
}
export function Explanation({ q, answer }: { q: Question; answer?: string }) {
  const ref = exampleRefs[q.id];
  if (q.final) return <div className="explanation">
    <span className="eyebrow">강의 기반 예상문제 · {q.final.chapter}장 슬라이드 {q.final.slides}</span>
    {answer !== undefined && <p className="final-answer">내 답 · {answerText(q,answer)}</p>}
    <h3>{q.kind==='essay'?'모범답안':'정답'}</h3><p>{correctText(q)}</p>
    {q.explanation && <p>{q.explanation}</p>}
    {q.rubric && <><h4>자기 평가 요소</h4><ul>{q.rubric.map(r=><li key={r}>{r}</li>)}</ul></>}
    {(q.final.calculation === 'PLAYFAIR' || q.final.calculation === 'DES') && <p>교수님 예시의 암호표에 새 입력값을 적용한 문제입니다.</p>}
    <Link className="button" to={`/lessons/chapter/${q.final.chapter}`}>{q.final.chapter}장 상세 강의</Link>
  </div>;
  return (
    <div className="explanation">
      {ref && <Link to={`/final/${ref[0]}`}>{ref[0]}장 필기노트 · 슬라이드 {ref[1]} ↗</Link>}
      <span className="eyebrow">WHY THIS ANSWER</span>
      {q.kind==='essay'?<><h3>모범답안</h3><p>{correctText(q)}</p></>:<h3>정답 · {correctText(q)}</h3>}
      {answer !== undefined && <p>내 답: {answerText(q, answer)}</p>}
      {q.explanation !== q.modelAnswer && <p>{q.explanation}</p>}
      <ol>
        {q.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {q.choices && (
        <details>
          <summary>선지별 이유</summary>
          <ul>
            {q.choices.map((c) => (
              <li key={c.id}>
                <b>{c.text}</b> · {c.reason}
              </li>
            ))}
          </ul>
        </details>
      )}
      {q.kind === "essay" && (
        <>
          <h4>자기 평가 요소</h4>
          <ul>
            {q.rubric!.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mistake-note">흔한 오류: {q.commonError}</p>
      <PastProvenance q={q} explanation />
      {q.lessonId && <Link className="button" to={`/lessons/${q.lessonId}`}>
        연결 강의 · {lessonMap[q.lessonId].title}
        <ArrowRight size={14} />
      </Link>}
      {q.past ? <Link className="button" to="/past-exams">족보 문제집으로</Link> : <Sources refs={q.sources} />}
    </div>
  );
}
