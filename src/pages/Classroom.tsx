import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, ChevronUp } from "lucide-react";
import { classroomUnits, classroomUnitMap, topics } from "../content";
import { classroomChapterPath, type ClassroomUnit } from "../content/classroom";
import { notes, type Chapter } from "../content/finalNotes";
import type { Lesson } from "../types";
import { useStudy } from "../context";
import { readLesson, readChapter } from "../storage";
import { Heading, BookmarkButton } from "../components/UI";
import { Code, Sources } from "../components/Materials";
import { WorkedExamples, LessonLab } from "../components/LessonStudy";
import { SlideViewer } from "../components/FinalSlides";

const chapterList = [
  ...topics.map((t, i) => ({ ...t, number: i + 1, finalChapter: undefined })),
  ...notes.map(({ chapter, title }) => ({
    id: `T${chapter}` as const, title: `${String(chapter).padStart(2, '0')} ${title}`,
    number: chapter, finalChapter: chapter, subtitle: '원본 PPT 순서로 읽는 기말 강의',
  })),
].map(chapter => ({ ...chapter, units: classroomUnits.filter(unit => unit.topic === chapter.id) }));

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
}

function Practice({ lesson }: { lesson: Lesson }) {
  const [open, setOpen] = useState(false);
  return <details className="chapter-practice" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>{lesson.title} · 직접 만든 가상 사례 {lesson.caseIds.length}개</summary>
    {open && <><WorkedExamples lesson={lesson}/><LessonLab lesson={lesson}/>
      <h3>추가 해설 · 재구성한 흐름</h3><Code code={lesson.code} notes={lesson.codeNotes}/>
      <ul>{lesson.mistakes.map(m => <li key={m}>{m}</li>)}</ul>
    </>}
  </details>;
}

function ChapterSlides({ chapter, pages }: { chapter: Chapter; pages: number[] }) {
  const [open, setOpen] = useState(false);
  return <details className="chapter-slides" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>PPT 슬라이드 보기 · {pages.length}장</summary>
    {open && <SlideViewer chapter={chapter} pages={pages}/>}
  </details>;
}

