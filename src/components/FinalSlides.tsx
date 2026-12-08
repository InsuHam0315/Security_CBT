import { useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { Chapter } from '../content/finalNotes';

// The groups follow the section order in each chapter's lecture notes.
const sectionSlides: Record<Chapter, number[][]> = {
  5: [[5, 12], [16, 19], [23], [32], [38], [40, 45]],
  6: [[8], [13, 15], [16, 17], [19, 24], [35], [39, 40]],
  7: [[7, 10], [11, 12], [13, 16], [19, 21], [22, 27], [29, 31]],
  8: [[6, 12], [14, 18], [23, 26], [33, 35], [48, 51], [56, 61]],
  9: [[4, 9], [12, 14], [18, 23], [26, 27], [37, 43], [57, 59]],
  10: [[4, 7], [14, 15], [19, 20], [22, 24], [26, 28], [31, 34]],
};

export function FinalSlides({ chapter, section }: { chapter: Chapter; section: number }) {
  return <SlideViewer chapter={chapter} pages={sectionSlides[chapter][section]} />;
}

export function SlideViewer({ chapter, pages }: { chapter: Chapter; pages: number[] }) {
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const page = pages[selected];
  const label = `${chapter}장 PPT ${page}번 슬라이드`;
  const url = `${import.meta.env.BASE_URL}final-slides/${chapter}-${page}.webp`;

  return (
    <figure className="fn-slides">
      <button
        className="fn-slide-preview"
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label} 확대`}
        onClick={() => dialog.current?.showModal()}
      >
        <img src={url} width={1600} height={1200} loading="lazy" decoding="async" alt={label} />
      </button>
      <figcaption className="fn-slide-caption">
        <span>PPT {page}번</span>
        {pages.length > 1 && (
          <div role="group" aria-label="슬라이드 번호">
            {pages.map((number, index) => (
              <button
                type="button"
                key={number}
                aria-label={`PPT ${number}번 슬라이드 보기`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
              >
                {number}
              </button>
            ))}
          </div>
        )}
        <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
          <Maximize2 size={15} /> 확대
        </button>
      </figcaption>
      <dialog ref={dialog} className="fn-slide-dialog" aria-label={label} onClose={() => setZoomed(false)}>
        <header>
          <strong>{label}</strong>
          <button type="button" aria-label="확대 화면 닫기" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </header>
        <div className={`fn-slide-view${zoomed ? ' zoomed' : ''}`} tabIndex={zoomed ? 0 : undefined}>
          <img src={url} width={1600} height={1200} loading="lazy" decoding="async" alt={label} />
        </div>
        <footer>
          <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>2배 확대</button>
          <a href={url} target="_blank" rel="noreferrer">새 탭에서 원본 보기 ↗</a>
        </footer>
      </dialog>
    </figure>
  );
}
