/* Family Christmas Quiz - game logic.
   The quiz master's phone is the "host": it keeps the scores and sends
   each player's phone what to show. Phones talk directly to each other
   (WebRTC via PeerJS); PeerJS's free server only introduces them. */
(function () {
'use strict';

const S = window.QUIZ_SETTINGS || {};
const ROUNDS = window.QUIZ_ROUNDS || [];
const MIRACLE = window.QUIZ_MIRACLE || null;
const FAMILY = S.family || [];
const PREFIX = 'xmasquiz26-';
const app = document.getElementById('app');
const banner = document.getElementById('banner');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keyOf = n => String(n || '').trim().toLowerCase();
const store = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
  del(k){ try { localStorage.removeItem(k); } catch(e){} }
};
function portraitFor(name){
  const f = FAMILY.find(p => keyOf(p.name) === keyOf(name));
  if (f && f.portrait) return f.portrait;
  if (S.guestPortrait) return S.guestPortrait;
  const letter = esc((String(name).trim()[0] || '?').toUpperCase());
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#c8102e"/><text x="50" y="66" font-family="sans-serif" font-size="48" font-weight="700" text-anchor="middle" fill="#fff">' + letter + '</text></svg>');
}
const SHAPES = [
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 2l12 15h-6l9 12H5l9-12H8z"/><rect x="17" y="29" width="6" height="9" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 4c-7 0-11 6-11 13v9l-4 5h30l-4-5v-9c0-7-4-13-11-13z"/><circle cx="20" cy="35" r="4" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="23" r="14" fill="currentColor"/><rect x="16" y="4" width="8" height="6" rx="2" fill="currentColor"/></svg>'
];
let wakeLock = null;
function keepAwake(){
  try { if (navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(l => { wakeLock = l; l.addEventListener('release', () => { wakeLock = null; }); }).catch(()=>{}); } catch(e){}
}
document.addEventListener('click', keepAwake);
function showBanner(t){ if (t){ banner.textContent = t; banner.hidden = false; } else banner.hidden = true; }

/* ---------- Questions ---------- */
function getQ(st){
  if (st.miracle) return norm(MIRACLE, {}, 'miracle');
  const round = ROUNDS[st.r]; if (!round) return null;
  return norm(round.questions[st.qi], round, st.r + '-' + st.qi);
}
function norm(q, round, key){
  if (!q) return null;
  const o = { key, q: q.q, image: q.image || '', imageNote: q.imageNote || '', note: q.note || '', said: '', type: 'choice', options: [], right: [] };
  if (round.whoSaidIt){
    o.type = 'who'; o.said = q.said || '';
    o.options = (q.options || round.names || FAMILY.map(p => p.name)).map(String);
    const i = o.options.findIndex(n => keyOf(n) === keyOf(q.by));
    o.right = i >= 0 ? [i] : [];
    o.note = q.by ? 'It was ' + q.by + '.' + (q.note ? ' ' + q.note : '') : '';
  } else if (round.closest){
    o.type = 'closest'; o.value = Number(q.value);
    o.options = (q.options || []).map(String);
    const d = (q.options || []).map(v => Math.abs(Number(v) - o.value));
    const m = Math.min.apply(null, d);
    o.right = d.map((x,i) => x === m ? i : -1).filter(i => i >= 0);
  } else {
    o.options = (q.options || []).map(String);
    o.right = [Number(q.answer) - 1];
  }
  return o;
}
function totalQs(){ return ROUNDS.reduce((a,r) => a + r.questions.length, 0); }

/* =================================================================
   QUIZ MASTER
   ================================================================= */
let H = null, hostPeer = null; const conns = new Map(); // conn -> player key

function newCode(){ return String(Math.floor(1000 + Math.random() * 9000)); }
function hostSave(){ store.set('xq-host', H); }
function scores(){
  const out = {};
  Object.keys(H.players).forEach(k => out[k] = (H.adjust[k] || 0));
  Object.values(H.awarded).forEach(a => Object.keys(a).forEach(k => { if (k in out) out[k] += a[k]; }));
  return out;
}
function ranking(){
  const sc = scores();
  return Object.keys(H.players).map(k => ({ k, name: H.players[k].name, score: sc[k] }))
    .sort((a,b) => b.score - a.score || a.name.localeCompare(b.name));
}

function hostHome(){
  const saved = store.get('xq-host');
  app.innerHTML = `
    <div class="stack home center pad">
      <svg class="tree" viewBox="0 0 100 120" aria-hidden="true"><path fill="#f2c14e" d="M50 2l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z"/><path fill="#0a7a40" d="M50 22l34 44H66l24 32H10l24-32H16z"/><rect x="43" y="98" width="14" height="16" fill="#7a4a1e"/><circle cx="38" cy="62" r="4" fill="#c8102e"/><circle cx="62" cy="78" r="4" fill="#fff"/><circle cx="45" cy="86" r="4" fill="#c8102e"/><circle cx="58" cy="50" r="4" fill="#fff"/></svg>
      <h1>${esc(S.title || 'Christmas Quiz')}</h1>
      <p class="big muted">Quiz master</p>
      ${saved ? `<button class="primary" id="resume">Carry on game ${esc(saved.code)}</button>` : ''}
      <button class="${saved ? 'gold' : 'primary'}" id="new">Start a new game</button>
      <p class="muted small">Players: scan the QR code on the quiz master's phone, or go to this page and tap "I'm playing".</p>
      <button class="ghost" id="play">I'm playing</button>
    </div>`;
  if (saved) document.getElementById('resume').onclick = () => { H = saved; startHostPeer(); };
  document.getElementById('new').onclick = () => {
    if (saved && !document.getElementById('new').dataset.sure){
      const b = document.getElementById('new'); b.dataset.sure = 1; b.textContent = 'Tap again to wipe the old game and start fresh'; return;
    }
    H = { code: newCode(), phase: 'lobby', r: 0, qi: 0, miracle: false, players: {}, answers: {}, awarded: {}, adjust: {}, behind: [], miracleDone: false };
    hostSave(); startHostPeer();
  };
  document.getElementById('play').onclick = () => playerStart('');
}

function startHostPeer(){
  keepAwake();
  if (hostPeer) { try { hostPeer.destroy(); } catch(e){} }
  showBanner('Opening the room...');
  hostPeer = new Peer(PREFIX + H.code, Object.assign({ debug: 0 }, window.__PEER_OPTS || {}));
  hostPeer.on('open', () => { showBanner(''); hostRender(); });
  hostPeer.on('connection', c => {
    c.on('data', d => hostData(c, d));
    c.on('close', () => { conns.delete(c); hostRender(); });
    c.on('error', () => { conns.delete(c); });
  });
  hostPeer.on('disconnected', () => { showBanner('Reconnecting...'); setTimeout(() => { try { hostPeer.reconnect(); } catch(e){} }, 1500); });
  hostPeer.on('error', e => {
    if (e.type === 'unavailable-id'){ showBanner('Room ' + H.code + ' is still closing down. Trying again...'); setTimeout(startHostPeer, 4000); }
    else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' || e.type === 'socket-closed'){ showBanner('No internet connection. Trying again...'); setTimeout(startHostPeer, 4000); }
  });
  hostRender();
}

function hostData(c, d){
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hello'){
    const name = String(d.name || '').trim().slice(0, 30);
    if (!name) return;
    const k = keyOf(name);
    if (!H.players[k]) H.players[k] = { name };
    for (const [oc, ok] of conns) if (ok === k && oc !== c) { conns.delete(oc); try { oc.close(); } catch(e){} }
    conns.set(c, k);
    hostSave(); hostRender(); sendTo(c);
  } else if (d.t === 'answer'){
    const k = conns.get(c); const q = getQ(H);
    if (!k || !q || H.phase !== 'question' || d.key !== q.key) { sendTo(c); return; }
    const i = Number(d.choice);
    if (!(i >= 0 && i < q.options.length)) return;
    (H.answers[q.key] = H.answers[q.key] || {})[k] = i;
    hostSave(); hostRender(); sendTo(c);
  }
}

function viewFor(k){
  const q = getQ(H); const round = ROUNDS[H.r] || {};
  const base = { phase: H.phase, name: H.players[k] ? H.players[k].name : '' };
  const label = H.miracle ? 'Christmas miracle' : 'Round ' + (H.r + 1) + ': ' + (round.title || '');
  if (H.phase === 'lobby') return Object.assign(base, { msg: "You're in!", sub: 'Wait for the quiz to start.' });
  if (H.phase === 'intro') return Object.assign(base, { msg: label, sub: round.intro || 'Get ready.' });
  if (H.phase === 'scores' || H.phase === 'final') return Object.assign(base, { board: ranking().map(p => ({ name: p.name, score: p.score })), msg: H.phase === 'final' ? 'Final scores' : 'Scores so far' });
  if (!q) return Object.assign(base, { msg: 'Wait', sub: '' });
  const mine = (H.answers[q.key] || {})[k];
  const v = Object.assign(base, { key: q.key, label, q: S.showQuestionOnPhones === false ? '' : q.q, said: q.said, image: q.image, options: q.options, mine: mine == null ? null : mine });
  if (H.phase === 'reveal'){ v.right = q.right; v.pts = (H.awarded[q.key] || {})[k] || 0; if (q.type === 'closest') v.value = q.value; }
  return v;
}
function sendTo(c){ const k = conns.get(c); if (k && c.open) { try { c.send({ t: 'view', v: viewFor(k) }); } catch(e){} } }
function broadcast(){ for (const c of conns.keys()) sendTo(c); }

function award(){
  const q = getQ(H); if (!q) return;
  const ans = H.answers[q.key] || {}; const pts = {};
  let base = q.type === 'closest' ? (S.pointsClosest || 2) : (S.pointsCorrect || 1);
  Object.keys(ans).forEach(k => {
    if (q.right.indexOf(ans[k]) < 0) return;
    let p = base;
    if (H.miracle && H.behind.indexOf(k) >= 0) p *= (S.miracleMultiplier || 2);
    pts[k] = p;
  });
  H.awarded[q.key] = pts;
}

function go(phase){ H.phase = phase; hostSave(); hostRender(); broadcast(); window.scrollTo(0,0); }
function next(){
  const round = ROUNDS[H.r];
  if (H.phase === 'lobby'){ H.r = 0; H.qi = 0; return go('intro'); }
  if (H.phase === 'intro') return go('question');
  if (H.phase === 'question') return go('locked');
  if (H.phase === 'locked'){ award(); return go('reveal'); }
  if (H.phase === 'reveal'){
    if (H.miracle){ H.miracle = false; H.miracleDone = true; return go('final'); }
    if (H.qi + 1 < round.questions.length){ H.qi++; return go('question'); }
    H.resumePhase = null; return go('scores');
  }
  if (H.phase === 'scores'){
    if (H.resumePhase){ const p = H.resumePhase; H.resumePhase = null; return go(p); }
    if (H.r + 1 < ROUNDS.length){ H.r++; H.qi = 0; return go('intro'); }
    return go('final');
  }
}
function startMiracle(){
  const rk = ranking(); if (!rk.length) return;
  const low = Math.min.apply(null, rk.map(p => p.score));
  H.behind = rk.filter(p => p.score === low).map(p => p.k);
  H.miracle = true; delete H.answers.miracle; delete H.awarded.miracle;
  go('question');
}

function chipsHTML(q){
  const ans = q ? (H.answers[q.key] || {}) : {};
  const online = new Set(conns.values());
  return Object.keys(H.players).map(k => `<span class="chip ${q && k in ans ? 'done' : ''} ${online.has(k) ? '' : 'off'}"><img src="${esc(portraitFor(H.players[k].name))}" alt="">${esc(H.players[k].name)}${q && k in ans ? ' ✓' : ''}${online.has(k) ? '' : ' (offline)'}</span>`).join('') || '<span class="muted">Nobody yet</span>';
}
function boardHTML(list, adjust){
  if (!list.length) return '<p class="muted">No players yet.</p>';
  let place = 0, last = null;
  return '<div class="board">' + list.map((p,i) => {
    if (p.score !== last){ place = i + 1; last = p.score; }
    return `<div class="place ${place === 1 ? 'first' : ''}"><img class="portrait" src="${esc(portraitFor(p.name))}" alt="">
      <div class="nm">${esc(p.name)}<div class="medal">${place === 1 ? 'Top of the tree' : place === 2 ? 'Second place' : 'Third place'}</div></div>
      <div class="pts">${esc(p.score)}</div>
      ${adjust && p.k ? `<div class="adj"><button data-adj="${esc(p.k)}" data-n="-1" aria-label="Take a point from ${esc(p.name)}">−</button><button data-adj="${esc(p.k)}" data-n="1" aria-label="Give ${esc(p.name)} a point">+</button></div>` : ''}
    </div>`;
  }).join('') + '</div>';
}

function hostRender(){
  if (!H) return;
  const q = getQ(H); const round = ROUNDS[H.r] || {};
  const joinUrl = location.origin + location.pathname + '?room=' + H.code;
  const top = `<div class="top"><span>Room <b style="color:var(--gold)">${esc(H.code)}</b></span><span>${H.phase === 'lobby' ? '' : H.miracle ? 'Christmas miracle' : 'Round ' + (H.r + 1) + ' of ' + ROUNDS.length}</span><button class="ghost small" id="menu" style="min-height:40px;padding:4px 12px">Menu</button></div>`;
  let body = '';
  if (H.phase === 'lobby'){
    let qr = '';
    try { const g = qrcode(0, 'M'); g.addData(joinUrl); g.make(); qr = `<div class="qr"><img alt="QR code to join" src="${g.createDataURL(8, 2)}"></div>`; } catch(e){}
    body = `<div class="stack center">
      <h2>Join the quiz</h2>
      ${qr}
      <p class="muted">Scan with the phone camera, or open<br><b>${esc(location.host + location.pathname)}</b><br>and enter the code</p>
      <div class="code">${esc(H.code)}</div>
    </div>
    <div class="card dark stack"><b>Who's here</b><div class="chips">${chipsHTML(null)}</div></div>
    <div class="footer"><button class="primary" id="next" ${Object.keys(H.players).length ? '' : 'disabled'}>Start the quiz</button>
    <p class="muted small center">${totalQs()} questions in ${ROUNDS.length} rounds.</p></div>`;
  } else if (H.phase === 'intro'){
    body = `<div class="stack center pad"><p class="big muted">Round ${H.r + 1}</p><h1>${esc(round.title)}</h1><p class="big">${esc(round.intro || '')}</p></div>
      <div class="footer"><button class="primary" id="next">Show question 1</button></div>`;
  } else if (q && (H.phase === 'question' || H.phase === 'locked' || H.phase === 'reveal')){
    const ans = H.answers[q.key] || {}; const reveal = H.phase === 'reveal';
    const pickers = i => Object.keys(ans).filter(k => ans[k] === i).map(k => esc(H.players[k] ? H.players[k].name : k)).join(', ');
    const n = H.miracle ? '' : `Question ${H.qi + 1} of ${round.questions.length}`;
    body = `<div class="stack">
      ${H.miracle ? `<h2 style="color:var(--gold)">A Christmas miracle!</h2><p>Double points for ${esc(H.behind.map(k => H.players[k] ? H.players[k].name : k).join(' and '))}.</p>` : `<p class="muted">${n}</p>`}
      <p class="qtext">${esc(q.q)}</p>
      ${q.said ? `<p class="said">“${esc(q.said)}”</p>` : ''}
      ${q.image ? `<img class="pic" src="${esc(q.image)}" alt="">` : ''}
      ${q.imageNote && !reveal ? `<p class="note">Picture to use: ${esc(q.imageNote)}</p>` : ''}
      <div class="stack">${q.options.map((o,i) => `<div class="opt c${i} ${reveal ? (q.right.indexOf(i) >= 0 ? 'right' : 'wrong') : ''}">${SHAPES[i].replace('<svg','<svg width="24" height="24"')}<span>${esc(o)}</span>${reveal || H.phase === 'locked' ? `<span class="pickers">${pickers(i)}</span>` : ''}</div>`).join('')}</div>
      ${reveal && q.type === 'closest' ? `<p class="big">The answer: <span style="color:var(--gold)">${esc(q.value)}</span></p>` : ''}
      ${reveal && q.note ? `<p class="note">${esc(q.note)}</p>` : ''}
      ${reveal ? `<p><b>Points:</b> ${Object.keys(H.awarded[q.key] || {}).map(k => esc((H.players[k] || {name:k}).name) + ' +' + H.awarded[q.key][k]).join(', ') || 'nobody this time'}</p>` : ''}
      ${!reveal ? `<div class="card dark stack"><b>${Object.keys(ans).length} of ${Object.keys(H.players).length} answered</b><div class="chips">${chipsHTML(q)}</div></div>` : ''}
    </div>
    <div class="footer"><button class="primary" id="next">${H.phase === 'question' ? 'Lock answers' : H.phase === 'locked' ? 'Reveal the answer' : H.miracle ? 'Final scores' : H.qi + 1 < round.questions.length ? 'Next question' : 'Show the scores'}</button></div>`;
  } else if (H.phase === 'scores' || H.phase === 'final'){
    const fin = H.phase === 'final'; const lastRound = H.r + 1 >= ROUNDS.length;
    body = `<div class="stack center"><h1>${fin ? 'Final scores' : 'After round ' + (H.r + 1)}</h1></div>
      ${boardHTML(ranking(), true)}
      <p class="muted small center">Use − and + to fix a score by hand.</p>
      <div class="footer">
        ${!fin ? `${lastRound && !H.resumePhase && !H.miracleDone && MIRACLE ? '<button class="gold" id="miracle">Play the Christmas miracle (double points for whoever is behind)</button>' : ''}<button class="primary" id="next">${H.resumePhase ? 'Back to the quiz' : lastRound ? 'Final scores' : 'Start round ' + (H.r + 2)}</button>` : ''}
        ${fin && !H.miracleDone && MIRACLE ? '<button class="gold" id="miracle">Play the Christmas miracle (double points for whoever is behind)</button>' : ''}
        ${fin ? '<p class="big center" style="color:var(--gold)">Merry Christmas!</p>' : ''}
      </div>`;
  }
  app.innerHTML = top + body + `<div id="menuBox" hidden class="card stack">
      <b>Quiz master menu</b>
      <button id="mScores">Show scores on every phone</button>
      <button id="mLobby">Back to the join screen (keeps scores)</button>
      <button id="mHome">Leave this game</button>
      <button class="gold" id="mClose">Close menu</button></div>`;
  const $ = id => document.getElementById(id);
  if ($('next')) $('next').onclick = next;
  if ($('miracle')) $('miracle').onclick = startMiracle;
  $('menu').onclick = () => { $('menuBox').hidden = false; $('menuBox').scrollIntoView({ behavior: 'smooth' }); };
  $('mClose').onclick = () => { $('menuBox').hidden = true; };
  $('mScores').onclick = () => { if (H.phase !== 'scores' && H.phase !== 'final' && H.phase !== 'lobby') { H.resumePhase = H.phase; go('scores'); } else $('menuBox').hidden = true; };
  $('mLobby').onclick = () => go('lobby');
  $('mHome').onclick = () => { try { hostPeer.destroy(); } catch(e){} hostPeer = null; H = null; history.replaceState(null, '', location.pathname); hostHome(); };
  app.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => {
    const k = b.dataset.adj; H.adjust[k] = (H.adjust[k] || 0) + Number(b.dataset.n); hostSave(); hostRender(); broadcast();
  });
}

