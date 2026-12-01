// 手写作答的纸卷：一题一张纸。笔画只存在这个实例里（不存档、不计分），换题时连同监听一起拆掉。
// 画布尺寸变了（旋转、缩放、离开再回来）就按记下的笔画重画；纸变小时整笔等比缩进来，不裁掉。
// 触控：纸面上 touch-action:none，手指在纸上只写字不滚页；纸外照常滚动。用过触控笔后短时间内忽略手指（掌托）。
import {t as tr} from './i18n.js';

const ROWS = ['歌名', '年份', '音乐家', '风格'];
const PALM_MS = 1500;

export function mountPaper(host) {
  if (!host) return () => {};
  host.innerHTML = `<div class="hw-tools"><button type="button" data-hw="undo" disabled>${tr('撤销一笔')}</button><button type="button" data-hw="clear" disabled>${tr('清空')}</button></div>
    <div class="hw-sheet">
      <ol class="hw-rows" aria-hidden="true">${ROWS.map(k => `<li><span>${tr(k)}</span></li>`).join('')}</ol>
      <canvas class="hw-ink" tabindex="0" role="img"></canvas>
      <p class="hw-hint" aria-hidden="true">${tr('用手指、触控笔或鼠标写')}</p>
    </div>`;
  const sheet = host.querySelector('.hw-sheet'), cv = host.querySelector('canvas'), g = cv.getContext('2d');
  const undoBtn = host.querySelector('[data-hw=undo]'), clearBtn = host.querySelector('[data-hw=clear]');
  const strokes = [];
  let live = null, w = 0, h = 0, dpr = 1, ink = '#16130F', penDown = false, penAt = -Infinity;

  const widthOf = e => e.pointerType === 'pen' ? 1.1 + 3 * Math.max(.05, Math.min(1, e.pressure || .5)) : e.pointerType === 'touch' ? 2.6 : 2.3;
  const scaleOf = s => Math.min(1, w / s.w, h / s.h);
  // 一段：从上一段的中点，经过第 i 点，画到第 i 点与下一点的中点。整笔重画和边写边画用同一个函数，结果一致。
  function seg(s, i, k) {
    const p = s.pts, a = p[i - 1] || p[i], b = p[i], c = p[i + 1];
    g.lineWidth = b[2] * Math.max(.6, k);
    g.beginPath();
    g.moveTo((a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 * k);
    if (c) g.quadraticCurveTo(b[0] * k, b[1] * k, (b[0] + c[0]) / 2 * k, (b[1] + c[1]) / 2 * k);
    else g.lineTo(b[0] * k, b[1] * k);
    g.stroke();
  }
  function dot(s, k) {
    const [x, y, r] = s.pts[0];
    g.beginPath(); g.arc(x * k, y * k, r * Math.max(.6, k) / 2, 0, Math.PI * 2); g.fill();
  }
  function drawStroke(s) {
    const k = scaleOf(s);
    if (s.pts.length === 1) return dot(s, k);
    for (let i = 0; i < s.pts.length; i++) seg(s, i, k);
  }
  function pen() { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = g.fillStyle = ink; g.lineCap = g.lineJoin = 'round'; }
  function redraw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    pen();
    for (const s of strokes) drawStroke(s);
    if (live) drawStroke(live);
  }
  function size() {
    const r = sheet.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;          // 纸被藏起来了（去了别的页）：保留画布，回来再重画
    w = r.width; h = r.height; dpr = Math.min(3, window.devicePixelRatio || 1);
    ink = getComputedStyle(sheet).color || ink;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    redraw();
  }
  function sync() {
    const n = strokes.length;
    undoBtn.disabled = clearBtn.disabled = !n;
    sheet.dataset.inked = n ? '1' : '0';
    cv.setAttribute('aria-label', n ? tr('手写纸卷，已写 {n} 笔', {n}) : tr('手写纸卷，还没写'));
  }
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function add(e) {
    const [x, y] = local(e), p = live.pts, last = p[p.length - 1];
    if (last && Math.hypot(x - last[0], y - last[1]) < .6) return;
    p.push([x, y, widthOf(e)]);
    const n = p.length;
    pen();
    // 新的一点让上一段有了终点：重画倒数第二段（直线换成曲线），再补到新点
    if (n >= 2) { seg(live, n - 2, 1); }
  }

  function down(e) {
    if (live || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.pointerType === 'touch' && (penDown || performance.now() - penAt < PALM_MS)) return;
    e.preventDefault();
    if (document.activeElement !== cv) cv.focus({preventScroll: true});
    try { cv.setPointerCapture(e.pointerId); } catch {}
    if (e.pointerType === 'pen') { penDown = true; penAt = performance.now(); }
    live = {id: e.pointerId, w, h, pts: []};
    add(e);
    pen(); dot(live, 1);
    sheet.dataset.inked = '1';
  }
  function move(e) {
    if (!live || e.pointerId !== live.id) return;
    e.preventDefault();
    if (e.pointerType === 'pen') penAt = performance.now();
    const list = e.getCoalescedEvents?.();
    for (const ev of list && list.length ? list : [e]) add(ev);
  }
  function up(e) {
    if (!live || e.pointerId !== live.id) return;
    if (e.pointerType === 'pen') { penDown = false; penAt = performance.now(); }
    strokes.push(live); live = null;
    redraw(); sync();
  }
  function undo() { if (!strokes.length) return; strokes.pop(); redraw(); sync(); }
  function clear() { if (!strokes.length) return; strokes.length = 0; redraw(); sync(); cv.focus({preventScroll: true}); }
  function key(e) {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  }
  function tool(e) {
    const b = e.target.closest('[data-hw]'); if (!b) return;
    if (b.dataset.hw === 'undo') { undo(); if (!strokes.length) cv.focus({preventScroll: true}); }
    else clear();
  }
  const menu = e => e.preventDefault();

  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('keydown', key);
  cv.addEventListener('contextmenu', menu);
  host.addEventListener('click', tool);
  // 纸的尺寸变化交给 ResizeObserver；旋转屏幕时也直接听 resize，免得观察器晚一拍时先露出空白画布
  const ro = new ResizeObserver(size);
  ro.observe(sheet);
  addEventListener('resize', size);
  size(); sync();

  return () => {
    ro.disconnect();
    removeEventListener('resize', size);
    cv.removeEventListener('pointerdown', down);
    cv.removeEventListener('pointermove', move);
    cv.removeEventListener('pointerup', up);
    cv.removeEventListener('pointercancel', up);
    cv.removeEventListener('lostpointercapture', up);
    cv.removeEventListener('keydown', key);
    cv.removeEventListener('contextmenu', menu);
    host.removeEventListener('click', tool);
    live = null; strokes.length = 0;
    host.replaceChildren();
  };
}
