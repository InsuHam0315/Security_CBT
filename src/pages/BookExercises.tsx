import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useStudy } from '../context';
import { updateProfile } from '../storage';
import { newDraft } from '../engine';
import { Heading } from '../components/UI';
import { notes } from '../content/finalNotes';
import { bookQuestions } from '../content/textbook';
import { bookType } from '../components/BookQuestion';

const chapters=notes.map(({chapter,title})=>({
  chapter,title,items:bookQuestions.filter(q=>q.book?.chapter===chapter),
}));

export function Textbook(){
  const {session,profile,run}=useStudy();
  const navigate=useNavigate();
  const [busy,setBusy]=useState(false);
  const [mode,setMode]=useState<'practice'|'exam'>('practice');
  const [minutes,setMinutes]=useState(30);
  const draft=profile.draft;
  const invalid=mode==='exam'&&(!Number.isInteger(minutes)||minutes<1||minutes>240);
  async function start(chapter:number,ids:string[],index=0){
    if(busy||!ids.length||invalid) return;
    if(draft&&!window.confirm('진행 중인 ‘'+draft.title+'’의 임시 답안을 새 풀이로 교체할까요?')) return;
    setBusy(true);
    const next=newDraft(session.userId,mode,'교재 연습문제 · '+chapter+'장',ids,minutes,false);
    next.index=index;
    const saved=await run(updateProfile(session.userId,p=>{p.draft=next;}));
    setBusy(false);
    if(saved) navigate('/quiz');
  }
  return <>
    <Heading eyebrow="TEXTBOOK · 정보 보안 개론 4판" title="교재 연습문제"
      description={'5~10장 · 총 '+bookQuestions.length+'문항 · 교재의 문항·보기 순서 그대로 한 장씩 풀기'}/>
    {draft && <div className="notice">{draft.title} 진행 중 · <Link to="/quiz">이어서 풀기 →</Link></div>}
    <fieldset className="panel fn-grading-options">
      <legend>채점 방식</legend>
      <label><input type="radio" name="book-mode" checked={mode==='practice'} onChange={()=>setMode('practice')}/>
        <span><strong>문항별 확인</strong><small>시간 제한 없이 답안 확인 또는 전체 제출</small></span></label>
      <label><input type="radio" name="book-mode" checked={mode==='exam'} onChange={()=>setMode('exam')}/>
        <span><strong>한 번에 채점</strong><small>제출 또는 시간 종료 후 해설 공개</small></span></label>
      {mode==='exam'&&<label className="book-time">제한 시간(분)<input type="number" min="1" max="240" value={minutes||''} onChange={e=>setMinutes(Number(e.target.value))}/></label>}
      {invalid&&<p role="alert">1~240분 사이의 정수를 입력하세요.</p>}
    </fieldset>
    <p className="muted book-intro">교재와 강의자료를 바탕으로 작성한 학습용 해설입니다. 서술형은 핵심어별로 부분 점수를 줍니다.</p>
    <div className="book-grid">{chapters.map(({chapter,title,items})=>{
      const ids=items.map(q=>q.id);
      const missed=ids.filter(id=>profile.wrongNotes.some(w=>w.questionId===id&&!w.resolved));
      const completed=profile.attempts.filter(a=>a.questionIds.length===ids.length&&a.questionIds.every(id=>ids.includes(id)));
      const types=[...new Set(items.map(bookType))].map(type=>type+' '+items.filter(q=>bookType(q)===type).length);
      return <section className="panel book-unit" key={chapter}>
        <div className="question-top"><span className="eyebrow">{chapter}장 · {items[0].book!.page}~{items[items.length-1].book!.page}쪽</span>
          <span className="tag">{items.length}문항</span></div>
        <h2>{title}</h2>
        <div className="tags">{types.map(t=><span key={t} className="tag">{t}</span>)}</div>
        {completed.length>0&&<p>제출 {completed.length}회 · 최고 {Math.max(...completed.map(a=>a.score??0))}점</p>}
        <div className="actions">
          <button className="primary" disabled={busy||invalid} onClick={()=>void start(chapter,ids)}>{chapter}장 풀기 <ArrowRight size={16}/></button>
          <Link className="button" to={'/lessons/chapter/'+chapter}><BookOpen size={16}/> 강의</Link>
          {!!missed.length&&<button disabled={busy||invalid} onClick={()=>void start(chapter,missed)}>오답 {missed.length}개</button>}
        </div>
        <details><summary>문제 번호로 시작</summary>
          <div className="book-numbers">{items.map((q,i)=><button key={q.id} title={q.stem} aria-label={chapter+'장 '+(i+1)+'번부터 시작'} disabled={busy||invalid} onClick={()=>void start(chapter,ids,i)}>{i+1}</button>)}</div>
          <small>시작 위치만 변경되며 장 전체가 채점 대상이에요.</small>
        </details>
      </section>;
    })}</div>
    <Link className="button" to="/textbook/midterm">1~4장 교재 복습 목록 →</Link>
  </>;
}
