import * as M from '../js/model.js';
import {gradeWritten, checkField} from '../js/names.js';
import {buildQuestion, gradeQuestion, valueFor} from '../../../v3/core.js';
import {nameHTML, optionAliasesHTML, storyHTML, courseNoteHTML} from '../js/reading.js';
import {createTrain} from '../js/train.js';
await M.loadStories();   // 长读改成后台载入了，测试前先载入
const out=document.querySelector('#results'),fixture=document.querySelector('#fixture'),results=[];
const assert=(value,message)=>{if(!value)throw Error(message);};
async function test(name,work){try{await work();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+': '+e.message);}out.textContent=results.join('\n');}
const key=(target,key,options={})=>{const e=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...options});target.dispatchEvent(e);return e;};
const set=(field,value)=>{const input=fixture.querySelector(`[data-field=${field}]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));return input;};
await M.ready;
await test('全部曲目显示的每个别写都能通过相同字段的填空判定',()=>{
 let count=0;
 for(const t of M.tracks)for(const field of ['song','artist','style'])for(const name of M.aliasesOf(t,field)){
  const result=gradeWritten(t,{song:t.song,year:String(t.year),artist:t.artist,style:M.styleOf(t).label,[field]:name},M.catalog.styles,M.tracks);
  assert(result.score===4,`${t.id}/${field}/${name} 显示却不接受`);count++;
 }
 assert(count>300,'别名覆盖不足');
});
await test('课件风格原文及中韩英三种写法都能显示和判对',()=>{
 for(const [id,label] of [['t09','포크 블루스'],['t53','Folk Blues'],['t65','샌프란시스코 록'],['t76','블루스 록'],
   ['t06','틴 팬 앨리 (Tin Pan Alley)'],['t12','캔자스시티 사운드'],['t27','아프로-쿠반 음악'],
   ['t81','트래디셔날 팝'],['t90','건전가요'],['t91','어반포크'],['t97','앨범 성향의 록'],
   ['t102','하드록/ 헤비메탈'],['t106','포스트 펑크'],['t109','힙합 (Hip Hop)'],['t110','1970년대 트로트'],
   ['t114','1970년대 K–팝'],['t119','트로트-록']]){
  const track=M.byId.get(id);
  assert(track.courseStyles.includes(label),id+'缺少课件原文');
  assert(M.aliasesOf(track,'style').includes(label),id+'显示漏掉课件原文');
  assert(checkField(track,'style',label,M.catalog.styles,M.tracks),id+'订正漏收');
 }
 for(const t of M.tracks)for(const {label,sub,ko} of t.courseStyleTerms||[]){
  const displayed=[M.styleOf(t).label,...M.aliasesOf(t,'style')];
  for(const spelling of [label,sub,ko]){
   assert(spelling&&displayed.includes(spelling),t.id+'缺少风格译名 '+spelling);
   assert(checkField(t,'style',spelling,M.catalog.styles,M.tracks),t.id+'风格译名无法判对 '+spelling);
  }
 }
});
await test('选择题使用主标签，其他可接受风格不会作为干扰项',()=>{
 for(const t of M.tracks){
  const pool=M.tracks.filter(track=>track.deck===t.deck);
  const options=buildQuestion(t,pool,M.tracks,M.catalog.styles,()=>.5).options.style;
  const main=valueFor(t,'style');
  assert(options.length===4&&options.filter(o=>o.value===main).length===1,t.id+'选择风格选项数量错误');
  for(const option of options){
   const answers={song:t.song,year:String(t.year),artist:t.artist,style:option.value};
   assert(gradeQuestion(t,answers,M.catalog.styles).fields[3].isCorrect===(option.value===main),
    t.id+'可接受标签出现在风格干扰项');
  }
 }
 assert(!optionAliasesHTML('style',{value:'hard-rock-heavy-metal',label:'Hard Rock / Heavy Metal'}).includes('하드록/ 헤비메탈'),
  '风格选项泄漏了曲目的课件专属信息');
});
await test('具体录音的标签优先，演奏者称号不计分，明确的课件归类可判对',()=>{
 const whispering=M.byId.get('t04'),morningDew=M.byId.get('t114'),styles=M.catalog.styles;
 const correct=(track,label)=>checkField(track,'style',label,styles,M.tracks);
 assert(M.styleOf(whispering).label==='Foxtrot'&&M.styleOf(morningDew).label==='Korean Folk','主标签失准');
 for(const label of ['Foxtrot','狐步舞曲','폭스트롯','1920s Dance Music','1920年代流行舞曲','댄스 음악'])
  assert(correct(whispering,label),'漏收 '+label);
 for(const label of ['Jazz','爵士乐','재즈','Early Jazz','早期爵士','초기 재즈'])
  assert(!correct(whispering,label),'误收演奏者称号 '+label);
 for(const label of ['1970s Korean Pop','1970年代韩国流行音乐','1970년대 K–팝','Korean Folk','韩国民谣','한국 포크'])
  assert(correct(morningDew,label),'漏收课件归类或原标签 '+label);
 assert(courseNoteHTML(whispering).includes(whispering.styleSource.url),'未显示出处');
 const saved={song:whispering.song,year:String(whispering.year),artist:whispering.artist,style:whispering.style};
 assert(gradeQuestion(whispering,saved,styles).score===4,'更换主标签后旧选项丢分');
 assert(gradeQuestion(whispering,{...saved,style:'early-jazz'},styles).score===3,'错误的爵士选项判对');
});
await test('旧轮次已保存的风格选项接受课件别称，录音版本的风格仍分别判断',()=>{
 const track=M.byId.get('t87'),styles=M.catalog.styles;
 const answers={song:track.song,year:String(track.year),artist:track.artist,style:'korean-pop-1960s'};
 assert(gradeQuestion(track,answers,styles).score===4,'旧选项没有接受课件风格');
 assert(gradeQuestion(track,{...answers,style:'disco'},styles).score===3,'不相关选项被误判为正确');
 for(const [id,accepted,rejected] of [['t31','일렉트릭 블루스','커버버전 로큰롤'],
   ['t56','커버버전 로큰롤','일렉트릭 블루스'],['t79','어반 포크','포크 록']]){
  const version=M.byId.get(id);
  assert(checkField(version,'style',accepted,styles,M.tracks),id+'漏掉本版本风格');
  assert(!checkField(version,'style',rejected,styles,M.tracks),id+'混用其他录音版本的风格');
 }
});
await test('音乐家别名不会混进歌名，通行题名可用且不接受近似错字',()=>{
 const t=M.byId.get('t27');assert(!M.aliasesOf(t,'song').some(v=>/Prado/.test(v)),'歌名混入歌手');
 const korean=M.byId.get('t18'),base={song:'황성옛터',year:'1932',artist:korean.artist,style:M.styleOf(korean).label};
 assert(gradeWritten(korean,base,M.catalog.styles,M.tracks).score===4,'通行题名不接受');
 assert(!gradeWritten(korean,{...base,song:'황성옛터xyz'},M.catalog.styles,M.tracks).fields[0].isCorrect,'错误地模糊判对');
});
await test('第 10 讲评分年、录音发行年和当时故事独立',()=>{
 const a10=M.tracks.filter(t=>t.deck===10);
 assert(a10.length===19&&a10.filter(t=>t.sourceType==='video').map(t=>t.id).join()==='t109','第 10 讲题目范围不对');
 for(const [id,score,release] of [['t105',1973,1971],['t120',1976,1975]]){
  const t=M.byId.get(id),answers={song:t.song,year:String(score),artist:t.artist,style:M.styleOf(t).label};
  assert(t.releaseYear===release&&courseNoteHTML(t).startsWith('<details class="course-note" open>'),'年份差异未展示 '+id);
  const grade=values=>gradeWritten(t,values,M.catalog.styles,M.tracks);
  assert(grade(answers).score===4&&!grade({...answers,year:String(release)}).fields[1].isCorrect,'发行年不能覆盖评分年 '+id);
 }
 for(const t of a10){
  const story=M.storyOf(t);
  assert(story?.lead&&story.sections?.length>=3&&story.sections.every(p=>p.text.length>=90)&&story.sources?.length>=2,'缺少长读或出处 '+t.id);
 }
});
await test('选择题别写属于各自选项，不读取当前答案；显示文字正确转义',()=>{
 const t=M.byId.get('t58'),html=optionAliasesHTML('song',{value:t.song,label:t.song});
 assert(html.includes('昨日')&&!html.includes('披头士'),'选项混入其它字段');
 assert(nameHTML({...t,song:'<script>'},'song').includes('&lt;script&gt;'),'名称没有转义');
});
let train=createTrain(fixture,{reduced:()=>true,exit:()=>{},finish:()=>{}});
await train.start([1],'written');
await test('填空输入框左右切换、首尾循环；Shift 选字与输入法保留原行为',()=>{
 const song=fixture.querySelector('[data-field=song]');song.focus();key(song,'ArrowRight');assert(document.activeElement.dataset.field==='year','右键未换项');
 key(document.activeElement,'ArrowLeft');assert(document.activeElement.dataset.field==='song','左键未换项');
 key(document.activeElement,'ArrowLeft');assert(document.activeElement.dataset.field==='style','未首尾循环');
 const style=document.activeElement;
 assert(!key(style,'ArrowLeft',{shiftKey:true}).defaultPrevented&&document.activeElement===style,'Shift 选字被截获');
 assert(!key(style,'ArrowRight',{isComposing:true}).defaultPrevented&&document.activeElement===style,'输入法候选被截获');
 const wave=fixture.querySelector('.g-wave');wave.focus();key(wave,'ArrowRight');assert(document.activeElement.dataset.field==='song','波形抢占左右键，未切换答题项');
 assert(!fixture.querySelector('.wave-hint').textContent.includes('前后 5 秒'),'仍显示矛盾的波形提示');
});
await test('空白项 0 标记没听出并前进，年份中的 0 与文字不被截获',async()=>{
 const song=fixture.querySelector('[data-field=song]');song.focus();assert(key(song,'0',{code:'Digit0'}).defaultPrevented,'未消费快捷键');
 await train.flush();let saved=M.roundById(train.id());
 assert(saved.answers.song==='__not_heard__'&&document.activeElement.dataset.field==='year','未保存未知或前进');
 const year=set('year','2');year.focus();assert(!key(year,'0',{code:'Digit0'}).defaultPrevented,'年份 2000 的 0 被消费');set('year','2000');
 const artist=set('artist','Artist 20');artist.focus();assert(!key(artist,'0',{code:'Digit0'}).defaultPrevented,'已有文本的 0 被消费');
 await train.flush();saved=M.roundById(train.id());assert(saved.answers.year==='2000','年份丢失');
});
await test('未知项可用方向键进入、按钮恢复原草稿，断点恢复保留作答',async()=>{
 const artist=fixture.querySelector('[data-field=artist]');artist.focus();key(artist,'ArrowLeft');key(document.activeElement,'ArrowLeft');
 assert(document.activeElement.dataset.unknown==='song','未知项不能选中');
 fixture.querySelector('[data-unknown=song]').click();assert(document.activeElement.dataset.field==='song','未恢复填写焦点');set('song','draft saved');
 fixture.querySelector('[data-unknown=song]').click();fixture.querySelector('[data-unknown=song]').click();assert(fixture.querySelector('[data-field=song]').value==='draft saved','原草稿丢失');
 const saved=await train.discard();fixture.replaceChildren();train=createTrain(fixture,{reduced:()=>true,exit:()=>{},finish:()=>{}});assert(train.restore(saved),'恢复失败');
 assert(fixture.querySelector('[data-field=year]').value==='2000'&&fixture.querySelector('[data-field=song]').value==='draft saved','恢复丢草稿');
 assert(!fixture.querySelector('.name-aliases,.reading-story'),'未提交填空泄漏答案故事');
});
await test('选择题长别写随内容展开，不覆盖相邻选项',async()=>{
 await train.discard();fixture.replaceChildren();train=createTrain(fixture,{reduced:()=>true,exit:()=>{},finish:()=>{}});await train.start([4],'choice');
 for(const col of fixture.querySelectorAll('.col')){
  const buttons=[...col.querySelectorAll('[role=radio]')];
  for(const [i,b] of buttons.entries()){
   assert(b.scrollHeight<=b.clientHeight+2,'别写超出选项 '+col.dataset.key);
   if(i+1<buttons.length)assert(b.getBoundingClientRect().bottom<=buttons[i+1].getBoundingClientRect().top+1,'相邻选项互相覆盖');
  }
 }
});
await test('前七讲长读保留背景、传播、影响及出处链接，未知录音不编造年份',()=>{
 for(const t of M.tracks.filter(t=>t.deck<8)){
  const s=M.storyOf(t);assert(s?.lead&&s.sections?.length>=3,`${t.id} 故事未扩写`);
  assert(s.sections.every(p=>p.title&&p.text.length>=90),`${t.id} 故事内容不足`);
  assert(s.sources?.length&&s.sources.every(s=>/^https:\/\//.test(s.url)),`${t.id} 缺少来源`);
  const el=document.createElement('div');el.innerHTML=storyHTML(s);assert(el.querySelector('details')&&!el.querySelector('details').open,'故事长读默认展开干扰听辨');
 }
 for(const id of ['t50','t51','t52'])assert(/1899/.test(M.storyOf(M.byId.get(id)).note||''),'混淆作品与录音年份 '+id);
});
await train.discard();const dbName=M.store.name;M.store.close();indexedDB.deleteDatabase(dbName);fixture.replaceChildren();
out.textContent+='\n'+(results.every(x=>x.startsWith('PASS'))?'ALL PASS':'FAILED');document.title=results.every(x=>x.startsWith('PASS'))?'PASS · 名称键盘故事':'FAIL · 名称键盘故事';
