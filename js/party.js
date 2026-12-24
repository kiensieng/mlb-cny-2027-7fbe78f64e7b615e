/* ============================================================
   SHOUT IT OUT (the lilac door): one phone, the whole room. A card comes up, somebody reads or acts it,
   the room shouts the answer. Sixty seconds a round. No sign up, no tickets: it is for the visiting days themselves.
   Decks: titles (from the same checked list as the challenge), things seen at New Year, greetings (from SAY).
   ============================================================ */
(function(){
  const SECONDS = 60;
  /* every card has to be easy to act out with no words (Kien, 24 Dec 2026): things you can mime in a few seconds, nothing that needs explaining */
  const SEEN = ['Mandarin oranges', 'A red packet', 'Lion dance', 'Firecrackers', 'Tossing yu sheng', 'Steamboat', 'Spring cleaning', 'Red lanterns', 'The God of Fortune', 'Beating the drum', 'Clashing the cymbals',
    'Eating a pineapple tart', 'Opening a cookie tin', 'Peeling an orange', 'Giving two oranges', 'Receiving a red packet', 'Counting red packet money', 'Cracking melon seeds', 'Slurping noodles', 'Making dumplings',
    'Using chopsticks', 'Pouring tea', 'Too full to eat more', 'Sweeping the floor', 'Washing the dishes', 'Grandma cooking', 'Hanging a lantern', 'Trying on new clothes', 'New shoes', 'A new haircut', 'Wearing a cheongsam',
    'Playing mahjong', 'Playing cards', 'Sparklers', 'Watching fireworks', 'Taking a family photo', 'Taking a selfie', 'Singing a New Year song', 'Shouting huat ah',
    'Falling asleep after lunch', 'Uncle asleep on the sofa', 'Staying up past midnight', 'A traffic jam', 'Queueing', 'Ringing the doorbell', 'Taking off your shoes', 'Carrying a heavy hamper', 'Bowing to the elders',
    'Hugging grandma', 'Waving goodbye', 'A crying baby', 'Hiding from the aunties', 'A goat', 'A dragon', 'A tiger', 'A rabbit', 'A horse', 'A monkey', 'A rooster', 'A snake', 'A fish'];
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
  /* Small pictures for the "how to play" page each deck opens with (Kien, 24 Dec 2026). Drawn here so they stay sharp and match the site's colours. */
  const FACE = (x, y, r, hair) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FBD9B5"/><path d="M${x - r} ${y - r * .1}a${r} ${r} 0 0 1 ${r * 2} 0q-${r} -${r * .9} -${r * 2} 0z" fill="${hair || '#16324A'}"/><circle cx="${x - r * .35}" cy="${y + r * .15}" r="${r * .09}" fill="#16324A"/><circle cx="${x + r * .35}" cy="${y + r * .15}" r="${r * .09}" fill="#16324A"/>`;
  const MOUTH = (x, y, r) => `<ellipse cx="${x}" cy="${y + r * .55}" rx="${r * .22}" ry="${r * .26}" fill="#B5362B"/>`, SMILE = (x, y, r) => `<path d="M${x - r * .3} ${y + r * .45}q${r * .3} ${r * .3} ${r * .6} 0" fill="none" stroke="#B5362B" stroke-width="2" stroke-linecap="round"/>`;
  const BODY = (x, y, w, c) => `<path d="M${x - w} ${y + w * 1.1}q0 -${w * 1.1} ${w} -${w * 1.1}t${w} ${w * 1.1}z" fill="${c}"/>`;
  const PIC = {
    read: `${BODY(30, 50, 19, '#1E7C84')}${FACE(30, 32, 15)}${MOUTH(30, 32, 15)}<rect x="47" y="40" width="17" height="27" rx="3.5" fill="#16324A"/><rect x="49.5" y="43" width="12" height="19" rx="1.5" fill="#FFF7E6"/><path d="M52 48h7M52 52h7M52 56h4" stroke="#E3372A" stroke-width="1.6" stroke-linecap="round"/><path d="M52 22q6 4 6 11M58 15q10 7 10 18" fill="none" stroke="#E3372A" stroke-width="2.4" stroke-linecap="round"/>`,
    shout: `${BODY(18, 58, 13, '#E3372A')}${FACE(18, 46, 10)}${MOUTH(18, 46, 10)}${BODY(40, 60, 14, '#F0A82E')}${FACE(40, 47, 11, '#8A8A8A')}${MOUTH(40, 47, 11)}${BODY(62, 58, 13, '#1E7C84')}${FACE(62, 46, 10)}${MOUTH(62, 46, 10)}<path d="M22 6h40a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H46l-6 6-6-6H22a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill="#fff" stroke="#16324A" stroke-width="2"/><text x="40" y="24" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="900" font-size="16" fill="#E3372A">伯母！</text>`,
    tap: `<rect x="8" y="14" width="64" height="20" rx="10" fill="#fff" stroke="#16324A" stroke-width="2"/><text x="40" y="28" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="6" fill="#16324A">SHOW THE ANSWER</text><rect x="8" y="42" width="30" height="22" rx="11" fill="#1E9E5A"/><path d="M17 53l4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="42" y="42" width="30" height="22" rx="11" fill="#fff" stroke="#D7261C" stroke-width="2"/><path d="M52 48l10 10M62 48l-10 10" stroke="#D7261C" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="62" r="7" fill="rgba(22,50,74,.25)"/><circle cx="27" cy="62" r="3.5" fill="#16324A"/>`,
    head: `${BODY(40, 62, 21, '#E3372A')}${FACE(40, 44, 17)}${SMILE(40, 44, 17)}<rect x="13" y="14" width="54" height="26" rx="5" fill="#16324A"/><rect x="18" y="17.5" width="44" height="19" rx="2" fill="#FFF7E6"/><text x="40" y="31" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="9" fill="#16324A">A GOAT</text>`,
    act: `<path d="M40 40V60M40 60l-9 14M40 60l9 14M40 46L24 32M40 46l16-14" fill="none" stroke="#1E7C84" stroke-width="5" stroke-linecap="round"/>${FACE(40, 28, 11)}${SMILE(40, 28, 11)}<path d="M16 24l-6-5M14 34H6M64 24l6-5M66 34h8" stroke="#F0A82E" stroke-width="2.4" stroke-linecap="round"/><path d="M52 4h18a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8l-5 5v-5h-5a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#fff" stroke="#16324A" stroke-width="1.8"/><path d="M55 7l12 10" stroke="#D7261C" stroke-width="2.6" stroke-linecap="round"/>`,
    tilt: `<g transform="rotate(24 22 40)"><rect x="6" y="30" width="32" height="18" rx="4" fill="#16324A"/><rect x="9.5" y="33" width="25" height="12" rx="1.5" fill="#FFF7E6"/></g><path d="M22 53v10m-5.5-5l5.5 6 5.5-6" fill="none" stroke="#1E9E5A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><text x="22" y="76" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="7.5" fill="#1E9E5A">GOT IT</text><g transform="rotate(-24 58 40)"><rect x="42" y="30" width="32" height="18" rx="4" fill="#16324A"/><rect x="45.5" y="33" width="25" height="12" rx="1.5" fill="#FFF7E6"/></g><path d="M58 24V12m-6 6l6-7 6 7" fill="none" stroke="#D7261C" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><text x="58" y="76" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="7.5" fill="#D7261C">PASS</text>`,
    half: `${BODY(22, 58, 16, '#1E7C84')}${FACE(22, 43, 13)}${MOUTH(22, 43, 13)}<path d="M34 6h36a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H48l-8 7v-7h-6a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill="#fff" stroke="#16324A" stroke-width="2"/><text x="52" y="24" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="900" font-size="13" fill="#E3372A">恭喜<tspan fill="rgba(22,50,74,.3)">＿＿</tspan></text>`,
    finish: `${BODY(58, 58, 16, '#E3372A')}${FACE(58, 43, 13, '#8A8A8A')}${MOUTH(58, 43, 13)}<path d="M20 6h34a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5h-6v7l-8-7H20a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill="#fff" stroke="#16324A" stroke-width="2"/><text x="37" y="24" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="900" font-size="14" fill="#E3372A">发财！</text><path d="M20 50l2.6 5.6 6 .7-4.5 4.1 1.3 6-5.4-3-5.4 3 1.3-6-4.5-4.1 6-.7z" fill="#F0A82E"/>`
  };
  const DECKS = {
    /* Only the acting deck is played with the phone on the forehead (Kien, 24 Dec 2026): the holder must not see the card there.
       Who Is That went back to one reader and a shouting room: a long relative is hard to read off a forehead, and the reader has to see the answer to judge it. */
    who:   {cn:'叫人',   en:'Who Is That',       how:'One person reads out the relative. The room shouts what to call them.', lead:'Read this aloud',
            h2:'One reads, the room shouts', steps:[['read', 'One person holds the phone and <strong>reads the relative aloud</strong>.'], ['shout', 'Everyone else shouts <strong>what to call them</strong>.'], ['tap', 'Tap <strong>Show The Answer</strong>, then Someone Got It or Nobody Did.']],
            note:'Sixty seconds a round. Pass the phone to a new reader each round.'},
    seen:  {cn:'过年',   en:'Seen At New Year',  tilt:1, how:'Phone on your forehead. The room acts out the card, you guess it. Tilt down when you get it.', lead:'Act it or describe it. Keep the words to yourself.', kick:'Act it out for them',
            h2:'You guess, the room acts', steps:[['head', 'Turn the phone sideways and hold it to your <strong>forehead</strong>, screen facing the room.'], ['act', 'The room <strong>acts out</strong> the card. No saying the words.'], ['tilt', '<strong>Tilt down</strong> when you guess it. <strong>Tilt up</strong> to pass.']],
            note:'Sixty seconds. If your phone asks to use motion, say yes. No tilt on this phone? A friend can tap for you.'},
    heard: {cn:'吉祥话', en:'Heard At New Year', how:'One person reads the first half aloud. First to finish the greeting wins the card.', lead:'Read the first half aloud',
            h2:'Finish the greeting', steps:[['half', 'One person reads the <strong>first half</strong> of the greeting aloud.'], ['finish', 'First to shout the <strong>second half</strong> wins the card.'], ['tap', 'Tap <strong>Show The Answer</strong>, then Someone Got It or Nobody Did.']],
            note:'Sixty seconds a round. Pass the phone to a new reader each round.'}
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
        <ol class="pt-steps" id="pt-rs"></ol>
        <div class="e-btns"><button class="btn" id="pt-hgo">We're Ready</button><button class="btn line" id="pt-hback">Choose Another Deck</button></div>
        <p class="pt-hnote" id="pt-rn"></p>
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
    /* every deck opens on its own how-to-play page, with a picture for each step */
    $$('.pt-deck').forEach(b => b.onclick = () => { deck = b.dataset.deck; const d = DECKS[deck]; $('#pt-rk').innerHTML = '<b>' + d.cn + '</b>How To Play ' + d.en; $('#pt-rh').textContent = d.h2; $('#pt-rn').textContent = d.note;
      $('#pt-rs').innerHTML = d.steps.map((s, i) => '<li><i class="pt-pic"><svg viewBox="0 0 80 80" aria-hidden="true">' + PIC[s[0]] + '</svg><b>' + (i + 1) + '</b></i><span>' + s[1] + '</span></li>').join(''); view('pt-ready'); });
    const go = () => DECKS[deck].tilt ? headAsk() : start(); $('#pt-again').onclick = go; $('#pt-hgo').onclick = go; $('#pt-hback').onclick = () => view('pt-pick'); $('#pt-other').onclick = () => view('pt-pick');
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
