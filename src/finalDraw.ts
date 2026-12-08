import {finalQuestions} from './content/final';
import type {Chapter} from './content/finalNotes';
import {shuffle} from './engine';
import type {Question} from './types';

export function drawFinal(chapters:Chapter[]){
 const pool=shuffle(finalQuestions.filter(q=>chapters.includes(q.final!.chapter)));
 if(!pool.length)return [];
 const chosen:Question[]=[];
 if(chapters.includes(7)){
   for(const n of [2,3])chosen.push(pool.find(q=>q.final?.material && q.id.startsWith('FQ7-'+n))!);
 }
 // 계산 두 문제는 별도로 두어 전 범위에서도 7장 개념 문제가 출제되도록 한다.
 const count=(q:Question)=>chosen.filter(x=>!x.final!.material && x.topic===q.topic).length;
 const overlap=(q:Question)=>Number(chosen.some(x=>x.topic===q.topic&&x.final!.slides===q.final!.slides));
 const slots=shuffle([...Array(4).fill('choice'),...Array(6-chosen.length).fill('essay')]);
 for(const kind of slots){
   const candidates=pool.filter(q=>q.kind===kind&&!q.final!.material&&!chosen.includes(q));
   candidates.sort((a,b)=>count(a)-count(b)||overlap(a)-overlap(b));
   chosen.push(candidates[0]);
 }
 return shuffle(chosen.map(q=>q.id));
}
