import {mountPaper} from '../js/handwriting.js';
const fixture=document.querySelector('#fixture'),out=document.querySelector('#results'),results=[];
const assert=(x,m)=>{if(!x)throw Error(m);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){for(let i=0;i<150;i++){if(fn())return;await sleep(20);}throw Error('等待超时');}
async function test(name,fn){try{await fn();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+': '+e.message);}out.textContent=results.join('\n');}
const host=document.createElement('div');fixture.append(host);
let unmount=mountPaper(host);
const cv=()=>host.querySelector('canvas'),undo=()=>host.querySelector('[data-hw=undo]'),clear=()=>host.querySelector('[data-hw=clear]');
const inked=()=>{const c=cv(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;};
const count=()=>+(/(\d+)/.exec(cv().getAttribute('aria-label'))?.[1]||0);
function fire(type,x,y,o={}){const r=cv().getBoundingClientRect();const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:o.id??1,pointerType:o.kind??'mouse',isPrimary:true,clientX:r.left+x,clientY:r.top+y,pressure:o.pressure??(type==='pointerup'?0:.5),button:o.button??(type==='pointermove'?-1:0),buttons:type==='pointerup'?0:1});cv().dispatchEvent(e);return e;}
function stroke(x0,y0,x1,y1,o){const d=fire('pointerdown',x0,y0,o);for(let i=1;i<=12;i++)fire('pointermove',x0+(x1-x0)*i/12,y0+(y1-y0)*i/12,o);fire('pointerup',x1,y1,o);return d;}
await test('空白纸卷：可聚焦，纸上禁用触摸滚动，工具按钮停用',async()=>{
 await until(()=>cv().width>10);
 assert(cv().tabIndex===0,'纸卷不能聚焦');
 assert(getComputedStyle(cv()).touchAction==='none'&&getComputedStyle(host.querySelector('.hw-sheet')).touchAction==='none','纸上手指仍会滚动页面');
 assert(getComputedStyle(fixture).touchAction!=='none','纸外的滚动被禁用');
 assert(undo().disabled&&clear().disabled&&inked()===0&&count()===0,'空白纸卷状态不对');
 assert(cv().width===Math.round(cv().getBoundingClientRect().width*Math.min(3,devicePixelRatio||1)),'画布没按设备像素比放大');
});
await test('鼠标写一笔：留下墨迹，阻止默认行为并聚焦纸卷',()=>{
 const down=stroke(20,20,160,60);
 assert(down.defaultPrevented,'按下没有阻止默认行为');
 assert(inked()>50&&count()===1&&!undo().disabled&&!clear().disabled,'没有写出墨迹');
 assert(document.activeElement===cv(),'纸卷没有获得焦点');
 assert(host.querySelector('.hw-sheet').dataset.inked==='1','提示没有收起');
});
await test('右键、第二根手指、用笔后紧接着的手掌都不落墨',()=>{
 const n=count();
 fire('pointerdown',30,90,{button:2});fire('pointerup',30,90,{button:2});
 assert(count()===n,'右键也写了字');
 fire('pointerdown',30,90,{id:11,kind:'touch'});fire('pointerdown',200,90,{id:12,kind:'touch'});
 for(let i=1;i<6;i++){fire('pointermove',30+i*10,95,{id:11,kind:'touch'});fire('pointermove',200+i*10,95,{id:12,kind:'touch'});}
 fire('pointerup',80,95,{id:12,kind:'touch'});
 assert(count()===n,'第二根手指抬起时结束了第一根的笔画');
 fire('pointerup',80,95,{id:11,kind:'touch'});
 assert(count()===n+1,'第一根手指的笔画没记下');
 stroke(40,120,180,130,{id:21,kind:'pen',pressure:.8});
 assert(count()===n+2,'触控笔没写上');
 stroke(60,140,120,150,{id:22,kind:'touch'});
 assert(count()===n+2,'刚用过笔，手掌又落了墨');
});
// 旋转屏幕会发 resize；页面在后台时 ResizeObserver 可能迟到，这里用 resize 事件驱动，结果不依赖渲染时机
const relayout=()=>dispatchEvent(new Event('resize'));
await test('纸变宽变窄、藏起来再出来，都按记录重画，不丢笔迹',async()=>{
 const before=inked(),w=cv().width;
 fixture.style.width='360px';relayout();
 assert(cv().width<w,'变窄后画布没有跟着变');
 assert(inked()>before*.3,'变窄后笔迹被清掉');
 fixture.hidden=true;relayout();
 assert(cv().width<w&&inked()>before*.3,'纸藏起来时画布被清空');
 fixture.hidden=false;fixture.style.width='600px';relayout();
 assert(cv().width===w,'恢复宽度后画布尺寸不对');
 // Chrome 连续读像素后会把画布从 GPU 换到 CPU 绘制，抗锯齿边缘的像素数会差几个百分点，所以留 10% 容差
 const after=inked();assert(Math.abs(after-before)<before*.1,`恢复宽度后笔迹不完整（${before} → ${after}）`);
});
await test('撤销一笔、Ctrl+Z、清空',()=>{
 const n=count(),px=inked();
 undo().click();
 assert(count()===n-1&&inked()<px,'撤销没有去掉最后一笔');
 cv().dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true,cancelable:true}));
 assert(count()===n-2,'Ctrl+Z 没有撤销');
 clear().click();
 assert(count()===0&&inked()===0&&undo().disabled,'清空后还有墨迹');
 assert(document.activeElement===cv(),'清空后焦点没回到纸卷');
});
await test('卸载：清空节点、解绑事件',()=>{
 stroke(20,20,100,40);
 const old=cv();unmount();
 assert(!host.children.length,'卸载后纸卷还在');
 const r=old.getBoundingClientRect();
 old.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:3,clientX:r.left+5,clientY:r.top+5,button:0}));
 unmount=mountPaper(host);
 assert(count()===0&&inked()===0,'新纸卷带着旧笔迹');
 unmount();
});
fixture.replaceChildren();out.textContent+='\n'+(results.every(r=>r.startsWith('PASS'))?'ALL PASS':'FAILED');document.title=results.every(r=>r.startsWith('PASS'))?'PASS · 手写纸卷回归':'FAIL · 手写纸卷回归';
