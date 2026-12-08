import { ArrowLeft, ArrowRight, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SlideViewer } from '../components/FinalSlides';
import { detailedLessons, detailedSlides } from '../content/detailedLessons';
import { type Note } from '../content/finalNotes';

export function DetailedChapter({ note }: { note: Note }) {
  const { chapter, title } = note;
  const sections = detailedLessons[chapter];
  const number = String(chapter).padStart(2, '0');

  function jump(id: string) {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }

  const contents = sections.map(([first, , title]) => (
    <button key={first} type="button" onClick={() => jump(`slide-${first}`)}>{title}</button>
  ));

  return (
    <div className="final-lab detailed-chapter" data-chapter={chapter} id="detailed-top" tabIndex={-1}>
      <nav className="lesson-top" aria-label="강의 이동">
        <Link to="/lessons"><ArrowLeft size={16} /> 전체 강의</Link>
        <Link to={`/final/${chapter}`}>이 장 요약 노트 <ArrowRight size={16} /></Link>
      </nav>
      <header className="fn-heading">
        <span className="eyebrow">상세 강의 · 5~10장</span>
        <h1>{number} {title}</h1>
        <p>슬라이드에서 볼 부분을 짚고, 그림과 계산의 흐름을 차례로 설명합니다.</p>
      </header>
      <div className="lesson-layout chapter-layout">
        <article className="panel chapter-article fn-book detailed-book">
          <details className="mobile-lesson-toc">
            <summary>이 장의 목차</summary>
            <nav aria-label="이 장의 목차">{contents}</nav>
          </details>
          {sections.map(([first, last, heading, ...paragraphs]) => {
            const pages = detailedSlides[chapter].filter(page => page >= first && page <= last);
            return (
              <section key={first} id={`slide-${first}`} tabIndex={-1}>
                <span className="eyebrow">PPT {first === last ? first : `${first}–${last}`}번</span>
                <h2>{heading}</h2>
                {pages.length > 0 && <SlideViewer chapter={chapter} pages={pages} />}
                <div className="detailed-explanation">
                  {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            );
          })}
          <div className="actions detailed-footer">
            <Link className="button primary" to={`/practice?topic=T${chapter}`}>이 장 문제 연습 <ArrowRight size={16} /></Link>
            <Link className="button" to={`/final/${chapter}`}>요약 노트</Link>
            {chapter < 10 && <Link className="button" to={`/lessons/chapter/${chapter + 1}`}>다음 장 읽기</Link>}
            <button type="button" onClick={() => jump('detailed-top')}><ChevronUp size={16} /> 맨 위로</button>
          </div>
        </article>
        <aside className="lesson-toc chapter-toc panel">
          <h2>이 장의 목차</h2>
          <nav aria-label="이 장의 목차">{contents}</nav>
        </aside>
      </div>
    </div>
  );
}
