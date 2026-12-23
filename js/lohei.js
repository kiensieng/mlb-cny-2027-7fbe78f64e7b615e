/* ============================================================
   LO HEI: what to say as each ingredient goes on the plate (21 Dec 2026).
   Built from the brand's own 2026 "What to say during lo hei" guide, re-set for the Year of the Goat.
   The ingredients, their lines and the goat-year phrases live in data.js (LOHEI, LOHEI_BONUS).
   Drawings cut by build_lohei_goat_assets.py.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const R = () => $('#room-lohei'), q = s => R().querySelector(s), N = LOHEI.length;
  const view = v => { R().querySelectorAll('.view').forEach(e => e.hidden = !e.classList.contains(v)); R().querySelector('.lh').scrollTop = 0; };
  let at = 0;
  const pos = i => { const a = (-90 + i * 360 / N) * Math.PI / 180; return [50 + 41 * Math.cos(a), 50 + 41 * Math.sin(a)]; };
  /* the phone reads the line aloud in Mandarin, where it has a Mandarin voice */
  function hear(t){ try{ const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = .78; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} }
  const row = (x, i) => '<li><img src="assets/lohei/' + x.id + '.webp" alt=""><div><small>' + (i + 1) + ' · ' + x.item + '</small><b>' + x.cn + '</b><em>' + x.py + '</em><span>' + x.en + '</span></div></li>';
  const bonus = () => LOHEI_BONUS.map(b => '<div class="lh-bonus"><b>' + b.cn + '</b><em>' + b.py + '</em><span>' + b.en + '</span></div>').join('');
  function build(){
    R().innerHTML = roomBar('捞鱼生', 'Lo Hei') + `<div class="play lh">
      <div class="view lh-main">
        <p class="lh-lead">Add each one to the plate and say its line. Everyone at the table joins in.</p>
        <div class="lh-ring" id="lh-ring"><img class="lh-plate" src="assets/lohei/plate.webp" alt="A round plate of yusheng with salmon in the middle">
          ${LOHEI.map((x, i) => { const p = pos(i); return '<button class="lh-i" data-i="' + i + '" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%" aria-label="' + x.item + '"><img src="assets/lohei/' + x.id + '.webp" alt=""></button>'; }).join('')}</div>
        <div class="lh-card" aria-live="polite"><small id="lh-step"></small><b id="lh-cn"></b><em id="lh-py"></em><span id="lh-en"></span><button class="link" id="lh-hear">Hear it</button></div>
        <div class="lh-foot"><div class="lh-two"><button class="btn line" id="lh-back">Back</button><button class="btn" id="lh-next">Next</button></div><div class="g-links"><button class="link" id="lh-all">See all eleven</button></div></div>
      </div>
      <div class="view lh-toss" hidden>
        <div class="lh-big"><img class="lh-plate2" src="assets/lohei/plate.webp" alt=""><img class="lh-goat" src="assets/goat/leap.webp" alt=""><b>发啊</b><strong>Huat ah!</strong></div>
        <p class="lh-lead">Now everyone tosses together. They say the higher the toss, the better the year.</p>
        <span class="kick"><b>羊年</b>Two more for the Year of the Goat</span>
        ${bonus()}
        <div class="lh-foot"><button class="btn" data-save>Save The Cheat Sheet</button><div class="lh-two"><button class="btn line" id="lh-again">Start Again</button><button class="btn line" data-all>See All</button></div></div>
      </div>
      <div class="view lh-list" hidden>
        <span class="kick"><b>捞鱼生</b>All eleven, in order</span>
        <ol class="lh-ol">${LOHEI.map(row).join('')}</ol>
        <span class="kick"><b>羊年</b>For the Year of the Goat</span>
        ${bonus()}
        <p class="lh-know"><b>Did you know</b>Lo hei is a Southeast Asian tradition, celebrated mainly in Singapore and Malaysia. Every table has its own order, so follow the host.</p>
        <div class="lh-foot"><button class="btn" data-save>Save The Cheat Sheet</button><button class="btn line" id="lh-guide">Back To The Plate</button></div>
        <p class="tiny">Mandarin lines and pinyin not yet checked by a native speaker.</p>
      </div></div>`;
    q('#lh-ring').addEventListener('click', e => { const b = e.target.closest('.lh-i'); if(b){ at = +b.dataset.i; pip(560 + at * 22); show(); } });
    q('#lh-next').onclick = () => { if(at < N - 1){ at++; pip(560 + at * 22); show(); } else toss(); };
    q('#lh-back').onclick = () => { if(at > 0){ at--; pip(520); show(); } };
    q('#lh-hear').onclick = () => hear(LOHEI[at].cn);
    q('#lh-all').onclick = () => view('lh-list'); q('#lh-guide').onclick = () => { view('lh-main'); show(); }; q('#lh-again').onclick = () => { at = 0; view('lh-main'); show(); };
    R().addEventListener('click', e => { if(e.target.closest('[data-save]')) saveSheet(); else if(e.target.closest('[data-all]')) view('lh-list'); });
    q('#lh-hear').hidden = !('speechSynthesis' in window);
  }
  function show(){
    const x = LOHEI[at];
    R().querySelectorAll('.lh-i').forEach((b, i) => { b.classList.toggle('done', i < at); b.classList.toggle('now', i === at); });
    q('#lh-step').textContent = (at + 1) + ' of ' + N + ' · ' + x.item; q('#lh-cn').textContent = x.cn; q('#lh-py').textContent = x.py; q('#lh-en').textContent = x.en;
    const c = q('.lh-card'); c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
    q('#lh-back').disabled = at === 0; q('#lh-next').textContent = at === N - 1 ? 'Toss' : 'Next';
  }
  function toss(){ view('lh-toss'); const b = q('.lh-big'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); fanfare(); setTimeout(crackers, 500); }

  /* the cheat sheet: one picture for the family chat (1080 x 1350), laid out like the brand's 2026 guide */
  async function saveSheet(){
    toast('Making your cheat sheet');
    try{ await Promise.all([document.fonts.load('900 60px "Noto Serif SC"', '捞鱼生羊年发啊' + LOHEI.map(x => x.cn).join('') + LOHEI_BONUS.map(x => x.cn).join('')), document.fonts.load('700 30px Inter'), document.fonts.load('500 30px Inter')]); }catch(e){}
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const ims = await Promise.all(['assets/lohei/plate.webp', 'assets/mlb-logo.png', 'assets/goat/stand.webp'].concat(LOHEI.map(i => 'assets/lohei/' + i.id + '.webp')).map(loadImg)), plate = ims[0], logo = ims[1], goat = ims[2];
    const sp = (t, px, py, gap) => { let w = 0; for(const ch of t) w += x.measureText(ch).width + gap; let cx = px - (w - gap) / 2; x.textAlign = 'left'; for(const ch of t){ x.fillText(ch, cx, py); cx += x.measureText(ch).width + gap; } x.textAlign = 'center'; };
    x.fillStyle = '#FFF7E6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#E3372A'; x.fillRect(0, 0, W, 248); x.fillStyle = '#E5AC3E'; x.fillRect(0, 248, W, 10); for(let i = 0; i < 18; i++){ x.beginPath(); x.arc(30 + i * 60, 258, 30, 0, Math.PI); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#FFDF9A'; x.font = '700 22px Inter'; sp('MDM LING BAKERY  ·  YEAR OF THE GOAT 2027', W / 2, 62, 6);
    x.fillStyle = '#FFF7E6'; x.font = '700 62px Inter'; x.fillText('What To Say At Lo Hei', W / 2, 142);
    x.fillStyle = '#FFDF9A'; x.font = '900 40px "Noto Serif SC"'; sp('捞鱼生 · 发啊', W / 2, 206, 8);
    const CX = W / 2, CY = 756, RX = 392, RY = 364;
    x.beginPath(); x.ellipse(CX, CY + 10, RX + 96, RY + 104, 0, 0, 7); x.fillStyle = '#FFEFD0'; x.fill();
    if(plate) x.drawImage(plate, CX - 190, CY - 190, 380, 380);
    if(goat){ const gw = 150, gh = gw * goat.naturalHeight / goat.naturalWidth; x.drawImage(goat, CX - gw / 2, CY - gh / 2 - 6, gw, gh); }
    LOHEI.forEach((it, i) => { const a = (-90 + i * 360 / N) * Math.PI / 180, px = CX + RX * Math.cos(a), py = CY + RY * Math.sin(a), im = ims[3 + i];
      if(im){ const k = 86 / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, px - w / 2, py - 50 - h / 2, w, h); }
      x.fillStyle = '#E3372A'; x.font = '900 36px "Noto Serif SC"'; x.fillText(it.cn, px, py + 34);
      x.fillStyle = '#16324A'; x.font = '600 20px Inter'; x.fillText(it.py, px, py + 62);
      x.fillStyle = '#7A5A4A'; x.font = '500 18px Inter'; x.fillText((i + 1) + '. ' + it.item, px, py + 87); });
    /* goat-year phrases and the logo along the foot */
    x.fillStyle = '#1E7C84'; x.fillRect(0, H - 96, W, 96); x.textAlign = 'left';
    let bx = 44; LOHEI_BONUS.forEach(b => { x.fillStyle = '#FFF7E6'; x.font = '900 32px "Noto Serif SC"'; x.fillText(b.cn, bx, H - 50); const w = x.measureText(b.cn).width; x.fillStyle = '#CFEDE9'; x.font = '500 17px Inter'; x.fillText(b.py, bx, H - 24); bx += Math.max(w, x.measureText(b.py).width) + 46; });
    if(logo){ const lw = 190, lh = lw * logo.naturalHeight / logo.naturalWidth; x.fillStyle = '#FFF7E6'; x.beginPath(); x.roundRect ? x.roundRect(W - lw - 66, H - 84, lw + 40, 72, 12) : x.rect(W - lw - 66, H - 84, lw + 40, 72); x.fill(); x.drawImage(logo, W - lw - 46, H - 48 - lh / 2, lw, lh); }
    window.lastLohei = cv;
    cv.toBlob(b => { if(b) share({title:'What to say at lo hei', text:'What to say at lo hei, for the Year of the Goat.', url:'', file:new File([b], 'mdm-ling-lo-hei-cheat-sheet.jpg', {type:'image/jpeg'})}); }, 'image/jpeg', .93);
  }
  ROOMS.lohei = { open(){ if(window.earn) earn('lohei'); if(!R().innerHTML) build(); at = 0; view('lh-main'); show(); }, close(){ try{ speechSynthesis.cancel(); }catch(e){} } };
})();
