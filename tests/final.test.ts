import {describe,expect,it} from 'vitest';
import {questionMap} from '../src/content';
import {exampleIds,exampleRefs,finalQuestions,encryptPair,substitute} from '../src/content/final';
import {supplementedQuestions} from '../src/content/finalSupplement';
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
     expect(new Set(qs.filter(q=>!q.final!.calculation).map(q=>q.final!.chapter))).toEqual(new Set(selected));
     expect(qs.filter(q=>q.kind==='choice')).toHaveLength(4);
     const calculations = qs.filter(q=>q.final?.calculation);
     expect(calculations).toHaveLength(2);
     expect(new Set(calculations.map(q=>q.final!.calculation)).size).toBe(2);
     if(selected.length>1) expect(new Set(calculations.map(q=>q.topic)).size).toBe(2);
     if(selected.includes(7)) expect(calculations.some(q=>['PLAYFAIR','DES'].includes(q.final!.calculation!))).toBe(true);
     expect(qs.filter(q=>q.kind==='essay'&&!q.final?.calculation&&q.final?.supplemented).length).toBeGreaterThanOrEqual(2);
   }
 });
 it('모든 문제를 장별로 복습할 수 있고 정답·채점 기준을 제공한다',()=>{
   expect(finalQuestions).toHaveLength(132);
   expect(selectQuestions({pool:finalQuestions,count:132}).ids).toHaveLength(132);
   expect(new Set(finalQuestions.map(q=>q.id)).size).toBe(finalQuestions.length);
   for(const {chapter} of notes){
     const bank=supplementedQuestions.filter(q=>q.final!.chapter===chapter);
     expect(bank.filter(q=>q.kind==='choice')).toHaveLength(2);
     expect(bank.filter(q=>q.kind==='essay'&&!q.final?.calculation)).toHaveLength(4);
     expect(bank.filter(q=>q.final?.calculation)).toHaveLength(2);
   }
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
 it('새 계산 문제의 결과와 답안 자료를 독립적으로 확인한다',()=>{
   expect(questionMap['FQ5-XBUF'].modelAnswer).toContain(`${2+3*3+1}바이트로 저장 가능`);
   expect(questionMap['FQ6-XRESTORE'].modelAnswer).toContain(`${(120+40)-(105+30)}개`);
   const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
   const cipher=[...'WAVE'].map((ch,i)=>alphabet[(alphabet.indexOf(ch)+alphabet.indexOf('KEY'[i%3]))%26]).join('');
   expect(questionMap['FQ7-XVIG'].modelAnswer).toContain(cipher);
   const publicA=5**3%23,publicB=5**4%23;
   expect(publicA**4%23).toBe(publicB**3%23);
   expect(questionMap['FQ7-XDH'].modelAnswer).toContain(`4³ mod 23=${publicB**3%23}`);
   const spam=.25*.8*.6,normal=.75*.2*.2;
   expect(questionMap['FQ10-XBAYES'].modelAnswer).toContain(`${Math.round(100*spam/(spam+normal))}%`);
   expect(questionMap['FQ10-XMETRICS'].modelAnswer).toContain(`${100*45/(45+30)}%`);
   expect(questionMap['FQ10-XMETRICS'].modelAnswer).toContain(`${100*45/(45+15)}%`);
   expect(questionMap['FQ10-XMETRICS'].modelAnswer).toContain(`${100*(45+210)/(45+15+30+210)}%`);
   for(const q of supplementedQuestions.filter(q=>q.final?.calculation)){
     const table=q.final!.material!;
     expect(table.rows.every(row=>row.length===table.columns.length)).toBe(true);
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
