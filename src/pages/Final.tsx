import {useEffect,useState} from 'react';
import {BookmarkButton} from '../components/UI';
import {BookInput,bookType,bookHint} from '../components/BookQuestion';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {ArrowLeft, ArrowRight, BookOpen, ClipboardList, Shuffle, Timer, Check, Save} from 'lucide-react';
import {useStudy} from '../context';
import {questionMap} from '../content';
import {notes,type Chapter} from '../content/finalNotes';
import {finalKeywords} from '../content/finalKeywords';
import {exampleIds,finalQuestions} from '../content/final';
import {drawFinal} from '../finalDraw';
import {checkKeywords,grade,newDraft} from '../engine';
import {patchDraft,updateProfile} from '../storage';
import {AnswerInput} from '../components/AnswerInput';
import {PastMaterial} from '../components/PastQuestion';
import {Explanation} from '../components/QuestionExplanation';
import {FinalSlides} from '../components/FinalSlides';
import {LecturePoints} from '../components/LecturePoints';
import type {ExamDraft} from '../types';
import './final.css';

const chapters=notes.map(n=>n.chapter);
const two=(x:number)=>String(x).padStart(2,'0');
export function FinalHub(){
 const {chapter}=useParams(),navigate=useNavigate();
 const {session,profile,run}=useStudy();
 const [selected,setSelected]=useState<Chapter[]>(chapters);
 const [starting,setStarting]=useState(false);
 const [mode,setMode]=useState<ExamDraft['mode']>('practice');
 const note=notes.find(n=>String(n.chapter)===chapter);
 const pool=finalQuestions.filter(q=>selected.includes(q.final!.chapter));
 async function start(example:boolean){
   if(starting || (!example&&!pool.length))return;
   if(profile.draft && !window.confirm('진행 중인 풀이가 교체됩니다. 새 시험을 시작할까요?'))return;
   setStarting(true);
   const ids=example?[...exampleIds]:drawFinal(selected);
   const draft=newDraft(session.userId,mode,example?'기말고사 · 교수님 예시':'기말고사 · 랜덤 모의고사',ids,60,!example);
   draft.finalMemo='';
   const result=await run(updateProfile(session.userId,p=>{p.draft=draft}));
   setStarting(false);
   if(result?.draft?.id===draft.id)navigate('/quiz');
 }
 if(chapter&&!note)return <Link to="/final">기말고사 CBT로 돌아가기</Link>;
 if(note)return <div className="final-lab">
   <Link to="/final"><ArrowLeft size={15}/> 기말고사 CBT</Link>
   <div className="fn-heading"><span className="eyebrow">LECTURE NOTES · 기말 필기노트</span>
   <h1>{two(note.chapter)} {note.title}</h1>
   <p>원본 PPT · 핵심 내용 · 용어와 정의 · 복습 질문</p>
   <Link to={`/lessons/chapter/${note.chapter}`}>이 장 상세 강의 <ArrowRight size={15}/></Link></div>
   <nav className="fn-jump" aria-label="이 장의 목차">{note.sections.map((s,i)=><button key={i} onClick={()=>document.getElementById('note-'+i)?.scrollIntoView()}>{two(i+1)} · {s[1]}</button>)}</nav>
   <article className="panel fn-book">{note.sections.map(([slides,title,body,check],i)=>{
     const keywords=finalKeywords[note.chapter][slides];
     return <section id={'note-'+i} key={i}>
     <span className="eyebrow">PPT {slides}</span><h2>{title}</h2>
     <FinalSlides key={note.chapter} chapter={note.chapter} section={i} />
     <LecturePoints points={body}/>
     <div className="fn-keywords">
      <h3>핵심 단어</h3>
      <ul className="fn-keyword-list" aria-label={`${title} 핵심 단어`}>
       {keywords.map(([term])=><li key={term}>{term}</li>)}
      </ul>
      <table className="fn-keyword-table">
       <caption className="sr-only">{title} 핵심 단어 뜻과 정의</caption>
       <thead><tr><th scope="col">단어</th><th scope="col">뜻·정의</th></tr></thead>
       <tbody>{keywords.map(([term,definition])=><tr key={term}>
        <th scope="row">{term}</th><td>{definition}</td>
       </tr>)}</tbody>
      </table>
     </div>
     <div className="fn-check"><b>복습 질문</b> {check}</div>
   </section>})}</article>
   {note.chapter===8 && <section className="panel fn-extra"><span className="eyebrow">추가 해설 · 교수님 예시 3번</span><h2>전자서명의 다섯 특성</h2>
     <LecturePoints points={[
       '위조 불가 — 개인키 없이 유효한 서명을 생성하기 어려움',
       '서명자 인증 — 신뢰할 수 있는 공개키로 서명자 확인',
       '변경 불가 — 원문을 변경하면 기존 서명의 검증 실패',
       '재사용 불가 — 다른 문서에 기존 서명을 옮기면 검증 실패\n같은 문서의 반복 전송 여부는 거래 번호로 별도 확인',
       '부인 방지 — 서명자가 서명 사실을 나중에 부인하기 어렵도록 증거 제공',
     ]}/>
   </section>}
   {note.chapter===7 && <section className="panel fn-extra"><span className="eyebrow">추가 풀이 · 교수님 예시</span><h2>암호표로 확인하는 두 가지 계산</h2>
     {['PQ-playfair','PQ-des-sbox'].map(id=><details key={id}><summary>{id==='PQ-playfair'?'플레이페어 문자 쌍 변환':'DES S1 행과 열 구하기'}</summary>
       <p>{questionMap[id].stem}</p><PastMaterial q={questionMap[id]}/>
       <LecturePoints points={id==='PQ-playfair' ? [
         '직사각형 — 각자의 행을 유지하고 열을 교환. BE → OG',
         '같은 열 — 아래로 한 칸 이동. LF → VL',
         '같은 행 — 오른쪽으로 한 칸 이동. AS → SI',
         '암호문 — OG ON OF EV VL RB SI IS NV IN TS AD CV',
       ] : [
         '6비트 입력 — 가운데 1100과 바로 앞뒤 비트를 합쳐 111000',
         '행 — 첫 비트와 마지막 비트가 10₂이므로 2행',
         '열 — 안쪽 네 비트가 1100₂이므로 12열',
         '출력 — S1[2][12] = 3 → 4비트로 표현하면 0011',
       ]}/></details>)}</section>}
   <div className="actions">
    <Link className="button primary" to={`/practice?topic=T${note.chapter}`}>이 장 문제 연습 <ArrowRight size={16}/></Link>
    {note.chapter<10&&<Link className="button" to={`/final/${note.chapter+1}`}>다음 장 →</Link>}
    <Link className="button" to="/final">기말 모의고사</Link>
   </div>
 </div>;
 return <div className="final-lab">
  <div className="fn-heading"><span className="eyebrow">FINAL EXAM · 컴퓨터보안</span>
   <h1>기말고사 CBT</h1><Link to="/textbook">교재 연습문제 <ArrowRight size={16}/></Link><p>객관식 4문항, 서술형 4문항, 계산형 2문항을 풉니다. 7번 수업 소감은 선택 사항이며 채점에서 제외합니다.</p></div>
  {profile.draft&&<div className="notice">{profile.draft.title} 진행 중 · <Link to="/quiz">이어서 풀기 →</Link></div>}
  <fieldset className="panel fn-grading-options">
   <legend>채점 방식</legend>
   <label>
    <input type="radio" name="final-mode" checked={mode==='practice'} onChange={()=>setMode('practice')}/>
    <span><strong>문항별 확인</strong><small>시간 제한 없이 푼 문제의 해설을 확인하고 전체 채점도 할 수 있어요.</small></span>
   </label>
   <label>
    <input type="radio" name="final-mode" checked={mode==='exam'} onChange={()=>setMode('exam')}/>
    <span><strong>전체 제출 후 채점</strong><small>60분 동안 시험처럼 풀고 해설을 한꺼번에 확인해요.</small></span>
   </label>
  </fieldset>
  <div className="fn-modes">
   <section className="panel fn-main">
    <span className="eyebrow"><Shuffle size={16}/> 강의 기반 예상문제</span>
    <h2>랜덤 모의고사</h2><p>선택한 모든 장에서 출제하며 이번에 보충한 상세 강의의 서술형도 포함합니다. 7장을 선택하면 플레이페어와 DES S-Box 중 한 유형이 나오며, 다른 계산 문제는 선택한 범위에서 뽑습니다. 문항과 보기는 매번 섞습니다.</p>
    <fieldset className="fn-select"><legend>출제 범위 · {pool.length}문항 중 10문항</legend>
    {chapters.map(c=><button type="button" key={c} aria-pressed={selected.includes(c)} onClick={()=>setSelected(old=>old.includes(c)?old.filter(v=>v!==c):[...old,c])}>{c}장</button>)}</fieldset>
    <div className="actions"><button onClick={()=>setSelected(selected.length===chapters.length?[]:chapters)}>{selected.length===chapters.length?"전체 해제":"전체 선택"}</button><button onClick={()=>setSelected([6,7,8,9])}>예시 범위 6~9장</button></div>
    <button className="primary" disabled={!pool.length||starting} onClick={()=>void start(false)}>{pool.length?'랜덤 모의고사 시작':'한 장 이상 선택하세요'} <ArrowRight size={17}/></button>
   </section>
   <section className="panel"><span className="eyebrow"><ClipboardList size={16}/> 2024 기말 · 예시 재구성</span>
   <h2>교수님 예시 풀기</h2><p>제공된 화면 5장의 문항과 보기 순서를 반영했습니다. 서술·계산형의 핵심어로 부분 점수를 매기고 채점 후 모범답안을 보여 드립니다.</p>
   <ul><li>플레이페어 암호화와 DES S-Box</li><li>RSA·전자서명·공개키의 역할</li><li>악성 코드와 SSO·VPN</li></ul>
   <button onClick={()=>void start(true)} disabled={starting}>교수님 예시 시작 <ArrowRight size={17}/></button></section>
  </div>
  <p className="muted">답안은 이 브라우저에 자동 저장됩니다. 랜덤 모의고사의 서술·계산형은 모범답안과 채점 기준으로 직접 평가합니다. 시간 제한이 있는 응시는 만료 시 자동으로 제출됩니다.</p>
  <h2 className="fn-title"><BookOpen size={22}/> 5~10장 강의 필기노트</h2>
  <nav className="fn-cards" aria-label="기말 필기노트">{notes.map(n=><Link key={n.chapter} to={`/final/${n.chapter}`}>
   <strong>{two(n.chapter)}</strong><div><b>{n.title}</b><small>{n.sections[0][1]} 외 {n.sections.length-1}개 주제</small></div><ArrowRight size={17}/></Link>)}</nav>
 </div>
}