function ChapterReading({ chapter }: { chapter: typeof chapterList[number] }) {
  const { profile, session, run } = useStudy();
  const { units, finalChapter } = chapter;
  const complete = (id: string) => profile.progress.some(row => row.lessonId === id && row.completed);
  const done = units.every(unit => complete(unit.id));
  const supplemental = units.filter(unit => unit.additionalSections.length);
  const checks = units.filter(unit => unit.selfChecks.length);
  const next = chapterList[chapter.number];
  const practicePath = `/practice?topic=${chapter.id}`;
  const toc = <>
    {units.map(unit => <div className="chapter-toc-group" key={unit.id}>
      <button onClick={() => jump(unit.id)}>{unit.title}</button>
      {unit.sections.map((section, i) => <button className="chapter-toc-detail" key={section.heading}
        onClick={() => jump(`${unit.id}-s${i}`)}>{section.heading}</button>)}
    </div>)}
    <button onClick={() => jump('chapter-extras')}>추가 해설·정정</button>
    <button onClick={() => jump('chapter-checks')}>직접 작성한 복습 질문</button>
    <button onClick={() => jump('chapter-practice')}>가상 사례·문제</button>
  </>;

  return <>
    <nav className="lesson-top" id="chapter-top" aria-label="강의 이동">
      <Link to="/lessons">← 전체 강의</Link>
      {finalChapter && <Link to={`/final/${finalChapter}`}>이 장 요약 노트</Link>}
      <Link to={practicePath}>이 장 문제 연습 →</Link>
    </nav>
    <Heading eyebrow={`CHAPTER ${chapter.number} · PPT 순서`} title={chapter.title}
      description="이 페이지에서 장 전체를 읽을 수 있습니다. 본문 옆 슬라이드 번호로 PPT의 같은 위치를 확인하세요."/>
    <div className="lesson-layout chapter-layout">
      <article className="lesson-article chapter-article panel" data-chapter={chapter.number}>
        <details className="mobile-lesson-toc"><summary>이 장의 목차 · 바로가기</summary><nav aria-label="장 목차">{toc}</nav></details>
        <p className="chapter-basis"><strong>PPT 기반 본문</strong> · 강의 자료의 순서·표·그림·코드 흐름을 글로 설명합니다. PPT에 포함된 교육용 사례는 본문에 표시했습니다.</p>
        {units.map(unit => <div className="chapter-unit" key={unit.id} id={unit.id} data-lesson-id={unit.id}>
          <header className="chapter-unit-heading"><span className="eyebrow">{unit.pptOutline}</span><h2>{unit.title}</h2>
            <BookmarkButton targetId={unit.id} kind="lesson"/>
            {unit.additionalSections.length > 0 && <button className="supplement-jump" onClick={() => jump(`${unit.id}-extra`)}>이 단원의 추가 해설·정정 보기 ↓</button>}
          </header>
          {(unit as ClassroomUnit).sections.map((section, i) => <section className="ppt-section" id={`${unit.id}-s${i}`} key={section.heading}>
            <h3>{section.heading}</h3>
            <div className="section-source">PPT {section.sources.flatMap(ref => ref.pages).join(', ')}번 슬라이드</div>
            {section.body.map((paragraph, j) => <p key={j}>{paragraph}</p>)}
            {section.table && <div className="table-scroll ppt-table"><table>
              <caption>{section.heading} · PPT 항목을 풀어 쓴 표</caption>
              <thead><tr>{section.table.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
              <tbody>{section.table.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
            </table></div>}
            {section.code && <pre tabIndex={0} className="ppt-code" aria-label={`${section.heading} 텍스트 예시`}><code>{section.code}</code></pre>}
            {finalChapter && !!section.slidePages?.length && <ChapterSlides chapter={finalChapter} pages={section.slidePages}/>}
          </section>)}
          <div className="chapter-unit-progress"><button onClick={() => void run(readLesson(session.userId, unit.id, !complete(unit.id)))}>
            <Check size={15}/>{complete(unit.id) ? '이 단원 읽기 완료 해제' : '이 단원 읽기 완료'}</button></div>
        </div>)}
        <section id="chapter-extras" className="chapter-extras">
          <span className="eyebrow">추가 해설·정정 · PPT 본문과 구분</span><h2>추가 해설과 원자료 정정</h2>
          <p>아래는 PPT를 읽으며 놓치기 쉬운 조건과 개념 차이를 풀어 쓴 내용입니다.</p>
          {supplemental.map(unit => <div key={unit.id} id={`${unit.id}-extra`} className="chapter-extra-unit">
            <p className="muted">관련 본문: {unit.title} <button className="supplement-jump" onClick={() => jump(unit.id)}>본문으로 돌아가기 ↑</button></p>
            {unit.additionalSections.map(extra => <section key={extra.heading}><h3>{extra.heading}</h3>
              {extra.body.map((paragraph, j) => <p key={j}>{paragraph}</p>)}
              {!!extra.links.length && <ul className="supplement-links">{extra.links.map(link => <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer">{link.title} ↗</a></li>)}</ul>}
            </section>)}
          </div>)}
          {!supplemental.length && <p>이 장의 별도 정정 항목은 없습니다.</p>}
        </section>
        <section id="chapter-checks"><span className="eyebrow">직접 작성한 복습 질문 · 교재 원문 아님</span><h2>PPT 내용을 설명해 보기</h2>
          {checks.map(unit => <details className="chapter-check-group" key={unit.id}>
            <summary>{unit.title} · 복습 질문 {unit.selfChecks.length}개</summary>
            {unit.selfChecks.map((q, i) => <div className="self-check-item" key={q.question}>
              <h3>{i + 1}. {q.question}</h3><details><summary>정답과 이유 보기</summary>
                <p>{q.answer}</p>{q.explanation && <p className="muted">{q.explanation}</p>}
              </details>
            </div>)}
          </details>)}
        </section>
        <section id="chapter-practice"><span className="eyebrow">직접 만든 가상 사례·문제 · PPT 본문과 구분</span><h2>가상 자료로 적용 연습</h2>
          {finalChapter ? <>
            <p>이 장의 개념을 객관식과 서술형으로 연습하고, 자료가 있는 계산형은 풀이 과정까지 정리해 보세요.</p>
            <Link className="button" to={practicePath}>이 장 문제 연습<ArrowRight size={16}/></Link>
          </> : units.map(unit => 'caseIds' in unit && <Practice key={unit.id} lesson={unit}/>)}
        </section>
        <Sources refs={[{ sourceId: `P${chapter.number}`, pages: units.flatMap(unit => unit.sources.flatMap(ref => ref.pages)) }]}/>
        <div className="actions">
          <button className="primary" onClick={() => void run(readChapter(session.userId, chapter.id, !done))}><Check size={17}/>{done ? '장 전체 읽기 완료 해제' : '장 전체 읽기 완료'}</button>
          {next && <Link className="button" to={classroomChapterPath(next.id)}>다음 장 읽기<ArrowRight size={16}/></Link>}
          <button onClick={() => jump('chapter-top')}><ChevronUp size={16}/>맨 위로</button>
        </div>
      </article>
      <aside className="lesson-toc chapter-toc panel"><h2>이 장의 목차</h2><nav aria-label="장 목차">{toc}</nav></aside>
    </div>
  </>;
}

export function Classroom() {
  const location = useLocation();
  const [, , token, routeChapter] = location.pathname.split('/');
  const legacy = classroomUnitMap[token];
  const params = new URLSearchParams(location.search);
  const requested = token === 'chapter' ? routeChapter : params.get('topic');
  const chapter = chapterList.find(c => c.id === (legacy?.topic ?? requested)
    || (c.finalChapter && String(c.finalChapter) === requested));
  const { profile, session, run } = useStudy();
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (!chapter) return;
    const target = legacy?.id ?? new URLSearchParams(location.search).get('at');
    void run(readLesson(session.userId, legacy?.id ?? chapter.units[0].id));
    if (target) {
      const frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }));
      return () => cancelAnimationFrame(frame);
    }
  }, [location.pathname, location.search, session.userId]);

  if (chapter) return <ChapterReading key={chapter.id} chapter={chapter}/>;
  if (token) return <div className="empty"><h1>강의를 찾을 수 없습니다.</h1><Link to="/lessons">강의실로</Link></div>;

  const needle = query.trim().toLowerCase();
  const visible = chapterList.filter(ch => ch.title.toLowerCase().includes(needle) || ch.units.some(unit =>
    `${unit.title} ${unit.sections.map(section => section.heading + ' ' + section.body.join(' ')).join(' ')}`.toLowerCase().includes(needle)));
  const renderCard = ({ id, number, title, subtitle, units }: typeof chapterList[number]) => {
    const done = units.filter(unit => profile.progress.some(row => row.lessonId === unit.id && row.completed)).length;
    const pages = units.flatMap(unit => unit.sources.flatMap(ref => ref.pages));
    const to = classroomChapterPath(id);
    return <article className="panel chapter-card" key={id}>
      <span className="eyebrow">CHAPTER {number}</span><h2><Link to={to}>{title}</Link></h2>
      <p>{subtitle}</p><p className="muted">PPT {Math.min(...pages)}~{Math.max(...pages)}번 · 전체 본문 {units.reduce((n, unit) => n + unit.sections.length, 0)}개 소제목</p>
      <ul>{[...new Set(units.map(unit => unit.pptOutline))].map(outline => <li key={outline}>{outline}</li>)}</ul>
      <p className="muted">{done === units.length ? '✓ 읽기 완료' : done ? `읽기 완료 ${done}/${units.length}단원` : '장 전체를 한 페이지에서 학습'}</p>
      <Link className="button primary" to={to}>{number}장 전체 읽기<ArrowRight size={16}/></Link>
    </article>;
  };
  const first = visible.filter(c => !c.finalChapter);
  const second = visible.filter(c => c.finalChapter);
  return <>
    <Heading eyebrow="CLASSROOM" title="컴퓨터보안 강의실" description="원본 PPT의 순서를 따라 장별로 학습합니다."/>
    <label className="chapter-search">강의 내용 검색<input placeholder="예: 모리스, CSRF, RSA, SSO" value={query} onChange={e => setQuery(e.target.value)}/></label>
    {!!first.length && <><h2>1~4장</h2><div className="chapter-cards">{first.map(renderCard)}</div></>}
    {!!second.length && <><h2 className="detailed-catalogue-title">5~10장 · 중간고사 이후</h2><div className="chapter-cards">{second.map(renderCard)}</div></>}
    {!visible.length && <p className="empty">검색한 내용이 없습니다.</p>}
  </>;
}
