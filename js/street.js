/* ============================================================
   THE STREET: the opening, the row of doors, knocking, and moving between rooms.
   Loaded last: it starts everything.
   ============================================================ */
const ROOMS = window.ROOMS = window.ROOMS || {};
let cur = 0, busy = false;

function buildStreet(){
  const tr = $('#track');
  tr.innerHTML = HOUSES.map((h,i) => '<div class="house" data-i="' + i + '" style="--door:' + h.door + '">' + (h.room ? '<i class="inside" data-src="' + h.room + '"></i>' : '') + '<img src="' + h.img + '" alt="' + (i ? (h.alt || 'A Peranakan shophouse dressed for Chinese New Year, its door closed') : 'A family of three stands at the closed door of a green Peranakan shophouse hung with red lanterns; the little girl reaches up to knock') + '"' + (i ? ' loading="lazy"' : '') + '>' +
    (i ? '' : '<img class="open" id="open" src="assets/door-open.jpg" alt="The door is open. Grandma stands in the doorway with her arms wide as the little girl runs to her">') + '</div>').join('');
  $('#dots').innerHTML = HOUSES.map((h,i) => '<button role="tab" aria-label="' + h.en + '" data-i="' + i + '"></button>').join('');
  $$('#dots button').forEach(b => b.onclick = () => setHouse(+b.dataset.i, true));
  let t = null;
  tr.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const i = Math.round(tr.scrollLeft / tr.clientWidth); if(i !== cur) setHouse(i); }, 60); }, {passive:true});
  $('#prev').onclick = () => setHouse(cur - 1, true); $('#next').onclick = () => setHouse(cur + 1, true);
  setHouse(0);
}
function setHouse(i, scroll){
  i = Math.max(0, Math.min(HOUSES.length - 1, i)); const h = HOUSES[i], changed = i !== cur; cur = i;
  $('#h-cn').textContent = h.cn; $('#h-en').textContent = h.en; $('#h-line').textContent = h.line;
  $$('#dots button').forEach((b,n) => b.setAttribute('aria-selected', n === i));
  $('#prev').disabled = i === 0; $('#next').disabled = i === HOUSES.length - 1; $('#doorno').textContent = 'Door ' + (i + 1) + ' of ' + HOUSES.length;
  if(scroll){ const tr = $('#track'); tr.scrollTo({left: i * tr.clientWidth, behavior: still() ? 'auto' : 'smooth'}); }
  if(changed){ const p = $('.intro .bottom'); p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); pip(520 + i * 40); }
}

/* the green door: grandma opens it and the guide slides up */
function knockCall(){
  themeOff();
  $('#intro').classList.add('off'); $('#scene').classList.remove('knock'); void $('#scene').offsetWidth;
  if(!still()){ $('#scene').classList.add('knock'); [0,.18,.5,.68].forEach(knockSound); }
  setTimeout(() => { $('#open').classList.add('show'); doorOpen(); }, still() ? 0 : 1100);
  setTimeout(() => {
    /* slide the picture up so the open doorway sits in the strip above the guide, whatever the screen size */
    const sc = $('#scene').getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
    const imgH = Math.max(sc.height, sc.width / 0.5625), imgTop = sc.bottom - imgH - st.top;
    const need = $('.bar').offsetHeight + $('.scroll').scrollHeight + 6;   /* what the guide needs to show everything at once */
    const band = Math.max(78, Math.min(st.height - need, imgH * 0.3));
    $('#stage').style.setProperty('--lift', -(imgTop + imgH * 0.578) + 'px');
    $('#stage').style.setProperty('--sheet', (st.height - band) + 'px');
    $('#stage').style.setProperty('--band', band + 'px');
    $('#stage').classList.add('lift'); $('#sheet').classList.add('up'); render(true); busy = false; setHash('call'); navSync();
  }, still() ? 0 : 2500);
}
function leaveCall(){ themeOn(.22); stopDemo(); state.path = []; $('#guest').classList.remove('in'); $('#sheet').classList.remove('up'); $('#stage').classList.remove('lift'); $('#open').classList.remove('show'); $('#scene').classList.remove('knock'); $('#intro').classList.remove('off'); $('.scroll').scrollTop = 0; render(); setHash(''); paintChip(); navSync(); }

