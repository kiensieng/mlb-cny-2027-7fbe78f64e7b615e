/* ============================================================
   THE GAMES ROOM and three more games: At The Door, Packer For A Day, What's Wrong In This House.
   Door 2 on the street is always the week's ticket game (see DRAWS in data.js). Every game ends on the same
   red packet screen, and playing the game of the week earns that week's ticket: no high score needed.
   Words, greetings and the picture's hot spots live in data.js.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const R = id => $('#room-' + id), q = (id, s) => R(id).querySelector(s);
  const view = (id, v) => R(id).querySelectorAll('.view').forEach(e => e.hidden = !e.classList.contains(v));
  const rankOf = (list, n) => list.filter(k => n >= k.min).pop();

  /* the parts every game shares: a start screen and the red packet at the end */
  const startHTML = (g, art, kick, title, line) => `
    <div class="view g-start">
      ${art}
      <div class="p-copy"><span class="kick"><b>${g.cn}</b>${kick}</span><h2>${title}</h2><p>${line}</p></div>
      <div class="p-foot"><button class="btn g-go">Start</button><p class="best g-tick"></p><div class="g-links"><button class="link" data-go="games">More games</button></div></div>
    </div>`;
  const endHTML = () => `
    <div class="view g-end" hidden>
      <div class="pile"><div class="hb"><div class="hb-card"><b class="g-n">0</b><span class="g-unit"></span></div><div class="hb-front"><i class="hb-seal">福</i></div><div class="hb-flap"><i></i></div></div></div>
      <div class="rank"><b class="g-cn"></b><span class="g-en"></span></div>
      <p class="e-sum g-sum"></p>
      <div class="e-miss g-miss"></div>
      <div class="e-btns"><div class="e-two"><button class="btn g-again">Play Again</button><button class="btn line" data-go="games">Other Games</button></div><button class="btn jade g-enter">Enter The Draw</button></div>
    </div>`;
  function intro(id){ view(id, 'g-start'); q(id, '.g-tick').textContent = ticketLine(id); }
  function finish(id, o){
    view(id, 'g-end'); R(id).scrollTop = 0;
    const hb = q(id, '.hb'); hb.classList.remove('open'); void hb.offsetWidth;
    if(still()){ hb.classList.add('open'); fanfare(); } else { setTimeout(() => { hb.classList.add('open'); rustle(); }, 650); setTimeout(fanfare, 1050); }
    markPlayed(id); const inDraw = (window.drawState && drawState().ticket); if(window.syncTickets) syncTickets();
    const pe = q(id, '.g-enter'); pe.hidden = RN.state === 'over' && !inDraw; pe.textContent = inDraw ? 'See My Ticket' : RN.state === 'open' ? 'Enter The Lucky Draw' : "This Week's Draw";
    q(id, '.g-unit').textContent = o.unit; q(id, '.g-cn').textContent = o.cn; q(id, '.g-en').textContent = o.en; q(id, '.g-sum').textContent = o.sum; q(id, '.g-miss').innerHTML = o.list || '';
    let c = 0; const el = q(id, '.g-n'); el.textContent = '0'; const step = () => { if(c < o.n){ c++; el.textContent = c; setTimeout(step, Math.max(30, 420 / (o.n || 1))); } }; setTimeout(step, still() ? 0 : 1050);
  }
  function wire(id, start){ q(id, '.g-go').onclick = start; q(id, '.g-again').onclick = start; q(id, '.g-enter').onclick = () => openEntry({}); }

  /* ---------------- THE GAMES ROOM ---------------- */
  const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  ROOMS.games = { open(){
    const open = RN.state === 'open', lead = !open ? NUM[GAMES.length + 1] + ' games, here whenever you like.' : RN.round.grand ? 'Every game here adds one chance in the grand draw.' : WEEK_GAME === 'any' ? "Play any one of these this week. That is a chance in the lucky draw." : "This week's lucky draw game is " + gameOf(WEEK_GAME).en + '. The others are here for fun.';
    const list = GAMES.slice().sort((x, y) => (y.id === WEEK_GAME) - (x.id === WEEK_GAME));
    R('games').innerHTML = roomBar('玩一玩', 'The Games Room') + '<div class="gm"><p class="gm-lead">' + lead + '</p><div class="gm-list">' +
      list.map(g => '<button class="gm-card' + (open && WEEK_GAME === g.id ? ' wk' : '') + '" data-go="' + g.id + '"><b>' + (g.cn.length === 4 ? g.cn.slice(0, 2) + '<br>' + g.cn.slice(2) : g.cn) + '</b><span><strong>' + g.en + '</strong>' + g.line + '</span>' + (open && WEEK_GAME === g.id ? '<em>This week\'s ticket</em>' : g.trial ? '<em class="try">Trying out</em>' : '') + '</button>').join('') +
      '<button class="gm-card fam" data-go="shout"><b>大家玩</b><span><strong>Shout It Out</strong>For the whole family. One phone, the whole room. Just for fun.</span><em>With the family</em></button></div></div>';
  } };

  /* ---------------- AT THE DOOR ---------------- */
  (function(){
    const ID = 'door', G = gameOf(ID), ROUNDS_N = 6, GREET = {};
    [SAY.first].concat(SAY.elder, SAY.peer, SAY.junior, SAY.goat).forEach(g => GREET[g.cn] = g); Object.keys(GREET_EXTRA).forEach(k => GREET[k] = Object.assign({cn:k}, GREET_EXTRA[k]));
    let order = [], n = 0, score = 0, missed = [], locked = false;
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="lineup">' + ['kidF','elderM','midF','peerM','elderF','midM','peerF','kidM'].map((p,i) => '<img src="assets/people/' + p + '.webp" alt="" style="--i:' + i + '">').join('') + '</div>',
          'New Year Greetings', 'Six visitors, six greetings', 'A relative walks in. Pick the greeting that suits them. Get it right and a red packet is yours.') + `
        <div class="view dr-game" hidden>
          <div class="hud"><div class="dr-steps"></div><div class="pk"><i></i><b class="dr-n">0</b></div></div>
          <div class="doorway"><div class="arch"><span class="lan l1"></span><span class="lan l2"></span><img class="dr-who" alt=""><em class="plus dr-plus"></em><div class="dr-tag"><b></b><span></span><em></em></div></div><p class="dr-bub" aria-live="polite"></p></div>
          <div class="ask"><small class="dr-you"></small><b class="dr-q">Pick your greeting</b></div>
          <div class="dr-opts"></div>
          <div class="dr-react" hidden><p class="dr-say"></p><div class="dr-right"><small></small><b></b><span></span></div><button class="btn dr-next">Next Visitor</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); q(ID, '.dr-next').onclick = () => { n++; n >= order.length ? end() : next(); };
    }
    function start(){ audio(); order = shuffle(DOOR).slice(0, ROUNDS_N); n = 0; score = 0; missed = []; q(ID, '.dr-n').textContent = '0'; view(ID, 'dr-game'); next(); pip(660); }
    function next(){
      const v = order[n]; locked = false; q(ID, '.dr-game').classList.remove('done');
      q(ID, '.dr-steps').innerHTML = order.map((_, i) => '<i class="' + (i < n ? 'done' : i === n ? 'now' : '') + '"></i>').join('');
      q(ID, '.dr-you').textContent = v.name + ' is at the door'; const tag = q(ID, '.dr-tag'); tag.querySelector('b').textContent = v.cn; tag.querySelector('span').textContent = v.py; tag.querySelector('em').textContent = v.name.replace(/^Your /, ''); tag.classList.remove('in'); void tag.offsetWidth; tag.classList.add('in'); q(ID, '.dr-q').textContent = 'Pick your greeting';
      const img = q(ID, '.dr-who'); img.className = 'dr-who'; img.src = 'assets/people/' + v.who + '.webp'; void img.offsetWidth; img.classList.add('in');
      q(ID, '.dr-bub').className = 'dr-bub'; q(ID, '.dr-react').hidden = true; const box = q(ID, '.dr-opts'); box.hidden = false; box.innerHTML = '';
      shuffle(v.opts).forEach(o => { const g = GREET[o.g], b = document.createElement('button'); b.className = 'gopt';
        b.innerHTML = '<b>' + o.g + '</b><span>' + g.py + '</span><em>' + (GREET_SHORT[o.g] || '') + '</em>'; b.onclick = () => pick(o, v); box.appendChild(b); });
    }
    function pick(o, v){
      if(locked) return; locked = true; const img = q(ID, '.dr-who'), right = v.opts.find(x => x.ok), g = GREET[right.g];
      if(o.ok){ score++; coin(); img.classList.add('glad'); const p = q(ID, '.dr-plus'); p.textContent = '+1'; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
        const k = q(ID, '.pk'); k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); q(ID, '.dr-n').textContent = score; }
      else { buzz(); img.classList.add('odd'); missed.push(v); }
      q(ID, '.dr-q').textContent = o.ok ? 'A red packet for you' : 'No red packet this time';
      const bub = q(ID, '.dr-bub'); bub.textContent = o.re || ''; bub.className = 'dr-bub ' + (o.ok ? 'ok' : 'no'); void bub.offsetWidth; if(o.re) bub.classList.add('in'); q(ID, '.dr-say').textContent = o.say; q(ID, '.dr-say').className = 'dr-say ' + (o.ok ? 'ok' : 'no');
      q(ID, '.dr-right small').textContent = o.ok ? 'You said' : 'Say this next time';
      q(ID, '.dr-right b').textContent = right.g; q(ID, '.dr-right span').textContent = g.py + ' · ' + g.en;
      q(ID, '.dr-next').textContent = n + 1 >= order.length ? 'See My Red Packets' : 'Next Visitor';
      q(ID, '.dr-opts').hidden = true; q(ID, '.dr-react').hidden = false; q(ID, '.dr-game').classList.add('done');
    }
    function end(){
      const rank = rankOf(DOOR_RANKS, score);
      const list = missed.slice(0, 3).map(v => { const r = v.opts.find(x => x.ok), g = GREET[r.g]; return '<li><b>' + r.g + '</b><span>' + g.py + ' · for ' + esc(v.name.replace(/^Your /, 'your ')) + '</span></li>'; }).join('');
      finish(ID, {n: score, unit: score === 1 ? 'red packet' : 'red packets', cn: rank.cn, en: rank.en,
        sum: score === ROUNDS_N ? 'Six visitors, six red packets. Nobody left the door unhappy.' : score === 0 ? 'Six visitors, no red packets. They still love you.' : score + ' of ' + ROUNDS_N + ' greetings landed.',
        list: list ? '<small>Worth another look</small><ul>' + list + '</ul>' : ''});
    }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); intro(ID); }, close(){ locked = true; } };
  })();

  /* ---------------- PACKER FOR A DAY ---------------- */
  (function(){
    const ID = 'packer', G = gameOf(ID), SECONDS = 45, KEYS_ALL = Object.keys(PACK_NAMES);
    const FOR = ['Reunion dinner', 'Day one visits', 'The office', 'The in laws', 'The neighbours', "Grandma's house", 'The whole street', 'A very big family'];
    let t0 = 0, raf = 0, over = true, pay = 0, orders = 0, no = 0, want = [], got = [], began = 0, busy = false;
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="g-fan">' + ['turntable','ruby','cloudnine'].map((k,i) => '<img src="assets/gifts/' + k + '.jpg" alt="" style="--i:' + i + '">').join('') + '</div>',
          'One Shift', 'Forty five seconds on the packing line', 'An order slip comes in. Tap the right gifts off the shelf to pack it. Every order packed is money in your pay packet.') + `
        <div class="view pa-game" hidden>
          <div class="hud"><div class="fuse"><i class="pa-fuse"><s></s></i></div><div class="pa-pay"><small>Pay</small><b>$0</b></div></div>
          <div class="pa-slip"><div class="pa-head"><b class="pa-no"></b><span class="pa-for"></span></div><ul class="pa-lines"></ul><i class="pa-stamp">Packed</i></div>
          <p class="pa-note"></p>
          <div class="pa-shelf"></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start);
    }
    function start(){ audio(); pay = 0; orders = 0; no = 100 + Math.floor(Math.random() * 800); over = false; busy = false; q(ID, '.pa-pay b').textContent = '$0'; view(ID, 'pa-game'); order(); t0 = performance.now(); tick(); pip(660); }
    function tick(){ if(over) return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000)); const f = q(ID, '.pa-fuse'); f.style.width = (left * 100) + '%'; f.classList.toggle('hot', left < .2); if(left <= 0){ end(); return; } raf = requestAnimationFrame(tick); }
    function order(){
      busy = false; no++; const size = orders < 2 ? 2 : orders < 5 ? 3 : 4, pool = shuffle(KEYS_ALL); want = pool.slice(0, size); got = []; began = performance.now();
      q(ID, '.pa-slip').classList.remove('done'); q(ID, '.pa-no').textContent = 'Order ' + no; q(ID, '.pa-for').textContent = 'For: ' + FOR[(no + orders) % FOR.length];
      q(ID, '.pa-lines').innerHTML = want.map(k => '<li data-k="' + k + '"><i></i>' + PACK_NAMES[k] + '</li>').join(''); q(ID, '.pa-note').textContent = 'Tap each gift on the slip.';
      const shelf = q(ID, '.pa-shelf'); shelf.innerHTML = '';
      shuffle(want.concat(pool.slice(size, 6))).forEach(k => { const b = document.createElement('button'); b.className = 'pa-item'; b.innerHTML = '<img src="assets/gifts/' + k + '.jpg" alt=""><span>' + PACK_NAMES[k] + '</span>'; b.onclick = () => tap(b, k); shelf.appendChild(b); });
    }
    function tap(b, k){
      if(over || busy || b.classList.contains('gone')) return;
      if(want.includes(k)){
        got.push(k); b.classList.add('gone'); sfx('tile', .5) || pip(700); const li = q(ID, '.pa-lines li[data-k="' + k + '"]'); if(li) li.classList.add('ok');
        if(got.length === want.length){ busy = true; const quick = performance.now() - began < want.length * 1700, earn = want.length * 4 + (quick ? 3 : 0); pay += earn; orders++; coin();
          q(ID, '.pa-pay b').textContent = '$' + pay; q(ID, '.pa-slip').classList.add('done'); q(ID, '.pa-note').textContent = '+$' + earn + (quick ? ', with a bonus for speed.' : '.');
          setTimeout(() => { if(!over) order(); }, 650); }
      } else { buzz(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); pay = Math.max(0, pay - 2); q(ID, '.pa-pay b').textContent = '$' + pay; q(ID, '.pa-note').textContent = 'Not on this order. $2 off your pay.'; }
    }
    function end(){
      over = true; cancelAnimationFrame(raf); const rank = rankOf(PACK_RANKS, orders), best = store.get('best.packer', 0); if(pay > best) store.set('best.packer', pay);
      finish(ID, {n: orders, unit: orders === 1 ? 'order packed' : 'orders packed', cn: '$' + pay, en: rank.en,
        sum: orders === 0 ? 'The van left empty. Have another go.' : (pay > best && best ? 'Your best shift yet. ' : '') + 'Your pay packet for one shift. It is play money, sadly.'});
    }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); const b = store.get('best.packer', 0); if(b) q(ID, '.g-tick').textContent = 'Your best shift: $' + b + '. ' + ticketLine(ID); }, close(){ over = true; cancelAnimationFrame(raf); } };
  })();

  /* ---------------- WHAT'S WRONG IN THIS HOUSE ---------------- */
  (function(){
    const ID = 'wrong', G = gameOf(ID), SECONDS = 45;
    let t0 = 0, raf = 0, over = true, found = [];
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="g-thumb"><img class="sp-thumb" src="assets/rooms/wrong.jpg" alt=""></div>',
          'Spot The Six', 'Something is off in this house', 'The house is ready for New Year, but six things in each room should not be there. Tap each one before the time runs out. Six rooms, a new one every round.') + `
        <div class="view sp-game" hidden>
          <div class="hud"><div class="fuse"><i class="sp-fuse"><s></s></i></div><div class="sp-count"><b>0</b><span>of ${WRONG.length} found</span></div></div>
          <div class="sp-wrap"><div class="sp-pic"><img class="sp-img" src="assets/rooms/wrong.jpg" draggable="false" alt=""><div class="sp-pop" hidden><i></i><small></small><b></b><p></p><button type="button" class="btn sm">Keep Looking</button></div></div></div>
          <div class="sp-cap"><b></b><span></span></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); q(ID, '.g-again').textContent = 'Next Room';
      q(ID, '.e-btns').insertAdjacentHTML('beforeend', '<button class="link sp-home" data-street hidden>Back to the street</button>');
      q(ID, '.hud').insertAdjacentHTML('afterend', '<p class="sp-room"></p>');
      q(ID, '.sp-pop').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); shut(); });
      q(ID, '.sp-pic').addEventListener('pointerdown', e => { if(over || held) return; e.preventDefault(); const r = q(ID, '.sp-pic').getBoundingClientRect(); hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
      addEventListener('resize', fit);
    }
    /* the picture is as large as the space allows, and stays 3 by 4 so the hot spots line up */
    function fit(){ const v = q(ID, '.sp-game'); if(!v || v.hidden) return; const p = q(ID, '.sp-pic'), room = v.clientHeight - q(ID, '.sp-game .hud').offsetHeight - q(ID, '.sp-cap').offsetHeight - 50, width = Math.max(180, Math.min(q(ID, '.sp-wrap').clientWidth, room * .75)); p.style.width = width + 'px'; p.style.height = (width / .75) + 'px'; }
    function cap(t, d, cls){ const c = q(ID, '.sp-cap'); c.className = 'sp-cap ' + (cls || ''); c.querySelector('b').textContent = t; c.querySelector('span').textContent = d; }
    /* a different room every round: the next one in the list, remembered on the phone */
    const nextRoom = () => (store.get('wrong.room', -1) + 1) % WRONG_ROOMS.length;
    /* the reason card: the clock stops while it is up, so nobody is rushed past the reading */
    let held = 0, popT = 0;
    function pop(z){ const c = q(ID, '.sp-pop'), last = found.length === WRONG.length; held = performance.now(); cancelAnimationFrame(raf);
      c.querySelector('small').textContent = found.length + ' of ' + WRONG.length + ' found'; c.querySelector('b').textContent = z.t; c.querySelector('p').textContent = z.d; c.querySelector('button').textContent = last ? 'All Six Found' : 'Keep Looking';
      c.hidden = false; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); clearTimeout(popT); popT = setTimeout(shut, 6000); }
    function shut(){ const c = q(ID, '.sp-pop'); if(c.hidden) return; clearTimeout(popT); c.hidden = true; if(held){ t0 += performance.now() - held; held = 0; }
      if(found.length === WRONG.length){ over = true; end(); } else if(!over) tick(); }
    function start(){ audio(); held = 0; clearTimeout(popT); q(ID, '.sp-pop').hidden = true; const k = nextRoom(), rm = WRONG_ROOMS[k]; store.set('wrong.room', k); WRONG = rm.items; const im = q(ID, '.sp-img'); im.src = rm.img; im.alt = rm.alt; found = []; over = false; q(ID, '.sp-pic').querySelectorAll('.ring,.miss').forEach(e => e.remove()); q(ID, '.sp-count b').textContent = '0'; q(ID, '.sp-room').textContent = 'Room ' + (k + 1) + ' of ' + WRONG_ROOMS.length; view(ID, 'sp-game'); fit();
      cap('Tap what should not be here', 'There are six. A wrong tap costs two seconds.'); t0 = performance.now(); tick(); pip(660); }
    function tick(){ if(over) return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000)); const f = q(ID, '.sp-fuse'); f.style.width = (left * 100) + '%'; f.classList.toggle('hot', left < .2); if(left <= 0){ end(); return; } raf = requestAnimationFrame(tick); }
    function hit(x, y){
      const pic = q(ID, '.sp-pic'), z = WRONG.find(w => x >= w.box[0] && x <= w.box[2] && y >= w.box[1] && y <= w.box[3]);
      if(z){ if(found.includes(z.id)) return; found.push(z.id); coin();
        const r = document.createElement('i'); r.className = 'ring'; r.style.cssText = 'left:' + (z.box[0] * 100) + '%;top:' + (z.box[1] * 100) + '%;width:' + ((z.box[2] - z.box[0]) * 100) + '%;height:' + ((z.box[3] - z.box[1]) * 100) + '%'; pic.appendChild(r);
        const cb = q(ID, '.sp-count b'); cb.textContent = found.length; cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); cap('Tap what should not be here', (WRONG.length - found.length) + ' left to find.'); pop(z); }
      else { buzz(); t0 -= 2000; const m = document.createElement('i'); m.className = 'miss'; m.style.cssText = 'left:' + (x * 100) + '%;top:' + (y * 100) + '%'; pic.appendChild(m); setTimeout(() => m.remove(), 700); cap('That belongs here', 'Keep looking. Two seconds gone.', 'no'); }
    }
    function end(){
      over = true; cancelAnimationFrame(raf); clearTimeout(popT); q(ID, '.sp-pop').hidden = true; held = 0;
      const seen = store.get('wrong.seen', []), k = store.get('wrong.room', 0); if(!seen.includes(k)) seen.push(k); const lap = seen.length >= WRONG_ROOMS.length; store.set('wrong.seen', lap ? [] : seen);
      const n = found.length, rank = rankOf(WRONG_RANKS, n), left = WRONG.filter(w => !found.includes(w.id));
      finish(ID, {n, unit: 'found', cn: rank.cn, en: rank.en,
        sum: lap ? "That was the last of the six rooms. You've been through every house on the street. Go round again, try another game, or head back to the street." : n === WRONG.length ? 'All six. This house is ready for visitors.' : n === 0 ? 'Nothing found. The room looked fine to you.' : n + ' of ' + WRONG.length + ' found before the time ran out.',
        list: left.length ? '<small>What you missed</small><ul class="sp-list">' + left.slice(0, 1).map(w => '<li><b>' + w.t + '</b><span>' + w.d + '</span></li>').join('') + '</ul>' + (left.length > 1 ? '<p class="sp-more">And ' + (left.length - 1) + ' more. Play again to find ' + (left.length === 2 ? 'it' : 'them') + '.</p>' : '') : ''});
      if(lap){ q(ID, '.g-cn').textContent = '六间全过'; q(ID, '.g-en').textContent = 'All Six Rooms Cleared'; }
      q(ID, '.g-again').textContent = lap ? 'Start Again' : 'Next Room'; q(ID, '.sp-home').hidden = !lap;
    }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); q(ID, '.sp-thumb').src = WRONG_ROOMS[nextRoom()].img; WRONG_ROOMS.forEach(r => { new Image().src = r.img; }); }, close(){ over = true; cancelAnimationFrame(raf); } };
  })();
  /* ================= THE GOAT GAME (Dec 2026). Up The Mountain and Over The Ridge were tried beside it and dropped; Kien kept this one. =================
     Shared helpers first. The goat, obstacles and meadow are drawings in assets/goat and assets/leap. */
  const GP = {}, gpic = n => { if(!GP[n]){ GP[n] = new Image(); GP[n].src = 'assets/goat/' + n + '.webp'; } return GP[n]; }, okIm = im => im.complete && im.naturalWidth;
  function fitCanvas(cv){ const r = cv.parentNode.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d)); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, r.width, r.height]; }
  function spr(g, n, x, y, w, flip, rot){ const im = gpic(n); if(!okIm(im)) return; const h = w * im.naturalHeight / im.naturalWidth; g.save(); g.translate(x, y - h / 2); if(flip) g.scale(-1, 1); if(rot) g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  /* the goat's voice (24 Dec 2026): a recorded bleat, never the same pitch twice in a row, and never more than one every 0.4 s so a run of jumps does not turn into a din.
     kind: 'jump' (two short bleats, taken in turn), 'kid' (a short one pitched up, for a goat joining), 'sad' (the long wavering one, for the end of a run).
     When the recordings have not loaded, the old code-made note plays instead. */
  let bleatN = 0, bleatAt = 0;
  function goatSay(kind, f){ if(!ac || muted) return;
    const now = ac.currentTime; if(kind === 'jump' && now - bleatAt < .4) return;
    const n = kind === 'sad' ? 'bleat3' : kind === 'kid' ? 'bleat1' : (bleatN++ % 2 ? 'bleat2' : 'bleat1');
    const rate = kind === 'sad' ? .88 : kind === 'kid' ? 1.3 : .94 + Math.random() * .16;
    if(sfx(n, kind === 'sad' ? .42 : kind === 'kid' ? .3 : .34, 0, rate)){ if(kind === 'jump') bleatAt = now; return; }
    if(kind === 'sad') bleat(196, .14); else if(kind === 'kid'){ bleat(880, .1); bleat(1047, .08, .14); } else bleat(f || 440, .12); }
  function bleat(f, vol, at){ if(!ac || muted) return; try{ const t = ac.currentTime + (at || 0), o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), gn = ac.createGain(), fl = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.07, t); o.frequency.linearRampToValueAtTime(f, t + .07); o.frequency.linearRampToValueAtTime(f * .93, t + .3);
    l.frequency.value = 12; lg.gain.value = f * .05; l.connect(lg).connect(o.frequency); fl.type = 'bandpass'; fl.frequency.value = 1150; fl.Q.value = 1.1;
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol || .12, t + .03); gn.gain.exponentialRampToValueAtTime(.001, t + .32);
    o.connect(fl).connect(gn).connect(ac.destination); o.start(t); l.start(t); o.stop(t + .35); l.stop(t + .35); }catch(e){} }
  const lerp3 = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
  function hills(g, W, H, base, shift, dark){ [[[196,226,222], .2, 90, .9, 70], [[160,206,196], .4, 70, 1.5, 34], [[118,178,160], .7, 48, 2.3, 0]].forEach((m, k) => { g.fillStyle = 'rgb(' + m[0].map(v => Math.round(v * dark)).join(',') + ')'; g.beginPath(); g.moveTo(0, base);
    for(let x = 0; x <= W + 12; x += 12) g.lineTo(x, base - m[4] - m[2] * (.5 + .3 * Math.sin((x + shift * m[1]) * .009 * m[3] + k * 2.1) + .2 * Math.sin((x + shift * m[1]) * .023 * m[3] + k))); g.lineTo(W, base); g.fill(); }); }

  /* ---------------- LUCKY GOAT RUN (first built as Bleat And Leap): one tap, one jump; the herd follows and sings ----------------
     Art: assets/leap (six gallop frames, obstacles, the meadow), cut by build_leap_assets.py. */
  (function(){
    const ID = 'leap', G = gameOf(ID), GRAV = 2300, NOTES = [392, 440, 523, 587, 659, 784, 659, 587, 523, 440, 392, 523];
    const RANKS = [{min:0, cn:'小羊', en:'Kid Goat'}, {min:150, cn:'跳跳羊', en:'Spring Goat'}, {min:400, cn:'领头羊', en:'Lead Goat'}, {min:800, cn:'喜气洋洋', en:'Joy All Round'}];
    /* w, h: what the goat has to clear. vw: how wide the drawing is shown. */
    const KIND = {fence:{w:52, h:38, vw:62}, bush:{w:42, h:38, vw:56}, gifts:{w:42, h:40, vw:54}, kumquat:{w:28, h:56, vw:44}, gate:{w:48, h:62, vw:58}, puddle:{w:76, h:0, vw:92},
      /* tall: one jump tops out near 113, so these need the second hop (Kien, 24 Dec 2026) */
      tins:{w:44, h:124, vw:70, tall:1}, post:{w:40, h:124, vw:70, tall:1}, crates:{w:52, h:121, vw:84, tall:1}};
    /* lucky pick-ups. gold: shine and run through anything. magnet: red packets fly to the goat. bang: clears the road ahead. */
    const ITEM = {ingot:{vw:34, say:'Golden goat. Nothing can stop you'}, mandarin:{vw:28, say:'Lucky orange. Red packets come to you'}, cracker:{vw:22, say:'Bang. The road is clear'}}, GOLD = 5, MAGNET = 8;
    const tintOf = new Map(), shiny = (im, hue) => { if(!okIm(im)) return im; let c = tintOf.get(im); if(!c){ c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; tintOf.set(im, c); }
      const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'hsla(' + hue + ',100%,64%,.4)'; x.fillRect(0, 0, c.width, c.height); return c; };
    const LP = {}, lpic = n => { if(!LP[n]){ LP[n] = new Image(); LP[n].src = 'assets/leap/' + n + (n === 'meadow' ? '.jpg' : '.webp'); } return LP[n]; };
    const put = (im, x, y, w, rot) => { if(!im.getContext && !okIm(im)) return; const h = w * (im.naturalHeight || im.height) / (im.naturalWidth || im.width); if(rot){ g.save(); g.translate(x, y - h / 2); g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); } else g.drawImage(im, x - w / 2, y - h, w, h); };
    let cv, g, W = 0, H = 0, S = null, raf = 0, last = 0, over = true, bot = false, sim = false, simLog = null;
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="gt-art lp-art"><i class="lp-ground"></i><img class="lp-f" src="assets/leap/fence.webp" alt=""><img class="lp-g1" src="assets/goat/leap.webp" alt=""><img class="lp-g2" src="assets/leap/run2.webp" alt=""><img class="lp-g3" src="assets/leap/run5.webp" alt=""><img class="lp-p" src="assets/goat/packet.webp" alt=""></div>',
          'Year Of The Goat', 'One tap, one leap', 'Tap to jump. Tap again in the air to clear the tall ones. Grab a gold ingot to shine and run through anything. Every five red packets, another goat joins your herd.') + `
        <div class="view gt-game" hidden>
          <div class="hud"><div class="lp-herd">Herd of 1</div><div class="pk"><i></i><b class="gt-pk">0</b></div></div>
          <div class="gt-stage"><canvas aria-label="The goat running"></canvas><p class="gt-tip">Tap anywhere to jump</p></div>
          <div class="gt-keys one"><button class="lp-j">Jump</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); cv = q(ID, 'canvas');
      const tap = e => { e.preventDefault(); jump(); }; cv.addEventListener('pointerdown', tap); q(ID, '.lp-j').addEventListener('pointerdown', tap);
      document.addEventListener('keydown', e => { if(over || !R(ID).classList.contains('on')) return; if(e.key === ' ' || e.key === 'ArrowUp'){ e.preventDefault(); jump(); } });
      addEventListener('resize', () => { if(cv && !over) [g, W, H] = fitCanvas(cv); }); ['leap','fall','packet'].forEach(gpic);
      ['meadow','run1','run2','run3','run4','run5','run6','fence','bush','gifts','kumquat','gate','puddle','tuft','tins','post','crates','ingot','mandarin','cracker'].forEach(lpic);
    }
    function fresh(){ S = {y:0, vy:0, air:0, dist:0, v:250, obs:[], pk:[], nextX:520, packets:0, herd:0, hist:[], t:0, note:0, dead:null, deadT:0, floats:[], puffs:[], started:false, items:[], nextItem:1500, gold:0, magnet:0, flash:0, talls:0, got:{}}; }
    function start(){ view(ID, 'gt-game'); [g, W, H] = fitCanvas(cv); fresh(); over = false; q(ID, '.gt-pk').textContent = '0'; q(ID, '.lp-herd').textContent = 'Herd of 1'; q(ID, '.gt-tip').hidden = false;
      cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); }
    function jump(){ if(over || !S || S.dead || S.air >= 2) return; audio(); S.vy = S.air ? 600 : 720; S.air++; S.started = true; if(!sim){ q(ID, '.gt-tip').hidden = true; const f = NOTES[S.note++ % NOTES.length] * (S.air === 2 ? 1.5 : 1); goatSay('jump', f); } }
    function spawn(){ const r = Math.random(), far = S.dist > 8000;
      const tall = S.dist > 2000 && Math.random() < (far ? .2 : .13);
      const type = tall ? ['tins', 'post', 'crates'][Math.floor(Math.random() * 3)] : r < .24 ? 'fence' : r < .44 ? 'bush' : r < .6 ? 'gifts' : r < .78 ? 'puddle' : r < .92 || !far ? 'kumquat' : 'gate', o = Object.assign({type}, KIND[type]);
      if(tall){ S.nextX += S.v * .3; if(S.talls++ < 2 && !sim) S.floats.push({t:-.2, s:'Tall one ahead. Tap twice', big:1}); }
      o.wx = S.nextX; S.obs.push(o); const p = Math.random();
      if(p < .55) S.pk.push({wx:o.wx + o.w / 2, y:o.type === 'puddle' ? 46 : o.h + 40}); else if(p < .8) S.pk.push({wx:o.wx - S.v * .4, y:30});
      const gap = S.v * (.8 + Math.random() * .62 + (tall ? .3 : 0));
      if(o.wx > S.nextItem){ const k = Math.random(), it = k < .36 ? 'ingot' : k < .7 ? 'mandarin' : 'cracker'; S.items.push({type:it, wx:o.wx + o.w + gap * .55, y:30}); S.nextItem = o.wx + 1900 + Math.random() * 1500; }
      S.nextX += o.w + gap; }
    function take(it){ it.got = 1; S.got[it.type] = (S.got[it.type] || 0) + 1;
      if(it.type === 'ingot') S.gold = GOLD; else if(it.type === 'mandarin') S.magnet = MAGNET;
      else { S.flash = .35; for(const o of S.obs) if(!o.safe && o.wx - S.dist < Math.max(W, 390)){ o.safe = 1; o.fly = o.fly || .001; } }
      if(sim) return; S.floats.push({t:0, s:ITEM[it.type].say, big:1});
      if(it.type === 'ingot') sfx('gong', .45); else if(it.type === 'cracker') sfx('crackers', .6); else coin(); }
    function die(why){ S.dead = why; S.deadT = 0; S.vy = 380; if(sim){ simLog.deaths[why] = (simLog.deaths[why] || 0) + 1; simLog.runs.push(Math.round(S.dist / 40)); fresh(); return; } buzz(); goatSay('sad'); }
    function update(dt){
      if(S.dead){ S.deadT += dt; S.vy -= GRAV * dt; S.y = Math.max(-200, S.y + S.vy * dt); if(S.deadT > 1 && !sim) end(); return; }
      S.t += dt; S.v = Math.min(500, 250 + S.dist * .012); S.dist += S.v * dt;
      S.vy -= GRAV * dt; S.y += S.vy * dt; if(S.y <= 0){ if(S.air && !sim) S.puffs.push({t:0, wx:S.dist}); S.y = 0; S.vy = 0; S.air = 0; }
      S.gold = Math.max(0, S.gold - dt); S.magnet = Math.max(0, S.magnet - dt); S.flash = Math.max(0, S.flash - dt);
      S.hist.push({t:S.t, y:S.y}); while(S.hist.length && S.hist[0].t < S.t - 1.2) S.hist.shift();
      while(S.nextX < S.dist + W + 160) spawn();
      while(S.obs.length && S.obs[0].wx + S.obs[0].w < S.dist - 140) S.obs.shift(); while(S.pk.length && S.pk[0].wx < S.dist - 140) S.pk.shift(); while(S.items.length && S.items[0].wx < S.dist - 140) S.items.shift();
      for(const it of S.items) if(!it.got && Math.abs(it.wx - S.dist) < 30 && Math.abs(it.y - (S.y + 26)) < 46) take(it);
      if(S.magnet > 0) for(const p of S.pk){ const d = p.wx - S.dist; if(!p.got && d < 250 && d > -70){ const k = Math.min(1, dt * 7); p.wx -= d * k; p.y += (S.y + 26 - p.y) * k; } }
      for(const o of S.obs){ if(o.fly) o.fly += dt; if(o.safe) continue; const dx = Math.abs(o.wx + o.w / 2 - S.dist), hit = o.type === 'puddle' ? dx < o.w / 2 - 8 && S.y < 3 : dx < o.w / 2 + 11 && S.y < o.h - 7;
        if(S.gold > 0){ if(dx < o.w / 2 + 11){ o.safe = 1; if(hit && o.type !== 'puddle'){ o.fly = .001; if(!sim) clack(); } } continue; }      /* golden: whatever it touches is knocked away and can never hurt it, even after the shine wears off */
        if(hit){ die(o.type); return; } }
      for(const p of S.pk){ if(!p.got && Math.abs(p.wx - S.dist) < 28 && Math.abs(p.y - (S.y + 26)) < 38){ p.got = 1; S.packets++; const h = Math.min(3, Math.floor(S.packets / 5));
        if(!sim){ coin(); q(ID, '.gt-pk').textContent = S.packets; if(h > S.herd){ goatSay('kid'); S.floats.push({t:0, s:'A goat joins the herd', big:1}); q(ID, '.lp-herd').textContent = 'Herd of ' + (h + 1); } } S.herd = h; } }
      if(bot){ const o = S.obs.find(o => !o.safe && o.wx + o.w > S.dist - 4); if(o){ const d = o.wx - S.dist; if(S.y === 0){ if(d < S.v * (o.tall ? .34 : .15) + 8 && d > -o.w) jump(); } else if(o.tall && S.air === 1 && S.vy < 200 && d < S.v * .34 + 8) jump(); } }
    }
    function loop(now){ if(over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); if(over) return; draw(dt); raf = requestAnimationFrame(loop); }
    /* which gallop frame: the legs turn over with the ground covered, so the faster the run, the faster the legs */
    const stride = off => 'run' + (1 + Math.floor(((S.dist + off) / 17) % 6));
    function draw(dt){
      const GY = H * .8, BG = GY - Math.min(46, H * .08), GX = W * .2, K = 1.2, m = S.dist / 40, ph = (Math.sin(m / 190 - 1.2) + 1) / 2, dusk = Math.max(0, 1 - Math.abs(ph - .62) / .3), night = Math.max(0, ph - .72) / .28, now = performance.now();
      /* the meadow: sky colour above it, then the picture twice over, every other copy mirrored so the join never shows */
      g.fillStyle = 'rgb(180,227,237)'; g.fillRect(0, 0, W, BG); const bg = lpic('meadow');
      if(okIm(bg)){ const bh = Math.min(BG, Math.max(BG * .8, 300)), bw = bh * bg.naturalWidth / bg.naturalHeight, off = (S.dist * .2) % (bw * 2);
        for(let i = 0, x = -off; x < W; i++, x += bw){ if(x + bw < 0) continue; g.save(); if(i % 2){ g.translate(x + bw, BG - bh); g.scale(-1, 1); } else g.translate(x, BG - bh); g.drawImage(bg, 0, 0, bw + 1, bh + 2); g.restore(); } }
      g.fillStyle = 'rgba(255,250,236,.16)'; g.fillRect(0, 0, W, BG);          /* a little haze, so the goats stand out from the houses */
      if(dusk > 0){ g.fillStyle = 'rgba(255,140,80,' + (.2 * dusk).toFixed(3) + ')'; g.fillRect(0, 0, W, BG); }
      if(night > 0){ g.fillStyle = 'rgba(26,30,84,' + (.5 * night).toFixed(3) + ')'; g.fillRect(0, 0, W, BG); g.fillStyle = '#FFF6D8'; for(let i = 0; i < 34; i++){ g.globalAlpha = night * (.4 + .6 * Math.sin(now / 600 + i * 1.7) ** 2); g.fillRect((i * 97.3 + 13) % W, (i * 57.7 + 19) % (BG * .42), 1.8, 1.8); } g.globalAlpha = 1; }
      /* the distance, large and in the middle of the sky, where the eyes already are */
      { const n = String(Math.floor(m)), fs = Math.min(76, W * .19), y = Math.max(fs + 26, BG * .3); g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
        g.font = '700 ' + fs + 'px "Work Sans",Inter,sans-serif'; g.lineWidth = 8; g.strokeStyle = 'rgba(22,50,74,.55)'; g.strokeText(n, W / 2, y); g.fillStyle = '#FFF8E4'; g.fillText(n, W / 2, y);
        g.font = '700 13px Inter,sans-serif'; g.lineWidth = 4; g.strokeText('METRES', W / 2, y + 22); g.fillText('METRES', W / 2, y + 22); g.restore(); }
      /* the ground: grass that meets the picture, a tiled kerb, then the path */
      g.fillStyle = 'rgb(178,201,128)'; g.fillRect(0, BG, W, H - BG); const lawn = g.createLinearGradient(0, BG, 0, GY + 46); lawn.addColorStop(0, 'rgba(255,255,220,.22)'); lawn.addColorStop(1, 'rgba(70,120,40,.2)'); g.fillStyle = lawn; g.fillRect(0, BG, W, GY + 46 - BG); g.fillStyle = '#F3DDB0'; g.fillRect(0, GY + 46, W, H - GY - 46);
      for(let x = -(S.dist * K % 34); x < W; x += 34){ g.fillStyle = '#E3372A'; g.fillRect(x + 6, GY + 46, 22, 9); g.fillStyle = '#1E7C84'; g.fillRect(x + 12, GY + 48.5, 10, 4); }
      for(let x = -(S.dist * K % 210); x < W + 40; x += 210) put(lpic('tuft'), x + 30, GY + 44, 34);
      g.save(); g.translate(GX, GY); g.scale(K, K); g.translate(-GX, -GY);
      for(const o of S.obs){ const x = GX + (o.wx - S.dist) + o.w / 2; if(x > W + 80 || x < -180) continue;
        if(o.type === 'puddle'){ if(!o.fly) put(lpic('puddle'), x, GY + 13, o.vw); }
        else if(o.fly){ const f = o.fly; if(f < 1.1){ g.globalAlpha = Math.max(0, 1 - f / 1.1); put(lpic(o.type), x + f * 260, GY + 5 - (f * 420 - f * f * 520), o.vw, f * 7); g.globalAlpha = 1; } }
        else { g.fillStyle = 'rgba(40,60,20,.16)'; g.beginPath(); g.ellipse(x, GY + 3, o.vw * .46, 4, 0, 0, 7); g.fill(); put(lpic(o.type), x, GY + 5, o.vw); } }
      for(const p of S.pk){ if(p.got) continue; const x = GX + (p.wx - S.dist), y = GY - p.y + Math.sin(now / 240 + p.wx) * 3; const gl = g.createRadialGradient(x, y - 12, 2, x, y - 12, 24); gl.addColorStop(0, 'rgba(255,225,140,.75)'); gl.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = gl; g.fillRect(x - 24, y - 36, 48, 48); spr(g, 'packet', x, y, 22); }
      for(const it of S.items){ if(it.got) continue; const x = GX + (it.wx - S.dist), y = GY - it.y + Math.sin(now / 200 + it.wx) * 4, r = 30; if(x > W + 60 || x < -60) continue;
        const gl = g.createRadialGradient(x, y - 14, 2, x, y - 14, r); gl.addColorStop(0, 'rgba(255,240,170,.95)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gl; g.fillRect(x - r, y - 14 - r, r * 2, r * 2);
        g.save(); g.translate(x, y - 14); g.rotate(now / 900); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; for(let i = 0; i < 4; i++){ g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, r * .62); g.lineTo(0, r * .86); g.stroke(); } g.restore();
        put(lpic(it.type), x, y, ITEM[it.type].vw); }
      const tilt = vy => Math.max(-.22, Math.min(.26, -vy / 2600));
      /* golden: every goat cycles through the rainbow and leaves a ribbon behind; it blinks in the last second so the end is no surprise */
      const gold = S.gold > 0 && !S.dead && (S.gold > 1.2 || Math.floor(now / 110) % 2 === 0), hue = (now / 4) % 360, coat = im => gold ? shiny(im, hue) : im;
      if(gold){ const cy = GY - S.y - 22; for(let i = 0; i < 6; i++){ g.fillStyle = 'hsla(' + ((hue + i * 55) % 360) + ',95%,62%,.55)'; g.fillRect(GX - 150 - S.herd * 30, cy - 15 + i * 5, 150 + S.herd * 30 - 12, 5); }
        const hl = g.createRadialGradient(GX, cy, 6, GX, cy, 54); hl.addColorStop(0, 'hsla(' + hue + ',100%,80%,.75)'); hl.addColorStop(1, 'hsla(' + hue + ',100%,70%,0)'); g.fillStyle = hl; g.fillRect(GX - 54, cy - 54, 108, 108);
        g.fillStyle = '#FFFDF0'; for(let i = 0; i < 7; i++){ const a = now / 300 + i * .9, rr = 30 + 10 * Math.sin(now / 170 + i * 2); g.beginPath(); g.arc(GX + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8, 1.8 + (i % 2), 0, 7); g.fill(); } }
      if(S.magnet > 0 && !S.dead){ const a = now / 260, cy = GY - S.y - 24; put(lpic('mandarin'), GX + Math.cos(a) * 34, cy + 9 + Math.sin(a) * 20, 13); put(lpic('mandarin'), GX - Math.cos(a) * 34, cy + 9 - Math.sin(a) * 20, 13); }
      for(let i = S.herd; i >= 1; i--){ const tt = S.t - i * .17, k = S.hist.findIndex(h => h.t >= tt), hs = S.hist[k], y = S.dead ? 0 : hs ? hs.y : 0, vy = k > 0 ? (hs.y - S.hist[k - 1].y) / Math.max(.001, hs.t - S.hist[k - 1].t) : 0, x = GX - i * 30;
        g.fillStyle = 'rgba(40,60,20,.16)'; g.beginPath(); g.ellipse(x, GY + 3, 13, 3, 0, 0, 7); g.fill();
        if(y > 3) put(coat(gpic('leap')), x, GY + 2 - y, 42, tilt(vy)); else put(coat(lpic(stride(i * 37))), x, GY + 5, 47); }
      g.fillStyle = 'rgba(40,60,20,.2)'; g.beginPath(); g.ellipse(GX, GY + 3, 19 - Math.min(9, S.y / 12), 4, 0, 0, 7); g.fill();
      if(S.dead) put(gpic('fall'), GX, GY + 6 - Math.max(-30, S.y), 60, Math.min(1.4, S.deadT * 3));
      else if(S.y > 3) put(coat(gpic('leap')), GX, GY + 2 - S.y, 60, tilt(S.vy));
      else put(coat(lpic(S.started || S.dist > 0 ? stride(0) : 'run3')), GX, GY + 6, 68);
      S.puffs = S.puffs.filter(p => (p.t += dt) < .4); S.puffs.forEach(p => { const k = p.t / .4, x = GX + (p.wx - S.dist); g.globalAlpha = (1 - k) * .6; g.fillStyle = '#FFF8E8'; [-1, 1].forEach(s => { g.beginPath(); g.arc(x + s * (10 + k * 14), GY + 2 - k * 6, 5, 0, 7); g.fill(); }); g.globalAlpha = 1; });
      g.restore();
      if(S.flash > 0){ g.fillStyle = 'rgba(255,244,200,' + (S.flash / .35 * .7).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
      /* what is switched on, and for how long: a small bar under the distance */
      { const on = []; if(S.gold > 0) on.push(['GOLDEN GOAT', S.gold / GOLD, '#E8A21C']); if(S.magnet > 0) on.push(['LUCKY ORANGE', S.magnet / MAGNET, '#F0801E']);
        const fs = Math.min(76, W * .19), y0 = Math.max(fs + 26, BG * .3) + 38; on.forEach((b, i) => { const y = y0 + i * 24, bw = 132, x = W / 2 - bw / 2; g.fillStyle = 'rgba(22,50,74,.5)'; g.fillRect(x - 2, y - 2, bw + 4, 18); g.fillStyle = b[2]; g.fillRect(x, y, bw * Math.max(0, b[1]), 14);
          g.font = '700 9.5px Inter,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFF8E4'; g.fillText(b[0], W / 2, y + 10.5); }); }
      S.floats = S.floats.filter(f => (f.t += dt) < 1.8); { const fs = Math.min(76, W * .19), y0 = Math.max(fs + 26, BG * .3) + 60 + ((S.gold > 0) + (S.magnet > 0)) * 24; let row = 0;
        S.floats.forEach(f => { if(f.t < 0) return; const y = y0 + row++ * 24; g.globalAlpha = Math.max(0, Math.min(1, (1.8 - f.t) / .4)); g.textAlign = 'center'; g.font = '700 15px Inter, system-ui, sans-serif'; const tw = g.measureText(f.s).width + 22;
          g.fillStyle = 'rgba(255,250,235,.92)'; g.fillRect(W / 2 - tw / 2, y - 16, tw, 22); g.fillStyle = '#E3372A'; g.fillText(f.s, W / 2, y); g.globalAlpha = 1; }); }
    }
    const WHY = {fence:'A fence caught a hoof.', gate:'The gate was a tall one.', bush:'Straight into the bush.', puddle:'Goats do not like getting wet.', gifts:'Right into the gift boxes.', kumquat:'The kumquat tree did not move.', tins:'The cookie tins were stacked too high for one hop.', post:'The lantern post needed a second hop.', crates:'A tower of oranges, and one goat.'};
    function end(){ over = true; cancelAnimationFrame(raf); const m = Math.floor(S.dist / 40), best = store.get('best.leap', 0) || 0, rk = rankOf(RANKS, m); if(m > best) store.set('best.leap', m);
      finish(ID, {n:S.packets, unit:S.packets === 1 ? 'red packet' : 'red packets', cn:rk.cn, en:rk.en, sum:(WHY[S.dead] || '') + ' You ran ' + m + ' metres with a herd of ' + (S.herd + 1) + '.' + (m > best && best ? ' A new best.' : best ? ' Your best is ' + Math.max(best, m) + '.' : '')}); }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); const b = store.get('best.leap', 0); if(b) q(ID, '.g-tick').textContent = 'Your best run: ' + b + ' metres. ' + ticketLine(ID); }, close(){ over = true; cancelAnimationFrame(raf); },
      auto(on){ bot = on; }, state(){ return S ? {m:Math.floor(S.dist / 40), packets:S.packets, herd:S.herd, v:Math.round(S.v), obs:S.obs.length, pk:S.pk.length, dead:S.dead, y:Math.round(S.y), frame:stride(0), gold:+S.gold.toFixed(2), magnet:+S.magnet.toFixed(2), got:S.got, talls:S.talls, items:S.items.length, next:(o => o ? [o.type, Math.round(o.wx - S.dist)] : null)(S.obs.find(o => o.wx + o.w > S.dist)), flew:S.obs.filter(o => o.fly).length, art:Object.keys(LP).filter(k => !okIm(LP[k]))} : null; },
      soak(sec){ const keep = [S, bot, over, W]; sim = true; bot = true; over = false; simLog = {deaths:{}, runs:[]}; W = W || 390; fresh(); let far = 0; for(let i = 0; i < sec * 60; i++){ update(1 / 60); far = Math.max(far, S.dist); } const r = {deaths:simLog.deaths, got:Object.assign({}, S.got), talls:S.talls, runs:simLog.runs.length, longest:Math.round(far / 40), list:simLog.runs.slice(0, 12), obs:S.obs.length, hist:S.hist.length}; sim = false; [S, bot, over] = keep; return r; } };
  })();
})();
