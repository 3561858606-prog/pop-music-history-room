// 听辨：标签纸面。出题、判定、记忆都用 v3 原来的模块（core.js / memory.js），这里只有界面。
// 这一页不加载 WebGL。动画只有三处：声槽前进、红笔订正、全对时刻下一段。
import {FIELDS, NOT_HEARD, RandomQueue, buildQuestion, filterTracks, gradeQuestion, summarize} from '../../../v3/core.js';
import * as M from './model.js';
import {markPrefetched} from './net.js';
import {gradeWritten, checkField} from './names.js';
import {nameHTML, optionAliasesHTML, trackStoryHTML, courseNoteHTML} from './reading.js';
import {createAudio} from './audio.js';
import {flatDisc} from './flat.js';
import {createWaveform} from './waveform.js';
import {hasVideo, videoFigureHTML, mountVideo, retryVideo, setVideoQuality, videoOf} from './video.js';
import {wordAnswerHTML, segmentWords, createWordPeek} from './word-peek.js';
import {t as tr, join} from './i18n.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clock = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export function createTrain(root, ctx) {
  const peeks = createWordPeek(root, {scope: '.hint'});
  let recall = null;   // 正在“凭记忆写回”时为 {key}；只是界面状态，不存档
  const playback = createAudio();
  const audio = playback.element;
  const queue = new RandomQueue();
  let round = null, wave = null, waveView = null, raf = 0, operating = false, saveError = null;
  let tail = Promise.resolve(), retryAction = null, saving = 0, savedAt = '';
  let unmountPaper = null;
  const isHandwriting = () => round?.questionType === 'handwritten';
  const questionNumber = () => isHandwriting()
    ? round.checked + 1
    : round.done.length + (round.phase === 'answer' ? 1 : 0);
  const complete = a => FIELDS.every(f => typeof a[f.key] === 'string' && a[f.key].trim());
  const snapshot = () => ({version: 2, id: round.id, revision: round.revision, state: 'active',
    scope: round.scope, size: round.size, questionType: round.questionType, startedAt: round.startedAt,
    ...(round.review ? {review: round.review} : {}),
    entries: round.done.map(d => ({...d.entry, cut: d.cut, ...(d.fix ? {fix: d.fix} : {})})), cuts: [...round.cuts.values()],
    trackId: round.question.track.id, options: round.question.options, eventId: round.question.eventId,
    answers: {...round.answers}, drafts: {...round.drafts}, phase: round.phase, col: round.col,
    queueIds: queue.remaining.map(t => t.id), queueLastId: queue.lastId, queueCycle: queue.cycle,
    audioTime: playback.position() || 0});
  function saveUI() {
    const n = root.querySelector('.save-state'); if (!n) return;
    n.dataset.error = saveError ? '1' : '0';
    n.querySelector('span').textContent = saveError ? saveError.message + ' ' + tr('当前内容仍留在此页，请重试。') : saving ? tr('正在保存…') : savedAt ? tr('已保存在此浏览器 · {t}', {t: savedAt}) : tr('准备保存…');
    n.querySelector('button').hidden = !saveError;
    n.querySelector('button').textContent = tr(saveError?.name === 'ConflictError' ? '保留草稿并载入最新进度' : '重试保存');
    root.querySelectorAll('[data-act=next],[data-act=end]').forEach(b => { b.disabled = operating; });
    root.querySelectorAll('[data-field]').forEach(input => { input.disabled = operating || round?.answers[input.dataset.field] === NOT_HEARD; });
    const submit = root.querySelector('.submit'); if (submit) submit.disabled = operating || !round || !complete(round.answers);
  }
  function enqueue(work) {
    saving++; saveUI();
    const task = tail.then(work);
    tail = task.catch(() => {});
    return task.finally(() => { saving--; saveUI(); });
  }
  async function persist(data, entry = null) {
    const saved = await M.saveRound({...data, revision: round.revision}, entry);
    round.revision = saved.revision; savedAt = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}); if (!saveError || retryAction === saveDraft || entry || data.state === 'finished') saveError = null;
    return saved;
  }
  function saveDraft() {
    if (!round || operating || isHandwriting()) return;
    const data = snapshot();
    enqueue(() => persist(data)).catch(error => { if (!saveError || retryAction === saveDraft) { saveError = error; retryAction = saveDraft; } saveUI(); });
  }
  async function start(scope, type = M.prefs.questionType) {
    const pool = filterTracks(M.catalog.tracks, scope);
    if (!pool.length) throw Error(tr('请至少选择一讲。'));
    return startWithPool(scope, type, pool);
  }
  async function startReview(report) {
    const trackIds = M.reviewTrackIds(report);
    if (!trackIds.length) return false;
    const pool = trackIds.map(id => M.byId.get(id));
    const scope = Array.isArray(report.scope) && report.scope.length ? report.scope : [...new Set(pool.map(t => t.deck))];
    return startWithPool(scope, report.questionType || 'choice', pool, {sourceId: report.id, trackIds});
  }
  async function startWithPool(scope, type, pool, review = null) {
    await tail;
    queue.reset();
    if (review) {
      queue.remaining = [...pool].reverse();
      queue.cycle = 1;
    }
    round = {id: M.uid('round'), revision: 0, startedAt: new Date().toISOString(), questionType: M.questionTypeOf(type),
      scope: [...scope], pool, size: review ? pool.length : M.sizeFor(pool.length), review,
      surface: M.handSurfaceOf(M.prefs.handSurface),
      done: [], checked: 0, question: null, answers: {}, drafts: {}, phase: 'answer', col: 0, cuts: new Map()};
    saveError = null; savedAt = ''; setQuestion(); render();
    if (!isHandwriting()) {
      await enqueue(() => persist(snapshot())).catch(error => { saveError = error; retryAction = saveDraft; saveUI(); });
    }
    return true;
  }
  // 预取：答题时在后台先取下一首的波形和歌曲开头（还有这一首的封面），点「下一首」时不用再从头等网络。
  // 下一首就是题目队列的末尾（RandomQueue 不带 select 时从末尾取），只看不取，不改队列。
  const spare = new Audio(); spare.preload = 'auto'; spare.muted = true;
  let warmTimer = 0, warmedId = null;
  function upcoming() {
    if (!round) return null;
    if (questionNumber() >= round.size) return null;
    const ids = new Set(round.pool.map(t => t.id));
    return queue.remaining.filter(t => ids.has(t.id)).at(-1) || null;
  }
  // 当前曲目完整到达后再预取下一首，避免两条音频请求在弱网里争用带宽。
  const loadedFully = () => {
    const d = audio.duration, b = audio.buffered;
    return Number.isFinite(d) && d > 0 && b.length === 1 && b.start(0) < .25 && b.end(0) >= d - .25;
  };
  function warmNext() {
    clearTimeout(warmTimer);
    const tick = () => {
      if (!round || navigator.connection?.saveData) return;
      const t = upcoming(); if (!t || t.id === warmedId) return;
      if (!loadedFully()) { warmTimer = setTimeout(tick, 1500); return; }
      const cover = !isHandwriting() && M.coverOf(round.question.track); if (cover?.url) new Image().src = cover.url;
      warmedId = t.id;
      fetch(new URL('../assets/waveforms/' + encodeURIComponent(t.id) + '.json', import.meta.url)).catch(() => {});
      const src = new URL(M.audioSrc(t), location.href);
      spare.crossOrigin = src.origin === location.origin ? null : 'anonymous';
      spare.src = src.href; markPrefetched(src.href);
    };
    warmTimer = setTimeout(tick, 1500);
  }
  function coolNext() { clearTimeout(warmTimer); warmedId = null; if (spare.getAttribute('src')) { spare.removeAttribute('src'); spare.load(); } }
  for (const event of ['seeking', 'waiting']) audio.addEventListener(event, () => {
    if (!round || !warmedId || loadedFully()) return;
    coolNext(); warmNext();
  });
  function setQuestion() {
    const track = queue.next(round.pool);
    round.question = round.questionType === 'choice'
      ? buildQuestion(track, round.pool, M.catalog.tracks, M.catalog.styles)
      : {track, options: {}};
    round.question.eventId = M.uid('answer');
    round.answers = {}; round.drafts = {}; round.phase = 'answer'; round.col = 0;
    coolNext(); playback.load(track); playback.play();
    warmNext();
  }
  async function next() {
    if (!round || operating) return;
    if (isHandwriting()) {
      if (!round.surface) return;   // 还在问写在哪里
      if (round.phase === 'answer') {
        revealHandwritingAnswer();
        return;
      }
      if (questionNumber() >= round.size) return finish();
      const focusNext = document.activeElement === root.querySelector('[data-act=next]');
      const focusPaper = !!document.activeElement?.closest?.('[data-handwriting-paper]');
      round.checked++;
      setQuestion(); render();
      if (focusNext) root.querySelector('[data-act=next]')?.focus({preventScroll: true});
      else if (focusPaper) root.querySelector('[data-handwriting-paper] canvas')?.focus({preventScroll: true});
      return;
    }
    if (round.phase !== 'feedback') return;
    if (round.done.length >= round.size) return finish();
    setQuestion(); render(); saveDraft();
  }
  async function submit() {
    if (!round || operating || isHandwriting() || round.phase !== 'answer' || !complete(round.answers)) return;
    operating = true; saveUI();
    await tail;
    const q = round.question;
    const result = round.questionType === 'written'
      ? gradeWritten(q.track, round.answers, M.catalog.styles, M.catalog.tracks)
      : gradeQuestion(q.track, round.answers, M.catalog.styles);
    const entry = {sessionId: round.id, sessionKind: 'v8-proto', eventId: q.eventId, id: q.track.id,
      time: new Date().toISOString(), questionType: round.questionType, fields: result.fields};
    const cut = M.previewAnswer(entry), previous = round.cuts.get(q.track.id);
    const fix = fixFor(result);
    const data = snapshot(); data.phase = 'feedback'; data.entries.push({...entry, cut, ...(fix ? {fix} : {})});
    const allCuts = new Map(round.cuts); allCuts.set(q.track.id, {id: q.track.id, before: previous ? previous.before : cut.before, after: cut.after});
    data.cuts = [...allCuts.values()];
    try {
      await enqueue(() => persist(data, entry));
      round.cuts = allCuts; round.done.push({track: q.track, result, cut, entry, fix}); round.phase = 'feedback';
      render();
    } catch (error) { saveError = error; retryAction = submit; }
    finally { operating = false; saveUI(); }
  }
  async function finish() {
    if (!round || operating) return;
    if (isHandwriting()) {
      unmountHandwriting();
      round = null;
      waveView?.destroy(); waveView = null;
      cancelAnimationFrame(raf); raf = 0;
      playback.stop(); coolNext(); root.replaceChildren(); delete root.dataset.phase;
      return ctx.exit();
    }
    operating = true; saveUI(); await tail;
    const data = snapshot(); data.state = 'finished'; data.time = new Date().toISOString();
    data.reason = round.done.length >= round.size ? 'completed' : 'early';
    try {
      const saved = await enqueue(() => persist(data));
      hideSheet(false); playback.stop(); stopVideo(); liveVideo = null; coolNext(); cancelAnimationFrame(raf); round = null;
      if (!saved.entries.length) return ctx.exit();
      ctx.finish(saved);
    } catch (error) { saveError = error; retryAction = finish; }
    finally { operating = false; saveUI(); }
  }
  async function recoverConflict() {
    operating = true; saveUI(); await tail;
    try {
      await M.store.archiveDraft(snapshot()); // 先保留冲突草稿，成功后才载入另一页的进度。
      await M.refreshRecords();
      const saved = M.roundById(round.id);
      if (!saved) throw Error(tr('未找到这轮记录，请导出备份后重试。'));
      saveError = null;
      if (saved.state === 'active') restore(saved);
      else { playback.stop(); stopVideo(); liveVideo = null; coolNext(); round = null; ctx.finish(saved); }
    } catch (error) { saveError = error; retryAction = recoverConflict; }
    finally { operating = false; saveUI(); }
  }
  function restore(saved) {
    const t = M.byId.get(saved.trackId);
    if (!t || saved.questionType === 'handwritten' || !Array.isArray(saved.queueIds) || !Array.isArray(saved.scope)) return false;
    let pool = filterTracks(M.catalog.tracks, saved.scope);
    if (saved.review) {
      if (!Array.isArray(saved.review.trackIds)) return false;
      pool = saved.review.trackIds.map(id => M.byId.get(id)).filter(Boolean);
      if (!pool.some(track => track.id === t.id)) return false;
    }
    queue.remaining = saved.queueIds.map(id => M.byId.get(id)).filter(Boolean);
    queue.lastId = saved.queueLastId; queue.cycle = saved.queueCycle || 1;
    const done = saved.entries.map(e => ({entry: e, track: M.byId.get(e.id), cut: e.cut || {before: [0,0,0,0], after: M.lanesOf(e.id)}, fix: e.fix || null,
      result: {fields: e.fields, score: e.fields.filter(f => f.isCorrect).length}})).filter(d => d.track);
    if (saved.phase === 'feedback' && done.length && !done.at(-1).fix) done.at(-1).fix = fixFor(done.at(-1).result);
    round = {...saved, pool, done,
      question: {track: t, options: saved.options || {}, eventId: saved.eventId || M.uid('answer')},
      answers: saved.answers || {}, drafts: saved.drafts || {}, cuts: new Map((saved.cuts || []).map(c => [c.id,c]))};
    playback.load(t, saved.audioTime || 0); warmNext(); savedAt = new Date(saved.updatedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    saveError = null; render(); return true; // 恢复后由用户点播放，避免自动播放限制。
  }

  /* ---------- 每首音频的真实振幅包络，点击 / 拖动可定位 ---------- */
  function drawWave() {
    if (!wave?.isConnected) return;
    waveView?.draw();
    const duration = waveView?.duration() || round?.question?.track.duration || 0;
    const time = root.querySelector('.g-time');
    if (time) time.textContent = clock(playback.position()) + ' / ' + clock(duration);
  }
  const tick = () => { drawWave(); raf = !audio.paused && wave?.isConnected ? requestAnimationFrame(tick) : 0; };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); syncPlay(); };
  const syncPlay = () => {
    const b = root.querySelector('.g-play'); if (b) { b.dataset.on = audio.paused ? '0' : '1'; b.setAttribute('aria-label', tr(audio.paused ? '播放' : '暂停')); }
    const n = root.querySelector('.audio-state'); if (n) { n.textContent = playback.message(); n.dataset.error = playback.failed() ? '1' : '0'; }
  };
  playback.on(kick);
  for (const ev of ['seeked', 'loadedmetadata', 'durationchange', 'ended']) audio.addEventListener(ev, kick);
  const toggle = () => { if (audio.paused || playback.failed()) { stopVideo(); playback.play(); } else playback.pause(); };   // 放题目的音频时，视频停下
  /* ---------- 答案解析页的课件视频：这首歌有视频才出现，和唱片页用同一个播放器（自动画质、弱网降档） ---------- */
  // 同一道题的解析页重画时（订正、按键）保留正在放的视频；换题、结束、离开时停下
  let liveVideo = null;
  function keepVideo() {
    const fresh = root.querySelector('.fb-video .vid');
    if (liveVideo && fresh && liveVideo.dataset.video === fresh.dataset.video) fresh.replaceWith(liveVideo);
    else if (liveVideo) stopVideo();
  }
  function stopVideo() { liveVideo?.querySelector('video')?.pause(); if (!liveVideo?.isConnected) liveVideo = null; }
  function playVideo(fig, at = 0) { liveVideo = fig; mountVideo(fig, {at, onPlay: () => { if (!audio.paused) playback.pause(); }}); }   // 放视频时，题目的音频停下
  const seek = t => { playback.seekTo(t, waveView?.duration()); drawWave(); };

  /* ---------- 画面 ---------- */
  function head() {
    const handwriting = isHandwriting(), n = questionNumber();
    const type = handwriting ? '手写作答' : round.questionType === 'written' ? '填空' : '选择';
    return `<header class="tr-top">
        <button class="tr-back" data-act="back">← ${tr('盘面')}</button>
        <div class="tr-count"><span class="tr-type">${round.review ? `<em class="tr-review">${tr('错题重练')}</em>` : ''}<span class="tr-qt">${tr(type)}</span></span>${tr('第 <b>{n}</b> / {m} 首', {n, m: round.size})}${handwriting ? '' : progressHTML(n)}</div>
        <div class="tr-right">${handwriting ? '' : `<button class="tr-cards" data-act="cards" aria-expanded="${ys.open}" aria-controls="yearSheet" aria-keyshortcuts="Y Alt+Y">${tr('年份卡片')}<kbd>Y</kbd></button>`}<button class="tr-end" data-act="end">${tr('结束本轮')}</button></div>
      </header>
      <div class="groove">
        <button class="g-play" data-act="play" data-on="0" aria-label="${tr('播放')}"></button>
        <canvas class="g-wave" role="slider" tabindex="0" aria-label="${tr('音频波形与播放位置')}" aria-valuemin="0" aria-orientation="horizontal" aria-describedby="waveHint"></canvas>
        <span class="g-time">0:00</span>
      </div><p class="wave-hint" id="waveHint">${tr('点击或拖动波形调进度')}<span class="wave-status" role="status"></span><button data-act="retry-wave" hidden>${tr('重新加载波形')}</button></p><p class="audio-state" role="status"></p>
      ${handwriting ? '' : `<div class="save-state" role="status"><span></span><button data-act="retry-save" hidden>${tr('重试保存')}</button></div>`}`;
  }
  function progressHTML(n) {
    if (round.size > 20) return `<span class="tr-bar" aria-hidden="true"><i style="--v:${round.done.length / round.size}"></i></span><span class="tr-dots" aria-hidden="true" hidden></span>`;
    return `<span class="tr-dots" aria-hidden="true">${Array.from({length: round.size}, (_, i) =>
      `<i data-s="${i < round.done.length ? (round.done[i].result.score === 4 ? 'ok' : 'miss') : i === n - 1 ? 'now' : ''}"></i>`).join('')}</span>`;
  }
  // 写在哪里：没选过就在这一轮开头问一次（选择会记住，唱片页题型下面可改）。
  // 纸上：用户用自己的纸笔，这里不放纸卷，只提示四项；屏幕或触控板：放纸卷。
  function surfaceAskHTML() {
    return `<section class="hw hw-ask" data-handwriting data-surface-ask>
      <h2>${tr('这一轮写在哪里？')}</h2>
      <div class="hw-ask-btns">
        <button type="button" data-act="surface" data-surface="paper"><b>${tr('纸上')}</b><small>${tr('用自己的纸笔，这里只放歌、给答案')}</small></button>
        <button type="button" data-act="surface" data-surface="screen"><b>${tr('屏幕或触控板')}</b><small>${tr('在页面上的纸卷里写')}</small></button>
      </div>
      <p class="hw-ask-note">${tr('会记住这次选择，可在唱片页的题型下面改')}</p>
    </section>`;
  }
  function chooseSurface(v) {
    if (!round || !isHandwriting() || round.surface) return;
    round.surface = M.handSurfaceOf(v); if (!round.surface) return;
    M.prefs.handSurface = round.surface; M.savePrefs();
    render();
    (root.querySelector('[data-handwriting-paper] canvas') || root.querySelector('[data-act=next]'))?.focus({preventScroll: true});
  }
  function handwritingHTML() {
    if (!round.surface) return surfaceAskHTML();
    const last = questionNumber() >= round.size;
    return `<section class="hw" data-handwriting data-surface="${round.surface}">
      ${round.surface === 'screen' ? '<div class="hw-paper" data-handwriting-paper></div>'
        : `<div class="hw-offline"><p>${tr('在你的纸上写下：')}</p><ol>${FIELDS.map(({key}) => `<li>${M.FIELD_NAMES[key]}</li>`).join('')}</ol></div>`}
      <div class="hw-answer" data-handwriting-answer hidden></div>
      <footer class="tr-foot"><span class="keys hw-keys"><span class="hw-when-answer">${tr('写完核对答案 · 空格 再听')}</span><span class="hw-when-check">${tr(last ? '对照完回到唱片页 · 空格 再听' : '对照完进入下一首 · 空格 再听')}</span></span><button type="button" class="next" data-act="next" aria-keyshortcuts="Enter">${tr('下一步')}<kbd>Enter</kbd></button></footer>
    </section>`;
  }
  function unmountHandwriting() {
    unmountPaper?.();
    unmountPaper = null;
  }
  function revealHandwritingAnswer() {
    const answer = root.querySelector('[data-handwriting-answer]'), track = round.question.track;
    round.phase = 'check';
    root.dataset.phase = 'check';
    const cover = M.coverOf(track);
    answer.innerHTML = `<div class="hw-key">
        <dl class="hw-fields">${FIELDS.map(({key}) => `<div data-answer-field="${key}"><dt>${M.FIELD_NAMES[key]}</dt><dd>${
          key === 'year' ? esc(track.year) : nameHTML(track, key, key === 'song' ? M.titleOf(track) : undefined)
        }</dd></div>`).join('')}</dl>
        ${cover ? `<img class="hw-cover" data-shape="${cover.shape}" src="${cover.url}" alt="${tr('{s} 的封面', {s: esc(track.song)})}" width="${cover.w}" height="${cover.h}">` : ''}
      </div>
      <p class="hw-lec">${join(M.lectureIds(track).map(id => tr('第 {l} 讲', {l: id})))}</p>
      ${courseNoteHTML(track, 'course-note hw-note')}`;
    answer.dataset.track = track.id;
    answer.hidden = false;
    // 答案在纸卷下面，常在屏幕外：把答案顶端往上带到屏幕中间，上面还看得到自己写的后半截。
    // 宽屏最多滚到播放器贴着顶栏（还能随手再听）；手机上屏幕矮，优先露出答案。
    const top = answer.getBoundingClientRect().top;
    let by = top > innerHeight * .72 ? top - innerHeight * .45 : 0;
    if (by > 0 && !matchMedia('(max-width:860px)').matches) {
      const groove = root.querySelector('.groove'), bar = document.querySelector('.top');
      if (groove) by = Math.min(by, groove.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().bottom : 0) - 6);
    }
    if (by > 0) scrollBy({top: by, behavior: ctx.reduced?.() ? 'auto' : 'smooth'});
  }
  function render() {
    if (!round) return;
    peeks.hide();
    unmountHandwriting();
    cancelAnimationFrame(raf); raf = 0;
    root.dataset.phase = round.phase; recall = null; delete root.dataset.kb;
    const content = isHandwriting() ? handwritingHTML() : round.phase === 'answer' ? answerHTML() : feedbackHTML();
    root.innerHTML = `<div class="tr">${head()}${content}</div>`;
    keepVideo();
    peeks.sync();
    wave = root.querySelector('.g-wave');
    waveView?.destroy();
    waveView = createWaveform(wave, {track: round.question.track, arrowSeek: false,
      duration: () => audio.duration, position: () => playback.position(),
      onSeek: seek, onCommit: saveDraft, onToggle: toggle,
      onStatus(state) {
        const label = root.querySelector('.wave-status'), retry = root.querySelector('[data-act=retry-wave]');
        if (label) label.textContent = state === 'loading' ? ' · ' + tr('波形加载中…') : state === 'error' ? ' · ' + tr('波形暂未载入，仍可点击调进度') : '';
        if (retry) retry.hidden = state !== 'error';
      }
    });
    drawWave(); kick();
    if (isHandwriting()) {
      const paper = root.querySelector('[data-handwriting-paper]');
      if (paper) unmountPaper = ctx.mountHandwriting?.(paper);
      else if (!round.surface) root.querySelector('[data-surface]')?.focus({preventScroll: true});
    } else if (round.phase === 'answer') focusCol(round.col);
    else afterFeedback();
    if (ys.open) renderSheet();
    saveUI();
  }
  function answerHTML() {
    const q = round.question;
    if (round.questionType === 'written') return writtenHTML();
    return `<p class="tr-status" id="trStatus" aria-live="polite"></p>
      <div class="cols">${FIELDS.map((f, ci) => `
        <div class="col" data-key="${f.key}" data-col="${ci}" role="radiogroup" aria-label="${M.FIELD_NAMES[f.key]}">
          <div class="col-h" aria-hidden="true"><i>${f.number}</i>${M.FIELD_NAMES[f.key]}</div>
          ${q.options[f.key].map((o, i) => `<button type="button" role="radio" aria-checked="false" data-v="${esc(o.value)}"><kbd>${i + 1}</kbd><span><b>${esc(f.key === 'year' ? o.value : o.label)}</b>${optionAliasesHTML(f.key, o)}</span></button>`).join('')}
          <button type="button" role="radio" aria-checked="false" class="unknown" data-v="${NOT_HEARD}"><kbd>0</kbd><span>${tr('没听出')}</span></button>
        </div>`).join('')}
      </div>
      <footer class="tr-foot"><span class="keys">${tr('1—4 选择 · 0 没听出 · ←→ 换列 · 空格 播放 · Enter 提交')}</span><button class="submit" data-act="submit" disabled>${tr('提交')}<kbd>Enter</kbd></button></footer>`;
  }
  function writtenHTML() {
    return `<p class="tr-status" id="trStatus" aria-live="polite"></p>
      <div class="cols written-cols">${FIELDS.map((f, ci) => {
        const unknown = round.answers[f.key] === NOT_HEARD;
        return `<div class="col" data-key="${f.key}" data-col="${ci}">
          <label class="col-h" for="written-${f.key}"><i>${f.number}</i>${M.FIELD_NAMES[f.key]}</label>
          <input id="written-${f.key}" class="written-answer" data-field="${f.key}" type="text" maxlength="200"
            value="${esc(unknown ? round.drafts[f.key] || '' : round.answers[f.key] || '')}" aria-label="${tr('填写{f}', {f: M.FIELD_NAMES[f.key]})}"
            autocomplete="off" autocapitalize="off" spellcheck="false" ${f.key === 'year' ? 'inputmode="numeric"' : ''} ${unknown ? 'disabled' : ''}
            placeholder="${f.key === 'year' ? tr('四位年份') : tr('填写{f}', {f: M.FIELD_NAMES[f.key]})}">
          <button class="written-unknown" data-unknown="${f.key}" aria-pressed="${unknown}">${tr(unknown ? '已标记没听出 · 继续填写' : '没听出')}<kbd>0</kbd></button>
        </div>`; }).join('')}</div>
      <p class="written-rule">${tr('接受课程中的名称、别名和中韩译名，忽略大小写及标点；年份需准确。空白项按 0 标记「没听出」，已有文字中的数字正常输入。')}</p>
      <footer class="tr-foot"><span class="keys">${tr('←→ / Tab 换项 · 空白项 0 没听出 · Enter 提交 · Shift + ←→ 选文字')}</span><button class="submit" data-act="submit" disabled>${tr('提交')}<kbd>Enter</kbd></button></footer>`;
  }
  function updateAnswer() {
    const missing = FIELDS.filter(f => !String(round.answers[f.key] || '').trim());
    root.querySelectorAll('.col').forEach((col, ci) => {
      col.dataset.active = ci === round.col ? '1' : '0'; col.dataset.done = String(round.answers[col.dataset.key] || '').trim() ? '1' : '0';
      for (const b of col.querySelectorAll('[role=radio]')) b.setAttribute('aria-checked', String(round.answers[col.dataset.key] === b.dataset.v));
    });
    const st = root.querySelector('#trStatus'), sb = root.querySelector('.submit');
    if (st && round.questionType === 'written') st.textContent = missing.length ? tr('还差 {f}；可填课程原文或中韩译名。', {f: join(missing.map(f => M.FIELD_NAMES[f.key]))}) : tr('四项都填了，按 Enter 提交');
    else if (st) st.innerHTML = missing.length
      ? `<span class="tr-now">${tr('按 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> 选「{f}」', {f: M.FIELD_NAMES[FIELDS[round.col].key]})}</span>${tr('还差 {f}', {f: join(missing.map(f => M.FIELD_NAMES[f.key]))})}`
      : tr('四项都选了，按 <kbd>Enter</kbd> 提交');
    if (sb) sb.disabled = operating || !!missing.length;
  }
  function choose(ci, value) {
    if (operating) return;
    const key = FIELDS[ci].key; round.answers[key] = value;
    const nextCol = [...FIELDS.keys()].map(i => (ci + 1 + i) % 4).find(i => !round.answers[FIELDS[i].key]);
    round.col = nextCol ?? ci;
    updateAnswer(); saveDraft();
    if (nextCol === undefined) root.querySelector('.submit')?.focus({preventScroll: true});
    else if (root.contains(document.activeElement) && document.activeElement.closest('.col')) focusCol(round.col);
  }
  function focusCol(ci) {
    round.col = ci; updateAnswer();
    const col = root.querySelector(`.col[data-col="${ci}"]`);
    (col?.querySelector('input:not(:disabled)') || col?.querySelector('.written-unknown') || col?.querySelector('[aria-checked=true]') || col?.querySelector('[role=radio]'))?.focus({preventScroll: true});
  }
  function writtenUnknown(ci, restore = false, advance = false) {
    const key = FIELDS[ci].key, wasUnknown = round.answers[key] === NOT_HEARD;
    if (restore && wasUnknown) round.answers[key] = round.drafts[key] || '';
    else if (!wasUnknown) { round.drafts[key] = round.answers[key] || ''; round.answers[key] = NOT_HEARD; }
    const unknown = round.answers[key] === NOT_HEARD;
    const input = root.querySelector(`[data-field="${key}"]`), button = root.querySelector(`[data-unknown="${key}"]`);
    input.value = unknown ? round.drafts[key] || '' : round.answers[key]; input.disabled = unknown;
    button.setAttribute('aria-pressed', String(unknown));
    button.innerHTML = `${tr(unknown ? '已标记没听出 · 继续填写' : '没听出')}<kbd>0</kbd>`;
    const next = advance ? [...FIELDS.keys()].map(i => (ci + 1 + i) % 4).find(i => !String(round.answers[FIELDS[i].key] || '').trim()) : ci;
    round.col = next ?? ci; updateAnswer(); saveDraft();
    if (next === undefined) root.querySelector('.submit')?.focus({preventScroll: true});
    else focusCol(next);
  }

  const optionLabel = (key, value) => value === NOT_HEARD ? tr('没听出') : key === 'style' ? (M.catalog.styles.find(s => s.id === value)?.label || value) : value;
  function feedbackHTML() {
    const d = round.done[round.done.length - 1], t = d.track, g = M.ringOf.get(t.id), band = M.bands[g.band], cover = M.coverOf(t);
    const wrong = d.result.fields.filter(f => !f.isCorrect), mates = M.spokeMates(t).slice(0, 6);
    const grew = d.cut.after.some((v, i) => v > d.cut.before[i] + .004);
    return `<div class="fb" data-all="${wrong.length ? 0 : 1}" data-mode="${wrong.length && !pendingFix(d) ? 'settled' : 'look'}">
        <div class="fb-main">
          <p class="fb-verdict" aria-live="polite">${wrong.length ? verdictText(d) : tr('四项全对') + (grew ? tr('，这一圈往前刻了一段') : '')}</p>
          ${slotHTML(t, 'year', 'div', 'fb-year', d)}
          ${slotHTML(t, 'song', 'h2', '', d)}
          <div class="fb-meta name-meta">${slotHTML(t, 'artist', 'p', '', d)}${slotHTML(t, 'style', 'p', '', d)}<p>${join(M.lectureIds(t).map(id => tr('第 {l} 讲', {l: id})))}</p></div>
          <ul class="fb-rows">${d.result.fields.map(f => f.isCorrect
            ? `<li data-ok="1"><span class="k">${M.FIELD_NAMES[f.key]}</span><span class="is">${esc(optionLabel(f.key, f.correct))}</span><span class="tick" aria-label="${tr('对')}">✓</span></li>`
            : fixRowHTML(d, f)).join('')}</ul>
          ${wrong.length ? `<p class="fix-rule">${ruleText(d)}</p>` : ''}
          ${hasVideo(t.id) ? `<section class="fb-video fb-ctx" aria-label="${tr('课件视频')}">${videoFigureHTML(t)}</section>` : ''}
          <div class="fb-ctx">${courseNoteHTML(t, 'course-note fb-note')}${trackStoryHTML(t, 'fb-story')}</div>
        </div>
        <aside class="fb-side fb-ctx">
          ${cover ? `<img class="fb-cover" data-shape="${cover.shape}" src="${cover.url}" alt="${tr('{s} 的封面', {s: esc(t.song)})}" width="${cover.w}" height="${cover.h}"><p class="fb-cover-caption">${esc(M.coverLabel(cover))}</p>` : ''}
          <div class="fb-where">
            <div class="fb-disc" id="fbDisc"></div>
            <div><p class="fb-pos"><b>${tr('{b} 带', {b: band.label})}</b><b>${tr('{n} 号辐', {n: t.year % 10})}</b></p>
            ${mates.length ? `<p class="fb-mates">${tr('同一条辐线：')}${join([...new Map(mates.map(o => [o.year + o.song, o])).values()].map(o => o.year + ' ' + esc(o.song)))}</p>` : ''}</div>
          </div>
          <dl class="fb-lanes" aria-label="${tr('这一圈的四道刻纹')}">${M.KEYS.map((k, i) => `<div><dt>${M.FIELD_NAMES[k]}</dt><dd><span class="lane-bar" style="--v:${d.cut.before[i]}" data-to="${d.cut.after[i]}"></span></dd></div>`).join('')}</dl>
        </aside>
        <footer class="tr-foot">${footHTML(d)}</footer>
      </div>`;
  }

  /* ---------- 当场订正：看 → 合上 → 在原处写回 ----------
     “看”：标签照常展示答案，红笔圈出写错的项。
     “写回”：写错的项从标签上褪去墨迹，只留下按词划好的格线（版面、字号、层级都不变）；
       正在写的那一项就在原来的位置、用原来的字号写，写对了墨迹落回去，自动换到下一项；
       写错时答案以淡红色出现在格子里，一落笔就消失。故事、封面、辐位这些会顺带说出答案的内容暂时退到雾里。
     订正不改成绩、不进记忆统计；只记在这一轮里，结果页会标出订正过的项。 */
  const PEN = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M8 22 C6 8 40 3 62 4 C88 6 97 14 94 23 C90 35 52 38 30 36 C12 34 4 28 10 17" pathLength="1"/></svg>';
  const FIX_ORDER = ['year', 'song', 'artist', 'style'];   // 按标签上从上到下的顺序写
  const fixFor = result => { const w = result.fields.filter(f => !f.isCorrect); return w.length ? Object.fromEntries(w.map(f => [f.key, {state: 'todo', tries: 0}])) : null; };
  const pendingFix = d => d.fix ? Object.values(d.fix).filter(x => x.state !== 'done').length : 0;
  const pendingKeys = d => d.fix ? FIX_ORDER.filter(k => d.fix[k] && d.fix[k].state !== 'done') : [];
  const current = () => round?.phase === 'feedback' ? round.done[round.done.length - 1] : null;
  const answerOf = (t, key) => key === 'year' ? String(t.year) : key === 'style' ? M.styleOf(t).label : String(t[key]);   // 歌名只写歌名本身，版本说明不算答案
  // 英文里「next song」单独出现时要大写开头
  const nextLabel = (d, last) => { const s = (pendingFix(d) ? tr('跳过，') : '') + tr(last ? '看这一轮' : '下一首'); return s.charAt(0).toUpperCase() + s.slice(1); };
  const fieldList = keys => join(keys.map(k => M.FIELD_NAMES[k]));
  // 触屏说按钮，键盘说按键
  const touch = () => matchMedia('(pointer:coarse)').matches;
  function verdictText(d) {
    const all = Object.keys(d.fix || {}).length, left = pendingKeys(d);
    if (!left.length) return tr('订正完成 · {n} 项都凭记忆写回了', {n: all});
    if (recall) return tr('凭记忆写回 · 第 {i} / {n} 项', {i: all - left.length + 1, n: all});
    return tr('{n} 项要订正：{f}', {n: all, f: fieldList(FIX_ORDER.filter(k => d.fix[k]))}) + (left.length < all ? tr(' · 还差 {n} 项', {n: left.length}) : '');
  }
  const ruleText = d => pendingFix(d)
    ? tr('先看清红笔圈出的答案。开始后，它们会从标签上褪去，只留下按词划好的格线，你在原来的位置凭记忆写回去。卡住时可以点下方的小格，偷看一个词 1.2 秒。')
    : tr('订正过的项已经写回标签。');

  // 标签上的一项：墨迹按词拆开，褪去时每个词留下一条格线，所以版面、字数和层级都不变
  function inkHTML(text, perChar) {
    let i = 0;
    const parts = perChar ? [...String(text)].map(c => ({text: c, word: /\S/.test(c)})) : segmentWords(text);
    return parts.map(p => p.word ? `<span class="w" style="--i:${i++}">${esc(p.text)}</span>` : esc(p.text)).join('');
  }
  function slotHTML(t, key, tag, cls, d) {
    const main = answerOf(t, key), aliases = key === 'year' ? [] : M.aliasesOf(t, key, [main]), fx = d.fix?.[key];
    return `<${tag} class="${cls ? cls + ' ' : ''}slot" data-slot="${key}"${fx ? ` data-fixable="1"${fx.state === 'done' ? ' data-state="done"' : ''}` : ''}>`
      + `<span class="ink"><span class="name-main">${inkHTML(main, key === 'year')}</span>`
      // 同名歌的版本说明：不是答案，始终留在标签上
      + (key === 'song' && M.titleOf(t) !== main ? `<span class="ver">${esc(M.titleOf(t).slice(main.length))}</span>` : '')
      + (aliases.length ? `<small class="name-aliases" title="${tr('其它可用写法')}">${inkHTML(aliases.join(' / '))}</small>` : '')
      + `</span></${tag}>`;
  }
  function ioHTML(d, key) {
    const t = d.track, fx = d.fix[key], name = M.FIELD_NAMES[key], answer = answerOf(t, key);
    return `<span class="slot-io">
        <input class="slot-in" data-fix="${key}" type="text" maxlength="200" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
          ${key === 'year' ? 'inputmode="numeric"' : ''} ${fx.state === 'retry' ? `placeholder="${esc(answer)}"` : ''}
          aria-label="${tr(touch() ? '凭记忆写出{f}，再点「核对」' : '凭记忆写出{f}，回车核对', {f: name})}">
        <span class="hint"><span class="hint-k">${name}</span><span class="hint-w" aria-label="${tr('提示：按词偷看')}">${wordAnswerHTML(key === 'year' ? [...answer].join(' ') : answer)}</span>
          <span class="hint-msg" role="status">${fx.state === 'retry' ? tr('不对。答案淡淡写在格子里了，落笔它就消失（第 {n} 次）', {n: fx.tries}) : tr('卡住了就点一格，偷看一个词 1.2 秒')}</span></span>
      </span>`;
  }
  function statusHTML(fx, active) {
    if (fx.state === 'done') return `<b>✓</b> ${tr('写回了')}${fx.tries > 1 ? `<small>${tr('写了 {n} 次', {n: fx.tries})}</small>` : ''}`;
    if (active) return tr('正在写…');
    return tr(fx.state === 'retry' ? '再写一次' : '待写');
  }
  function fixRowHTML(d, f) {
    const fx = d.fix?.[f.key] || {state: 'todo', tries: 0}, done = fx.state === 'done';
    return `<li data-ok="0" data-key="${f.key}" data-fix="${fx.state}">
      <span class="k">${M.FIELD_NAMES[f.key]}</span><span class="was"><s>${esc(optionLabel(f.key, f.chosen))}</s></span>
      <span class="cell pen"><span class="is">${esc(optionLabel(f.key, f.correct))}</span><span class="st">${statusHTML(fx, false)}</span>${PEN}</span>
      ${done ? `<span class="row-go" data-done="1">✓ ${tr('写回了')}</span>` : `<button class="row-go" data-act="recall" data-key="${f.key}">${tr('写回')}<span aria-hidden="true"> →</span></button>`}</li>`;
  }
  // 还有没订正的项时，跳过要按 Shift+Enter；按钮上就标这个组合键
  function footHTML(d) {
    const last = round.done.length >= round.size, n = pendingFix(d);
    if (recall) return `<span class="keys">${tr('Enter 核对 · Esc 先不写 · Shift+Enter 跳过 · 空格 再听')}</span><div class="acts">
        <button class="ghost" data-act="leave">${tr('先不写了')}<kbd>Esc</kbd></button>
        <button class="primary" data-act="check">${tr('核对')}<kbd>Enter</kbd></button></div>`;
    if (n) return `<span class="keys">${tr('Enter 开始写回 · Shift+Enter 跳过 · 空格 再听')}</span><div class="acts">
        <button class="next ghost" data-act="next" data-pending="1">${nextLabel(d, last)}<kbd class="kbd-combo">Shift+Enter</kbd></button>
        <button class="primary" data-act="recall">${tr('凭记忆写回 {n} 项', {n})}<kbd>Enter</kbd></button></div>`;
    return `<span class="keys">${tr('空格 再听 · Enter 继续')}</span><div class="acts"><button class="next primary" data-act="next" data-pending="0">${nextLabel(d, last)}<kbd>Enter</kbd></button></div>`;
  }

  // 只更新标签上的局部，不整页重画：动画连贯，输入框也不会丢焦点（手机键盘不会收起再弹出）
  function paintChrome(d) {
    const fb = root.querySelector('.fb'); if (!fb) return;
    fb.querySelector('.fb-verdict').textContent = verdictText(d);
    const rule = fb.querySelector('.fix-rule'); if (rule) rule.textContent = ruleText(d);
    const foot = fb.querySelector('.tr-foot'), mode = fb.dataset.mode;
    if (foot.dataset.mode !== mode) {
      foot.innerHTML = footHTML(d);
      foot.dataset.mode = mode;
      for (const el of fb.querySelectorAll('.fb-ctx')) el.inert = !!recall;
      if (recall) stopVideo();   // 写回时视频区被模糊、点不到，正在放的视频先停下
    }
    for (const li of fb.querySelectorAll('.fb-rows li[data-key]')) {
      const key = li.dataset.key, fx = d.fix[key], active = recall?.key === key;
      li.dataset.fix = fx.state; li.toggleAttribute('data-active', active);
      li.querySelector('.st').innerHTML = statusHTML(fx, active);
      const go = li.querySelector('.row-go');
      if (fx.state === 'done' && go?.tagName === 'BUTTON') go.outerHTML = `<span class="row-go" data-done="1">✓ ${tr('写回了')}</span>`;
    }
    saveUI();
  }
  function setSlot(key, state) {
    const d = current(), slot = root.querySelector(`.fb [data-slot="${key}"]`); if (!d || !slot) return null;
    if (state === 'writing') {
      if (!slot.querySelector('.slot-io')) {
        slot.style.minHeight = slot.offsetHeight + 'px';     // 锁住原来的高度，换成输入框时下面的内容不跳
        slot.insertAdjacentHTML('beforeend', ioHTML(d, key));
      }
    } else { slot.querySelector('.slot-io')?.remove(); slot.style.minHeight = ''; }
    if (state) slot.dataset.state = state; else delete slot.dataset.state;
    slot.querySelector('.ink').setAttribute('aria-hidden', state === 'blank' || state === 'writing' ? 'true' : 'false');
    return slot;
  }
  function focusSlot(key) {
    const slot = root.querySelector(`.fb [data-slot="${key}"]`), input = slot?.querySelector('.slot-in'); if (!input) return;
    input.focus({preventScroll: true});
    keepInView(slot);
  }
  // 手机键盘弹起后可视区域变小：把正在写的那一项留在顶栏和键盘之间
  function keepInView(slot = root.querySelector('.slot[data-state=writing]')) {
    if (!slot) return;
    const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 56) + 12;
    const r = slot.getBoundingClientRect(), want = Math.max(top, Math.min(h * .3, h - r.height - 24));
    if (r.top < top || r.bottom > h - 16) scrollBy({top: r.top - want, behavior: ctx.reduced() ? 'auto' : 'smooth'});
  }
  window.visualViewport?.addEventListener('resize', () => { if (recall && root.dataset.kb) keepInView(); });

  function startRecall(key) {
    const d = current(); if (!d?.fix || operating) return;
    const left = pendingKeys(d); if (!left.length) return;
    peeks.hide();
    const fb = root.querySelector('.fb');
    if (!recall) {
      recall = {key: null};
      fb.dataset.mode = 'recall';
      for (const k of left) setSlot(k, 'blank');
      if (ys.open) renderSheet();
    }
    activate(left.includes(key) ? key : left[0]);
  }
  function activate(key) {
    const d = current(), prev = recall.key;
    if (prev === key) return focusSlot(key);
    recall.key = key;
    setSlot(key, 'writing');
    focusSlot(key);                       // 先把焦点交给新格子，再拆掉旧的，手机键盘不会收起
    if (prev) setSlot(prev, d.fix[prev].state === 'done' ? 'done' : 'blank');
    paintChrome(d); peeks.sync();
  }
  function leaveRecall(settled = false) {
    const d = current(); if (!d || !recall) return;
    peeks.hide();
    const fb = root.querySelector('.fb');
    recall = null;
    for (const k of FIX_ORDER) if (d.fix[k]) setSlot(k, d.fix[k].state === 'done' ? 'done' : null);
    fb.dataset.mode = settled ? 'settled' : 'look';
    paintChrome(d); peeks.sync();
    if (ys.open) renderSheet();
    root.querySelector(settled ? '.tr-foot .next' : '.tr-foot [data-act=recall]')?.focus({preventScroll: true});
  }
  function checkFix(key = recall?.key) {
    peeks.hide();
    const d = current(); if (!d?.fix?.[key] || !recall) return;
    const slot = root.querySelector(`.fb [data-slot="${key}"]`), input = slot?.querySelector('.slot-in'), fx = d.fix[key];
    if (!input) return;
    if (!input.value.trim()) { input.focus(); return; }
    fx.tries++;
    if (checkField(d.track, key, input.value, M.catalog.styles, M.catalog.tracks)) {
      fx.state = 'done'; fx.text = input.value.trim();
      const next = pendingKeys(d)[0];
      if (next) activate(next);
      else leaveRecall(true);
    } else {
      fx.state = 'retry';
      input.value = ''; input.placeholder = answerOf(d.track, key);
      slot.querySelector('.hint-msg').textContent = tr('不对。答案淡淡写在格子里了，落笔它就消失（第 {n} 次）', {n: fx.tries});
      slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake');
      input.focus();
      paintChrome(d); peeks.sync();
    }
    saveDraft();
  }
  function afterFeedback() {
    const d = round.done[round.done.length - 1];
    const mini = flatDisc({detail: false, digits: true, focus: d.track.id, title: tr('{y} 在盘上的位置', {y: d.track.year})});
    root.querySelector('#fbDisc')?.replaceChildren(mini.svg);
    // 小盘先显示旧的刻纹，再刻到新的
    mini.cut(d.track.id, d.cut.before, 1);
    setTimeout(() => { mini.cut(d.track.id, d.cut.after, ctx.reduced() ? 1 : 900);
      for (const n of root.querySelectorAll('.fb-lanes .lane-bar')) n.style.setProperty('--v', n.dataset.to); }, ctx.reduced() ? 0 : 420);
    root.querySelector('.tr-foot .primary')?.focus({preventScroll: true});
  }

  /* ---------- 年份卡片：做题时随时翻看 ----------
     打开、翻看、关闭都不碰题目、已选答案、出题顺序和成绩。
     当前这首还没提交时，只放本轮已经答过的歌；提交之后才能看累计（与 v3 的防剧透规则一致）。 */
  const ys = {open: false, tab: 'round', opener: null, el: null};
  function sheetEl() {
    if (ys.el) return ys.el;
    const el = ys.el = document.createElement('aside');
    el.className = 'ys'; el.id = 'yearSheet'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tr('年份卡片'));
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ys=close]') || e.target === el.querySelector('.ys-scrim')) return hideSheet();
      const t = e.target.closest('[data-tab]'); if (t && !t.disabled) { ys.tab = t.dataset.tab; renderSheet(); el.querySelector(`[data-tab="${ys.tab}"]`)?.focus(); }
    });
    el.addEventListener('keydown', e => {   // 焦点留在卡片里
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll('button:not(:disabled),[tabindex="0"]')]; if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
    });
    return el;
  }
  function renderSheet() {
    if (!round) return;
    const el = sheetEl(), locked = round.phase === 'answer';
    if (locked) ys.tab = 'round';
    const roundIds = [...new Set(round.done.map(d => d.track.id))], justId = !locked ? round.done[round.done.length - 1]?.track.id : null;
    const hidden = locked ? round.question.track.id : recall ? round.done[round.done.length - 1]?.track.id : null;   // 当前这首绝不出现；凭记忆写回时也先藏起来
    const ids = (ys.tab === 'all' ? M.tracks.filter(t => M.hasRecord(t.id)).map(t => t.id) : roundIds).filter(id => id !== hidden);
    const set = new Set(ids), body = [];
    for (const b of M.bands) {
      const years = new Map();
      for (const id of b.ids) if (set.has(id)) { const t = M.byId.get(id); if (!years.has(t.year)) years.set(t.year, []); years.get(t.year).push(t); }
      if (!years.size) continue;
      body.push(`<section><h3><b>${b.label}</b><span>${tr('{n} 首', {n: [...years.values()].reduce((n, a) => n + a.length, 0)})}</span></h3><div class="ys-grid">${[...years].map(([y, list]) => `
        <article class="yc"><header><span class="yc-year">${y}</span><span class="yc-spoke">${tr('{n} 号辐', {n: y % 10})}</span></header>
          <ul>${list.map(t => { const c = M.coverOf(t), l = M.lanesOf(t.id), miss = round.done.findLast(d => d.track.id === t.id)?.result.fields.filter(f => !f.isCorrect).map(f => M.FIELD_NAMES[f.key]);
            return `<li ${t.id === justId ? 'data-just' : ''}>${c ? `<img data-shape="${c.shape}" src="${c.url}" alt="" loading="lazy">` : '<i class="yc-noimg"></i>'}
              <div><b>${nameHTML(t, 'song', M.titleOf(t))}</b><span>${nameHTML(t, 'artist')} · ${nameHTML(t, 'style')}</span>${miss?.length ? `<em>${tr('本轮订正：')}${join(miss)}</em>` : ''}</div>
              <span class="c-lanes" role="img" aria-label="${tr('刻纹')} ${Math.round(l.reduce((a, v) => a + v, 0) * 25)}%">${l.map(v => `<span style="--v:${v}"></span>`).join('')}</span></li>`; }).join('')}</ul>
        </article>`).join('')}</div></section>`);
    }
    const note = tr(locked ? (roundIds.length ? '这一首还没提交：这里只放本轮已经答过的歌。累计的卡片在提交后可以看。' : '这一轮还没有答过的歌。提交第一首后，它会按年份出现在这里。')
      : recall ? '正在凭记忆写回：这一首先不放进卡片，写完就回来。' : ys.tab === 'all' ? '听辨过的全部歌曲，按年份排。' : '这一轮答过的歌，按年份排。');
    const top = el.querySelector('.ys-body')?.scrollTop || 0, sameTab = el.dataset.tab === ys.tab;
    el.dataset.tab = ys.tab;
    el.innerHTML = `<div class="ys-scrim"></div><div class="ys-panel">
      <header class="ys-head"><h2>${tr('年份卡片')}</h2>
        <div class="seg" role="group" aria-label="${tr('范围')}"><button data-tab="round" aria-pressed="${ys.tab === 'round'}">${tr('本轮')} ${roundIds.length}</button><button data-tab="all" aria-pressed="${ys.tab === 'all'}" ${locked ? `disabled title="${tr('提交这一首后可以看')}"` : ''}>${tr('累计')}</button></div>
        <button class="ys-close" data-ys="close">${tr('关闭')}<kbd>Esc</kbd></button></header>
      <p class="ys-note">${note}</p>
      <div class="ys-body" tabindex="0" aria-label="${tr('卡片列表')}">${body.join('') || `<p class="ys-empty">${tr('还没有卡片。')}</p>`}</div></div>`;
    if (sameTab) el.querySelector('.ys-body').scrollTop = top;
  }
  function showSheet() {
    if (!round || ys.open) return;
    ys.open = true; ys.opener = document.activeElement;
    const el = sheetEl(); renderSheet();
    el.hidden = false; el.getBoundingClientRect(); el.dataset.open = '1';
    root.querySelector('.tr-cards')?.setAttribute('aria-expanded', 'true');
    el.querySelector('.ys-close')?.focus({preventScroll: true});
    el.querySelector('[data-just]')?.scrollIntoView({block: 'center'});
  }
  function hideSheet(restore = true) {
    if (!ys.open) return;
    ys.open = false; const el = sheetEl(); delete el.dataset.open;
    root.querySelector('.tr-cards')?.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!ys.open) el.hidden = true; }, ctx.reduced() ? 0 : 260);
    if (restore) { const o = ys.opener?.isConnected ? ys.opener : root.querySelector('.tr-cards'); o?.focus?.({preventScroll: true}); }
  }
  function toggleSheet() { ys.open ? hideSheet() : showSheet(); }
  // 先处理卡片的按键，避免输入框或按钮的 Enter 抢先提交、订正或开关卡片。
  document.addEventListener('keydown', e => {
    if (!round || isHandwriting() || root.hidden || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
    const target = e.target, inSheet = ys.open && ys.el.contains(target);
    if (!inSheet && !root.contains(target) && target !== document.body && target !== document.documentElement) return;
    if (e.key === 'Enter' && (target.closest?.('.tr-cards,.ys-close') || (ys.open && !inSheet))) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (operating || e.ctrlKey || e.metaKey) return;
    const input = target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
    const y = e.key === 'y' || e.key === 'Y' || e.code === 'KeyY';
    const yearShortcut = y && (e.altKey || !input || input.matches('input[inputmode="numeric"]'));
    const closeShortcut = ys.open && e.key === 'Escape' && !e.altKey;
    if (!yearShortcut && !closeShortcut) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (closeShortcut) hideSheet();
    else toggleSheet();
  }, {capture: true});

  /* ---------- 事件 ---------- */
  root.addEventListener('click', e => {
    if (!round) return;
    if (operating) return;
    const unknown = e.target.closest('[data-unknown]');
    if (unknown && round.phase === 'answer') {
      return writtenUnknown(FIELDS.findIndex(f => f.key === unknown.dataset.unknown), true);
    }
    const opt = e.target.closest('.col [role=radio]');
    if (opt && round.phase === 'answer') return choose(+opt.closest('.col').dataset.col, opt.dataset.v);
    const fig = e.target.closest('.fb-video .vid'), vb = e.target.closest('button');
    if (fig && vb) {
      if (vb.hasAttribute('data-vid-play')) return playVideo(fig);
      if (vb.hasAttribute('data-vid-jump')) return playVideo(fig, videoOf(fig.dataset.video)?.songAt || 0);
      if (vb.hasAttribute('data-vid-retry')) return retryVideo(fig);
      if (vb.dataset.vidQ) return setVideoQuality(fig, vb.dataset.vidQ);
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'retry-save') { if (saveError?.name === 'ConflictError') recoverConflict(); else { const action = retryAction; saveError = null; action?.(); } }
    else if (act === 'retry-wave') waveView?.retry();
    else if (act === 'play') toggle();
    else if (act === 'submit') submit();
    else if (act === 'next') { if (!isHandwriting() || e.detail <= 1) next(); }
    else if (act === 'surface') chooseSurface(e.target.closest('[data-surface]')?.dataset.surface);
    else if (act === 'back') ctx.exit();
    else if (act === 'end') finish();
    else if (act === 'cards') toggleSheet();
    else if (act === 'recall') startRecall(e.target.closest('[data-key]')?.dataset.key);
    else if (act === 'check') checkFix();
    else if (act === 'leave') leaveRecall();
    else if (round.phase === 'feedback' && !e.target.closest('.peek-word,input')) {
      // 点写错的那一行、或标签上褪成格线的一项，就从那一项开始写
      const target = e.target.closest('.fb-rows li[data-ok="0"], .slot[data-fixable]');
      const key = target?.dataset.key || target?.dataset.slot;
      if (key && current()?.fix?.[key]?.state !== 'done' && (recall || target.matches('li'))) startRecall(key);
    }
  });
  // 挂在 document 上：焦点在页面任何地方（甚至没有焦点）时，数字键都能直接作答
  // 写回时：一落笔，淡红色的答案就从格子里消失（placeholder 本身的行为）；偷看的词也立刻收起
  root.addEventListener('input', e => {
    const fix = e.target.closest('input[data-fix]'); if (!fix) return;
    peeks.hide();
    const msg = fix.closest('.slot')?.querySelector('.hint-msg');
    if (msg && fix.value) msg.textContent = tr(touch() ? '写完点「核对」；卡住了就点一格，偷看一个词 1.2 秒' : '写完按回车核对；卡住了就点一格，偷看一个词 1.2 秒');
  });
  // 手机上正在写时收起底栏：键盘上的“完成”就是核对，底栏只会挡住正在写的那一行
  root.addEventListener('focusin', e => { if (e.target.matches?.('.slot-in')) root.dataset.kb = '1'; });
  root.addEventListener('focusout', e => { if (e.target.matches?.('.slot-in') && !e.relatedTarget?.matches?.('.slot-in')) delete root.dataset.kb; });
  root.addEventListener('keydown', e => {
    const fix = e.target.closest?.('input[data-fix]'); if (!fix || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); checkFix(fix.dataset.fix); }
    else if (e.key === 'Escape') { e.preventDefault(); leaveRecall(); }
  });
  root.addEventListener('input', e => {
    const input = e.target.closest('[data-field]');
    if (!input || !round || operating || round.phase !== 'answer' || round.questionType !== 'written') return;
    round.answers[input.dataset.field] = input.value; round.col = FIELDS.findIndex(f => f.key === input.dataset.field);
    updateAnswer(); saveDraft();
  });
  root.addEventListener('keydown', e => {
    if (!round || root.hidden || operating || round.phase !== 'answer' || round.questionType !== 'written' || !e.target.matches('[data-field]') || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.repeat && e.key === '0' && !e.target.value.trim()) { e.preventDefault(); return; }
    const ci = FIELDS.findIndex(f => f.key === e.target.dataset.field);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); focusCol((ci + (e.key === 'ArrowRight' ? 1 : 3)) % 4); }
    else if (e.key === '0' && !e.target.value.trim()) { e.preventDefault(); writtenUnknown(ci, false, true); }
    else if (e.key === 'Enter') { e.preventDefault(); if (complete(round.answers)) submit(); else focusCol((ci + 1) % 4); }
  });
  document.addEventListener('keydown', e => {
    if (!round || root.hidden || e.defaultPrevented) return;
    if (isHandwriting() && e.key === 'Enter') {
      const target = e.target;
      if (!root.contains(target) && target !== document.body && target !== document.documentElement) return;
      const control = target.closest?.('button,a,input,textarea,select,summary,[contenteditable],video');
      if (control && !control.matches('[data-act=next]')) return;
      // Prevent the button's native Enter click, including repeats, so the keydown is the only action.
      e.preventDefault();
      if (!e.repeat && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing && e.keyCode !== 229) next();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && e.shiftKey) {
      if (!ys.open && (root.contains(e.target) || e.target === document.body || e.target === document.documentElement)) {
        e.preventDefault();
        if (!operating && !e.repeat) next();
      }
      return;
    }
    if (operating || ys.open || e.repeat) return;
    if (e.target.closest?.('input,textarea,select')) return;
    if (e.target.closest?.('.fb-video')) return;   // 焦点在课件视频上：空格、回车、方向键都交给视频
    const digit = /^(?:Digit|Numpad)([0-4])$/.exec(e.code || '')?.[1];
    const k = digit ?? e.key;
    if (k === ' ') { if (!e.target.closest('.tr-back,.tr-end,.tr-cards,.submit,.next,.g-play,[data-hw],[data-surface]')) { toggle(); e.preventDefault(); } return; }
    if (isHandwriting()) return;
    if (round.phase === 'feedback') {
      if (k === 'Escape' && recall) { leaveRecall(); e.preventDefault(); }
      else if (k === 'Enter' && !e.target.closest('button')) {
        const d = current();
        if (recall) focusSlot(recall.key); else if (pendingFix(d)) startRecall(); else next();
        e.preventDefault();
      }
      return;
    }
    if (round.questionType === 'written') {
      if ((k === 'ArrowLeft' || k === 'ArrowRight') && !e.shiftKey) { focusCol((round.col + (k === 'ArrowRight' ? 1 : 3)) % 4); e.preventDefault(); }
      else if (k === '0' && !e.shiftKey) { writtenUnknown(round.col, false, true); e.preventDefault(); }
      else if (k === 'Enter' && complete(round.answers) && !e.target.closest('button')) { submit(); e.preventDefault(); }
      return;
    }
    if (k >= '0' && k <= '4') {
      const col = root.querySelector(`.col[data-col="${round.col}"]`), b = k === '0' ? col?.querySelector('.unknown') : col?.querySelectorAll('[role=radio]')[+k - 1];
      if (b) { choose(round.col, b.dataset.v); flash(b); e.preventDefault(); }
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') { focusCol((round.col + (k === 'ArrowRight' ? 1 : 3)) % 4); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'ArrowDown') {
      const col = e.target.closest('.col'); if (!col) return;
      const list = [...col.querySelectorAll('[role=radio]')], i = list.indexOf(e.target); list[(i + (k === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus(); e.preventDefault();
    } else if (k === 'Enter') { if (complete(round.answers)) { submit(); e.preventDefault(); } }
  });
  const flash = b => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
  root.addEventListener('focusin', e => { const col = e.target.closest?.('.col'); if (col && round?.phase === 'answer' && +col.dataset.col !== round.col) { round.col = +col.dataset.col; updateAnswer(); } });
  addEventListener('resize', () => drawWave());

  let lastAudioSave = 0;
  audio.addEventListener('timeupdate', () => { if (round && !operating && Date.now() - lastAudioSave > 5000) { lastAudioSave = Date.now(); saveDraft(); } });
  audio.addEventListener('pause', () => { if (round && !operating) saveDraft(); });
  addEventListener('pagehide', () => { if (round && !operating) saveDraft(); });
  addEventListener('beforeunload', e => { if (round && (saveError || saving || operating)) { e.preventDefault(); e.returnValue = ''; } });
  return {
    start, startReview, restore, active: () => !!round, id: () => isHandwriting() ? null : round?.id,
    info: () => round ? {n: isHandwriting() ? questionNumber() : round.done.length + 1, size: round.size} : null,
    resume() { if (!isHandwriting()) render(); else if (!round.surface) root.querySelector('[data-surface]')?.focus({preventScroll: true}); warmNext(); },
    pause() { peeks.hide(); hideSheet(false); playback.pause({release: true}); stopVideo(); coolNext(); if (round && !operating) saveDraft(); },
    async discard() {
      if (operating) throw Error(tr('正在保存，请稍后再切换轮次。'));
      peeks.hide(); operating = true; playback.pause();
      try {
        await tail;
        if (saveError) throw Error(tr('当前内容尚未保存，请先重试保存后再切换轮次。'));
        let latest = round ? M.roundById(round.id) : null;
        // 一首都没答就换掉的轮次：直接收起来（记为结束、不进历史），不留下「未完成」
        if (round && !isHandwriting() && !round.done.length && latest?.state === 'active') {
          const data = snapshot(); data.state = 'finished'; data.reason = 'empty'; data.time = new Date().toISOString();
          try { latest = await persist(data); } catch {}
        }
        if (isHandwriting()) { unmountHandwriting(); root.replaceChildren(); delete root.dataset.phase; }
        hideSheet(false); round = null; waveView?.destroy(); waveView = null; playback.stop(); stopVideo(); liveVideo = null; coolNext();
        return latest;
      } finally { operating = false; saveUI(); }
    },
    flush: () => tail
  };
}

/* ---------- 结果 ---------- */
// 错题重练：有错的才出现，放在成绩下面、刻盘之前（做完一轮最该做的下一件事）。
// 按曲目计数；同一首只练一次，题型照原轮。重练轮次本身做完若还有错，可以接着再练。
function reviewCardHTML(last, ctx) {
  const n = ctx.reviewCount || 0; if (!n) return '';
  const ids = M.reviewTrackIds(last), shown = ids.slice(0, 5).map(id => M.byId.get(id)).filter(Boolean);
  const type = tr(last.questionType === 'written' ? '填空题' : '选择题');
  return `<section class="rs-review" aria-labelledby="rsReviewTitle">
    <div class="rr-text">
      <h2 id="rsReviewTitle">${last.review ? tr('还有 {n} 首没答全对', {n}) : tr('这一轮有 {n} 首答错', {n})}</h2>
      <p>${tr('只把这几首再听一遍，按原来的顺序，仍是{t}；答错一项也算。', {t: type})}</p>
      <ul class="rr-songs">${shown.map(t => `<li><i>${t.year}</i>${esc(M.titleOf(t))}</li>`).join('')}${ids.length > shown.length ? `<li class="rr-more">${tr('等 {n} 首', {n: ids.length})}</li>` : ''}</ul>
    </div>
    <button type="button" class="rr-btn" data-act="review">${tr('重练本轮错题')}<b>${tr('{n} 首', {n})}</b></button>
  </section>`;
}
export function renderResult(root, last, ctx) {
  if (!last?.entries?.length) {
    root.innerHTML = `<div class="rs rs-empty"><h1>${tr('还没有完成的一轮')}</h1><p>${tr('回到盘面，落针听十首。')}</p><button class="primary" data-act="disc">${tr('回到盘面')}</button></div>`;
  } else {
    const sum = summarize(last.entries), n = last.entries.length, perfect = last.entries.filter(e => e.fields.every(f => f.isCorrect)).length;
    const grew = (last.cuts || []).filter(c => c.after.some((v, i) => v > c.before[i] + .004)).length;
    const label = (key, value) => value === NOT_HEARD ? tr('没听出') : key === 'style' ? (M.catalog.styles.find(s => s.id === value)?.label || value) : value;
    root.innerHTML = `<div class="rs">
      <header class="rs-head">
        <p class="rs-kicker">${last.review ? `<em class="rs-from">${tr('错题重练')}</em> · ` : ''}${tr('这一轮')} · ${tr('{n} 首', {n})} · ${!Array.isArray(last.scope) ? tr('旧记录 · 范围未保存') : last.scope.length === M.lectures.length ? tr('全部 {k} 讲', {k: M.lectures.length}) : tr('第 {l} 讲', {l: join(last.scope)})} · ${tr(last.questionType === 'written' ? '填空题' : '选择题')}${last.reason === 'early' ? ' · ' + tr('提前结束') : ''}</p>
        <h1><b>${perfect}</b><span>${tr('/ {n} 首四项全对', {n})}</span></h1>
        <p class="rs-sub">${grew ? tr('{n} 圈往前刻了一段。', {n: grew}) : tr('这一轮没有新的刻纹。')}${tr('单项正确率 {p}%。', {p: sum.accuracy})}${(() => { const fx = last.entries.flatMap(e => Object.values(e.fix || {})); return fx.length ? tr('当场订正 {a} / {b} 项。', {a: fx.filter(x => x.state === 'done').length, b: fx.length}) : ''; })()}</p>
      </header>
      ${reviewCardHTML(last, ctx)}
      <div class="rs-grid">
        <figure class="rs-disc"><div id="rsDisc"></div><figcaption>${tr('琥珀色的点是这一轮听过的圈')}</figcaption></figure>
        <dl class="rs-fields">${FIELDS.map(f => `<div><dt>${M.FIELD_NAMES[f.key]}</dt><dd><span class="lane-bar" style="--v:${sum.byField[f.key] / n}"></span><em>${sum.byField[f.key]} / ${n}</em></dd></div>`).join('')}</dl>
      </div>
      <ol class="rs-list">${last.entries.map(e => { const t = M.byId.get(e.id); if (!t) return ''; const miss = e.fields.filter(f => !f.isCorrect);
        return `<li data-ok="${miss.length ? 0 : 1}"><i>${t.year}</i><b>${nameHTML(t, 'song', M.titleOf(t))}</b><span class="rs-artist">${nameHTML(t, 'artist')}</span><span class="rs-marks">${miss.length ? miss.map(f => `<em>${M.FIELD_NAMES[f.key]}: <s>${esc(label(f.key, f.chosen))}</s> ${esc(label(f.key, f.correct))}${e.fix?.[f.key] ? (e.fix[f.key].state === 'done' ? ` <i class="rs-fix" data-done="1">${tr('已订正')}</i>` : ` <i class="rs-fix">${tr('未订正')}</i>`) : ''}</em>`).join('') : '✓'}</span></li>`; }).join('')}</ol>
      <footer class="rs-foot"><button class="primary" data-act="disc">${tr('回到盘面，看它们刻上去')}<kbd>Enter</kbd></button><button data-act="again">${tr('再来一轮')}</button><button data-act="history">${tr('全部历史')}</button></footer>
    </div>`;
    const d = flatDisc({detail: false, digits: true, marks: new Set(last.entries.map(e => e.id)), title: tr('这一轮在盘上的位置')});
    root.querySelector('#rsDisc').replaceChildren(d.svg);
  }
  root.onclick = e => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'disc') ctx.toDisc(); else if (a === 'again') ctx.again(); else if (a === 'review' && ctx.reviewCount) ctx.review(); else if (a === 'history') ctx.history(); };
  root._toDisc = ctx.toDisc;
  // 挂在 document 上：点过页面空白处后焦点落在 body，监听挂在 root 上就收不到 Enter
  if (!root._enterBound) {
    root._enterBound = true;
    document.addEventListener('keydown', e => {
      const t = e.target;
      if (e.key !== 'Enter' || root.hidden || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!root.contains(t) && t !== document.body && t !== document.documentElement) return;
      if (t.closest?.('button,a,input,select,textarea,[contenteditable]')) return;
      e.preventDefault(); if (!e.repeat) root._toDisc?.();
    });
  }
}
