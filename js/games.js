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
    markPlayed(id); const inDraw = store.get('entered.' + GIVEAWAY.id, null); if(window.syncTickets) syncTickets();
    const pe = q(id, '.g-enter'); pe.hidden = RN.state === 'over' && !inDraw; pe.textContent = inDraw ? 'See My Tickets' : RN.state === 'open' ? 'Enter The Draw' : "This Week's Draw";
    q(id, '.g-unit').textContent = o.unit; q(id, '.g-cn').textContent = o.cn; q(id, '.g-en').textContent = o.en; q(id, '.g-sum').textContent = o.sum; q(id, '.g-miss').innerHTML = o.list || '';
    let c = 0; const el = q(id, '.g-n'); el.textContent = '0'; const step = () => { if(c < o.n){ c++; el.textContent = c; setTimeout(step, Math.max(30, 420 / (o.n || 1))); } }; setTimeout(step, still() ? 0 : 1050);
  }
  function wire(id, start){ q(id, '.g-go').onclick = start; q(id, '.g-again').onclick = start; q(id, '.g-enter').onclick = () => openEntry({}); }

  /* ---------------- THE GAMES ROOM ---------------- */
  ROOMS.games = { open(){
    const open = RN.state === 'open', lead = !open ? 'Six games, here whenever you like.' : WEEK_GAME === 'any' ? "Play any one of these this week. That is your ticket in the draw." : "This week's ticket game is " + gameOf(WEEK_GAME).en + '. The others are here for fun.';
    const list = GAMES.slice().sort((x, y) => (y.id === WEEK_GAME) - (x.id === WEEK_GAME));
    R('games').innerHTML = roomBar('玩一玩', 'The Games Room') + '<div class="gm"><p class="gm-lead">' + lead + '</p><div class="gm-list">' +
      list.map(g => '<button class="gm-card' + (open && WEEK_GAME === g.id ? ' wk' : '') + '" data-go="' + g.id + '"><b>' + (g.cn.length === 4 ? g.cn.slice(0, 2) + '<br>' + g.cn.slice(2) : g.cn) + '</b><span><strong>' + g.en + '</strong>' + g.line + '</span>' + (open && WEEK_GAME === g.id ? '<em>This week\'s ticket</em>' : '') + '</button>').join('') +
      '<button class="gm-card fam" data-go="shout"><b>大家玩</b><span><strong>Shout It Out</strong>For the whole family. One phone, the whole room, no ticket.</span><em>With the family</em></button></div></div>';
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
          <div class="doorway"><div class="arch"><span class="lan l1"></span><span class="lan l2"></span><img class="dr-who" alt=""><em class="plus dr-plus"></em></div></div>
          <div class="ask"><small class="dr-you"></small><b class="dr-q">Pick your greeting</b></div>
          <div class="dr-opts"></div>
          <div class="dr-react" hidden><p class="dr-say"></p><div class="dr-right"><small></small><b></b><span></span></div><button class="btn dr-next">Next Visitor</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); q(ID, '.dr-next').onclick = () => { n++; n >= order.length ? end() : next(); };
    }
    function start(){ audio(); order = shuffle(DOOR).slice(0, ROUNDS_N); n = 0; score = 0; missed = []; q(ID, '.dr-n').textContent = '0'; view(ID, 'dr-game'); next(); pip(660); }
    function next(){
      const v = order[n]; locked = false;
      q(ID, '.dr-steps').innerHTML = order.map((_, i) => '<i class="' + (i < n ? 'done' : i === n ? 'now' : '') + '"></i>').join('');
      q(ID, '.dr-you').textContent = v.name + ' is at the door'; q(ID, '.dr-q').textContent = 'Pick your greeting';
      const img = q(ID, '.dr-who'); img.className = 'dr-who'; img.src = 'assets/people/' + v.who + '.webp'; void img.offsetWidth; img.classList.add('in');
      q(ID, '.dr-react').hidden = true; const box = q(ID, '.dr-opts'); box.hidden = false; box.innerHTML = '';
      shuffle(v.opts).forEach(o => { const g = GREET[o.g], b = document.createElement('button'); b.className = 'gopt';
        b.innerHTML = '<b>' + o.g + '</b><span>' + g.py + '</span><em>' + (GREET_SHORT[o.g] || '') + '</em>'; b.onclick = () => pick(o, v); box.appendChild(b); });
    }
    function pick(o, v){
      if(locked) return; locked = true; const img = q(ID, '.dr-who'), right = v.opts.find(x => x.ok), g = GREET[right.g];
      if(o.ok){ score++; coin(); img.classList.add('glad'); const p = q(ID, '.dr-plus'); p.textContent = '+1'; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
        const k = q(ID, '.pk'); k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); q(ID, '.dr-n').textContent = score; }
      else { buzz(); img.classList.add('odd'); missed.push(v); }
      q(ID, '.dr-q').textContent = o.ok ? 'A red packet for you' : 'No red packet this time';
      q(ID, '.dr-say').textContent = o.say; q(ID, '.dr-say').className = 'dr-say ' + (o.ok ? 'ok' : 'no');
      q(ID, '.dr-right small').textContent = o.ok ? 'You said' : 'Say this next time';
      q(ID, '.dr-right b').textContent = right.g; q(ID, '.dr-right span').textContent = g.py + ' · ' + g.en;
      q(ID, '.dr-next').textContent = n + 1 >= order.length ? 'See My Red Packets' : 'Next Visitor';
      q(ID, '.dr-opts').hidden = true; q(ID, '.dr-react').hidden = false;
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
          <div class="hud"><div class="fuse"><i class="sp-fuse"><s></s></i></div><div class="sp-count"><b>0</b> of ${WRONG.length}</div></div>
          <div class="sp-wrap"><div class="sp-pic"><img class="sp-img" src="assets/rooms/wrong.jpg" draggable="false" alt=""></div></div>
          <div class="sp-cap"><b></b><span></span></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); q(ID, '.g-again').textContent = 'Next Room';
      q(ID, '.sp-pic').addEventListener('pointerdown', e => { if(over) return; e.preventDefault(); const r = q(ID, '.sp-pic').getBoundingClientRect(); hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
      addEventListener('resize', fit);
    }
    /* the picture is as large as the space allows, and stays 3 by 4 so the hot spots line up */
    function fit(){ const v = q(ID, '.sp-game'); if(!v || v.hidden) return; const p = q(ID, '.sp-pic'), room = v.clientHeight - q(ID, '.sp-game .hud').offsetHeight - q(ID, '.sp-cap').offsetHeight - 50, width = Math.max(180, Math.min(q(ID, '.sp-wrap').clientWidth, room * .75)); p.style.width = width + 'px'; p.style.height = (width / .75) + 'px'; }
    function cap(t, d, cls){ const c = q(ID, '.sp-cap'); c.className = 'sp-cap ' + (cls || ''); c.querySelector('b').textContent = t; c.querySelector('span').textContent = d; }
    /* a different room every round: the next one in the list, remembered on the phone */
    const nextRoom = () => (store.get('wrong.room', -1) + 1) % WRONG_ROOMS.length;
    function start(){ audio(); const k = nextRoom(), rm = WRONG_ROOMS[k]; store.set('wrong.room', k); WRONG = rm.items; const im = q(ID, '.sp-img'); im.src = rm.img; im.alt = rm.alt; found = []; over = false; q(ID, '.sp-pic').querySelectorAll('.ring,.miss').forEach(e => e.remove()); q(ID, '.sp-count b').textContent = '0'; view(ID, 'sp-game'); fit();
      cap('Tap what should not be here', 'There are six. A wrong tap costs two seconds.'); t0 = performance.now(); tick(); pip(660); }
    function tick(){ if(over) return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000)); const f = q(ID, '.sp-fuse'); f.style.width = (left * 100) + '%'; f.classList.toggle('hot', left < .2); if(left <= 0){ end(); return; } raf = requestAnimationFrame(tick); }
    function hit(x, y){
      const pic = q(ID, '.sp-pic'), z = WRONG.find(w => x >= w.box[0] && x <= w.box[2] && y >= w.box[1] && y <= w.box[3]);
      if(z){ if(found.includes(z.id)) return; found.push(z.id); coin();
        const r = document.createElement('i'); r.className = 'ring'; r.style.cssText = 'left:' + (z.box[0] * 100) + '%;top:' + (z.box[1] * 100) + '%;width:' + ((z.box[2] - z.box[0]) * 100) + '%;height:' + ((z.box[3] - z.box[1]) * 100) + '%'; pic.appendChild(r);
        q(ID, '.sp-count b').textContent = found.length; cap(z.t, z.d, 'ok');
        if(found.length === WRONG.length){ over = true; cancelAnimationFrame(raf); setTimeout(end, 1500); } }
      else { buzz(); t0 -= 2000; const m = document.createElement('i'); m.className = 'miss'; m.style.cssText = 'left:' + (x * 100) + '%;top:' + (y * 100) + '%'; pic.appendChild(m); setTimeout(() => m.remove(), 700); cap('That belongs here', 'Keep looking. Two seconds gone.', 'no'); }
    }
    function end(){
      over = true; cancelAnimationFrame(raf); const n = found.length, rank = rankOf(WRONG_RANKS, n), left = WRONG.filter(w => !found.includes(w.id));
      finish(ID, {n, unit: 'found', cn: rank.cn, en: rank.en,
        sum: n === WRONG.length ? 'All six. This house is ready for visitors.' : n === 0 ? 'Nothing found. The room looked fine to you.' : n + ' of ' + WRONG.length + ' found before the time ran out.',
        list: left.length ? '<small>What you missed</small><ul class="sp-list">' + left.slice(0, 1).map(w => '<li><b>' + w.t + '</b><span>' + w.d + '</span></li>').join('') + '</ul>' + (left.length > 1 ? '<p class="sp-more">And ' + (left.length - 1) + ' more. Play again to find ' + (left.length === 2 ? 'it' : 'them') + '.</p>' : '') : ''});
    }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); q(ID, '.sp-thumb').src = WRONG_ROOMS[nextRoom()].img; WRONG_ROOMS.forEach(r => { new Image().src = r.img; }); }, close(){ over = true; cancelAnimationFrame(raf); } };
  })();
  /* ---------------- UP THE MOUNTAIN (21 Dec 2026): the goat hops up the cliffs for as long as the player can keep going ---------------- */
  (function(){
    const ID = 'goat', G = gameOf(ID), DX = 84, DY = 72, LW = 118, GS = 62, IM = {};
    const RANKS = [{min:0, cn:'小羊', en:'Kid Goat'}, {min:25, cn:'山羊', en:'Mountain Goat'}, {min:75, cn:'领头羊', en:'Lead Goat'}, {min:150, cn:'步步高升', en:'Higher With Every Step'}];
    let cv, g, W = 0, H = 0, ledges, at, steps, packets, time, over, raf, last, hop, cam, face, drop, started, floats, clouds, puffs = [], sparks = [], land = 0;
    const pic = n => { if(!IM[n]){ IM[n] = new Image(); IM[n].src = 'assets/goat/' + n + '.webp'; } return IM[n]; };
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="gt-art"><img class="gt-c" src="assets/goat/cloud.webp" alt=""><img class="gt-l2" src="assets/goat/ledge2.webp" alt=""><img class="gt-l1" src="assets/goat/ledge1.webp" alt=""><img class="gt-g" src="assets/goat/leap.webp" alt=""><img class="gt-p" src="assets/goat/packet.webp" alt=""></div>',
          'Year Of The Goat', 'How high can you climb', 'Tap left or right to hop to the next ledge. Pick the wrong side and the goat falls. Keep moving, the clock is running.') + `
        <div class="view gt-game" hidden>
          <div class="hud"><div class="gt-steps"><b class="gt-n">0</b><span>steps</span></div><div class="gt-bar"><i></i></div><div class="pk"><i></i><b class="gt-pk">0</b></div></div>
          <div class="gt-stage"><canvas aria-label="The goat on the cliffs"></canvas><p class="gt-tip">Tap the side the next ledge is on</p></div>
          <div class="gt-keys"><button class="gt-l" aria-label="Hop left">Left</button><button class="gt-r" aria-label="Hop right">Right</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); cv = q(ID, 'canvas'); g = cv.getContext('2d');
      const press = d => e => { e.preventDefault(); move(d); };
      q(ID, '.gt-l').addEventListener('pointerdown', press(-1)); q(ID, '.gt-r').addEventListener('pointerdown', press(1));
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); move(e.clientX < r.left + r.width / 2 ? -1 : 1); });
      document.addEventListener('keydown', e => { if(over || !R(ID).classList.contains('on')) return; if(e.key === 'ArrowLeft') move(-1); else if(e.key === 'ArrowRight') move(1); });
      addEventListener('resize', size);
      ['stand','leap','fall','packet','orange','ledge1','ledge2','ledge3','cloud'].forEach(pic);
    }
    function size(){ if(!cv) return; const r = cv.parentNode.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); }
    function grow(){ while(ledges.length < at + 16){ if(at > 40) ledges[at - 30] = ledges[at - 30] && {c:ledges[at - 30].c, art:ledges[at - 30].art, item:null}; const p = ledges[ledges.length - 1], n = ledges.length; let d = Math.random() < .5 ? -1 : 1; if(Math.abs(p.c + d) > 2) d = -d; const r = Math.random();
      ledges.push({c:p.c + d, art:'ledge' + (1 + Math.floor(Math.random() * 3)), item: n > 3 && r < .16 ? 'packet' : n > 10 && r > .93 ? 'orange' : null}); } }
    const px = l => l.c * DX, py = i => -i * DY;
    function start(){
      view(ID, 'gt-game'); size(); ledges = [{c:0, art:'ledge3', item:null}]; at = 0; steps = 0; packets = 0; time = 100; over = false; hop = null; drop = null; started = false; face = 1; floats = []; puffs = []; sparks = []; land = 0; grow();
      cam = {x:0, y:0}; clouds = [0,1,2,3,4].map(i => ({x:(i * 173) % 400 - 60, y:i * 190 - 300, s:.7 + (i % 3) * .25}));
      q(ID, '.gt-n').textContent = '0'; q(ID, '.gt-pk').textContent = '0'; q(ID, '.gt-tip').hidden = false; q(ID, '.gt-bar i').style.transform = 'scaleX(1)';
      cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
    }
    function move(d){
      if(over || drop) return; audio(); const cur = ledges[at], nx = ledges[at + 1]; face = d; started = true; q(ID, '.gt-tip').hidden = true;
      if(nx.c - cur.c !== d){ drop = {x:px(cur) + d * DX, y:py(at) - DY * .6, vy:-160, t:0, fx:px(cur), fy:py(at)}; buzz(); return; }
      hop = {fx:px(cur), fy:py(at), t:0}; at++; steps++; time = Math.min(100, time + 8); pip(420 + (steps % 10) * 34); grow();
      if(nx.item === 'packet'){ packets++; nx.item = null; coin(); floats.push({t:0, s:'+1', x:px(nx), y:py(at)}); for(let k = 0; k < 9; k++) sparks.push({t:0, x:px(nx), y:py(at) - 26, vx:(Math.random() - .5) * 150, vy:-60 - Math.random() * 110, c:k % 2 ? '#E5AC3E' : '#E3372A'}); q(ID, '.gt-pk').textContent = packets; }
      else if(nx.item === 'orange'){ time = Math.min(100, time + 35); nx.item = null; chime(); floats.push({t:0, s:'More time', x:px(nx), y:py(at)}); }
      if(steps % 25 === 0) floats.push({t:0, s:steps + ' · 步步高升', x:px(nx), y:py(at) - 40, big:1});
      q(ID, '.gt-n').textContent = steps;
    }
    function loop(now){
      if(over) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
      if(started && !drop){ time -= dt * Math.min(44, 13 + steps * .11); if(time <= 0){ time = 0; drop = {x:px(ledges[at]), y:py(at), vy:-220, t:0, same:1}; buzz(); } }
      q(ID, '.gt-bar i').style.transform = 'scaleX(' + (time / 100).toFixed(3) + ')'; q(ID, '.gt-bar').classList.toggle('low', time < 30);
      if(hop){ hop.t += dt / .1; if(hop.t >= 1){ hop = null; land = 1; puffs.push({t:0, x:px(ledges[at]), y:py(at)}); } }
      let gx = px(ledges[at]), gy = py(at), sprite = 'stand';
      if(hop){ const k = hop.t; gx = hop.fx + (gx - hop.fx) * k; gy = hop.fy + (gy - hop.fy) * k - Math.sin(Math.PI * k) * 24; sprite = 'leap'; }
      if(drop){ drop.t += dt; drop.vy += 1500 * dt; if(!drop.same && drop.t < .12){ const k = drop.t / .12; gx = drop.fx + (drop.x - drop.fx) * k; gy = drop.fy + (drop.y - drop.fy) * k; } else { drop.y += drop.vy * dt; gx = drop.x; gy = drop.y; } sprite = 'fall'; if(drop.t > .95){ end(); return; } }
      const tx = px(ledges[at]), ty = py(at); cam.x += (tx - cam.x) * Math.min(1, dt * 9); cam.y += (ty - cam.y) * Math.min(1, dt * 9);
      draw(gx, gy, sprite, dt); raf = requestAnimationFrame(loop);
    }
    /* the sky changes as the goat climbs: morning, noon, sunset, then a night of stars and lanterns */
    const SKY = [[0, [191,230,242], [255,233,207]], [60, [150,208,238], [255,240,214]], [130, [255,170,120], [255,222,170]], [200, [60,52,110], [228,120,110]], [280, [22,28,66], [70,52,120]]];
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => 'rgb(' + c.join(',') + ')';
    function skyAt(s){ let i = 0; while(i < SKY.length - 2 && s >= SKY[i + 1][0]) i++; const A = SKY[i], B = SKY[i + 1], k = Math.max(0, Math.min(1, (s - A[0]) / (B[0] - A[0]))); return [mix(A[1], B[1], k), mix(A[2], B[2], k)]; }
    function draw(gx, gy, sprite, dt){
      const ox = W / 2 - cam.x, oy = H * .64 - cam.y, now = performance.now(), sk = skyAt(steps), night = Math.max(0, Math.min(1, (steps - 170) / 80));
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, rgb(sk[0])); sky.addColorStop(1, rgb(sk[1])); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      if(night > 0){ g.fillStyle = '#FFF6D8'; for(let i = 0; i < 46; i++){ const x = (i * 97.3 + 13) % W, y = (i * 57.7 + 29 - cam.y * .03) % (H * .9), tw = .45 + .55 * Math.sin(now / 600 + i * 1.7); g.globalAlpha = night * tw * .9; g.fillRect(x, (y + H) % H, i % 5 ? 1.6 : 2.6, i % 5 ? 1.6 : 2.6); } g.globalAlpha = 1; }
      /* the sun sinks and reddens, then a moon takes its place */
      const sunY = H * (.16 + Math.min(1, steps / 200) * .3), sunC = steps < 110 ? '#FFE9A8' : '#FF9E6B';
      if(night < 1){ g.globalAlpha = 1 - night; const hal = g.createRadialGradient(W * .78, sunY, 4, W * .78, sunY, 90); hal.addColorStop(0, 'rgba(255,240,190,.75)'); hal.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = hal; g.fillRect(W * .78 - 90, sunY - 90, 180, 180); g.fillStyle = sunC; g.beginPath(); g.arc(W * .78, sunY, 26, 0, 7); g.fill(); g.globalAlpha = 1; }
      if(night > 0){ g.globalAlpha = night; g.fillStyle = '#FFF3CF'; g.beginPath(); g.arc(W * .22, H * .16, 22, 0, 7); g.fill(); g.fillStyle = rgb(sk[0]); g.beginPath(); g.arc(W * .22 + 9, H * .16 - 5, 19, 0, 7); g.fill(); g.globalAlpha = 1; }
      /* three ranges of hills, each sliding down more slowly than the one in front */
      const dark = 1 - night * .55;
      [[[196,226,222], .035, 120, .9, 150], [[160,206,196], .06, 92, 1.5, 96], [[118,178,160], .1, 66, 2.3, 44]].forEach((m, k) => { const base = H - m[4] + Math.min(H * .5, -cam.y * m[1]); if(base - m[2] > H) return;
        g.fillStyle = rgb(m[0].map(v => Math.round(v * dark))); g.beginPath(); g.moveTo(0, H);
        for(let x = 0; x <= W + 12; x += 12) g.lineTo(x, base - m[2] * (.5 + .3 * Math.sin((x + cam.x * m[1] * 4) * .009 * m[3] + k * 2.1) + .2 * Math.sin((x + cam.x * m[1] * 4) * .023 * m[3] + k))); g.lineTo(W, H); g.fill(); });
      const cl = pic('cloud'); g.globalAlpha = 1 - night * .6; clouds.forEach(c => { const yy = ((c.y - cam.y * .35) % (H + 160) + H + 160) % (H + 160) - 80, xx = ((c.x - cam.x * .2 + now * .004 * c.s) % (W + 200) + W + 200) % (W + 200) - 100; if(cl.complete && cl.naturalWidth) g.drawImage(cl, xx, yy, 110 * c.s, 110 * c.s * cl.naturalHeight / cl.naturalWidth); }); g.globalAlpha = 1;
      /* lanterns strung between the ledges on every tenth step, lit at night */
      for(let i = Math.max(1, at - 6); i < Math.min(ledges.length, at + 11); i++){ if(i % 10) continue; const x = ox + px(ledges[i]), y = oy + py(i) + 26, sw = Math.sin(now / 700 + i) * 3;
        g.strokeStyle = 'rgba(120,60,30,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + sw, y); g.stroke();
        if(night > 0){ const gl = g.createRadialGradient(x + sw, y + 9, 2, x + sw, y + 9, 34); gl.addColorStop(0, 'rgba(255,190,90,' + (.55 * night) + ')'); gl.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gl; g.fillRect(x + sw - 34, y - 25, 68, 68); }
        g.fillStyle = '#E3372A'; g.beginPath(); g.ellipse(x + sw, y + 9, 8, 10, 0, 0, 7); g.fill(); g.fillStyle = '#E5AC3E'; g.fillRect(x + sw - 4, y - 2, 8, 2.5); g.fillRect(x + sw - 4, y + 18, 8, 2.5); g.fillRect(x + sw - .7, y + 20, 1.4, 7); }
      for(let i = Math.max(0, at - 6); i < Math.min(ledges.length, at + 11); i++){ const l = ledges[i], im = pic(l.art), x = ox + px(l), y = oy + py(i), next = i === at + 1 && !drop;
        if(im.complete && im.naturalWidth){ const h = LW * im.naturalHeight / im.naturalWidth; g.drawImage(im, x - LW / 2, y - h * .2, LW, h); }
        if(i > 0 && i % 25 === 0){ g.font = '700 10px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(i, x, y + 22); }
        if(l.item){ const it = pic(l.item); if(it.complete && it.naturalWidth){ const w = l.item === 'packet' ? 24 : 30, h = w * it.naturalHeight / it.naturalWidth, by = Math.sin(now / 260 + i) * 2.5;
          const gl = g.createRadialGradient(x, y - h / 2, 2, x, y - h / 2, 26); gl.addColorStop(0, 'rgba(255,225,140,.7)'); gl.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = gl; g.fillRect(x - 26, y - h / 2 - 26, 52, 52); g.drawImage(it, x - w / 2, y - h - 2 + by, w, h); } } }
      /* the goat: a soft shadow on the ledge, a squash as it lands */
      if(sprite !== 'fall'){ g.fillStyle = 'rgba(40,30,20,.22)'; g.beginPath(); g.ellipse(ox + px(ledges[at]), oy + py(at) + 5, hop ? 12 : 19, 4, 0, 0, 7); g.fill(); }
      land = Math.max(0, land - dt * 6);
      const sp = pic(sprite); if(sp.complete && sp.naturalWidth){ const h = GS * sp.naturalHeight / sp.naturalWidth, sq = sprite === 'stand' ? land * .16 : 0; g.save(); g.translate(ox + gx, oy + gy + 6); if(face < 0) g.scale(-1, 1); if(sprite === 'fall') g.rotate(Math.min(1.2, (drop ? drop.t : 0) * 3)); g.scale(1 + sq, 1 - sq); g.drawImage(sp, -GS / 2, -h, GS, h); g.restore(); }
      puffs = puffs.filter(p => (p.t += dt) < .45); puffs.forEach(p => { const k = p.t / .45; g.globalAlpha = (1 - k) * .55; g.fillStyle = '#FFF8E8'; [-1, 1].forEach(s => { g.beginPath(); g.arc(ox + p.x + s * (10 + k * 16), oy + p.y + 2 - k * 6, 5 * (1 - k * .4), 0, 7); g.fill(); }); g.globalAlpha = 1; });
      sparks = sparks.filter(p => (p.t += dt) < .6); sparks.forEach(p => { const k = p.t / .6; g.globalAlpha = 1 - k; g.fillStyle = p.c; g.fillRect(ox + p.x + p.vx * p.t, oy + p.y + p.vy * p.t + 260 * p.t * p.t, 3.2, 3.2); g.globalAlpha = 1; });
      floats = floats.filter(f => (f.t += dt) < 1.1); floats.forEach(f => { g.globalAlpha = Math.max(0, 1 - f.t / 1.1); g.textAlign = 'center'; g.font = (f.big ? '900 22px "Noto Serif SC", ' : '700 14px ') + 'Inter, system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,250,235,.9)'; g.strokeText(f.s, ox + f.x, oy + f.y - 58 - f.t * 30); g.fillStyle = f.big ? '#E3372A' : '#16324A'; g.fillText(f.s, ox + f.x, oy + f.y - 58 - f.t * 30); g.globalAlpha = 1; });
    }
    function end(){
      over = true; cancelAnimationFrame(raf); const best = store.get('best.goat', 0) || 0, rk = rankOf(RANKS, steps); if(steps > best) store.set('best.goat', steps);
      finish(ID, {n:packets, unit:packets === 1 ? 'red packet' : 'red packets', cn:rk.cn, en:rk.en,
        sum:'You climbed ' + steps + (steps === 1 ? ' step.' : ' steps.') + (steps > best && best ? ' A new best.' : best ? ' Your best is ' + Math.max(best, steps) + '.' : '')});
    }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); const b = store.get('best.goat', 0); if(b) q(ID, '.g-tick').textContent = 'Your best climb: ' + b + ' steps. ' + ticketLine(ID); }, close(){ over = true; cancelAnimationFrame(raf); }, peek(){ return over || drop ? 0 : ledges[at + 1].c - ledges[at].c; }, auto(n){ for(let i = 0; i < n && !over && !drop; i++){ move(ledges[at + 1].c - ledges[at].c); hop = null; } return {steps, packets, ledges:ledges.length, time:Math.round(time), floats:floats.length, sparks:sparks.length, cols:[Math.min(...ledges.slice(-200).map(l => l.c)), Math.max(...ledges.slice(-200).map(l => l.c))]}; } };
  })();
})();