const entered = {};
/* the room pictures are fetched once the street is up, not before */
function lightRooms(){ $$('.inside[data-src]').forEach(e => { e.style.backgroundImage = 'url(' + e.dataset.src + ')'; e.removeAttribute('data-src'); }); }
/* every other door: knock, the picture pushes in through the doorway, and the room rises */
function knockRoom(h){
  themeOff();
  const house = $$('.house')[cur];
  if(still()){ openRoom(h.id); busy = false; return; }
  $('#scene').classList.remove('knock'); void $('#scene').offsetWidth; $('#scene').classList.add('knock'); [0,.18,.5,.68].forEach(knockSound);
  /* the first time through a door the room is held a beat longer, so it is seen; after that it is quicker */
  const seen = entered[h.id], hold = seen ? 650 : 1250; entered[h.id] = 1; lightRooms();
  setTimeout(() => { house.classList.add('enter'); $('#stage').classList.add('entering'); doorOpen(); }, 900);
  setTimeout(() => { openRoom(h.id); }, 1500 + hold);
  setTimeout(() => { house.classList.remove('enter'); $('#stage').classList.remove('entering'); $('#scene').classList.remove('knock'); busy = false; }, 2300 + hold);
}
function openRoom(id, arg){
  themeOff();
  $$('.room.on').forEach(r => r.classList.remove('on'));
  const r = $('#room-' + id); if(!r) return;
  r.classList.add('on'); r.scrollTop = 0; setHash(id); if(ROOMS[id] && ROOMS[id].open) ROOMS[id].open(arg); navSync();
  const i = HOUSES.findIndex(h => h.id === id); if(i >= 0 && i !== cur){ cur = -1; setHouse(i); $('#track').scrollLeft = i * $('#track').clientWidth; }
}
function closeRoom(){ const was = !!$('.room.on'); $$('.room.on').forEach(r => { r.classList.remove('on'); const id = r.id.slice(5); if(ROOMS[id] && ROOMS[id].close) ROOMS[id].close(); }); setHash(''); paintChip(); navSync(); if(was) themeOn(.22); }
/* go from anywhere to a door's content, used by links between rooms */
const atHome = () => !$('.room.on') && !$('#sheet').classList.contains('up');
/* THE WELCOME PAGE. Shown once the opening has played: the theme, a short story, and a card for every door.
   A card goes straight to its door; "Explore The Street" closes the page and leaves the visitor to wander. The All Doors button brings it back. */
