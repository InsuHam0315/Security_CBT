import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:4175/Security_CBT/';
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
await mkdir('test-results',{recursive:true});
try{
 for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
   page.setDefaultTimeout(8000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('dialog',d=>d.accept());
   const main=page.locator('main'), button=name=>main.getByRole('button',{name,exact:true});
   const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
   await page.goto(base+'#/lessons');
   await main.getByRole('heading',{name:'5~10장 · 중간고사 이후',exact:true}).waitFor();
   await main.getByRole('link',{name:'5장 전체 읽기',exact:true}).click();
   for(let chapter=5;chapter<=10;chapter++){
     assert.match(page.url(),new RegExp('/lessons/chapter/'+chapter+'$'));
     const article=main.locator(`.lesson-article.chapter-article[data-chapter='${chapter}']`);
     const sections=article.locator('.ppt-section');
     await sections.first().waitFor();
     assert((await sections.count())>=9);
     assert((await article.locator('.chapter-unit').count())>=4);
     assert.equal(await sections.locator('ul.lecture-points').count(),await sections.count());
     const lessonText=(await sections.locator('.lecture-points').allTextContents()).join(' ');
     assert(!/(?:습니다|합니다|입니다|됩니다)\./.test(lessonText));
     assert(!/\d+번(?:의|을|이|은|에|에서)|보세요|하세요|찾아보|따라가/.test(lessonText));
     if(chapter===5)assert.match(lessonText,/프로세스 주소 공간.*후입선출\(LIFO\)/);
     if(chapter===6)assert.match(lessonText,/웜 — 숙주 파일 없이 자기 복제 후 네트워크를 통해 다른 시스템으로 전파/);
     assert.equal(await article.locator('img').count(),0);
     await article.locator('#chapter-extras').waitFor();
     await article.locator('#chapter-checks .chapter-check-group').first().waitFor();
     assert.equal(await article.locator('#chapter-practice a').getAttribute('href'),'#/practice?topic=T'+chapter);
     const heading=await sections.nth(1).locator('h3').innerText();
     if(width<=760)await main.locator('.mobile-lesson-toc summary').click();
     const toc=main.locator(width<=760?'.mobile-lesson-toc':'.lesson-toc');
     await toc.getByRole('button',{name:heading,exact:true}).click();
     await page.waitForFunction(e=>e.getBoundingClientRect().top<innerHeight/2,await sections.nth(1).elementHandle());
     await fit();
     if(chapter===5){
       const shell=sections.filter({hasText:'셸과 SetUID의 권한'});
       await shell.locator('.chapter-slides summary').click();
       await shell.getByRole('button',{name:'PPT 19번 슬라이드 보기',exact:true}).click();
       const chart=shell.locator('.fn-slide-preview img');
       await chart.evaluate(image=>image.decode());
       assert.match(await chart.getAttribute('src'),/\/5-19\.webp$/);
       await shell.locator('.chapter-slides summary').click();
       await article.getByRole('button',{name:'북마크',exact:true}).first().click();
       await article.getByRole('button',{name:'북마크 해제',exact:true}).waitFor();
       await article.getByRole('button',{name:'장 전체 읽기 완료',exact:true}).click();
       await article.getByRole('button',{name:'장 전체 읽기 완료 해제',exact:true}).waitFor();
       await page.reload();
       await article.getByRole('button',{name:'북마크 해제',exact:true}).waitFor();
       await article.getByRole('button',{name:'장 전체 읽기 완료 해제',exact:true}).waitFor();
       await page.screenshot({path:'test-results/detailed-chapter-'+width+'.png'});
     }
     if(chapter<10)await main.getByText('다음 장 읽기',{exact:true}).click();
   }
   await page.goto(base+'#/final');
   await main.locator('.fn-cards a').first().waitFor();
   assert.equal(await main.locator('.fn-cards a').count(),6);
   await fit();
   await page.screenshot({path:'test-results/final-'+width+'.png'});
   for(let ch=5;ch<=10;ch++){
     await main.locator('a[href="#/final/'+ch+'"]').click();
     await main.locator('.fn-book').waitFor();
     assert.equal(await main.locator('.fn-book section').count(),6);
     assert.equal(await main.getByRole('link',{name:'이 장 상세 강의',exact:true}).getAttribute('href'), '#/lessons/chapter/'+ch);
     const sections=await main.locator('.fn-book section').all();
     for(const section of sections){
       assert.deepEqual(await section.locator(':scope > *').evaluateAll(els=>els.map(e=>e.tagName)),
         ['SPAN','H2','FIGURE','UL','DIV','DIV']);
       assert(await section.locator('.lecture-points > li').count()>=3);
       assert.deepEqual(await section.locator(':scope > div').evaluateAll(els=>els.map(e=>e.className)),
         ['fn-keywords','fn-check']);
       const keywords=await section.locator('.fn-keyword-list li').allTextContents();
       const terms=await section.locator('.fn-keyword-table tbody th').allTextContents();
       const definitions=await section.locator('.fn-keyword-table tbody td').allTextContents();
       assert(keywords.length>=4);
       assert.equal(new Set(keywords).size,keywords.length);
       assert.deepEqual(terms,keywords);
       assert.equal(definitions.length,terms.length);
       assert(definitions.every(definition=>definition.trim().length>=15));
       const image=section.locator('.fn-slide-preview img');
       await image.scrollIntoViewIfNeeded();
       await page.waitForFunction(e=>e.complete&&e.naturalWidth===1600,await image.elementHandle());
     }
     if(ch===5){
       const shell=sections[1];
       await shell.locator('.fn-keywords h3').scrollIntoViewIfNeeded();
       await page.screenshot({path:'test-results/final-keywords-'+width+'.png'});
       await shell.getByRole('button',{name:'PPT 19번 슬라이드 보기',exact:true}).click();
       assert.match(await shell.locator('.fn-slide-preview img').getAttribute('src'),/\/5-19\.webp$/);
       await shell.getByRole('button',{name:'5장 PPT 19번 슬라이드 확대',exact:true}).click();
       const enlarged=page.getByRole('dialog',{name:'5장 PPT 19번 슬라이드',exact:true});
       await enlarged.waitFor();
       await page.waitForFunction(e=>e.complete&&e.naturalWidth===1600,await enlarged.locator('img').elementHandle());
       await page.screenshot({path:'test-results/final-slides-'+width+'.png'});
       await enlarged.getByRole('button',{name:'2배 확대',exact:true}).click();
       const view=enlarged.locator('.fn-slide-view');
       assert(await view.evaluate(node=>node.scrollWidth>node.clientWidth));
       await page.keyboard.press('Escape');
       await enlarged.waitFor({state:'hidden'});
     }
     await fit();
     await main.getByText('기말 모의고사',{exact:true}).click();
   }
   await button('교수님 예시 시작').click();
   await main.locator('.fn-sheet').waitFor();
   assert.equal(await main.locator('.fn-question').count(),11);
   assert.equal(await main.locator('table').count(),2);
   assert.equal(await main.locator('#fq-8 input').count(),4);
   const essayQuestion=main.locator('#fq-0');
   const choiceQuestion=main.locator('#fq-1');
   assert(await essayQuestion.getByRole('button',{name:'답안 확인',exact:true}).isDisabled());
   assert.equal(await main.locator('.fn-question .explanation').count(),0);
   await essayQuestion.locator('textarea').fill('같은 행은 오른쪽으로 이동한다.');
   await essayQuestion.getByRole('button',{name:'답안 확인',exact:true}).click();
   await essayQuestion.getByRole('heading',{name:'핵심어 채점 · 1 / 4점',exact:true}).waitFor();
   const essayAnswer='같은 행은 오른쪽, 같은 열은 아래, 직사각형이면 열을 교환한다. 암호문은 OG ON OF EV VL RB SI IS NV IN TS AD CV이다.';
   await essayQuestion.locator('textarea').fill(essayAnswer);
   await essayQuestion.locator('.explanation').waitFor({state:'hidden'});
   await essayQuestion.getByRole('button',{name:'답안 확인',exact:true}).click();
   await essayQuestion.getByRole('heading',{name:'핵심어 채점 · 4 / 4점',exact:true}).waitFor();
   await essayQuestion.locator('.grade-status.correct').waitFor();
   await choiceQuestion.locator('input').nth(3).click();
   await choiceQuestion.getByRole('button',{name:'답안 확인',exact:true}).click();
   await choiceQuestion.locator('.grade-status.correct').waitFor();
   assert.equal(await main.locator('.fn-question .explanation').count(),2);
   await main.locator('#fq-6 textarea').fill('수업 소감');
   await button('임시저장').first().click();
   await main.locator('.fn-bar small').filter({hasText:'저장 완료'}).waitFor();
   await page.reload();
   await main.locator('.fn-question').first().waitFor();
   assert.equal(await main.locator('#fq-0 textarea').inputValue(),essayAnswer);
   assert.equal(await main.locator('#fq-6 textarea').inputValue(),'수업 소감');
   assert(await main.locator('#fq-1 input').nth(3).isChecked());
   assert.equal(await main.locator('.fn-question .explanation').count(),2);
   await button('8번 미응답').click();
   await page.waitForFunction(()=>document.querySelector('#fq-7').getBoundingClientRect().top<innerHeight/2);
   await fit();
   await page.screenshot({path:'test-results/sheet-'+width+'.png'});
   await button('전체 채점').first().click();
   await main.locator('.result-summary').waitFor();
   assert.equal(await main.locator('.result-question').count(),10);
   assert.match(await main.locator('.result-summary').innerText(),/2\s*\/\s*10/);
   await main.locator('.result-summary').filter({hasText:'20점'}).waitFor();
   await main.getByText('문제집 선택',{exact:true}).click();
   await main.getByRole('radio',{name:/전체 제출 후 채점/}).check();
   const mockChapter=width===390?7:10;
   for(const ch of [5,6,7,8,9,10].filter(n=>n!==mockChapter))await button(ch+'장').click();
   await button('랜덤 모의고사 시작').click();
   await main.locator('.fn-question').first().waitFor();
   assert.equal(await main.locator('table').count(),2);
   const calculationQuestions=main.locator('.fn-question').filter({has:page.locator('.eyebrow').filter({hasText:'계산형'})});
   assert.equal(await calculationQuestions.count(),2);
   if(mockChapter===10){
     assert.match(await calculationQuestions.allTextContents().then(items=>items.join(' ')),/사후확률/);
     assert.match(await calculationQuestions.allTextContents().then(items=>items.join(' ')),/정밀도·재현율·정확도/);
   }
   await calculationQuestions.first().locator('textarea').fill('계산 과정 테스트');
   const choices=await main.locator('.choice').allTextContents();
   assert.equal(choices.length,16);
   await main.locator('input[type=radio]').first().click();
   await main.locator('.fn-bar small').filter({hasText:'2/10'}).waitFor();
   assert.equal(await main.locator('.fn-question .explanation').count(),0);
   assert.equal(await button('답안 확인').count(),0);
   await page.reload();
   await main.locator('.choice').first().waitFor();
   assert.deepEqual(await main.locator('.choice').allTextContents(),choices);
   await fit();
   if(width===390){
     await page.clock.install();
     await page.clock.fastForward(3601000);
   }else{
     await button('전체 채점').first().click();
   }
   await main.locator('.result-summary').waitFor();
   if(width===390)assert.match(await main.innerText(),/시간 만료/);
   assert.match(await main.innerText(),/계산 과정 테스트/);
   assert(await main.getByRole('link',{name:mockChapter+'장 상세 강의',exact:true}).count()>0);
   assert.match(await main.innerText(),/자기 평가 요소/);
   assert.equal(await main.locator('.result-question').count(),10);
   await page.goto(base+'#/wrong');
   await main.locator('.wrong-card').first().waitFor();
   await fit();
   assert.deepEqual(errors,[]);
   console.log(width,'chapter layout / slides / reading progress / bookmarks / final grading OK');
   await page.close();
 }
}finally{await browser.close()}
