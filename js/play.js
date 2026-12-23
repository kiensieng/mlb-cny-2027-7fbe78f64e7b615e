/* ============================================================
   THE 叫人 CHALLENGE (the pink door): thirty seconds, name the relative, collect red packets.
   The standard game needs no set up. A family's own game is passed in by family.js.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const SECONDS = 30;
  let rounds = [], order = [], n = 0, score = 0, streak = 0, missed = [], t0 = 0, raf = 0, locked = false, over = true, beat = 0, mode = 'standard', famName = '';

  /* turn the content's paths into questions */
  function standard(){
    return ROUNDS.map(r => { const p = keysOf(r.p), f = lookup(p, state.sex).fwd, a = f[r.pick || 0]; if(!a) return null;
      return {q: r.q || chainEn(p), a, py: pinyin(a), male: p[p.length-1].male, gen: genOf(p), who: portraitOf(p)}; }).filter(Boolean);
  }
  const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function options(r){
    const others = uniq(rounds.filter(x => x.a !== r.a).map(x => x.a));
    const near = shuffle(uniq(rounds.filter(x => x.a !== r.a && x.male === r.male && x.gen === r.gen).map(x => x.a)));
    const same = shuffle(uniq(rounds.filter(x => x.a !== r.a && x.male === r.male).map(x => x.a)));
    const picks = uniq([near[0], same.find(x => x !== near[0]), ...shuffle(others)].filter(Boolean)).slice(0, 2);
    return shuffle([r.a, ...picks]);
  }

  function view(v){ $$('#room-play .view').forEach(e => e.hidden = !e.classList.contains(v)); }
  function build(){
    $('#room-play').innerHTML = roomBar('玩一玩', 'The Call Them Right Challenge') + `
    <div class="play">
      <div class="view p-start">
        <div class="lineup">${['kidF','elderM','midF','peerM','elderF','midM','peerF','kidM'].map((p,i) => '<img src="assets/people/' + p + '.webp" alt="" style="--i:' + i + '">').join('')}</div>
        <div class="p-copy">
          <span class="kick"><b>先叫人</b>Call Them First</span>
          <h2 id="p-title">Thirty seconds at the door</h2>
          <p id="p-line">A relative steps out. Tap what you call them. Every right answer is a red packet.</p>
          <div class="beat" id="p-beat" hidden></div>
        </div>
        <div class="p-foot"><button class="btn" id="p-go">Start</button><p class="best" id="p-best"></p><button class="link" id="p-party" data-go="shout">With the family: play Shout It Out</button><button class="link g-more" data-go="games">More games</button></div>
      </div>
      <div class="view p-game" hidden>
        <div class="hud"><div class="fuse"><i id="fuse"><s></s></i></div><div class="pk"><i></i><b id="pk-n">0</b></div></div>
        <div class="doorway"><div class="arch"><span class="lan l1"></span><span class="lan l2"></span><img id="p-who" alt=""><em class="plus" id="p-plus"></em></div></div>
        <div class="ask"><small id="p-you"></small><b id="p-q"></b></div>
        <div class="opts" id="p-opts"></div>
      </div>
      <div class="view p-end" hidden>
        <div class="pile"><div class="hb" id="hb"><div class="hb-card"><b id="e-n">0</b><span>red packets</span></div><div class="hb-front"><i class="hb-seal">福</i></div><div class="hb-flap"><i></i></div></div></div>
        <div class="rank"><b id="e-cn"></b><span id="e-en"></span></div>
        <p class="e-sum" id="e-sum"></p>
        <div class="e-miss" id="e-miss"></div>
        <div class="e-btns">
          <div class="e-two"><button class="btn" id="p-again">Play Again</button><button class="btn line" data-go="games">Other Games</button></div>
          <button class="btn line" id="p-share">Challenge The Family</button>
          <button class="btn jade" id="p-enter">Enter The Draw</button>
        </div>
      </div>
    </div>`;
    $('#p-go').onclick = start; $('#p-again').onclick = start;
    $('#p-share').onclick = () => share({title:'The Call Them Right Challenge', text: score ? 'I collected ' + score + (score === 1 ? ' red packet' : ' red packets') + ' in 30 seconds, naming relatives. Your turn.' : 'Thirty seconds to name the relatives at the door. Your turn.', url: SITE_URL + '#play' + (score ? '&beat=' + score : '')});
    $('#p-enter').onclick = () => openEntry({packets: score});
  }
  function intro(){
    over = true; cancelAnimationFrame(raf); view('p-start');
    const best = store.get('best', 0);
    $('#p-title').textContent = mode === 'family' ? famName + ' edition' : 'Thirty seconds at the door';
    $('#p-line').textContent = mode === 'family' ? 'Your own relatives, by name. Tap what you call each one. Every right answer is a red packet.' : 'A relative steps out. Tap what you call them. Every right answer is a red packet.';
    $('#p-beat').hidden = !beat; if(beat) $('#p-beat').innerHTML = 'Someone in the family got <b>' + beat + '</b>. Beat it.';
    $('#p-best').textContent = (best ? 'Your best so far: ' + best + '. ' : '') + (mode === 'standard' ? ticketLine('play') : '');
  }
  function start(){
    audio(); if(mode === 'standard') rounds = standard();
    order = shuffle(rounds); n = 0; score = 0; streak = 0; missed = []; locked = false; over = false;
    $('#pk-n').textContent = '0'; view('p-game'); next(); t0 = performance.now(); tick(); pip(660);
  }
  function tick(){
    if(over) return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000));
    $('#fuse').style.width = (left * 100) + '%'; $('#fuse').classList.toggle('hot', left < .2);
    if(left <= 0){ end(); return; } raf = requestAnimationFrame(tick);
  }
  function next(){
    if(n >= order.length){ order = order.concat(shuffle(rounds)); }
    const r = order[n]; locked = false;
    $('#p-q').textContent = r.q; $('#p-you').textContent = r.you || ('You call ' + (r.male ? 'him' : 'her'));
    const img = $('#p-who'); img.classList.remove('in'); img.src = 'assets/people/' + r.who + '.webp'; void img.offsetWidth; img.classList.add('in');
    const box = $('#p-opts'); box.innerHTML = '';
    options(r).forEach(o => { const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = '<b>' + o + '</b><span>' + (pinyin(o) || '&nbsp;') + '</span>'; b.onclick = () => pick(b, o, r); box.appendChild(b); });
  }
  function pick(b, o, r){
    if(locked || over) return; locked = true;
    if(o === r.a){
      streak++; const bonus = streak > 0 && streak % 3 === 0 ? 1 : 0; score += 1 + bonus; b.classList.add('yes'); coin(); if(bonus) setTimeout(coin, 140);
      const p = $('#p-plus'); p.textContent = bonus ? '+2 连中' : '+1'; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
      const k = $('.pk'); k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); $('#pk-n').textContent = score;
      setTimeout(() => { n++; if(!over) next(); }, 420);
    }else{
      streak = 0; b.classList.add('no'); buzz(); missed.push(r);
      $$('#p-opts .opt').forEach(x => { if(x.querySelector('b').textContent === r.a) x.classList.add('yes'); });
      setTimeout(() => { n++; if(!over) next(); }, 1050);
    }
  }
  function end(){
    over = true; cancelAnimationFrame(raf); view('p-end');
    const hb = $('#hb'); hb.classList.remove('open'); void hb.offsetWidth;
    if(still()){ hb.classList.add('open'); fanfare(); } else { setTimeout(() => { hb.classList.add('open'); rustle(); }, 650); setTimeout(fanfare, 1050); }
    if(!still() && score){ const pile = $('.pile'); $$('.pile .fall').forEach(e => e.parentNode.removeChild(e)); for(let i = 0; i < Math.min(score, 14); i++){ const e = document.createElement('i'); e.className = 'fall'; e.style.cssText = 'left:' + (6 + Math.random() * 88) + '%;animation-delay:' + (1.05 + i * .07) + 's;--r:' + (Math.random() * 80 - 40) + 'deg'; pile.appendChild(e); } }
    const rank = RANKS.filter(k => score >= k.min).pop(), best = store.get('best', 0);
    if(mode === 'standard' && score > best) store.set('best', score);
    markPlayed('play');
    /* a visitor already in the draw gets the game's ticket at once; everyone else is shown the way in */
    const inDraw = (window.drawState && drawState().ticket); if(window.syncTickets) syncTickets();
    const pe = $('#p-enter'); pe.hidden = RN.state === 'over' && !inDraw; pe.textContent = inDraw ? 'See My Ticket' : RN.state === 'open' ? 'Enter The Lucky Draw' : 'This Week\'s Draw';
    $('#e-cn').textContent = rank.cn; $('#e-en').textContent = rank.en;
    $('#e-sum').textContent = (beat && score > beat ? 'You beat ' + beat + '. ' : beat && score <= beat ? beat + ' still stands. ' : '') + (score > best && best && mode === 'standard' ? 'A new best.' : score === 0 ? 'Nobody saw that. Try again.' : 'Thirty seconds, ' + score + (score === 1 ? ' red packet.' : ' red packets.'));
    const m = uniq(missed.map(r => r.a)).slice(0, 3).map(a => { const r = missed.find(x => x.a === a); return '<li><b>' + a + '</b><span>' + (r.py ? r.py + ' · ' : '') + esc(r.q) + '</span></li>'; }).join('');
    $('#e-miss').innerHTML = m ? '<small>Worth another look</small><ul>' + m + '</ul>' : '';
    let c = 0; const el = $('#e-n'); el.textContent = '0'; const step = () => { if(c < score){ c++; el.textContent = c; setTimeout(step, Math.max(30, 420 / (score || 1))); } }; setTimeout(step, still() ? 0 : 1050);
  }
  ROOMS.play = {
    open(arg){ arg = arg || {}; if(!$('#room-play').innerHTML) build();
      beat = arg.beat || 0; mode = arg.rounds ? 'family' : 'standard'; if(arg.rounds){ rounds = arg.rounds; famName = arg.name || 'Family'; } intro(); },
    close(){ over = true; cancelAnimationFrame(raf); }
  };
})();
