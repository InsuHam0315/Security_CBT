import { finalQuestions } from './content/final';
import type { Chapter } from './content/finalNotes';
import { shuffle } from './engine';
import type { Question } from './types';

type ConceptSlot = 'choice' | 'essay' | 'supplementedEssay';

export function drawFinal(chapters: Chapter[]) {
  const pool = shuffle(finalQuestions.filter(q => chapters.includes(q.final!.chapter)));
  if (!pool.length) return [];

  const calculationPool = pool.filter(q => q.final?.calculation);
  const sampleCalculation = calculationPool.find(q =>
    q.final!.calculation === 'PLAYFAIR' || q.final!.calculation === 'DES');
  const first = sampleCalculation ?? calculationPool[0];
  const otherCalculations = calculationPool.filter(q => q !== first);
  const second = otherCalculations.find(q => q.topic !== first?.topic)
    ?? otherCalculations.find(q => q.final?.supplemented)
    ?? otherCalculations.find(q => q.final?.calculation !== first?.final?.calculation);
  const calculations = [first, second].filter((q): q is Question => Boolean(q));

  // Balance the concepts separately so a calculation does not replace coverage of a chapter.
  const concepts: Question[] = [];
  const chapterCount = (q: Question) => concepts.filter(chosen => chosen.topic === q.topic).length;
  const repeatedRange = (q: Question) =>
    Number(concepts.some(chosen => chosen.topic === q.topic && chosen.final!.slides === q.final!.slides));
  const slots: ConceptSlot[] = [
    'choice', 'choice', 'choice', 'choice', 'supplementedEssay', 'supplementedEssay',
    ...Array<ConceptSlot>(4 - calculations.length).fill('essay'),
  ];
  for (const slot of shuffle(slots)) {
    const kind = slot === 'choice' ? 'choice' : 'essay';
    const available = pool.filter(q => q.kind === kind && !q.final?.calculation && !concepts.includes(q));
    const candidates = slot === 'supplementedEssay' ? available.filter(q => q.final?.supplemented) : available;
    candidates.sort((a, b) => chapterCount(a) - chapterCount(b) || repeatedRange(a) - repeatedRange(b));
    if (candidates[0]) concepts.push(candidates[0]);
  }
  return shuffle([...calculations, ...concepts].map(q => q.id));
}