export function FinalSheet({draft,now,finish}:{draft:ExamDraft;now:number;finish:(expired?:boolean)=>Promise<void>}){
 const {run}=useStudy();
 const [saved,setSaved]=useState('');
 const ids:(string|null)[]=[...draft.questionIds];
 const book=draft.finalMemo===undefined;
 if(!book) ids.splice(6,0,null);
 useEffect(()=>{
   if(!book || !draft.index) return;
   const frame=requestAnimationFrame(()=>document.getElementById('fq-'+draft.index)?.scrollIntoView());
   return ()=>cancelAnimationFrame(frame);
 },[book,draft.id]);
 const jump=(i:number)=>{
   document.getElementById('fq-'+i)?.scrollIntoView();
   if(book) void patch(d=>{d.index=i;});
 };
 const answered=draft.questionIds.filter(id=>draft.answers[id]?.trim()).length;
 const practice=draft.mode==='practice';
 const seconds=draft.endsAt===null?null:Math.max(0,Math.ceil((draft.endsAt-now)/1000));
 const value=(id:string|null)=>id===null?draft.finalMemo??'':draft.answers[id]??'';
 const patch=(fn:(d:ExamDraft)=>void)=>run(patchDraft(draft.userId,draft.id,fn));
 const write=async(id:string|null,text:string)=>{
   const profile=await patch(d=>{
     if(id===null){
       d.finalMemo=text;
     }else if(d.answers[id]!==text){
       d.answers[id]=text;
       if(book) d.index=d.questionIds.indexOf(id);
       d.checked=d.checked.filter(checkedId=>checkedId!==id);
       delete d.selfGrades[id];
     }
   });
   const d=profile?.draft;
   return d?.id===draft.id&&(id===null?d.finalMemo:d.answers[id])===text;
 };
 function check(id:string){
   return patch(d=>{
     if(d.mode==='practice'&&d.answers[id]?.trim()&&!d.checked.includes(id))d.checked.push(id);
   });
 }
 function markEssay(id:string,correct:boolean){
   return patch(d=>{
     if(d.mode==='practice'&&d.checked.includes(id)&&d.answers[id]?.trim())d.selfGrades[id]=correct;
   });
 }
 async function save(){
   const p=await patch(()=>{});
   if(p?.draft?.id===draft.id)setSaved(new Date(p.draft.updatedAt).toLocaleTimeString('ko-KR'));
 }
 function submit(){
   if(window.confirm(`채점 대상 ${draft.questionIds.length}문항 중 미응답 ${draft.questionIds.length-answered}개입니다. 제출 후에는 답을 변경할 수 없습니다. 전체 채점할까요?`))void finish();
 }
 const actions=<div className="fn-actions"><button onClick={()=>void save()}><Save size={15}/>임시저장</button><button className="primary" onClick={submit}><Check size={15}/>전체 채점</button></div>;
 return <div className={'final-lab fn-sheet'+(book?' book-sheet':'')}>
  <h1>{draft.title}</h1>
  <header className="fn-bar">
   <div>
    <strong className={seconds!==null&&seconds<60?'urgent':''}>
     {seconds===null?'문항별 확인':<><Timer size={18}/>{two(Math.floor(seconds/3600))}:{two(Math.floor(seconds/60)%60)}:{two(seconds%60)}</>}
    </strong>
    {actions}
   </div>
   <nav aria-label="문항 이동">{ids.map((id,i)=><button key={i} aria-label={`${i+1}번 ${value(id).trim()?'응답':'미응답'}`} className={value(id).trim()?'done':''} onClick={()=>jump(i)}>{i+1}</button>)}</nav>
   <small role="status">{answered}/{draft.questionIds.length} 응답 · {!book&&'7번 제외 · '}{saved?saved+' 저장 완료':'자동 저장'}</small>
  </header>
  {ids.map((id,i)=>{
    const q=id?questionMap[id]:null;
    const answer=value(id);
    const checked=practice&&!!q&&draft.checked.includes(q.id);
    const selfGrade=q?draft.selfGrades[q.id]:undefined;
    const keywords=checked&&q?checkKeywords(q,answer):null;
    const result=keywords?keywords.earned===keywords.total:checked&&q?grade(q,answer,selfGrade):null;
    const partial=keywords&&keywords.earned>0&&keywords.earned<keywords.total;
    return <section className="panel fn-question" id={'fq-'+i} key={id??'memo'} aria-labelledby={'stem-'+i}>
     {q?.book ? <div className="question-top">
       <span className="eyebrow">{two(q.book.number)}번 · {bookType(q)} · {q.book.chapter}장 {q.book.page}쪽</span>
       <BookmarkButton kind="question" targetId={q.id}/>
     </div> : <span className="eyebrow">{two(i+1)} / {ids.length} · {!q?'선택 · 점수 제외':q.kind==='choice'?'객관식':(q.final?.calculation||q.past?.material)?'계산형':'서술형'}</span>}
     <h2 id={'stem-'+i}>{q?.stem??'수업이나 교수님에게 하고 싶은 말'}</h2>
     {q?<PastMaterial q={q}/>:<p>연습용 소감입니다. 내 기록에만 저장되며 교수님께 전송되지 않습니다.</p>}
     {q?.book?.multiple || q?.book?.matching ? <BookInput book={q.book} answer={answer} save={v=>write(id,v)}/> : q?.kind==='choice'?<fieldset className="choices"><legend className="sr-only">{i+1}번 보기</legend>
       {draft.choiceOrders[q.id].map((key,j)=><label className={'choice '+(value(id)===key?'selected':'')} key={key}>
        <input type="radio" name={'option-'+i} checked={value(id)===key} onChange={()=>void write(id,key)}/><span className="choice-number">{j+1}</span>
        <span>{q.choices!.find(c=>c.id===key)!.text}</span></label>)}
     </fieldset>:<div className="answer-input">{q?.book && <p className="muted">{bookHint(q)}</p>}<AnswerInput ariaLabel={q?.book ? q.book.number+'번 답안':undefined} kind={q?.kind==='short'?'short':'essay'} savedValue={answer} onSave={v=>write(id,v)}/></div>}
     {practice&&q&&<div className="fn-question-review">
      {!checked&&<button type="button" disabled={!answer.trim()} onClick={()=>void check(q.id)}><Check size={16}/>답안 확인</button>}
      {checked&&<>
       <p role="status" className={`grade-status ${result===true?'correct':result===false&&!partial?'incorrect':''}`}>
        {partial?'부분 점수':result===null?'모범답안을 보고 직접 평가하세요.':result?'✓ 정답':'× 오답'}
       </p>
       <Explanation q={q} answer={answer}/>
       {q.kind==='essay'&&!keywords&&<div className="actions">
        <button type="button" aria-pressed={selfGrade===true} onClick={()=>void markEssay(q.id,true)}>채점 요소를 충족했어요</button>
        <button type="button" aria-pressed={selfGrade===false} onClick={()=>void markEssay(q.id,false)}>다시 복습할게요</button>
       </div>}
      </>}
     </div>}
    </section>
  })}
  {actions}
 </div>
}
