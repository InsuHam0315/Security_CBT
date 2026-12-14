import { useState } from 'react';
import { circles, letters, type BookInfo } from '../content/textbook';
import type { Question } from '../types';

export function bookHint(q:Question) {
  if(q.id==='TB05-15') return '보기의 기호를 순서대로 입력하세요. ㄱ, ㄴ, ㄷ, ㄹ 또는 1~4로 입력할 수 있어요.';
  if(q.id==='TB07-04') return '평문을 입력하세요. 채움 문자 X를 제거해도 됩니다.';
  if(q.id==='TB06-07') return '실행 순서를 화살표나 문장으로 입력하세요.';
  return q.kind==='essay'?'답안을 직접 작성하세요. 핵심어별 부분 점수가 있어요.':'답을 짧게 입력하세요.';
}

export function bookType(q:Question) {
  if(q.book?.multiple) return '복수 선택';
  if(q.book?.matching) return '연결형';
  return q.kind==='choice'?'객관식':q.kind==='essay'?'서술형':'단답형';
}

export function bookAnswer(book:BookInfo,value:string) {
  if(book.multiple) return [...value].map(n=>circles[+n-1]+' '+book.multiple![+n-1]).join(' · ');
  if(book.matching) return book.matching.terms.map((t,i)=>circles[i]+' '+t+' → '+(letters[+value[i]-1]??'미응답')).join('\n');
  return value;
}

export function BookInput({book,answer,save}:{book:BookInfo;answer:string;save:(s:string)=>Promise<boolean>}) {
  const [value,setValue]=useState(answer);
  const [failed,setFailed]=useState(false);
  function update(next:string){
    setValue(next);
    void save(next).then(ok=>setFailed(!ok));
  }
  const match=book.matching;
  return <>
    {book.multiple && <fieldset className="choices">
      <legend>해당하는 보기를 모두 선택하세요.</legend>
      {book.multiple.map((option,i)=>{
        const id=String(i+1), selected=value.includes(id);
        return <label key={id} className={'choice'+(selected?' selected':'')}>
          <input type="checkbox" checked={selected} onChange={()=>update(selected?value.replace(id,''):[...value,id].sort().join(''))}/>
          <span className="choice-number">{id}</span><span>{option}</span>
        </label>;
      })}
    </fieldset>}
    {match && <div className="book-match">
      <div className="book-passage">{match.definitions.map((d,i)=><div key={d}><b>{letters[i]}</b> {d}</div>)}</div>
      <p className="muted">각 항목을 설명과 하나씩 연결하세요.</p>
      {match.terms.map((t,i)=><label key={t}><span>{circles[i]} {t}</span>
        <select aria-label={t+' 연결'} value={value[i]||'0'} onChange={e=>{
          const digits=[...value.padEnd(match.terms.length,'0')];
          digits[i]=e.currentTarget.value;
          update(digits.every(d=>d==='0')?'':digits.join(''));
        }}>
          <option value="0">선택</option>
          {match.definitions.map((d,j)=><option key={d} value={j+1}>{letters[j]}</option>)}
        </select>
      </label>)}
      {new Set([...value.replaceAll('0','')]).size!==value.replaceAll('0','').length && <p role="alert">같은 설명을 두 번 선택했어요.</p>}
    </div>}
    {failed && <p role="alert">답안이 저장되지 않았어요. 다시 선택해 주세요.</p>}
  </>;
}
