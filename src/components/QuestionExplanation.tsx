import { bookAnswer } from './BookQuestion';
import { circles, letters } from '../content/textbook';
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { lessonMap } from "../content";
import { exampleRefs } from "../content/final";
import { checkKeywords } from "../engine";
import type { Question } from "../types";
import { Sources } from "./Materials";
import { PastProvenance } from "./PastQuestion";

export function answerText(q: Question, value: string | undefined) {
  return !value?.trim()
    ? "미응답"
    : q.book && q.kind !== "choice" ? bookAnswer(q.book,value) : q.kind === "choice"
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
export function Explanation({ q, answer, useKeywords = true }: {
  q: Question;
  answer?: string;
  useKeywords?: boolean;
}) {
  const ref = exampleRefs[q.id];
  const keywords = useKeywords ? checkKeywords(q, answer) : null;
  if (q.book) {
    const {chapter,number,page,source,matching}=q.book;
    return <div className="explanation book-explanation">
      <span className="eyebrow">교재 {chapter}장 · {page}쪽 · {number}번</span>
      <h3>{q.kind==='essay'?'모범답안':'정답'}</h3>
      <p>{q.correctId && circles[+q.correctId-1]+' '}{correctText(q)}</p>
      {answer!==undefined && <p>내 답 · {answerText(q,answer)}</p>}
      {keywords && <section className="keyword-score" aria-label="핵심어 채점 결과">
        <h4>핵심어 채점 · {keywords.earned} / {keywords.total}점</h4>
        <ul>{keywords.checks.map(({matched,label})=><li key={label}>{matched?'충족':'누락'} · {label}</li>)}</ul>
        <p className="muted">표현을 기준으로 채점한 연습 점수예요. 문장의 의미도 모범답안과 비교하세요.</p>
      </section>}
      <p>{q.explanation}</p>
      {matching && <details><summary>연결할 설명 다시 보기</summary>{matching.definitions.map((d,i)=><p key={i}>{letters[i]} {d}</p>)}</details>}
      {source && <p><a href={source[1]} target="_blank" rel="noreferrer">{source[0]} ↗</a></p>}
      <div className="actions"><Link className="button" to={'/lessons/chapter/'+chapter}>{chapter}장 상세 강의</Link>
      <Link className="button" to="/textbook">교재 연습문제</Link></div>
    </div>;
  }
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
      {!keywords && <ol>
        {q.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>}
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
      {keywords ? (
        <section aria-label="핵심어 채점 결과" className="keyword-score">
          <h4>핵심어 채점 · {keywords.earned} / {keywords.total}점</h4>
          <ul>
            {keywords.checks.map(({ label, matched }) => (
              <li key={label}><b>{matched ? "충족" : "누락"}</b> · {label}</li>
            ))}
          </ul>
          <p className="muted">항목당 1점입니다. 문장에 표현된 핵심어를 확인하므로 설명의 의미는 모범답안과 비교하세요.</p>
        </section>
      ) : q.kind === "essay" && (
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
