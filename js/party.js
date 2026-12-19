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
    who:   {cn:'叫人',   en:'Who Is That',       how:'One person reads the card aloud. First to shout the right title wins the card.', lead:'Read this aloud'},
    seen:  {cn:'过年',   en:'Seen At New Year',  how:'One person holds the phone and acts it out or describes it, without saying the words. Everyone else guesses.', lead:'Act it or describe it. Keep the words to yourself.'},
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
      <div class="view pt-game" hidden>
        <div class="hud"><div class="fuse"><i id="pt-fuse"><s></s></i></div><div class="pk"><i></i><b id="pt-n">0</b></div></div>
        <div class="pt-cardwrap"><div class="pt-card" id="pt-card"></div><div class="pt-flash" id="pt-flash" aria-live="assertive"><i></i><b></b></div></div>
        <div class="pt-btns" id="pt-btns"></div>
      </div>
      <div class="view pt-end" hidden>
        <div class="pt-score"><small id="pt-deckname"></small><b id="pt-total">0</b><span id="pt-sum"></span></div>
        <div class="e-btns"><div class="e-two"><button class="btn" id="pt-again">Play Again</button><button class="btn line" data-go="games">Other Games</button></div><button class="btn line" id="pt-other">Choose Another Deck</button></div>
      </div>`);
    $$('.pt-deck').forEach(b => b.onclick = () => { deck = b.dataset.deck; start(); });
    $('#pt-again').onclick = start; $('#pt-other').onclick = () => view('pt-pick');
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
  function end(){ over = true; cancelAnimationFrame(raf); piles[deck] = cards.slice(n + 1); view('pt-end'); fanfare();
    $('#pt-deckname').textContent = DECKS[deck].en; $('#pt-total').textContent = score;
    $('#pt-sum').textContent = score === 0 ? 'Sixty seconds, no cards. The room is still warming up.' : 'Sixty seconds, ' + score + (score === 1 ? ' card' : ' cards') + ' to the room.'; }
  function stop(){ if(!over && cards.length) piles[deck] = cards.slice(n + 1); over = true; cancelAnimationFrame(raf); clearTimeout(ft); busy = false; const f = $('#pt-flash'); f && f.classList.remove('on'); }
  (window.ROOMS = window.ROOMS || {}).shout = { open(){ build(); stop(); view('pt-pick'); }, close: stop };
})();