function showWelcome(auto){
  const w = $('#welcome'); if(!w) return;
  if(auto && ($('.room.on') || $('#sheet').classList.contains('up') || $('#modal').classList.contains('open'))) return;     /* never over a room someone is already in */
  const wk = WEEK_GAME === 'any' ? null : gameOf(WEEK_GAME);
  w.innerHTML = `<div class="w-in">
    <div class="w-top"><div class="brand">Mdm Ling Bakery · Chinese New Year 2027</div><i class="theme">A Spring of Prosperity</i><h2>拜年见面礼</h2><p class="w-en">The Visiting Guide</p></div>
    <p class="w-story">Every New Year, the whole street opens its doors. The lanterns are up, the cookie tins are out, and somebody's grandmother is already at the gate. Then comes the part everyone forgets: what to call the uncle who has just walked in.</p>
    <p class="w-story">So we built a little neighbourhood for the visiting days. Seven doors, and behind each one is something for the family: the right title for every relative, games for the living room, a photo booth, what to say at lo hei and what to bring.</p>
    ${RN.state === 'over' ? '' : `<button class="w-draw" id="w-draw"><img src="assets/gifts/${GIVEAWAY.prize.img}.jpg" alt=""><span><small>${RN.state === 'soon' ? 'Weekly lucky draw · opens ' + RN.opensOn.replace(/, 12 noon$/, '') : RN.round.grand ? 'Grand draw · closes ' + GRAND.closesOn : GIVEAWAY.round + ' lucky draw'}</small><b>${RN.round.grand && GRAND.tba ? 'The grand prize' : esc(GIVEAWAY.prize.name)}</b><em>${RN.round.grand ? 'Every game and activity adds a chance to your ticket number.' : wk ? 'Play ' + wk.en + ' this week for your ticket number.' : 'Play any game this week for your ticket number.'}</em></span></button>`}
    <h3>Pick a door</h3>
    <div class="w-doors">${HOUSES.map((h, i) => `<button class="w-door" data-w="${h.id}"><i style="background-image:url(${h.img});background-position:${h.door || '50% 78%'}"></i><span><small>Door ${i + 1} · ${h.cn}</small><b>${h.en}</b>${h.line}</span></button>`).join('')}</div>
    </div><div class="w-foot"><button class="btn" id="w-walk">Explore The Street Myself</button></div>`;
  w.hidden = false; requestAnimationFrame(() => w.classList.add('on')); w.firstElementChild.scrollTop = 0;
  const shut = () => { w.classList.remove('on'); setTimeout(() => { w.hidden = true; }, 350); };
  $('#w-walk').onclick = () => { audio(); pip(620); shut(); };
  const d = $('#w-draw'); if(d) d.onclick = () => { audio(); shut(); openEntry({}); };
  $$('.w-door').forEach(b => b.onclick = () => { audio(); shut(); const id = b.dataset.w, i = HOUSES.findIndex(h => h.id === id); if(i >= 0){ cur = -1; setHouse(i); $('#track').scrollLeft = i * $('#track').clientWidth; } setTimeout(() => goTo(id), 120); });
}
function goTo(id, arg){ audio(); if(id === 'call'){ closeRoom(); setHouse(0, true); if(!$('#sheet').classList.contains('up')){ busy = true; knockCall(); } return; }
  if($('#sheet').classList.contains('up')) leaveCall(); openRoom(id, arg); }
/* The phone's Back button. One history step stands for "away from the street": Back closes a pop-up first, then the room,
   and only leaves the site from the street itself. */
let navMark = false, navSkip = false;
const navAway = () => !!($('.room.on') || $('#sheet').classList.contains('up') || $('#modal').classList.contains('open'));
function navSync(){
  const away = navAway();
  try{ if(away && !navMark){ history.pushState({mlb:1}, ''); navMark = true; }
       else if(!away && navMark){ navMark = false; navSkip = true; history.back(); } }catch(e){}
}
window.navSync = navSync;
window.addEventListener('popstate', () => {
  if(navSkip){ navSkip = false; return; }
  navMark = false;
  if($('#modal').classList.contains('open')) closeModal();
  else if($('.room.on')) closeRoom();
  else if($('#sheet').classList.contains('up')) leaveCall();
  navSync();
});
function setHash(h){ try{ history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); }catch(e){} }
/* the header every room shares */
function roomBar(cn, en, hero){ const h = HOUSES.find(x => x.cn === cn); return '<header class="rbar"><button class="nav" data-street>Home</button><div class="rname"><b>' + cn + '</b>' + en + '</div><span class="nav ghosted">Home</span></header>' + (hero && h ? '<div class="rhero' + (h.room ? ' in' : '') + '" style="background-image:url(' + (h.room || h.img) + ')' + (h.room ? ';background-position:' + h.at : '') + '"></div>' : '') + '<div class="tiles"></div>'; }
document.addEventListener('click', e => { if(e.target.closest('[data-street]')){ closeRoom(); pip(520); } const g = e.target.closest('[data-go]'); if(g){ goTo(g.dataset.go); } });

