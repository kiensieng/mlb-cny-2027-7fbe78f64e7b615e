/* ============================================================
   THE GUIDE (the green door): tap a path, get Call, Say, Bring, Send.
   ============================================================ */
const state = {path:[], sex:store.get('sex', 0), sayN:0, bringN:0};

/* A worked example plays in the path bar until the visitor taps a tile, so they see that steps chain together. */
const DEMOS = [[1,2,7],[0,4],[1,1]];   /* Mum's elder brother's wife · Dad's elder sister · Mum's Mum */
let demoTimer = null, demoN = 0;
function stopDemo(){ clearTimeout(demoTimer); demoTimer = null; $$('.key.nudge').forEach(k => k.classList.remove('nudge')); }
function playDemo(){
  stopDemo();
  const steps = keysOf(DEMOS[demoN % DEMOS.length]), el = $('#path'), btns = $$('#keys .rel');
  const draw = n => {
    if(state.path.length || !$('#sheet').classList.contains('up')) return;
    const shown = steps.slice(0, n);
    let h = '<span class="me">Me</span><span class="arrow">›</span>';
    if(!n) h += '<span class="ghost">tap a tile below</span>';
    else h += shown.map((k,i) => '<span class="tok demo"' + (i === n-1 ? '' : ' style="animation:none"') + '>' + (k.sh || k.en) + '</span>').join('<span class="arrow">›</span>');
    if(n === steps.length){ const r = lookup(steps, state.sex).fwd; if(r.length) h += '<span class="arrow">=</span><span class="eq">' + r[0] + (gloss(r[0]) ? '<small>' + gloss(r[0]).split(',')[0] + '</small>' : '') + '</span>'; }
    el.classList.toggle('eg', n > 0); el.style.zoom = ''; el.innerHTML = h;
    if(el.scrollWidth > el.clientWidth) el.style.zoom = el.clientWidth / el.scrollWidth;   /* very narrow phones: shrink to stay on one line */
    if(n){ const b = btns[KEYS.indexOf(steps[n-1])]; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
    if(still() && n < steps.length){ draw(steps.length); return; }
    if(n < steps.length) demoTimer = setTimeout(() => draw(n + 1), n ? 950 : 1300);
    else if(!still()) demoTimer = setTimeout(() => { demoN++; draw(0); }, 2600);
  };
  draw(0);
}
function prune(){ const p = []; for(const k of state.path){ if(!allowed(k, p)) break; p.push(k); } state.path = p; }
function render(pop){
  prune();
  const el = $('#path');
  if(state.path.length){
    stopDemo(); el.classList.remove('eg'); el.style.zoom = '';
    el.innerHTML = '<span class="me">Me</span><span class="arrow">›</span>' + state.path.map((k,i) => '<span class="tok">' + (i === state.path.length-1 ? k.en : k.poss) + '</span>').join('<span class="arrow">›</span>');
    if(el.scrollHeight > 96){ el.style.zoom = .86; }
  }else if($('#sheet').classList.contains('up')) playDemo();
  else el.classList.remove('eg'), el.style.zoom = '', el.innerHTML = '<span class="me">Me</span><span class="arrow">›</span><span class="ghost">tap a tile below</span>';
  $('#again').disabled = $('#undo2').disabled = !state.path.length;
  $$('#keys .rel').forEach((b,i) => b.disabled = state.path.length >= 5 || !allowed(KEYS[i], state.path));
  answer(pop);
}
/* the greetings on offer for this person: their band, then the Year of the Goat lines */
/* who this is, for the wish: grandparents, your own or your spouse's parents, uncles and aunties, a husband or wife, your own generation, the young ones */
const sayGroup = p => { const g = genOf(p), last = p[p.length - 1].en, up = k => k.gen === 1, wed = k => k.en === 'Husband' || k.en === 'Wife';
  return g >= 2 ? 'grand' : g === 1 ? ((p.length === 1 && up(p[0])) || (p.length === 2 && wed(p[0]) && up(p[1])) ? 'parent' : 'uncle') : g < 0 ? 'child' : wed({en:last}) && p.length === 1 ? 'partner' : 'sibling'; };
const sayList = () => SAY[sayGroup(state.path)].concat(SAY.goat[state.path.length % 2]);
function drawSay(fwd){
  const list = sayList(), s = list[state.sayN % list.length], who = fwd[0] && fwd[0] !== '问一问' ? fwd[0] + '，' : '';
  $('#say').textContent = s.cn; $('#saypy').textContent = s.py; $('#sayen').textContent = s.en;
  const junior = bandOf(state.path) === 'junior';   /* nobody greets a child by title: use their name */
  $('#sayfull').innerHTML = junior ? 'Their name first, then the wish: <b>' + s.cn + '！</b>' : who ? 'Title first, then the wish: <b>' + who + s.cn + '！</b>' : 'Say <b>' + SAY.first.cn + '</b> first, then this.';
  $('#sayhear').style.display = canSpeak ? '' : 'none';
  $('#sayhear').onclick = () => speak((junior ? '' : who) + s.cn);
}
function drawBring(){
  const list = BRING[bandOf(state.path)], g = GIFTS[list[state.bringN % list.length]];
  $('#bringimg').src = 'assets/gifts/' + g.img + '.jpg'; $('#bringimg').alt = g.name;
  $('#bring').textContent = g.name; $('#bring').href = $('#bringgo').href = STORE + g.url;
  $('#bringwhy').textContent = g.fact + ' ' + g.why;
}
let last = {fwd:[], rev:[]};
function answer(pop){
  const box = $('#answer'), guest = $('#guest');
  if(!state.path.length){ box.classList.remove('on'); guest.classList.remove('in'); return; }
  const face = 'assets/people/' + portraitOf(state.path) + '.webp';
  if(!guest.src.endsWith(face) || !guest.classList.contains('in')){ guest.classList.remove('in'); guest.src = face; void guest.offsetWidth; guest.classList.add('in'); }
  const {fwd, rev} = lookup(state.path, state.sex); last = {fwd, rev};
  box.classList.add('on');
  const t = $('#title');
  if(!fwd.length){
    t.textContent = '问一问'; t.classList.remove('long'); $('#py').textContent = 'wèn yī wèn'; $('#en').textContent = 'Ask';
    $('#alt').textContent = "There's no one standard title for this relative. Ask the family what they use.";
  }else{
    const main = fwd.slice(0,2), d = main.length === 1 ? dialectOf(main[0]) : null;
    t.textContent = main.join(' · '); t.classList.toggle('long', t.textContent.length > 4);
    $('#py').textContent = main.map(pinyin).filter(Boolean).join(' · '); $('#en').textContent = glosses(main, state.path);
    $('#alt').innerHTML = main.length > 1 ? 'The first if they are older than you, the second if younger.'
      : d ? '<span class="dia">At home: <b>' + d.hk + '</b> Hokkien · <b>' + d.tc + '</b> Teochew · <b>' + d.ct + '</b> Cantonese</span>'
      : (fwd.length > 2 ? 'Also heard: ' + fwd.slice(1,4).join(', ') : '');
  }
  $('#rev').textContent = rev.length ? rev.slice(0,2).join(' · ') : '问一问'; $('#reven').textContent = rev.length ? uniq(rev.slice(0,2).map(gloss).filter(Boolean)).join(' · ') : 'Ask';
  $('#revpy').textContent = rev.length ? rev.slice(0,2).map(pinyin).filter(Boolean).join(' · ') : 'wèn yī wèn';
  drawSay(fwd); drawBring();
  $('#sendp').innerHTML = fwd.length ? 'Settle it for everyone: <b>' + chainEn(state.path).replace(/^Your /, 'my ') + '</b> is <b>' + fwd.slice(0,2).join(' or ') + '</b>.' : 'Send the guide to the family and let them settle it.';
  $('#savecard').style.display = fwd.length ? '' : 'none';
  $('#hear').style.display = canSpeak && fwd.length ? 'inline-block' : 'none';
  $('#hear').onclick = () => speak(fwd[0]);
  if(pop){ const p = $('#plaque'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
  fitPane();
}
/* the red panel has a fixed height: if a pane's words run past it (a long title with dialect names), shrink that pane to fit, so the last line is never cut off */
function fitPane(){
  const pl = $('#plaque'), pane = $$('#plaque .pane').find(e => !e.hidden); if(!pane) return;
  pane.style.zoom = ''; const room = pl.getBoundingClientRect().bottom - 14 - pane.getBoundingClientRect().top, need = pane.scrollHeight;
  if(need > room && room > 0) pane.style.zoom = Math.max(.72, room / need);
}

function setTab(n){ $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === n)); ['call','say','bring','send'].forEach(k => $('#p-' + k).hidden = k !== n); fitPane(); }
function initGuide(){
  const keys = $('#keys');
  KEYS.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'key rel ' + k.cls; b.style.order = [1,2,5,6,7,8,3,4,9,10][i]; b.innerHTML = '<b>' + k.cn + '</b><span>' + k.en + '</span>';
    b.onclick = () => { state.path.push(k); state.sayN = state.bringN = 0; render(true); clack(); if(lookup(state.path, state.sex).fwd.length) setTimeout(chime, 90); setTab('call'); }; keys.appendChild(b); });
  /* undo and clear live on the keypad, where the thumb already is */
  [['undo2','←','Undo', () => { state.path.pop(); render(true); clack(); }],['again','↺','Clear', () => { state.path = []; render(); clack(); }]].forEach(([id,sym,lab,fn],i) => {
    const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'key util'; b.style.order = 11 + i; b.innerHTML = '<b>' + sym + '</b><span>' + lab + '</span>'; b.onclick = fn; keys.appendChild(b); });
  $$('.tabs button').forEach(b => b.onclick = () => { setTab(b.dataset.tab); pip(600); });
  $('#plaque').insertAdjacentHTML('afterbegin', '<i class="sheen"></i>');
  const setSex = s => { state.sex = s; store.set('sex', s); $('#me-f').setAttribute('aria-pressed', s === 0); $('#me-m').setAttribute('aria-pressed', s === 1); };
  setSex(state.sex);
  [['#me-f',0],['#me-m',1]].forEach(([id,s]) => $(id).onclick = () => { setSex(s); render(); const r = $('.rv'); r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); });
  $('#saynext').onclick = () => { state.sayN++; drawSay(last.fwd); pip(700); };
  $('#bringnext').onclick = () => { state.bringN++; drawBring(); pip(700); };
  $('#savecard').onclick = () => saveCard({title:last.fwd.slice(0,2).join(' · '), py:last.fwd.slice(0,2).map(pinyin).filter(Boolean).join(' · '), en:glosses(last.fwd.slice(0,2), state.path), chain:'Me › ' + chainShort(state.path), rev:last.rev.slice(0,2).join(' · '), portrait:portraitOf(state.path)});
  $('#sendlink').onclick = () => share({title:'拜年见面礼 The Visiting Guide', text: last.fwd.length ? chainEn(state.path).replace(/^Your /, 'My ') + ' is ' + last.fwd.slice(0,2).join(' or ') + '. Look up yours.' : 'What do we call everyone this Chinese New Year? This settles it.', url:SITE_URL + (state.path.length ? '#call=' + idxOf(state.path).join('') : '')});
  render();
}
