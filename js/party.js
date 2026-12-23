/* ============================================================
   SHOUT IT OUT (the lilac door): one phone, the whole room. A card comes up, somebody reads or acts it,
   the room shouts the answer. Sixty seconds a round. No sign up, no tickets: it is for the visiting days themselves.
   Decks: titles (from the same checked list as the challenge), things seen at New Year, greetings (from SAY).
   ============================================================ */
(function(){
  const SECONDS = 60;
  const SEEN = ['Mandarin oranges', 'A red packet', 'Lion dance', 'Pineapple tarts', 'Firecrackers', 'Reunion dinner', 'Tossing yu sheng', 'Steamboat', 'Love letters', 'Spring cleaning',
    'New clothes', 'Red lanterns', 'Kueh bangkit', 'Pussy willow', 'The snack tray', 'The God of Fortune', 'Couplets on the door', 'Nian gao', 'Peanut cookies', 'The big drum',
    'Queueing for new notes', "Auntie asking when you're getting married", 'Falling asleep after lunch', 'Counting red packet money', 'Too full for one more cookie', 'Sweeping the floor',
    "The whole family photo", 'A goat', 'Bak kwa', 'A game of mahjong', 'Carrying gifts up the stairs', 'Peeling an orange',
    'Giving two oranges', 'Taking a red packet with both hands', 'Sparklers', 'The lion plucking the greens', 'The Chinatown light up', 'The Chingay parade', 'Kueh lapis', 'Kueh bahulu',
    'Prawn rolls', 'Arrowhead chips', 'Cracking melon seeds', 'Abalone', 'Pen cai', 'A whole steamed fish', 'Dumplings', 'Longevity noodles', 'A new haircut', 'New shoes', 'A cheongsam',
    'Peach blossom', 'A kumquat tree', 'The fortune character hung upside down', 'The twelve zodiac animals', 'A traffic jam on the way to visit', 'Shouting huat ah', 'Staying up past midnight',
    'Playing cards with the cousins', 'Uncle asleep on the sofa', 'Hiding the broom', 'Cousins comparing red packets', 'Grandma cooking for twenty', 'Shoes piled up at the door',
    'Queueing for bak kwa', 'New Year songs on repeat', 'Shuffling mahjong tiles', 'A second helping of yu sheng', 'Washing up after reunion dinner', 'Folding red packets', 'A lucky draw',
    'The God of Fortune giving out sweets', 'Visiting three houses in one day', 'Calling everyone to the table'];
  /* extra greetings for the game only (the Say room keeps its shorter, sorted list). Common four character New Year wishes. */
  const HEARD = [['大吉大利','dà jí dà lì','Great luck and great profit'],['财源广进','cái yuán guǎng jìn','May wealth flow in from every side'],['龙马精神','lóng mǎ jīng shén','The vigour of a dragon and a horse'],
    ['学业进步','xué yè jìn bù','Progress in your studies'],['生意兴隆','shēng yì xīng lóng','A thriving business'],['笑口常开','xiào kǒu cháng kāi','May you always be smiling'],['花开富贵','huā kāi fù guì','Blossoms that bring wealth and honour'],
    ['出入平安','chū rù píng ān','Safe wherever you go'],['一帆风顺','yī fān fēng shùn','Smooth sailing'],['吉祥如意','jí xiáng rú yì','Good fortune, just as you wish'],['福星高照','fú xīng gāo zhào','May the lucky star shine on you'],
    ['招财进宝','zhāo cái jìn bǎo','Wealth and treasure coming in'],['金玉满堂','jīn yù mǎn táng','A hall full of gold and jade'],['五福临门','wǔ fú lín mén','Five blessings at your door'],['青春常驻','qīng chūn cháng zhù','Forever young'],
    ['事业有成','shì yè yǒu chéng','Success in your career'],['阖家平安','hé jiā píng ān','Peace for the whole family'],['岁岁平安','suì suì píng ān','Peace year after year'],['喜气洋洋','xǐ qì yáng yáng','Full of joy'],
    ['三羊开泰','sān yáng kāi tài','Three goats bring good fortune'],['财运亨通','cái yùn hēng tōng','Smooth fortunes in wealth'],['马到成功','mǎ dào chéng gōng','Success from the very start'],['鸿运当头','hóng yùn dāng tóu','Great luck right ahead'],
    ['大展宏图','dà zhǎn hóng tú','May your big plans come true'],['万象更新','wàn xiàng gēng xīn','Everything fresh and new'],['春风得意','chūn fēng dé yì','Riding the spring breeze'],['合家欢乐','hé jiā huān lè','Joy for the whole family'],
    ['快高长大','kuài gāo zhǎng dà','Grow tall and strong'],['平安喜乐','píng ān xǐ lè','Peace and joy'],['好运连连','hǎo yùn lián lián','Luck after luck'],['健康长寿','jiàn kāng cháng shòu','Health and a long life'],
    ['恭喜发财','gōng xǐ fā cái','Wishing you prosperity'],['新年快乐','xīn nián kuài lè','Happy New Year'],['万事如意','wàn shì rú yì','May everything go as you wish'],['身体健康','shēn tǐ jiàn kāng','Good health'],
    ['年年有余','nián nián yǒu yú','Plenty left over, year after year'],['步步高升','bù bù gāo shēng','A step higher with every step'],['心想事成','xīn xiǎng shì chéng','May all your wishes come true']];
  const DECKS = {
    /* tilt: played with the phone on the holder's forehead, so they cannot see the card (Kien, 22 Dec 2026). Heard At New Year stays a read-aloud deck. */
    who:   {cn:'叫人',   en:'Who Is That',       tilt:1, how:'Phone on your forehead. The room reads out the relative, you shout what to call them. Tilt down when you get it.', lead:'Read this aloud',
            h2:'You name the relative', step:'The room reads the card aloud. You shout what to call that relative.', kick:'Read it aloud to them'},
    seen:  {cn:'过年',   en:'Seen At New Year',  tilt:1, how:'Phone on your forehead. The room acts out the card, you guess it. Tilt down when you get it.', lead:'Act it or describe it. Keep the words to yourself.',
            h2:'You guess, the room acts', step:'The room acts out or describes the card. No saying the words.', kick:'Act it out for them'},
    heard: {cn:'吉祥话', en:'Heard At New Year', how:'One person reads the first half aloud. First to finish the greeting wins the card.', lead:'Read the first half aloud'}
  };
  const piles = {};   /* the cards each deck has not shown yet, so a second round starts where the first stopped */
  let deck = 'who', cards = [], n = 0, score = 0, t0 = 0, raf = 0, over = true, shown = false;
  const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function make(d){
    if(d === 'who') return ROUNDS.map(r => { const p = keysOf(r.p), a = lookup(p, state.sex).fwd[r.pick || 0]; return a ? {f:r.q || chainEn(p), b:a, py:pinyin(a), en:gloss(a)} : null; }).filter(Boolean);
    if(d === 'seen') return SEEN.map(f => ({f}));
    const seen = {}, list = [SAY.first].concat(SAY.elder, SAY.peer, SAY.junior, SAY.goat).filter(g => g.cn.length === 4 && g.py.split(' ').length === 4).map(g => ({cn:g.cn, py:g.py, en:g.en.split('. ')[0].replace(/\.$/, '')}))
      .concat(HEARD.map(h => ({cn:h[0], py:h[1], en:h[2]}))).filter(g => seen[g.cn] ? false : (seen[g.cn] = 1));
    return list.map(g => ({half:g.cn.slice(0,2), hpy:g.py.split(' ').slice(0,2).join(' '), f:g.en, b:g.cn, py:g.py}));
  }
  const view = v => $$('#room-shout .view').forEach(e => e.hidden = !e.classList.contains(v));
  function build(){
    if($('#room-shout .pt-pick')) return;
    $('#room-shout').innerHTML = roomBar('大家玩', 'Shout It Out') + '<div class="play"></div>';
    $('#room-shout .play').insertAdjacentHTML('beforeend', `
      <div class="view pt-pick">
        <div class="p-copy"><span class="kick"><b>抢答</b>Shout It Out</span><h2>One phone, the whole room</h2><p>Pick a deck. A card comes up, the room shouts. Sixty seconds a round.</p></div>
        <div class="pt-decks">${Object.keys(DECKS).map(k => '<button class="pt-deck" data-deck="' + k + '"><b>' + DECKS[k].cn + '</b><span><strong>' + DECKS[k].en + '</strong>' + DECKS[k].how + '</span></button>').join('')}</div>
      </div>
      <div class="view pt-ready" hidden>
        <div class="p-copy"><span class="kick" id="pt-rk"></span><h2 id="pt-rh"></h2></div>
        <ol class="pt-steps"><li><b>1</b><span>Turn the phone sideways and hold it to your forehead, screen facing the room.</span></li><li><b>2</b><span id="pt-rs"></span></li><li><b>3</b><span><strong>Tilt down</strong> when you get it. <strong>Tilt up</strong> to pass.</span></li></ol>
        <div class="e-btns"><button class="btn" id="pt-hgo">I'm Ready</button><button class="btn line" id="pt-hback">Choose Another Deck</button></div>
        <p class="pt-hnote">Sixty seconds. If your phone asks to use motion, say yes. No tilt on this phone? A friend can tap for you.</p>
      </div>
      <div class="view pt-game" hidden>
        <div class="hud"><div class="fuse"><i id="pt-fuse"><s></s></i></div><div class="pk"><i></i><b id="pt-n">0</b></div></div>
        <div class="pt-cardwrap"><div class="pt-card" id="pt-card"></div><div class="pt-flash" id="pt-flash" aria-live="assertive"><i></i><b></b></div></div>
        <div class="pt-btns" id="pt-btns"></div>
      </div>
      <div class="view pt-end" hidden>
        <div class="pt-score"><small id="pt-deckname"></small><b id="pt-total">0</b><span id="pt-sum"></span></div>
        <div class="e-btns"><div class="e-two"><button class="btn" id="pt-again">Play Again</button><button class="btn line" data-go="games">Other Games</button></div><button class="btn line" id="pt-other">Choose Another Deck</button></div>
      </div>`);
    $$('.pt-deck').forEach(b => b.onclick = () => { deck = b.dataset.deck; const d = DECKS[deck]; if(!d.tilt){ start(); return; } $('#pt-rk').innerHTML = '<b>' + d.cn + '</b>' + d.en; $('#pt-rh').textContent = d.h2; $('#pt-rs').textContent = d.step; view('pt-ready'); });
    $('#pt-again').onclick = () => DECKS[deck].tilt ? headAsk() : start(); $('#pt-hgo').onclick = headAsk; $('#pt-hback').onclick = () => view('pt-pick'); $('#pt-other').onclick = () => view('pt-pick');
  }
  function start(){ audio(); clearTimeout(ft); busy = false; $('#pt-flash').classList.remove('on'); cards = (piles[deck] || []).slice(); if(cards.length < 30){ const have = cards.map(c => c.b || c.f); cards = cards.concat(shuffle(make(deck)).filter(c => !have.includes(c.b || c.f))); } n = 0; score = 0; over = false; $('#pt-n').textContent = '0'; view('pt-game'); card(); t0 = performance.now(); tick(); pip(660); }
  function tick(){ if(over) return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000)); $('#pt-fuse').style.width = (left * 100) + '%'; $('#pt-fuse').classList.toggle('hot', left < .2); if(left <= 0){ end(); return; } raf = requestAnimationFrame(tick); }
  function card(){
    if(n >= cards.length){ cards = cards.concat(shuffle(make(deck))); }
    const c = cards[n], d = DECKS[deck]; shown = !c.b;
    $('#pt-card').innerHTML = '<small>' + d.lead + '</small>' + (c.half ? '<b class="cn">' + c.half + '<i>＿＿</i></b><em>' + c.hpy + ' …</em><span>' + esc(c.f) + '</span>' : '<b>' + esc(c.f) + '</b>') + '<div class="pt-ans" id="pt-ans" hidden><b>' + (c.b || '') + '</b><em>' + (c.py || '') + '</em>' + (c.en ? '<span>' + esc(c.en) + '</span>' : '') + '</div>';
    const el = $('#pt-card'); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); buttons();
  }
  function buttons(){
    const box = $('#pt-btns');
    if(!shown){ box.innerHTML = '<button class="btn" id="pt-show">Show The Answer</button>'; $('#pt-show').onclick = () => { shown = true; $('#pt-ans').hidden = false; clack(); buttons(); }; return; }
    box.innerHTML = '<button class="btn jade" id="pt-yes">' + (deck === 'seen' ? 'Guessed It' : 'Someone Got It') + '</button><button class="btn line" id="pt-no">' + (deck === 'seen' ? 'Pass' : 'Nobody Did') + '</button>';
    $('#pt-yes').onclick = () => { if(over || busy) return; score++; $('#pt-n').textContent = score; coin(); const k = $('#room-shout .pk'); k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); flash(1); };
    $('#pt-no').onclick = () => { if(over || busy) return; buzz(); flash(0); };
  }
  /* the whole card turns green (got it) or red (passed) with a big mark, so the room can tell from across it */
  let busy = false, ft = 0;
  function flash(ok){ busy = true; const f = $('#pt-flash'), d = deck === 'seen'; f.className = 'pt-flash ' + (ok ? 'yes' : 'no'); f.querySelector('b').textContent = ok ? (d ? 'Guessed it' : 'Got it') : (d ? 'Passed' : 'Nobody got it'); void f.offsetWidth; f.classList.add('on');
    clearTimeout(ft); ft = setTimeout(() => { f.classList.remove('on'); busy = false; if(over) return; n++; card(); }, 750);
  }
  function end(){ headOff(); over = true; cancelAnimationFrame(raf); piles[deck] = cards.slice(n + 1); view('pt-end'); fanfare(); if(window.earn) earn('shout');
    $('#pt-deckname').textContent = DECKS[deck].en; $('#pt-total').textContent = score;
    $('#pt-sum').textContent = score === 0 ? 'Sixty seconds, no cards. The room is still warming up.' : 'Sixty seconds, ' + score + (score === 1 ? ' card' : ' cards') + ' to the room.'; }
  function stop(){ headOff(); if(!over && cards.length) piles[deck] = cards.slice(n + 1); over = true; cancelAnimationFrame(raf); clearTimeout(ft); busy = false; const f = $('#pt-flash'); f && f.classList.remove('on'); }

  /* ---------------- PHONE ON THE FOREHEAD: how Who Is That and Seen At New Year are played ----------------
     The holder cannot see the card: the phone is sideways on their forehead, screen to the room.
     Which way the screen faces comes from the phone's tilt sensor. The screen's own "up" component is cos(beta) x cos(gamma):
     near 0 while the phone is upright, towards -1 as the screen tips to the floor (guessed), towards +1 as it tips to the ceiling (pass).
     A helper can also tap Got It or Pass, which is the fallback where there is no sensor or motion is refused. */
  let hd = {on:false}, wake = null;
  const rad = d => d * Math.PI / 180;
  function headBuild(){
    if($('#pt-head')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="pt-head" id="pt-head" hidden><div class="pt-hbox" id="pt-hbox">
      <div class="pt-hbar"><i id="pt-hfuse"></i></div>
      <div class="pt-hmid"><small id="pt-hk"></small><b id="pt-hw"></b><span id="pt-ha"></span><em id="pt-hs"></em></div>
      <div class="pt-htap"><button id="pt-hno">Pass</button><button id="pt-hquit">Stop</button><button id="pt-hyes">Got It</button></div></div></div>`);
    $('#pt-hyes').onclick = () => headAnswer(1); $('#pt-hno').onclick = () => headAnswer(0); $('#pt-hquit').onclick = () => { if(hd.state === 'play') end(); else { headOff(); view('pt-ready'); } };
  }
  async function headAsk(){
    audio(); let ok = true;
    try{ if(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') ok = (await DeviceOrientationEvent.requestPermission()) === 'granted'; }catch(e){ ok = false; }
    headGo(ok);
  }
  function headGo(sensor){
    headBuild(); clearTimeout(ft); busy = false; cancelAnimationFrame(raf);
    cards = (piles[deck] || []).slice(); if(cards.length < 30){ const have = cards.map(c => c.b || c.f); cards = cards.concat(shuffle(make(deck)).filter(c => !have.includes(c.b || c.f))); }
    n = 0; score = 0; over = false;
    hd = {on:true, state:'count', armed:false, seen:false, sensor, flip:1, c:3};
    const el = $('#pt-head'); el.hidden = false; el.className = 'pt-head'; document.body.classList.add('pt-heading');
    addEventListener('deviceorientation', headTilt);
    try{ navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); }catch(e){}
    $('#pt-hfuse').style.transform = 'scaleX(1)'; $('#pt-hk').textContent = 'Phone on your forehead'; $('#pt-hs').textContent = 'Screen facing the room'; $('#pt-ha').textContent = '';
    const count = () => { if(!hd.on || hd.state !== 'count') return; if(hd.c === 0){ hd.state = 'play'; hd.armed = false; t0 = performance.now(); headCard(); headTick(); pip(880);
        setTimeout(() => { if(hd.on && hd.state === 'play' && !hd.seen) $('#pt-hs').textContent = 'No tilt on this phone. A friend can tap Got It or Pass.'; }, 2500); return; }
      $('#pt-hw').textContent = hd.c; pip(520); hd.c--; hd.timer = setTimeout(count, 1000); };
    count();
  }
  function headCard(){ if(n >= cards.length) cards = cards.concat(shuffle(make(deck))); const c = cards[n]; $('#pt-hk').textContent = DECKS[deck].kick; $('#pt-hw').textContent = c.f; $('#pt-ha').innerHTML = c.b ? 'They should say <b>' + c.b + '</b>' + (c.py ? ' ' + c.py : '') : ''; $('#pt-hs').textContent = hd.seen || !hd.sensor ? 'Tilt down: guessed  ·  Tilt up: pass' : $('#pt-hs').textContent;
    const w = $('#pt-hw'); w.classList.toggle('long', cards[n].f.length > 22); w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); }
  function headTick(){ if(!hd.on || hd.state !== 'play') return; const left = Math.max(0, 1 - (performance.now() - t0) / (SECONDS * 1000)); $('#pt-hfuse').style.transform = 'scaleX(' + left.toFixed(4) + ')'; $('#pt-head').classList.toggle('hot', left < .17);
    if(left <= 0){ try{ navigator.vibrate && navigator.vibrate([120, 60, 120]); }catch(e){} end(); return; } raf = requestAnimationFrame(headTick); }
  function headTilt(e){
    if(!hd.on || e.beta == null || e.gamma == null) return;
    const up = Math.cos(rad(e.beta)) * Math.cos(rad(e.gamma)), side = -Math.cos(rad(e.beta)) * Math.sin(rad(e.gamma));
    if(!hd.seen){ hd.seen = true; if(hd.state === 'play') $('#pt-hs').textContent = 'Tilt down: guessed  ·  Tilt up: pass'; }
    /* keep the words the right way up whichever way round the phone was turned */
    if(Math.abs(side) > .5){ const f = side > 0 ? 1 : -1; if(f !== hd.flip){ hd.flip = f; $('#pt-hbox').classList.toggle('flip', f < 0); } }
    if(hd.state !== 'play' || busy) return;
    if(!hd.armed){ if(Math.abs(up) < .35) hd.armed = true; return; }
    if(up < -.62) headAnswer(1); else if(up > .62) headAnswer(0);
  }
  function headAnswer(ok){
    if(!hd.on || hd.state !== 'play' || busy || over) return; busy = true; hd.armed = false;
    if(ok){ score++; coin(); } else buzz(); try{ navigator.vibrate && navigator.vibrate(ok ? 60 : [40, 40, 40]); }catch(e){}
    const el = $('#pt-head'); el.classList.add(ok ? 'yes' : 'no'); $('#pt-hk').textContent = ok ? 'That makes ' + score : 'Next one'; $('#pt-hw').textContent = ok ? 'Guessed it' : 'Passed'; $('#pt-hw').classList.remove('long'); $('#pt-ha').textContent = '';
    clearTimeout(ft); ft = setTimeout(() => { el.classList.remove('yes', 'no'); busy = false; if(over || !hd.on) return; n++; headCard(); }, 850);
  }
  function headOff(){ if(!hd.on) return; hd.on = false; clearTimeout(hd.timer); removeEventListener('deviceorientation', headTilt); document.body.classList.remove('pt-heading'); const el = $('#pt-head'); if(el){ el.hidden = true; el.classList.remove('yes', 'no', 'hot'); } try{ wake && wake.release(); }catch(e){} wake = null; }
  (window.ROOMS = window.ROOMS || {}).shout = { open(){ build(); stop(); view('pt-pick'); }, close: stop };
})();
