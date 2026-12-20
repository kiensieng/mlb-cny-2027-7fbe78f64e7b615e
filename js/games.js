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
  const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  ROOMS.games = { open(){
    const open = RN.state === 'open', lead = !open ? NUM[GAMES.length + 1] + ' games, here whenever you like.' : WEEK_GAME === 'any' ? "Play any one of these this week. That is your ticket in the draw." : "This week's ticket game is " + gameOf(WEEK_GAME).en + '. The others are here for fun.';
    const list = GAMES.slice().sort((x, y) => (y.id === WEEK_GAME) - (x.id === WEEK_GAME));
    R('games').innerHTML = roomBar('玩一玩', 'The Games Room') + '<div class="gm"><p class="gm-lead">' + lead + '</p><div class="gm-list">' +
      list.map(g => '<button class="gm-card' + (open && WEEK_GAME === g.id ? ' wk' : '') + '" data-go="' + g.id + '"><b>' + (g.cn.length === 4 ? g.cn.slice(0, 2) + '<br>' + g.cn.slice(2) : g.cn) + '</b><span><strong>' + g.en + '</strong>' + g.line + '</span>' + (open && WEEK_GAME === g.id ? '<em>This week\'s ticket</em>' : g.trial ? '<em class="try">Trying out</em>' : '') + '</button>').join('') +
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
  /* ================= TWO MORE GOAT GAMES TO TRY (21 Dec 2026). Kien plays all three, then keeps one. =================
     Shared helpers first. Obstacles and scenery are drawn in code; the goat, red packet, orange and cloud are the existing drawings. */
  const GP = {}, gpic = n => { if(!GP[n]){ GP[n] = new Image(); GP[n].src = 'assets/goat/' + n + '.webp'; } return GP[n]; }, okIm = im => im.complete && im.naturalWidth;
  function fitCanvas(cv){ const r = cv.parentNode.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d)); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, r.width, r.height]; }
  function spr(g, n, x, y, w, flip, rot){ const im = gpic(n); if(!okIm(im)) return; const h = w * im.naturalHeight / im.naturalWidth; g.save(); g.translate(x, y - h / 2); if(flip) g.scale(-1, 1); if(rot) g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  /* a goat's "meh": a buzzy note with a fast wobble, pitched so a run of jumps makes a tune */
  function bleat(f, vol, at){ if(!ac || muted) return; try{ const t = ac.currentTime + (at || 0), o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), gn = ac.createGain(), fl = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.07, t); o.frequency.linearRampToValueAtTime(f, t + .07); o.frequency.linearRampToValueAtTime(f * .93, t + .3);
    l.frequency.value = 12; lg.gain.value = f * .05; l.connect(lg).connect(o.frequency); fl.type = 'bandpass'; fl.frequency.value = 1150; fl.Q.value = 1.1;
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol || .12, t + .03); gn.gain.exponentialRampToValueAtTime(.001, t + .32);
    o.connect(fl).connect(gn).connect(ac.destination); o.start(t); l.start(t); o.stop(t + .35); l.stop(t + .35); }catch(e){} }
  const lerp3 = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
  function hills(g, W, H, base, shift, dark){ [[[196,226,222], .2, 90, .9, 70], [[160,206,196], .4, 70, 1.5, 34], [[118,178,160], .7, 48, 2.3, 0]].forEach((m, k) => { g.fillStyle = 'rgb(' + m[0].map(v => Math.round(v * dark)).join(',') + ')'; g.beginPath(); g.moveTo(0, base);
    for(let x = 0; x <= W + 12; x += 12) g.lineTo(x, base - m[4] - m[2] * (.5 + .3 * Math.sin((x + shift * m[1]) * .009 * m[3] + k * 2.1) + .2 * Math.sin((x + shift * m[1]) * .023 * m[3] + k))); g.lineTo(W, base); g.fill(); }); }

  /* ---------------- BLEAT AND LEAP: one tap, one jump; the herd follows and sings ---------------- */
  (function(){
    const ID = 'leap', G = gameOf(ID), GRAV = 2300, NOTES = [392, 440, 523, 587, 659, 784, 659, 587, 523, 440, 392, 523];
    const RANKS = [{min:0, cn:'小羊', en:'Kid Goat'}, {min:150, cn:'跳跳羊', en:'Spring Goat'}, {min:400, cn:'领头羊', en:'Lead Goat'}, {min:800, cn:'喜气洋洋', en:'Joy All Round'}];
    let cv, g, W = 0, H = 0, S = null, raf = 0, last = 0, over = true, bot = false, sim = false, simLog = null;
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="gt-art lp-art"><img class="gt-c" src="assets/goat/cloud.webp" alt=""><i class="lp-ground"></i><i class="lp-fence"></i><img class="lp-g1" src="assets/goat/leap.webp" alt=""><img class="lp-g2" src="assets/goat/stand.webp" alt=""><img class="lp-g3" src="assets/goat/stand.webp" alt=""><img class="lp-p" src="assets/goat/packet.webp" alt=""></div>',
          'Year Of The Goat', 'One tap, one leap', 'Tap to jump the fences, bushes and puddles. Tap again in the air for a second hop. Every five red packets, another goat joins your herd.') + `
        <div class="view gt-game" hidden>
          <div class="hud"><div class="gt-steps"><b class="gt-n">0</b><span>metres</span></div><div class="lp-herd">Herd of 1</div><div class="pk"><i></i><b class="gt-pk">0</b></div></div>
          <div class="gt-stage"><canvas aria-label="The goat running"></canvas><p class="gt-tip">Tap anywhere to jump</p></div>
          <div class="gt-keys one"><button class="lp-j">Jump</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); cv = q(ID, 'canvas');
      const tap = e => { e.preventDefault(); jump(); }; cv.addEventListener('pointerdown', tap); q(ID, '.lp-j').addEventListener('pointerdown', tap);
      document.addEventListener('keydown', e => { if(over || !R(ID).classList.contains('on')) return; if(e.key === ' ' || e.key === 'ArrowUp'){ e.preventDefault(); jump(); } });
      addEventListener('resize', () => { if(cv && !over) [g, W, H] = fitCanvas(cv); }); ['stand','leap','fall','packet','cloud'].forEach(gpic);
    }
    function fresh(){ S = {y:0, vy:0, air:0, dist:0, v:250, obs:[], pk:[], nextX:520, packets:0, herd:0, hist:[], t:0, note:0, dead:null, deadT:0, floats:[], puffs:[], started:false}; }
    function start(){ view(ID, 'gt-game'); [g, W, H] = fitCanvas(cv); fresh(); over = false; q(ID, '.gt-n').textContent = '0'; q(ID, '.gt-pk').textContent = '0'; q(ID, '.lp-herd').textContent = 'Herd of 1'; q(ID, '.gt-tip').hidden = false;
      cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); }
    function jump(){ if(over || !S || S.dead || S.air >= 2) return; audio(); S.vy = S.air ? 600 : 720; S.air++; S.started = true; if(!sim){ q(ID, '.gt-tip').hidden = true; const f = NOTES[S.note++ % NOTES.length] * (S.air === 2 ? 1.5 : 1); bleat(f, .12); for(let i = 1; i <= Math.min(2, S.herd); i++) bleat(f * 2, .045, i * .15); } }
    function spawn(){ const r = Math.random(), far = S.dist > 9000;
      const o = r < .34 ? {type:'fence', w:26, h:42} : r < .62 ? {type:'bush', w:46, h:32} : r < .84 ? {type:'puddle', w:78, h:0} : far ? {type:'gate', w:60, h:44} : {type:'fence', w:26, h:42};
      o.wx = S.nextX; S.obs.push(o); const p = Math.random();
      if(p < .55) S.pk.push({wx:o.wx + o.w / 2, y:o.type === 'puddle' ? 46 : o.h + 40}); else if(p < .8) S.pk.push({wx:o.wx - S.v * .4, y:30});
      S.nextX += o.w + S.v * (.8 + Math.random() * .62); }
    function die(why){ S.dead = why; S.deadT = 0; S.vy = 380; if(sim){ simLog.deaths[why] = (simLog.deaths[why] || 0) + 1; simLog.runs.push(Math.round(S.dist / 40)); fresh(); return; } buzz(); bleat(196, .14); }
    function update(dt){
      if(S.dead){ S.deadT += dt; S.vy -= GRAV * dt; S.y = Math.max(-200, S.y + S.vy * dt); if(S.deadT > 1 && !sim) end(); return; }
      S.t += dt; S.v = Math.min(500, 250 + S.dist * .012); S.dist += S.v * dt;
      S.vy -= GRAV * dt; S.y += S.vy * dt; if(S.y <= 0){ if(S.air && !sim) S.puffs.push({t:0, wx:S.dist}); S.y = 0; S.vy = 0; S.air = 0; }
      S.hist.push({t:S.t, y:S.y}); while(S.hist.length && S.hist[0].t < S.t - 1.2) S.hist.shift();
      while(S.nextX < S.dist + W + 160) spawn();
      while(S.obs.length && S.obs[0].wx + S.obs[0].w < S.dist - 140) S.obs.shift(); while(S.pk.length && S.pk[0].wx < S.dist - 140) S.pk.shift();
      for(const o of S.obs){ const dx = Math.abs(o.wx + o.w / 2 - S.dist); if(o.type === 'puddle'){ if(dx < o.w / 2 - 8 && S.y < 3){ die('puddle'); return; } } else if(dx < o.w / 2 + 12 && S.y < o.h - 7){ die(o.type); return; } }
      for(const p of S.pk){ if(!p.got && Math.abs(p.wx - S.dist) < 28 && Math.abs(p.y - (S.y + 26)) < 38){ p.got = 1; S.packets++; const h = Math.min(3, Math.floor(S.packets / 5));
        if(!sim){ coin(); q(ID, '.gt-pk').textContent = S.packets; if(h > S.herd){ bleat(880, .1); bleat(1047, .08, .14); S.floats.push({t:0, s:'A goat joins the herd', big:1}); q(ID, '.lp-herd').textContent = 'Herd of ' + (h + 1); } } S.herd = h; } }
      if(bot && S.y === 0){ const o = S.obs.find(o => o.wx + o.w > S.dist - 4); if(o){ const d = o.wx - S.dist; if(d < S.v * .15 + 8 && d > -o.w) jump(); } }
      if(!sim) q(ID, '.gt-n').textContent = Math.floor(S.dist / 40);
    }
    function loop(now){ if(over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); if(over) return; draw(dt); raf = requestAnimationFrame(loop); }
    function draw(dt){
      const GY = H * .74, GX = W * .2, K = 1.2, m = S.dist / 40, ph = (Math.sin(m / 190 - 1.2) + 1) / 2, night = Math.max(0, ph - .6) / .4, now = performance.now();
      const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, lerp3([176,224,242], [58,50,110], ph)); sky.addColorStop(1, lerp3([255,236,208], [240,150,120], ph)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      if(night > 0){ g.fillStyle = '#FFF6D8'; for(let i = 0; i < 34; i++){ g.globalAlpha = night * (.4 + .6 * Math.sin(now / 600 + i * 1.7) ** 2); g.fillRect((i * 97.3 + 13) % W, (i * 57.7 + 19) % (GY * .7), 1.8, 1.8); } g.globalAlpha = 1; }
      g.fillStyle = ph > .5 ? '#FF9E6B' : '#FFE9A8'; g.beginPath(); g.arc(W * .8, GY * (.2 + ph * .34), 24, 0, 7); g.fill();
      hills(g, W, H, GY, S.dist * .25, 1 - night * .45);
      const cl = gpic('cloud'); if(okIm(cl)) for(let i = 0; i < 4; i++){ const x = ((i * 190 - S.dist * .06 - now * .006) % (W + 220) + W + 220) % (W + 220) - 110; g.globalAlpha = 1 - night * .5; g.drawImage(cl, x, 16 + (i * 53) % (GY * .34), 96, 96 * cl.naturalHeight / cl.naturalWidth); } g.globalAlpha = 1;
      /* lanterns on a line across the sky, drifting by slowly */
      g.strokeStyle = 'rgba(120,60,30,.45)'; g.lineWidth = 1; g.beginPath(); for(let x = -40; x <= W + 40; x += 10) g.lineTo(x, GY * .5 + Math.sin((x + S.dist * .5) / 62) * 9); g.stroke();
      for(let i = 0; i < 7; i++){ const x = ((i * 124 - S.dist * .5) % (W + 124) + W + 124) % (W + 124) - 62, y = GY * .5 + Math.sin((x + S.dist * .5) / 62) * 9 + 4; g.fillStyle = '#E3372A'; g.beginPath(); g.ellipse(x, y + 9, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#E5AC3E'; g.fillRect(x - 3.5, y - 1, 7, 2.4); g.fillRect(x - 3.5, y + 17, 7, 2.4); }
      /* the ground: grass, then a strip of tile, then earth */
      g.fillStyle = '#8CC56B'; g.fillRect(0, GY, W, H - GY); g.fillStyle = '#6FAE55'; g.fillRect(0, GY, W, 7); g.fillStyle = '#F3DDB0'; g.fillRect(0, GY + 34, W, H - GY - 34);
      for(let x = -((S.dist) % 34); x < W; x += 34){ g.fillStyle = '#E3372A'; g.fillRect(x + 6, GY + 34, 22, 9); g.fillStyle = '#1E7C84'; g.fillRect(x + 12, GY + 36.5, 10, 4); }
      for(let x = -((S.dist) % 57); x < W; x += 57){ g.fillStyle = '#5E9C48'; g.fillRect(x + 20, GY + 14, 3, 6); g.fillRect(x + 25, GY + 12, 3, 8); g.fillRect(x + 30, GY + 15, 3, 5); }
      g.save(); g.translate(GX, GY); g.scale(K, K); g.translate(-GX, -GY);
      for(const o of S.obs){ const x = GX + (o.wx - S.dist); if(x > W + 60 || x + o.w < -160) continue;
        if(o.type === 'puddle'){ g.fillStyle = '#5FB4DD'; g.beginPath(); g.ellipse(x + o.w / 2, GY + 6, o.w / 2, 8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x + o.w * .36, GY + 4, o.w * .16, 2, 0, 0, 7); g.fill(); }
        else if(o.type === 'bush'){ g.fillStyle = '#3F8F4E'; [[.25, .55, .3], [.52, .78, .34], [.78, .5, .28]].forEach(c => { g.beginPath(); g.arc(x + o.w * c[0], GY - o.h * c[1] + 4, o.w * c[2], 0, 7); g.fill(); }); g.fillRect(x + 4, GY - 8, o.w - 8, 8); g.fillStyle = '#F6A9C0'; [[.2, .6], [.5, .95], [.72, .55], [.42, .45]].forEach(c => { g.beginPath(); g.arc(x + o.w * c[0], GY - o.h * c[1] + 2, 3.2, 0, 7); g.fill(); }); }
        else { const posts = o.type === 'gate' ? [0, o.w - 9] : [0, o.w - 7]; g.fillStyle = '#C0392B'; g.fillRect(x + 3, GY - o.h * .72, o.w - 6, 6); g.fillRect(x + 3, GY - o.h * .36, o.w - 6, 6); posts.forEach(pp => { g.fillStyle = '#E3372A'; g.fillRect(x + pp, GY - o.h, 8, o.h); g.fillStyle = '#E5AC3E'; g.fillRect(x + pp - 1.5, GY - o.h - 4, 11, 5); }); if(o.type === 'gate'){ g.fillStyle = '#E5AC3E'; g.fillRect(x - 3, GY - o.h - 10, o.w + 6, 5); } } }
      for(const p of S.pk){ if(p.got) continue; const x = GX + (p.wx - S.dist), y = GY - p.y + Math.sin(now / 240 + p.wx) * 3; const gl = g.createRadialGradient(x, y - 12, 2, x, y - 12, 24); gl.addColorStop(0, 'rgba(255,225,140,.7)'); gl.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = gl; g.fillRect(x - 24, y - 36, 48, 48); spr(g, 'packet', x, y, 22); }
      for(let i = S.herd; i >= 1; i--){ const tt = S.t - i * .17, hs = S.hist.find(h => h.t >= tt), y = S.dead ? 0 : hs ? hs.y : 0, x = GX - i * 27; g.fillStyle = 'rgba(40,30,20,.18)'; g.beginPath(); g.ellipse(x, GY + 3, 13, 3, 0, 0, 7); g.fill(); spr(g, y > 3 ? 'leap' : 'stand', x, GY + 4 - y - (y > 3 ? 0 : Math.abs(Math.sin(S.t * 13 + i)) * 2.5), 40, y > 3); }
      g.fillStyle = 'rgba(40,30,20,.2)'; g.beginPath(); g.ellipse(GX, GY + 3, 18 - Math.min(8, S.y / 14), 4, 0, 0, 7); g.fill();
      if(S.dead) spr(g, 'fall', GX, GY + 6 - Math.max(-30, S.y), 58, false, Math.min(1.4, S.deadT * 3)); else spr(g, S.y > 3 ? 'leap' : 'stand', GX, GY + 5 - S.y - (S.y > 3 ? 0 : Math.abs(Math.sin(S.t * 13)) * 3), 58, S.y > 3);
      S.puffs = S.puffs.filter(p => (p.t += dt) < .4); S.puffs.forEach(p => { const k = p.t / .4, x = GX + (p.wx - S.dist); g.globalAlpha = (1 - k) * .6; g.fillStyle = '#FFF8E8'; [-1, 1].forEach(s => { g.beginPath(); g.arc(x + s * (10 + k * 14), GY + 2 - k * 6, 5, 0, 7); g.fill(); }); g.globalAlpha = 1; });
      g.restore();
      S.floats = S.floats.filter(f => (f.t += dt) < 1.4); S.floats.forEach(f => { g.globalAlpha = Math.max(0, 1 - f.t / 1.4); g.textAlign = 'center'; g.font = '700 16px Inter, system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,250,235,.9)'; g.strokeText(f.s, W / 2, GY * .3 - f.t * 20); g.fillStyle = '#E3372A'; g.fillText(f.s, W / 2, GY * .3 - f.t * 20); g.globalAlpha = 1; });
    }
    const WHY = {fence:'A fence caught a hoof.', gate:'The gate was a tall one.', bush:'Straight into the bush.', puddle:'Goats do not like getting wet.'};
    function end(){ over = true; cancelAnimationFrame(raf); const m = Math.floor(S.dist / 40), best = store.get('best.leap', 0) || 0, rk = rankOf(RANKS, m); if(m > best) store.set('best.leap', m);
      finish(ID, {n:S.packets, unit:S.packets === 1 ? 'red packet' : 'red packets', cn:rk.cn, en:rk.en, sum:(WHY[S.dead] || '') + ' You ran ' + m + ' metres with a herd of ' + (S.herd + 1) + '.' + (m > best && best ? ' A new best.' : best ? ' Your best is ' + Math.max(best, m) + '.' : '')}); }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); const b = store.get('best.leap', 0); if(b) q(ID, '.g-tick').textContent = 'Your best run: ' + b + ' metres. ' + ticketLine(ID); }, close(){ over = true; cancelAnimationFrame(raf); },
      auto(on){ bot = on; }, state(){ return S ? {m:Math.floor(S.dist / 40), packets:S.packets, herd:S.herd, v:Math.round(S.v), obs:S.obs.length, pk:S.pk.length, dead:S.dead} : null; },
      soak(sec){ const keep = [S, bot, over, W]; sim = true; bot = true; simLog = {deaths:{}, runs:[]}; W = W || 390; fresh(); let far = 0; for(let i = 0; i < sec * 60; i++){ update(1 / 60); far = Math.max(far, S.dist); } const r = {deaths:simLog.deaths, runs:simLog.runs.length, longest:Math.round(far / 40), list:simLog.runs.slice(0, 12), obs:S.obs.length, hist:S.hist.length}; sim = false; [S, bot, over] = keep; return r; } };
  })();

  /* ---------------- OVER THE RIDGE: hop across the mountain pass, row by row ---------------- */
  (function(){
    const ID = 'ridge', G = gameOf(ID), COLS = 7;
    const RANKS = [{min:0, cn:'小羊', en:'Kid Goat'}, {min:20, cn:'山羊', en:'Mountain Goat'}, {min:50, cn:'领头羊', en:'Lead Goat'}, {min:100, cn:'翻山越岭', en:'Over Every Ridge'}];
    let cv, g, W = 0, H = 0, T = 56, S = null, raf = 0, last = 0, over = true, bot = false, sim = false, simLog = null, down = null;
    function build(){
      R(ID).innerHTML = roomBar(G.cn, G.en) + '<div class="play">' +
        startHTML(G, '<div class="gt-art rd-art"><i class="rd-s1"></i><i class="rd-s2"></i><i class="rd-s3"></i><img class="rd-o" src="assets/goat/orange.webp" alt=""><img class="rd-g" src="assets/goat/stand.webp" alt=""><img class="rd-p" src="assets/goat/packet.webp" alt=""></div>',
          'Year Of The Goat', 'Cross the mountain pass', 'Tap to hop forward, swipe to step sideways or back. Mind the runaway oranges, ride the logs over the streams, and keep moving or the eagle comes.') + `
        <div class="view gt-game" hidden>
          <div class="hud"><div class="gt-steps"><b class="gt-n">0</b><span>rows</span></div><div class="lp-herd rd-msg"></div><div class="pk"><i></i><b class="gt-pk">0</b></div></div>
          <div class="gt-stage"><canvas aria-label="The goat on the mountain pass"></canvas><p class="gt-tip">Tap to hop forward. Swipe to step sideways.</p></div>
          <div class="gt-keys three"><button class="rd-l" aria-label="Step left">Left</button><button class="rd-u">Hop</button><button class="rd-r" aria-label="Step right">Right</button></div>
        </div>` + endHTML() + '</div>';
      wire(ID, start); cv = q(ID, 'canvas');
      const press = (dx, dy) => e => { e.preventDefault(); move(dx, dy); };
      q(ID, '.rd-l').addEventListener('pointerdown', press(-1, 0)); q(ID, '.rd-r').addEventListener('pointerdown', press(1, 0)); q(ID, '.rd-u').addEventListener('pointerdown', press(0, 1));
      cv.addEventListener('pointerdown', e => { e.preventDefault(); down = [e.clientX, e.clientY]; });
      cv.addEventListener('pointerup', e => { if(!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if(Math.max(Math.abs(dx), Math.abs(dy)) < 18) move(0, 1); else if(Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy < 0 ? 1 : -1); });
      document.addEventListener('keydown', e => { if(over || !R(ID).classList.contains('on')) return; const k = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1], ' ':[0, 1]}[e.key]; if(k){ e.preventDefault(); move(k[0], k[1]); } });
      addEventListener('resize', () => { if(cv && !over){ [g, W, H] = fitCanvas(cv); T = W / COLS; } }); ['stand','leap','fall','packet','orange','cloud'].forEach(gpic);
    }
    function gen(r){
      if(r < 3) return {type:'grass', bl:new Set(), item:null};
      const prev = S.rows[r - 1], prev2 = S.rows[r - 2], hard = Math.min(1, r / 120), run = prev.type !== 'grass' && prev2.type !== 'grass';
      const x = Math.random(), type = run ? 'grass' : x < .36 ? 'grass' : x < .7 ? 'roll' : 'stream';
      if(type === 'grass'){ const bl = new Set(), n = Math.floor(Math.random() * 3.4); while(bl.size < n) bl.add(Math.floor(Math.random() * COLS)); const free = [...Array(COLS).keys()].filter(c => !bl.has(c)); return {type, bl, item:Math.random() < .34 ? {c:free[Math.floor(Math.random() * free.length)]} : null}; }
      const dir = Math.random() < .5 ? -1 : 1;
      if(type === 'roll'){ const n = 1 + Math.floor(Math.random() * (1.6 + hard * 1.2)); return {type, dir, sp:(1.5 + hard * 2.1) * (.8 + Math.random() * .5), n, len:1, off:Math.random() * 20, rock:Math.random() < .35}; }
      return {type, dir, sp:(.85 + hard * 1.1) * (.8 + Math.random() * .5), n:2, len:Math.random() < .5 - hard * .25 ? 3 : 2, off:Math.random() * 20};
    }
    const mod = (a, p) => ((a % p) + p) % p;
    function cents(row, t){ const P = COLS + row.len + 2, out = []; for(let k = 0; k < row.n; k++) out.push(mod(row.off + k * P / row.n + row.dir * row.sp * t, P) - (row.len / 2 + 1)); return out; }
    const need = r => { while(S.rows.length <= r) S.rows.push(gen(S.rows.length)); return S.rows[r]; };
    function fresh(){ S = {rows:[], gx:3, gr:0, hop:null, top:0, packets:0, t:0, idle:0, eagle:null, dead:null, deadT:0, face:1, cam:0, floats:[], started:false, think:0}; need(18); }
    function start(){ view(ID, 'gt-game'); [g, W, H] = fitCanvas(cv); T = W / COLS; fresh(); over = false; q(ID, '.gt-n').textContent = '0'; q(ID, '.gt-pk').textContent = '0'; q(ID, '.rd-msg').textContent = ''; q(ID, '.gt-tip').hidden = false;
      cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); }
    function move(dx, dy){
      if(over || !S || S.dead || S.hop) return; if(!sim) audio(); const cur = S.rows[S.gr], nr = S.gr + dy; if(nr < 0 || nr < S.top - 3) return; const tr = need(nr); need(nr + 16);
      let col = Math.max(0, Math.min(COLS - 1, Math.round(S.gx) + dx)), nx = col; if(dy === 0 && cur.type === 'stream') nx = Math.max(0, Math.min(COLS - 1, S.gx + dx));
      if(dy === 0 && nx === S.gx) return; if(tr.type === 'grass' && tr.bl.has(col)){ if(!sim) tone(160, 0, .07, 'sine', .2, 110); return; }
      S.hop = {fx:S.gx, fr:S.gr, t:0}; S.gx = nx; S.gr = nr; if(dx) S.face = dx; S.started = true;
      if(!sim){ q(ID, '.gt-tip').hidden = true; pip(dy > 0 ? 500 + (S.gr % 8) * 30 : 420); }
      if(S.gr > S.top){ S.top = S.gr; S.idle = 0; if(S.eagle && S.eagle.t < 1.5){ S.eagle = null; if(!sim) q(ID, '.rd-msg').textContent = ''; } if(!sim) q(ID, '.gt-n').textContent = S.top; }
      if(tr.type === 'grass' && tr.item && tr.item.c === col){ tr.item = null; S.packets++; if(!sim){ coin(); q(ID, '.gt-pk').textContent = S.packets; S.floats.push({t:0, s:'+1', x:col, r:nr}); } }
    }
    function die(why){ S.dead = why; S.deadT = 0; if(sim){ simLog.deaths[why] = (simLog.deaths[why] || 0) + 1; simLog.runs.push(S.top); fresh(); return; } buzz(); bleat(196, .14); if(why === 'splash' || why === 'swept') noise(0, .25, 900, .5); }
    function safe(row, col, t){ if(row.type === 'grass') return !row.bl.has(col); if(row.type === 'roll') return [0, .12, .24, .36].every(d => cents(row, t + d).every(c => Math.abs(c - col) > 1.15)); return cents(row, t + .1).some(c => Math.abs(c - col) < row.len / 2 - .25); }
    function think(){ const cur = S.rows[S.gr], nxt = need(S.gr + 1), col = Math.round(S.gx);
      if(safe(nxt, col, S.t)) return move(0, 1);
      if(cur.type === 'grass'){ for(const d of [1, -1, 2, -2]){ const c = col + d; if(c >= 0 && c < COLS && !cur.bl.has(col + Math.sign(d)) && safe(nxt, c, S.t)) return move(Math.sign(d), 0); } }
      else if(cur.type === 'stream'){ if(S.gx < 1.2 && cur.dir < 0) move(1, 0); else if(S.gx > COLS - 2.2 && cur.dir > 0) move(-1, 0); }
      else if(cents(cur, S.t + .25).some(c => Math.abs(c - col) < 1.3)){ if(S.gr > 0 && safe(S.rows[S.gr - 1], col, S.t)) move(0, -1); } }
    function update(dt){
      if(S.dead){ S.deadT += dt; if(S.deadT > 1 && !sim) end(); return; }
      S.t += dt; if(S.hop){ S.hop.t += dt / .11; if(S.hop.t >= 1) S.hop = null; }
      const row = S.rows[S.gr], landed = !S.hop || S.hop.t > .55;
      if(row.type === 'stream'){ const on = cents(row, S.t).some(c => Math.abs(c - S.gx) < row.len / 2 + .08); if(on){ S.gx += row.dir * row.sp * dt; if(S.gx < -.45 || S.gx > COLS - .55){ die('swept'); return; } } else if(landed){ die('splash'); return; } }
      else if(row.type === 'roll' && landed && cents(row, S.t).some(c => Math.abs(c - S.gx) < .66)){ die(row.rock ? 'rock' : 'orange'); return; }
      if(S.started){ S.idle += dt; if(S.idle > 5 && !S.eagle){ S.eagle = {t:0}; if(!sim){ tone(1400, 0, .35, 'sawtooth', .05, 900); q(ID, '.rd-msg').textContent = 'Eagle! Keep moving'; } } }
      if(S.eagle){ S.eagle.t += dt; if(S.eagle.t >= 2){ die('eagle'); return; } }
      if(bot && !S.hop){ S.think -= dt; if(S.think <= 0){ S.think = .05; think(); } }
      S.cam += (S.gr - S.cam) * Math.min(1, dt * 8);
    }
    function loop(now){ if(over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); if(over) return; draw(dt); raf = requestAnimationFrame(loop); }
    function draw(dt){
      const BY = H * .7, now = performance.now(), yOf = r => BY - (r - S.cam) * T, lo = Math.max(0, Math.floor(S.cam - (H - BY) / T - 1)), hi = Math.ceil(S.cam + BY / T + 1);
      g.fillStyle = '#92CB70'; g.fillRect(0, 0, W, H);
      for(let r = lo; r <= hi; r++){ const row = need(r), y = yOf(r), top = y - T / 2;
        if(row.type === 'grass'){ g.fillStyle = r % 2 ? '#9CD27A' : '#90C96E'; g.fillRect(0, top, W, T + 1); for(let c = 0; c < COLS; c++){ if((r * 31 + c * 17) % 5 === 0){ g.fillStyle = '#7DB85E'; g.fillRect(c * T + T * .3, top + T * .6, 3, 6); g.fillRect(c * T + T * .38, top + T * .55, 3, 8); } } }
        else if(row.type === 'roll'){ g.fillStyle = '#EBD3A2'; g.fillRect(0, top, W, T + 1); g.fillStyle = 'rgba(160,120,60,.22)'; for(let x = mod(row.dir * now * .02, 26) - 26; x < W; x += 26) g.fillRect(x, y - 1.5, 13, 3); g.fillStyle = 'rgba(120,90,40,.25)'; g.fillRect(0, top, W, 3); g.fillRect(0, top + T - 3, W, 3); }
        else { g.fillStyle = '#6FBDE2'; g.fillRect(0, top, W, T + 1); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.6; for(let k = 0; k < 3; k++){ g.beginPath(); for(let x = 0; x <= W; x += 8) g.lineTo(x, top + T * (.25 + k * .25) + Math.sin((x + row.dir * now * .05 + k * 40) / 18) * 2.2); g.stroke(); } } }
      for(let r = hi; r >= lo; r--){ const row = S.rows[r], y = yOf(r);
        if(row.type === 'grass'){ row.bl.forEach(c => { const x = (c + .5) * T; if((r * 7 + c) % 2){ g.fillStyle = 'rgba(40,30,20,.18)'; g.beginPath(); g.ellipse(x, y + T * .3, T * .34, T * .1, 0, 0, 7); g.fill(); g.fillStyle = '#9A958C'; g.beginPath(); g.ellipse(x, y + T * .08, T * .36, T * .28, 0, 0, 7); g.fill(); g.fillStyle = '#B9B4AA'; g.beginPath(); g.ellipse(x - T * .08, y - T * .02, T * .2, T * .13, 0, 0, 7); g.fill(); }
            else { g.fillStyle = '#8A5A34'; g.fillRect(x - 3, y + T * .1, 6, T * .24); g.fillStyle = '#2F7D4A'; [[.36, .12], [.28, -.1], [.2, -.3]].forEach(p => { g.beginPath(); g.moveTo(x - T * p[0], y + T * p[1]); g.lineTo(x + T * p[0], y + T * p[1]); g.lineTo(x, y + T * (p[1] - .34)); g.fill(); }); g.fillStyle = '#F6A9C0'; g.beginPath(); g.arc(x + T * .1, y - T * .12, 2.6, 0, 7); g.fill(); } });
          if(row.item) spr(g, 'packet', (row.item.c + .5) * T, y + T * .28 + Math.sin(now / 240 + r) * 2, T * .4); }
        else if(row.type === 'roll'){ cents(row, S.t).forEach(c => { const x = (c + .5) * T, rot = c * row.dir * 2.2; g.fillStyle = 'rgba(40,30,20,.2)'; g.beginPath(); g.ellipse(x, y + T * .34, T * .34, T * .09, 0, 0, 7); g.fill();
            if(row.rock){ g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#8C877E'; g.beginPath(); g.moveTo(-T * .38, 0); g.lineTo(-T * .2, -T * .34); g.lineTo(T * .18, -T * .38); g.lineTo(T * .4, -T * .05); g.lineTo(T * .24, T * .34); g.lineTo(-T * .22, T * .36); g.fill(); g.fillStyle = '#A9A49A'; g.fillRect(-T * .14, -T * .2, T * .2, T * .12); g.restore(); }
            else { const im = gpic('orange'); if(okIm(im)){ g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, -T * .42, -T * .42, T * .84, T * .84 * im.naturalHeight / im.naturalWidth); g.restore(); } } }); }
        else cents(row, S.t).forEach(c => { const x = (c + .5) * T, w = row.len * T - 8, h = T * .62; g.fillStyle = '#8A5A34'; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2 + 3, w, h, h / 2) : g.rect(x - w / 2, y - h / 2 + 3, w, h); g.fill(); g.fillStyle = '#A9743F'; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h - 4, h / 2) : g.rect(x - w / 2, y - h / 2, w, h - 4); g.fill(); g.strokeStyle = 'rgba(90,55,25,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w / 2 + 14, y - 5); g.lineTo(x + w / 2 - 14, y - 5); g.moveTo(x - w / 2 + 22, y + 3); g.lineTo(x + w / 2 - 22, y + 3); g.stroke(); g.fillStyle = '#C99A62'; g.beginPath(); g.ellipse(x + (row.dir > 0 ? 1 : -1) * (w / 2 - 6), y - 2, 5, h / 2 - 4, 0, 0, 7); g.fill(); });
        if(r === S.gr || (S.hop && r === S.hop.fr)){ if(r !== S.gr && S.hop) continue;
          let gx = S.gx, gy = yOf(S.gr), lift = 0; if(S.hop){ const k = S.hop.t; gx = S.hop.fx + (S.gx - S.hop.fx) * k; gy = yOf(S.hop.fr) + (gy - yOf(S.hop.fr)) * k; lift = Math.sin(Math.PI * k) * T * .34; }
          const x = (gx + .5) * T;
          if(S.dead === 'splash' || S.dead === 'swept'){ const k = Math.min(1, S.deadT / .6); g.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, gy + T * .1, T * (.2 + k * .5), T * (.08 + k * .2), 0, 0, 7); g.stroke(); if(k < .5) spr(g, 'fall', x, gy + T * .34 + k * T * .5, T * .9 * (1 - k), false, k * 2); }
          else if(S.dead === 'eagle'){ const k = Math.min(1, S.deadT / .8); spr(g, 'fall', x, gy + T * .34 - k * H * .7, T * .95, false, k * 2); }
          else if(S.dead){ g.save(); g.translate(x, gy + T * .3); g.scale(1.25, .35); spr(g, 'stand', 0, 0, T * .95, S.face < 0); g.restore(); }
          else { g.fillStyle = 'rgba(40,30,20,.22)'; g.beginPath(); g.ellipse(x, gy + T * .32, T * (S.hop ? .2 : .3), T * .08, 0, 0, 7); g.fill(); spr(g, S.hop ? 'leap' : 'stand', x, gy + T * .36 - lift, T * .98, S.hop ? S.face > 0 : S.face < 0); } } }
      S.floats = S.floats.filter(f => (f.t += dt) < 1); S.floats.forEach(f => { g.globalAlpha = 1 - f.t; g.textAlign = 'center'; g.font = '700 15px Inter, system-ui, sans-serif'; g.fillStyle = '#16324A'; g.fillText(f.s, (f.x + .5) * T, yOf(f.r) - T * .5 - f.t * 24); g.globalAlpha = 1; });
      /* mist at the far end of the pass, and the eagle: a warning on both edges first, then the swoop */
      const mist = g.createLinearGradient(0, 0, 0, T * 1.6); mist.addColorStop(0, 'rgba(255,247,230,.95)'); mist.addColorStop(1, 'rgba(255,247,230,0)'); g.fillStyle = mist; g.fillRect(0, 0, W, T * 1.6);
      if(S.eagle && S.dead !== 'eagle'){ const k = S.eagle.t / 2, pulse = .5 + .5 * Math.sin(now / 90); g.fillStyle = 'rgba(227,55,42,' + (.35 + .5 * pulse) + ')'; [0, 1].forEach(s => { const x = s ? W - 8 : 8, d = s ? -1 : 1, y = yOf(S.gr); g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x + d * 16, y); g.lineTo(x, y + 16); g.fill(); });
        const ex = (S.gx + .5) * T + Math.sin(now / 300) * 30 * (1 - k), ey = -40 + (yOf(S.gr) - T * .3 + 40) * k * k, flap = Math.sin(now / 110) * 10; g.fillStyle = 'rgba(40,30,20,' + (.12 + .2 * k) + ')'; g.beginPath(); g.ellipse((S.gx + .5) * T, yOf(S.gr) + T * .3, T * (.3 + k * .4), T * .12, 0, 0, 7); g.fill();
        g.fillStyle = '#4A3526'; g.beginPath(); g.moveTo(ex, ey + 10); g.lineTo(ex - 46, ey - 8 - flap); g.lineTo(ex - 18, ey + 2); g.lineTo(ex, ey - 6); g.lineTo(ex + 18, ey + 2); g.lineTo(ex + 46, ey - 8 - flap); g.fill(); g.fillStyle = '#F4EBDD'; g.beginPath(); g.arc(ex, ey - 4, 5, 0, 7); g.fill(); g.fillStyle = '#E5AC3E'; g.fillRect(ex - 1.5, ey, 3, 5); }
    }
    const WHY = {orange:'Flattened by a runaway orange.', rock:'A boulder came through.', splash:'Into the stream. Goats do not like getting wet.', swept:'The log carried you off downstream.', eagle:'The eagle got there first. Keep moving next time.'};
    function end(){ over = true; cancelAnimationFrame(raf); const n = S.top, best = store.get('best.ridge', 0) || 0, rk = rankOf(RANKS, n); if(n > best) store.set('best.ridge', n);
      finish(ID, {n:S.packets, unit:S.packets === 1 ? 'red packet' : 'red packets', cn:rk.cn, en:rk.en, sum:(WHY[S.dead] || '') + ' You crossed ' + n + (n === 1 ? ' row.' : ' rows.') + (n > best && best ? ' A new best.' : best ? ' Your best is ' + Math.max(best, n) + '.' : '')}); }
    ROOMS[ID] = { open(){ if(!R(ID).innerHTML) build(); over = true; cancelAnimationFrame(raf); intro(ID); const b = store.get('best.ridge', 0); if(b) q(ID, '.g-tick').textContent = 'Your best crossing: ' + b + ' rows. ' + ticketLine(ID); }, close(){ over = true; cancelAnimationFrame(raf); },
      auto(on){ bot = on; }, state(){ return S ? {top:S.top, gr:S.gr, gx:+S.gx.toFixed(2), packets:S.packets, dead:S.dead, eagle:!!S.eagle, rows:S.rows.length, type:S.rows[S.gr].type} : null; },
      soak(sec){ const keep = [S, bot, over]; sim = true; bot = true; simLog = {deaths:{}, runs:[]}; fresh(); let far = 0, made = 0; for(let i = 0; i < sec * 60; i++){ update(1 / 60); far = Math.max(far, S.top); made = Math.max(made, S.rows.length); } const kinds = {}; S.rows.forEach(r => kinds[r.type] = (kinds[r.type] || 0) + 1);
        const r = {deaths:simLog.deaths, runs:simLog.runs.length, longest:far, list:simLog.runs.slice(0, 14), rowsHeld:made, kinds}; sim = false; [S, bot, over] = keep; return r; } };
  })();
})();
