import 'fake-indexeddb/auto';
import { describe,it,expect } from 'vitest';
import { bookQuestions } from '../src/content/textbook';
import { questionMap } from '../src/content';
import { grade,newDraft,scoreDraft,selectQuestions,checkKeywords } from '../src/engine';
import { emptyProfile,validateBackup,exportBackup } from '../src/storage';

describe('교재 연습문제',()=>{
  it('원문 순서와 쪽수, 정답과 해설이 89문항 모두에 연결됨',()=>{
    const counts=[[7,5,3],[8,6,3],[6,5,6],[6,3,6],[6,6,6],[5,2]];
    expect(bookQuestions).toHaveLength(89);
    counts.forEach((pages,i)=>{
      const items=bookQuestions.filter(q=>q.book?.chapter===5+i);
      expect(items.map(q=>q.book?.page)).toEqual(pages.flatMap((size,j)=>Array(size).fill([264,300,336,386,430,457][i]+j)));
      items.forEach((q,j)=>{
        expect(q.book!.number).toBe(j+1);
        expect(questionMap[q.id]).toBe(q);
        expect(q.explanation.length).toBeGreaterThan(12);
        expect(grade(q,''),q.id).toBe(false);
        expect(grade(q,q.correctId??q.accepted?.[0]??q.modelAnswer),q.id).toBe(true);
        if(q.choices) expect(q.choices.map(c=>c.id)).toEqual(['1','2','3','4']);
        if(q.kind==='essay') expect(q.book!.keywords!.length).toBeGreaterThan(1);
      });
    });
  });
  it('손글씨와 무관하게 지문을 기준으로 판정하고 복수 선택과 연결형을 구분',()=>{
    for(const [id,key] of Object.entries({'TB06-13':'2','TB08-07':'4','TB09-13':'3','TB09-18':'3','TB10-01':'1','TB07-13':'244,140,625','TB05-15':'ㄹㄴㄱㄷ','TB06-17':'24315','TB08-06':'21534','TB06-06':'14'})){
      expect(grade(questionMap[id],key),id).toBe(true);
    }
    expect(grade(questionMap['TB06-06'],'1')).toBe(false);
    expect(grade(questionMap['TB08-06'],'21504')).toBe(false);
    expect(grade(questionMap['TB10-05'],'정상 0.5, 스팸 0.5')).toBe(false);
    expect(checkKeywords(questionMap['TB08-08'],'이중서명')?.earned).toBe(1);
  });
  it('계산 문제는 표에서 다시 계산',()=>{
    const play=questionMap['TB07-04'].book!.material!;
    const grid=[play.columns,...play.rows].flat().map(cell=>cell[0]);
    const answer=play.description.split(': ')[1].split(' ').map(pair=>{
      const [i,j]=[...pair].map(c=>grid.indexOf(c));
      const x=Math.floor(i/5),y=Math.floor(j/5),a=i%5,b=j%5;
      return x===y?grid[x*5+(a+4)%5]+grid[y*5+(b+4)%5]:
        a===b?grid[(x+4)%5*5+a]+grid[(y+4)%5*5+b]:grid[y*5+a]+grid[x*5+b];
    }).join('');
    expect(grade(questionMap['TB07-04'],answer)).toBe(true);
    expect(grade(questionMap['TB07-13'],String(5**(2*6)))).toBe(true);
    const rows=questionMap['TB10-05'].book!.material!.rows;
    const score=(name:string)=>{
      const words=rows.filter(r=>r[2]===name).flatMap(r=>r[1].toLowerCase().split(' '));
      return ['you','free','ticket'].reduce((v,t)=>v*words.filter(w=>w===t).length/words.length,0.5);
    };
    expect(score('정상 메일')).toBe(0);
    expect(score('스팸 메일')).toBeCloseTo(2/729,9);
  });
  it('오답 재출제, 원문 선지 순서, 부분점수, 백업 복원',()=>{
    const ids=['TB08-08','TB09-18'];
    expect(selectQuestions({pool:ids.map(id=>questionMap[id]),count:2,random:false}).ids.sort()).toEqual(ids);
    const p=emptyProfile('textbook-test');
    const d=newDraft(p.userId,'practice','교재',ids,30,true);
    expect(d.choiceOrders['TB09-18']).toEqual(['1','2','3','4']);
    d.answers={'TB08-08':'전자 봉투','TB09-18':'3'};
    const a=scoreDraft(d);
    expect(a.score).toBe(75);
    p.attempts.push(a);
    expect(validateBackup(exportBackup(p)).attempts[0].score).toBe(75);
  });
});