/* =================================================================
   PLAYER
   ================================================================= */
let P = { code: '', name: '', peer: null, conn: null, view: null, retry: null };

function playerStart(code){
  P.code = code;
  if (!code) return askCode();
  const me = store.get('xq-me-' + code);
  if (me && me.name){ P.name = me.name; return connect(); }
  askWho();
}
function askCode(msg){
  app.innerHTML = `<div class="stack center pad">
    <h1>Join the quiz</h1>
    <p class="big">Type the 4 numbers on the quiz master's phone</p>
    ${msg ? `<p class="card">${esc(msg)}</p>` : ''}
    <input id="code" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Room code">
    <button class="primary" id="go">Join</button></div>`;
  const inp = document.getElementById('code'); inp.focus();
  const go = () => { const c = inp.value.replace(/\D/g, ''); if (c.length === 4){ history.replaceState(null, '', '?room=' + c); playerStart(c); } };
  document.getElementById('go').onclick = go;
  inp.oninput = () => { if (inp.value.replace(/\D/g,'').length === 4) go(); };
}
function askWho(){
  app.innerHTML = `<div class="stack center">
    <h1>Who are you?</h1>
    <p class="big">Tap your picture</p>
    <div class="who">${FAMILY.map((p,i) => `<button data-i="${i}"><img class="portrait" src="${esc(p.portrait || portraitFor(p.name))}" alt="">${esc(p.name)}</button>`).join('')}${S.guestPortrait ? `<button id="other"><img class="portrait" src="${esc(S.guestPortrait)}" alt="">Someone else</button>` : ''}</div>
    ${S.guestPortrait ? '' : '<button class="ghost" id="other">Someone else</button>'}</div>`;
  app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => pick(FAMILY[Number(b.dataset.i)].name));
  document.getElementById('other').onclick = () => {
    app.innerHTML = `<div class="stack center pad"><h1>Your name</h1><input id="nm" maxlength="20" autocomplete="off" aria-label="Your name"><button class="primary" id="ok">Join</button><button class="ghost" id="back">Back</button></div>`;
    document.getElementById('nm').focus();
    document.getElementById('ok').onclick = () => { const v = document.getElementById('nm').value.trim(); if (v) pick(v); };
    document.getElementById('back').onclick = askWho;
  };
}
function pick(name){ P.name = name; store.set('xq-me-' + P.code, { name }); keepAwake(); connect(); }

