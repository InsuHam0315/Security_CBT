import {describe,expect,it} from 'vitest';
import {questionMap} from '../src/content';
import {exampleIds,exampleRefs,finalQuestions,encryptPair,substitute} from '../src/content/final';
import {notes} from '../src/content/finalNotes';
import {drawFinal} from '../src/finalDraw';
import {newDraft,scoreDraft,selectQuestions} from '../src/engine';

describe('기말 CBT',()=>{
 it('교수님 예시의 문항 순서와 두 표를 확인한다',()=>{
   expect(exampleIds).toEqual(Object.keys(exampleRefs));
   expect(exampleIds.map(id=>questionMap[id].correctId).filter(Boolean)).toEqual(['4','1','3','5']);
   expect('BE CA RE FU LF OR AS SA SX SI NA TO RX'.split(' ').map(encryptPair).join(' ')).toBe('OG ON OF EV VL RB SI IS NV IN TS AD CV');
   expect(substitute('1011 1100 0111')).toEqual({input:'111000',row:2,col:12,value:3,output:'0011'});
 });
 it('모든 장 선택 조합에서 범위·유형·중복을 검증한다',()=>{
   for(let mask=1;mask<64;mask++){
     const selected=notes.filter((_,i)=>mask&(1<<i)).map(n=>n.chapter);
     const qs=drawFinal(selected).map(id=>questionMap[id]);
     expect(new Set(qs).size).toBe(10);
     expect(new Set(qs.map(q=>q.final!.chapter))).toEqual(new Set(selected));
     expect(new Set(qs.filter(q=>!q.final!.material).map(q=>q.final!.chapter))).toEqual(new Set(selected));
     expect(qs.filter(q=>q.kind==='choice')).toHaveLength(4);
     expect(qs.filter(q=>q.final?.material)).toHaveLength(selected.includes(7)?2:0);
   }
 });
 it('모든 문제를 장별로 복습할 수 있고 정답·채점 기준을 제공한다',()=>{
   expect(finalQuestions).toHaveLength(84);
   expect(selectQuestions({pool:finalQuestions,count:84}).ids).toHaveLength(84);
   for(const q of finalQuestions){
     expect(q.final!.slides).toBeTruthy();
     if(q.kind==='choice'){
       expect(q.choices!.filter(c=>c.id===q.correctId)).toHaveLength(1);
       expect(new Set(q.choices!.map(c=>c.text)).size).toBe(q.choices!.length);
       expect(q.explanation).toBeTruthy();
     }else{
       expect(q.modelAnswer).toBeTruthy();
       expect(q.rubric!.length).toBeGreaterThanOrEqual(2);
     }
   }
 });
 it('보기가 섞여도 정답을 ID로 채점하며 소감은 점수에서 제외한다',()=>{
   const orders=new Set(),sets=new Set();
   for(let i=0;i<20;i++){
     const draft=newDraft('tester','exam','mock',drawFinal([7]),60,true);
     draft.finalMemo='소감';
     sets.add(draft.questionIds.join());
     for(const id of draft.questionIds){
       const q=questionMap[id];
       if(q.choices){orders.add(draft.choiceOrders[id].join());expect(draft.choiceOrders[id]).toContain(q.correctId)}
       draft.answers[id]=q.correctId??q.modelAnswer!;
       if(q.kind==='essay')draft.selfGrades[id]=true;
     }
     expect(scoreDraft(draft)).toMatchObject({score:100,total:10,correct:10,finalMemo:'소감'});
   }
   expect(orders.size).toBeGreaterThan(1);expect(sets.size).toBeGreaterThan(1);
 });
})