/* ---------- start ---------- */
(function(){
  /* the stage never scrolls: a focused box or a jump to a heading must not drag it out of place */
  $('#stage').addEventListener('scroll', e => { if(e.target === $('#stage')){ e.target.scrollTop = 0; e.target.scrollLeft = 0; } });
  buildStreet(); initGuide(); paintChip(); $('#menubtn').onclick = () => { audio(); pip(620); showWelcome(); }; $('#drawchip').onclick = () => { audio(); openEntry({}); };
  setTimeout(lightRooms, 2500);
  $('#knock').onclick = () => { if(busy) return; busy = true; audio(); const h = HOUSES[cur]; h.id === 'call' ? knockCall() : knockRoom(h); };
  $('#home').onclick = () => { leaveCall(); pip(520); };
  muted = store.get('muted', false); $('#mute').setAttribute('aria-pressed', muted);
  $('#mute').onclick = () => { muted = !muted; store.set('muted', muted); $('#mute').setAttribute('aria-pressed', muted); if(muted) themeOff(); else { audio(); pip(700); if(atHome()) themeOn(.3); } };
  /* the theme tries to start the moment the home page loads (20 Dec 2026). Most phones and browsers refuse sound until the visitor has touched the page,
     so when the try is refused it starts on the very first touch, key or click anywhere, whichever comes first */
  /* this listener stays for the whole visit (24 Dec 2026). It used to remove itself once the music had started, so after a switch to another app
     and back, when the phone had paused the sound, nothing ever woke it again. Now every touch brings the sound back, and at home the theme with it. */
  const wake = e => { if(muted) return; soundBack();
    if((e && e.target && e.target.closest && e.target.closest('#mute')) || !atHome()) return;
    if(!ac || !theme){ audio(); themeOn(themeWant || .3); } };
  ['pointerdown','touchend','click','keydown'].forEach(n => document.addEventListener(n, wake, {capture:true, passive:true}));
  if(!muted && !/^(fam=|play|shout|family|guests|bring|call|door|packer|wrong|games|photo|lohei|leap)/.test(location.hash.slice(1))){ audio(); themeOn(.3); }
  const st = $('#stage'), hash = location.hash.slice(1), deep = /^(fam=|play|shout|family|guests|bring|call|door|packer|wrong|games|photo|lohei|leap)/.test(hash);
  /* a shared link goes straight to its room, with no opening in the way */
  if(deep){ st.classList.add('ready');
    if(hash.startsWith('fam=')) openRoom('family', {shared: hash.slice(4)});
    else if(hash.startsWith('play')){ const m = hash.match(/beat=(\d+)/); openRoom('play', {beat: m ? +m[1] : 0}); }
    else if(hash.startsWith('call')){ const m = hash.match(/^call=(\d{1,5})$/); if(m){ state.path = keysOf(m[1].split('').map(Number)); } busy = true; knockCall(); }
    else if(hash.startsWith('photo')) openRoom('photo', {finish: hash.includes('finish')});
    else openRoom(hash);
    return; }
  if(still()){ st.classList.add('ready'); showWelcome(1); return; }
  /* the opening: blossoms first, then the branches part to show the family at the door */
  st.classList.add('pre'); const ts = []; const at = (f, ms) => ts.push(setTimeout(f, ms));
  at(() => st.classList.add('hello-on'), 300);
  at(() => st.classList.remove('hello-on'), 2400);
  at(() => { st.classList.add('unveil'); st.classList.remove('pre'); }, 2800);
  at(() => { st.classList.add('ready'); showWelcome(1); }, 5300);
  at(() => st.classList.remove('unveil'), 6200);
  /* a small nudge shows there is more street to the right */
  at(() => { if(cur === 0 && !$('#sheet').classList.contains('up') && !$('.room.on')){ const tr = $('#track'); tr.scrollTo({left: 84, behavior: 'smooth'}); setTimeout(() => { if(cur === 0) tr.scrollTo({left: 0, behavior: 'smooth'}); }, 650); } }, 7200);
  st.addEventListener('pointerdown', () => { if(st.classList.contains('ready')) return; ts.forEach(clearTimeout); st.classList.remove('pre','hello-on','unveil'); st.classList.add('ready'); showWelcome(1); }, {once:true});
})();