function connect(){
  clearTimeout(P.retry);
  if (!P.view) playerWait('Joining...', 'Room ' + P.code);
  try { if (P.conn) P.conn.close(); } catch(e){}
  const open = () => {
    const c = P.peer.connect(PREFIX + P.code, { reliable: true });
    P.conn = c;
    const timer = setTimeout(() => { if (!c.open) retry(); }, 8000);
    c.on('open', () => { clearTimeout(timer); showBanner(''); c.send({ t: 'hello', name: P.name }); });
    c.on('data', d => { if (d && d.t === 'view'){ P.view = d.v; playerRender(); } });
    c.on('close', () => { if (P.conn === c) retry(); });
    c.on('error', () => { if (P.conn === c) retry(); });
  };
  if (P.peer && !P.peer.destroyed && P.peer.open) return open();
  try { if (P.peer) P.peer.destroy(); } catch(e){}
  P.peer = new Peer(Object.assign({ debug: 0 }, window.__PEER_OPTS || {}));
  P.peer.on('open', open);
  P.peer.on('error', e => {
    if (e.type === 'peer-unavailable'){
      if (!P.view) { playerWait('Waiting for the quiz master', 'Room ' + P.code + ' is not open yet. Hang on...'); }
    }
    retry();
  });
  P.peer.on('disconnected', () => { try { P.peer.reconnect(); } catch(e){} });
}
function retry(){
  if (P.view) showBanner('Reconnecting...');
  clearTimeout(P.retry); P.retry = setTimeout(connect, 2500);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && P.code && P.name && !(P.conn && P.conn.open)) connect();
});

function playerWait(msg, sub){
  app.innerHTML = `<div class="status wait"><p class="huge">${esc(msg)}</p>${sub ? `<p class="big muted">${esc(sub)}</p>` : ''}</div>`;
}
function playerRender(){
  const v = P.view; if (!v) return;
  const foot = `<p class="muted small center">${esc(v.name)} · room ${esc(P.code)} · <a href="#" id="notme" style="color:inherit">not ${esc(v.name)}?</a></p>`;
  const bindNotMe = () => { const a = document.getElementById('notme'); if (a) a.onclick = e => { e.preventDefault(); store.del('xq-me-' + P.code); P.view = null; try { P.conn.close(); } catch(_){} P.conn = null; askWho(); }; };
  if (v.board){
    let place = 0, last = null;
    app.innerHTML = `<h1 class="center">${esc(v.msg)}</h1><div class="board">${v.board.map((p,i) => { if (p.score !== last){ place = i + 1; last = p.score; } return `<div class="place ${place === 1 ? 'first' : ''}"><img class="portrait" src="${esc(portraitFor(p.name))}" alt=""><div class="nm">${esc(p.name)}</div><div class="pts">${esc(p.score)}</div></div>`; }).join('')}</div>${foot}`;
    return bindNotMe();
  }
  if (v.phase === 'question'){
    app.innerHTML = `<div class="status now"><p class="big">Answer now</p></div>
      ${v.q ? `<p class="qtext">${esc(v.q)}</p>` : ''}
      ${v.said ? `<p class="said${v.said.length > 70 ? ' long' : ''}">“${esc(v.said)}”</p>` : ''}
      ${v.image ? `<img class="pic" src="${esc(v.image)}" alt="">` : ''}
      <div class="answers${v.said && v.said.length > 70 ? ' tight' : ''}">${v.options.map((o,i) => `<button class="ans c${i} ${v.mine === i ? 'chosen' : v.mine != null ? 'dim' : ''}" data-i="${i}">${SHAPES[i]}<span>${esc(o)}</span></button>`).join('')}</div>
      ${v.mine != null ? '<p class="big center">Got it! Tap another to change.</p>' : ''}${foot}`;
    app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i); v.mine = i; playerRender();
      try { P.conn.send({ t: 'answer', key: v.key, choice: i }); } catch(e){ retry(); }
    });
    return bindNotMe();
  }
  if (v.phase === 'locked'){
    app.innerHTML = `<div class="status wait"><p class="huge">Wait</p><p class="big">${v.mine != null ? 'Your answer:' : 'No answer this time'}</p>${v.mine != null ? `<div class="ans c${v.mine}" style="flex:none">${SHAPES[v.mine]}<span>${esc(v.options[v.mine])}</span></div>` : ''}</div>${foot}`;
    return bindNotMe();
  }
  if (v.phase === 'reveal'){
    const ok = v.pts > 0;
    const rightTxt = (v.right || []).map(i => v.options[i]).join(' or ');
    app.innerHTML = `<div class="status ${ok ? 'good' : 'bad'}">
      <p class="huge">${ok ? 'Well done!' : 'Not this time'}</p>
      ${ok ? `<p class="big">+${esc(v.pts)} point${v.pts === 1 ? '' : 's'}</p>` : ''}
      ${v.value != null ? `<p class="big">The answer was ${esc(v.value)}</p><p class="big">Closest: ${esc(rightTxt)}</p>` : `<p class="big">The answer was</p><p class="huge" style="font-size:clamp(32px,10vw,56px)">${esc(rightTxt)}</p>`}
    </div>${foot}`;
    return bindNotMe();
  }
  playerWait(v.phase === 'lobby' ? v.msg : 'Wait', v.phase === 'lobby' ? v.sub : (v.msg + (v.sub ? '. ' + v.sub : '')));
  app.insertAdjacentHTML('beforeend', foot); bindNotMe();
}

/* ---------- Start ---------- */
const room = new URLSearchParams(location.search).get('room');
if (typeof Peer === 'undefined'){ app.innerHTML = '<p class="big center pad">The quiz could not load. Check the internet connection and refresh.</p>'; }
else if (room && /^\d{4}$/.test(room)) playerStart(room);
else if (location.hash === '#play') playerStart('');
else hostHome();
})();
