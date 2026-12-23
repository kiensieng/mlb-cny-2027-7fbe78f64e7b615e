/* ============================================================
   THE FAMILY PHOTO (the lilac door): a New Year photo booth.
   Three ways to use it:
     strip  four photos on a festive strip, taken one after another on a countdown
     half   the reunion strip: you take the left half of each photo, save it and send it;
            whoever receives it opens "Finish a strip" and takes the right half (mode: finish)
     one    one big photo in an illustrated frame
   Nothing is uploaded. Pictures are put together on the phone, and a half strip travels as an ordinary picture.
   Frames, stickers and strip papers are cut by build_booth_assets.py and listed in js/booth-art.js.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const MAX_STICKERS = 12;
  /* one big photo: 4:5, 9:16 or landscape */
  const ONE = {get W(){ return shapeO === 'land' ? 1350 : 1080; }, get H(){ return shapeO === 'land' ? 1080 : shapeO === '916' ? 1920 : 1350; }};
  /* the strip comes in three shapes: the classic tall strip, 9:16 and 4:5. Each lists its four photo cells and its name plate.
     On the two wider shapes a Photo Strip is a 2 by 2 grid; a Reunion Strip keeps four rows, so each row can be split left and right. */
  const rows = (x, y, w, h, gap) => [0, 1, 2, 3].map(i => ({x, y:y + i * (h + gap), w, h}));
  const grid = (x, y, w, h, gap) => [0, 1, 2, 3].map(i => ({x:x + (i % 2) * (w + gap), y:y + (i >> 1) * (h + gap), w, h}));
  const LAYS = {
    strip:{W:720, H:2100, plate:{x:50, y:1880, w:620, h:150}, whole:rows(50, 150, 620, 410, 18), halves:rows(50, 150, 620, 410, 18)},
    '916':{W:1080, H:1920, plate:{x:60, y:1710, w:960, h:150}, whole:grid(60, 150, 468, 748, 24), halves:rows(60, 150, 960, 362, 24)},
    '45':{W:1080, H:1350, plate:{x:60, y:1198, w:960, h:110}, whole:grid(60, 80, 468, 528, 24), halves:rows(60, 80, 960, 258, 16)}
  };
  const lay = m => { m = m || mode; const L = LAYS[m === 'finish' ? baseShape : shapeS] || LAYS.strip; return {W:L.W, H:L.H, plate:L.plate, cells:m === 'strip' ? L.whole : L.halves}; };
  const SHAPE_S = [['strip', 's', 'Classic'], ['916', 't', '9:16'], ['45', 'p', '4:5']], SHAPE_O = [['45', 'p', '4:5'], ['916', 't', '9:16'], ['land', 'l', '5:4']];
  const INVITE = "You're invited to finish our Reunion Strip. Save the picture I sent, open this link, tap Finish A Strip and choose that picture. Then take your half.";
  const inviteURL = () => location.origin + location.pathname + '#photo-finish';
  const SENT = 'Our family photo, from the Mdm Ling Bakery photo booth. Take yours here:', boothURL = () => SITE_URL + '#photo';
  const MODES = {
    strip:{name:'Photo Strip', line:'Four photos on one festive strip.'},
    half:{name:'Reunion Strip', line:'You take half of each photo. Family far away takes the other half.'},
    one:{name:'One Big Photo', line:'Everyone in one frame.'}
  };
  const LOOKS = [{id:'none', name:'Colour'}, {id:'warm', name:'Warm'}, {id:'film', name:'Old Film'}, {id:'bw', name:'Black And White'}];
  /* word stickers, drawn here so the wording stays editable. The Chinese is from the greetings already on the site. */
  const WORDS = [{t:'Huat ah!', c:'#E3372A'}, {t:'恭喜发财', c:'#E3372A', cn:1}, {t:'新年快乐', c:'#1E7C84', cn:1}, {t:'Angbao please', c:'#E5AC3E', ink:'#16324A'}, {t:'Ah Ma\'s favourite', c:'#F2A6A0', ink:'#16324A'}, {t:'Eat first, talk later', c:'#16324A'}, {t:'Family first', c:'#1E7C84'}];
  const IMG = {}; const load = src => IMG[src] || (IMG[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  let logo = null, flower = null, ready = null, words = [];
  let shapeS = 'strip', shapeO = '45', baseShape = 'strip', mode = 'strip', fi = 0, pi = 0, look = 'none', stream = null, facing = 'user', timer = 3, shots = [], base = null, running = false, ticks = [], placed = [], sel = -1, lookCache = {};
  const R = () => $('#room-photo'), q = s => R().querySelector(s);
  const view = v => R().querySelectorAll('.view').forEach(e => e.hidden = !e.classList.contains(v));
  const isStrip = () => mode !== 'one', need = () => mode === 'one' ? 1 : 4;
  const size = () => isStrip() ? lay() : ONE;
  const frame = () => { const f = BOOTH_FRAMES[fi] || BOOTH_FRAMES[0]; return shapeO === 'land' ? {id:f.id, name:f.name, src:f.srcL, win:f.winL} : shapeO === '916' ? {id:f.id, name:f.name, src:f.src9, win:f.win9} : f; }, paper = () => BOOTH_PAPERS[pi] || BOOTH_PAPERS[0];
  const caption = () => { const i = q('#ph-name'); return (i && i.value.trim()) || 'Our Family'; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); ticks.push(t); return t; };

  function wordSticker(o){
    const c = document.createElement('canvas'), g = c.getContext('2d'), font = o.cn ? "900 96px 'Noto Serif SC', serif" : '800 84px Inter, system-ui, sans-serif';
    g.font = font; const tw = Math.ceil(g.measureText(o.t).width), pad = 54, rim = 16; c.width = tw + pad * 2 + rim * 2; c.height = 168 + rim * 2;
    g.fillStyle = '#fff'; rr(g, 0, 0, c.width, c.height, c.height / 2); g.fill();
    g.fillStyle = o.c; rr(g, rim, rim, c.width - rim * 2, 168, 84); g.fill();
    g.strokeStyle = o.ink ? 'rgba(22,50,74,.55)' : '#F2C866'; g.lineWidth = 5; rr(g, rim + 11, rim + 11, c.width - rim * 2 - 22, 146, 73); g.stroke();
    g.font = font; g.fillStyle = o.ink || '#FFF7E6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.t, c.width / 2, c.height / 2 + (o.cn ? 4 : 5));
    return {id:'w-' + o.t, src:c.toDataURL('image/png'), ar:c.width / c.height, wide:1};
  }
  const prep = () => ready || (ready = Promise.all([load('assets/mlb-logo.png'), load('assets/flower.png'), document.fonts ? document.fonts.ready.catch(() => 0) : 0].concat(BOOTH_FRAMES.map(f => load(f.src)), BOOTH_FRAMES.map(f => load(f.srcL)), BOOTH_PAPERS.map(p => load(p.src))))
    .then(async r => { logo = r[0]; flower = r[1]; try{ await Promise.all([document.fonts.load("900 96px 'Noto Serif SC'", '恭喜发财新年快乐'), document.fonts.load('800 84px Inter', 'Huat')]); }catch(e){} words = WORDS.map(wordSticker); }));

  /* ---- looks: worked out pixel by pixel so every phone gives the same result ---- */
  function lookOf(c){
    if(look === 'none' || !c) return c; const key = look + ':' + shots.indexOf(c); if(lookCache[key]) return lookCache[key];
    const k = Math.min(1, 1300 / Math.max(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k);
    const g = o.getContext('2d'); g.drawImage(c, 0, 0, o.width, o.height); const d = g.getImageData(0, 0, o.width, o.height), p = d.data;
    for(let i = 0; i < p.length; i += 4){ let r = p[i], gr = p[i + 1], b = p[i + 2];
      if(look === 'warm'){ r = r * 1.07 + 6; gr = gr * 1.02 + 2; b = b * .9; }
      else if(look === 'bw'){ const l = (.3 * r + .59 * gr + .11 * b - 128) * 1.12 + 128; r = gr = b = l; }
      else if(look === 'film'){ const l = .3 * r + .59 * gr + .11 * b, n = (Math.random() - .5) * 26; r = (r * .55 + l * .45) * .92 + 34 + n; gr = (gr * .55 + l * .45) * .9 + 26 + n; b = (b * .55 + l * .45) * .8 + 22 + n; }
      p[i] = r; p[i + 1] = gr; p[i + 2] = b; }
    g.putImageData(d, 0, 0); return lookCache[key] = o;
  }
  const cover = (g, im, x, y, w, h) => { const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight, k = Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + w / 2 - dw / 2, y + h / 2 - dh / 2, dw, dh); g.restore(); };

  /* the day the picture was made, so the strip works as a keepsake */
  const today = () => { const d = new Date(); return d.getDate() + ' ' + ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()] + ' ' + d.getFullYear(); };
  function plate(g, P, text, sub){
    g.save(); g.shadowColor = 'rgba(60,30,10,.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.fillStyle = '#FFF7E6'; rr(g, P.x, P.y, P.w, P.h, 18); g.fill(); g.restore();
    g.strokeStyle = '#E5AC3E'; g.lineWidth = 3; rr(g, P.x + 8, P.y + 8, P.w - 16, P.h - 16, 12); g.stroke();
    const k = P.h / 112, lw = 150 * k, lh = logo ? lw * logo.naturalHeight / logo.naturalWidth : 0, room = P.w - 60 * k - lw - 24;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#16324A'; let s = 42 * k; g.font = '700 ' + s + 'px Inter, system-ui, sans-serif';
    while(g.measureText(text).width > room && s > 22){ s -= 2; g.font = '700 ' + s + 'px Inter, system-ui, sans-serif'; }
    g.fillText(text, P.x + 32 * k, P.y + 58 * k);
    g.fillStyle = '#E3372A'; const st = sub || 'CHINESE NEW YEAR · ' + today(); let ss = 16 * k, sp = sub ? 1 : 4.5 * k; const setSub = () => { g.font = '700 ' + ss + 'px Inter, system-ui, sans-serif'; try{ g.letterSpacing = sp + 'px'; }catch(e){} }; setSub(); while(g.measureText(st).width > room && ss > 9){ ss -= .5; sp = Math.max(.5, sp - .3); setSub(); } g.fillText(st, P.x + 33 * k, P.y + 86 * k); try{ g.letterSpacing = '0px'; }catch(e){}
    if(logo) g.drawImage(logo, P.x + P.w - lw - 26 * k, P.y + P.h / 2 - lh / 2, lw, lh);
  }
  async function stickersOn(g, W, H){ for(const s of placed){ const im = await load(s.src); if(!im) continue; const sw = s.s * W, sh = sw / s.ar; g.save(); g.translate(s.x * W, s.y * H); g.rotate(s.r * Math.PI / 180); g.drawImage(im, -sw / 2, -sh / 2, sw, sh); g.restore(); } }
  function seam(g, r){ const cx = r.x + r.w / 2, cy = r.y + r.h / 2; g.fillStyle = '#FFF7E6'; g.fillRect(cx - 3, r.y, 6, r.h); g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fillStyle = '#FFF7E6'; g.fill(); g.strokeStyle = '#E5AC3E'; g.lineWidth = 3; g.stroke(); if(flower) g.drawImage(flower, cx - 25, cy - 25, 50, 50); }
  function waiting(g, x, y, w, h, label){ g.fillStyle = '#F3E2BF'; g.fillRect(x, y, w, h); g.save(); g.setLineDash([12, 10]); g.strokeStyle = 'rgba(22,50,74,.35)'; g.lineWidth = 3; g.strokeRect(x + 18, y + 18, w - 36, h - 36); g.restore(); g.fillStyle = 'rgba(22,50,74,.5)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 30px Inter, system-ui, sans-serif'; g.fillText(label, x + w / 2, y + h / 2); g.textBaseline = 'alphabetic'; }

  /* the strip. o.demo paints empty numbered cells; o.stickers adds the placed stickers (for the saved picture) */
  async function paintStrip(c, o){
    o = o || {}; const m = o.mode || mode, L = lay(m), g = c.getContext('2d'), S = o.scale || 1; c.width = L.W * S; c.height = L.H * S; g.setTransform(S, 0, 0, S, 0, 0);
    if(m === 'finish' && base){ g.drawImage(base, 0, 0, L.W, L.H); }
    else { const P = paper(), bg = await load(shapeS === '916' ? P.src916 : shapeS === '45' ? P.src45 : P.src); g.fillStyle = P.ink || '#E3372A'; g.fillRect(0, 0, L.W, L.H); if(bg) cover(g, bg, 0, 0, L.W, L.H); }
    for(let i = 0; i < 4; i++){ const r = L.cells[i], ph = o.demo ? null : lookOf(shots[i]);
      if(m !== 'finish'){ g.save(); g.shadowColor = 'rgba(40,20,10,.3)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = '#FFF7E6'; g.fillRect(r.x - 10, r.y - 10, r.w + 20, r.h + 20); g.restore(); }
      if(m === 'strip'){ if(ph) cover(g, ph, r.x, r.y, r.w, r.h); else waiting(g, r.x, r.y, r.w, r.h, String(i + 1)); }
      else if(m === 'half'){ if(ph) cover(g, ph, r.x, r.y, r.w / 2, r.h); else waiting(g, r.x, r.y, r.w / 2, r.h, 'Your half'); waiting(g, r.x + r.w / 2, r.y, r.w / 2, r.h, 'Their half'); seam(g, r); }
      else { if(ph) cover(g, ph, r.x + r.w / 2, r.y, r.w / 2, r.h); seam(g, r); }
    }
    /* on the goat paper the photos hide most of the goats, so one stands beside the name plate */
    let PL = L.plate; if(m !== 'finish' && paper().id === 'goat'){ const gw = PL.h * 1.25, goat = await load('assets/booth/st-goat.webp'); PL = {x:PL.x + gw * .8, y:PL.y, w:PL.w - gw * .8, h:PL.h}; if(goat){ const gh = gw * goat.naturalHeight / goat.naturalWidth; g.drawImage(goat, L.plate.x - 14, PL.y + PL.h - gh + 8, gw, gh); } }
    if(m === 'half' && !o.demo) plate(g, PL, caption(), 'HALF DONE · TAP FINISH A STRIP IN FAMILY PHOTO');
    else plate(g, PL, o.demo ? 'The Lim Family' : caption());
    if(o.stickers) await stickersOn(g, L.W, L.H);
  }
  /* is this picture a half strip, and which shape? The shape comes from its proportions; a half strip also still has its four plain "Their half" panels. */
  function halfShape(b){ const w = b.width || b.naturalWidth, h = b.height || b.naturalHeight, s = Object.keys(LAYS).find(k => Math.abs(w / h - LAYS[k].W / LAYS[k].H) < .012); if(!s) return null;
    const L = LAYS[s], c = document.createElement('canvas'); c.width = L.W / 4; c.height = L.H / 4; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(b, 0, 0, c.width, c.height); let hit = 0;
    L.halves.forEach(r => [[.62, .25], [.88, .25], [.62, .75], [.88, .75]].forEach(pt => { const d = g.getImageData(Math.round((r.x + r.w * pt[0]) / 4), Math.round((r.y + r.h * pt[1]) / 4), 1, 1).data; if(Math.abs(d[0] - 243) < 28 && Math.abs(d[1] - 226) < 28 && Math.abs(d[2] - 191) < 32) hit++; }));
    return hit >= 10 ? s : null; }
  /* one big photo in an illustrated frame. photo null leaves the window clear for the live camera */
  async function paintOne(c, photo, text, o){
    o = o || {}; const f = frame(), art = await load(f.src), g = c.getContext('2d'), W = ONE.W, H = ONE.H, S = o.scale || 1; c.width = W * S; c.height = H * S; g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H);
    const x = f.win[0] * W, y = f.win[1] * H, w = (f.win[2] - f.win[0]) * W, h = (f.win[3] - f.win[1]) * H;
    if(photo || o.hint){ g.fillStyle = '#F3E2BF'; g.fillRect(x - 4, y - 4, w + 8, h + 8); }
    if(photo) cover(g, photo, x - 4, y - 4, w + 8, h + 8);
    else if(o.hint){ g.fillStyle = 'rgba(22,50,74,.45)'; g.textAlign = 'center'; g.font = '600 44px Inter, system-ui, sans-serif'; g.fillText(o.hint, x + w / 2, y + h * .5); }
    if(art) g.drawImage(art, 0, 0, W, H);
    /* the name plate sits inside the frame's bottom border: never taller than the border, and narrow enough to leave the corner drawings (the goats, the orange trees) in view */
    const gap = H - f.win[3] * H, ph = Math.max(70, Math.min(112, gap - 24)), pw = ph * 5; plate(g, {x:(W - pw) / 2, y:f.win[3] * H + (gap - ph) / 2, w:pw, h:ph}, text);
    if(o.stickers) await stickersOn(g, W, H);
  }
  const still_ = (src, sw, sh, mirror) => { const k = Math.min(1, 2200 / Math.max(sw, sh)), c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k); const g = c.getContext('2d'); if(mirror){ g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(src, 0, 0, c.width, c.height); return c; };
  function fit(){ const ws = R().querySelectorAll('.view:not([hidden]) .ph-wrap'); ws.forEach(w => { const s = w.querySelector('.ph-stage'); s.style.width = s.style.height = '0px'; });   /* measure the room first, so the last picture's size cannot hold the layout open */
    ws.forEach(w => { const s = w.querySelector('.ph-stage'), ar = +(s.dataset.ar || .8), width = Math.max(w.classList.contains('ph-chute') ? 56 : 90, Math.min(w.clientWidth, w.clientHeight * ar)); s.style.width = width + 'px'; s.style.height = (width / ar) + 'px'; }); }
  const setAR = () => { const ar = size().W / size().H; const ph = R().querySelector('.ph'); ph.dataset.lay = ar < .6 ? 'side' : 'stack'; ph.dataset.shape = isStrip() ? (mode === 'finish' ? baseShape : shapeS) : shapeO; R().querySelectorAll('.ph-start .ph-stage, .ph-done .ph-stage, .ph-printing .ph-stage').forEach(s => s.dataset.ar = ar); };

  function redraw(){
    if(!q('.ph-start').hidden){ const c = q('#ph-demo'); if(isStrip()) paintStrip(c, {demo:1}); else paintOne(c, null, 'The Lim Family', {hint:'Your family here'}); }
    else if(!q('.ph-cam').hidden){ if(mode === 'one') paintOne(q('#ph-over'), null, caption()); }
    else if(shots.length){ const c = q('#ph-out'); if(isStrip()) paintStrip(c); else paintOne(c, lookOf(shots[0]), caption()); }
  }
  const shapeHTML = () => (isStrip() ? SHAPE_S : SHAPE_O).map(s => '<button data-s="' + s[0] + '" aria-pressed="' + (s[0] === (isStrip() ? shapeS : shapeO)) + '"><i class="' + s[1] + '"></i>' + s[2] + '</button>').join('');
  const shapes = () => R().querySelectorAll('.ph-shape').forEach(d => d.innerHTML = shapeHTML());
  const framesHTML = () => '<div class="ph-frames' + (shapeO === 'land' ? ' wide' : shapeO === '916' ? ' tall' : '') + '">' + BOOTH_FRAMES.map((f, i) => '<button data-f="' + i + '" aria-pressed="' + (i === fi) + '" aria-label="' + f.name + ' frame"><i style="background-image:url(' + (shapeO === 'land' ? f.srcL : shapeO === '916' ? f.src9 : f.src) + ')"></i><span>' + f.name + '</span></button>').join('') + '</div>';
  const papersHTML = () => '<div class="ph-papers">' + BOOTH_PAPERS.map((p, i) => '<button data-p="' + i + '" aria-pressed="' + (i === pi) + '" aria-label="' + p.name + ' paper"><i style="background-image:url(' + p.src + ')"></i><span>' + p.name + '</span></button>').join('') + '</div>';
  function pickers(){ R().querySelectorAll('.ph-frames button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === fi)); R().querySelectorAll('.ph-papers button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === pi));
    R().querySelectorAll('.ph-looks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === look)); R().querySelectorAll('.ph-modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    R().querySelectorAll('[data-for]').forEach(e => e.hidden = e.dataset.for !== (isStrip() ? 'strip' : 'one')); }
  function setMode(m){ mode = m; store.set('booth.mode', m === 'finish' ? 'half' : m); R().querySelector('.ph').dataset.mode = m; shapes(); setAR(); pickers(); fit(); redraw();
    const l = q('#ph-line'); if(l) l.textContent = (MODES[m] || MODES.half).line; const p = q('#ph-pick'); if(p) p.textContent = m === 'one' ? 'Choose A Photo' : 'Choose Photos'; q('#ph-file').multiple = m !== 'one'; }

  /* ---- stickers: tap one to add it, drag to move, pinch or use the buttons to size and turn ---- */
  function layer(){
    const L = q('#ph-stk'); L.innerHTML = placed.map((s, i) => '<img class="stk' + (i === sel ? ' sel' : '') + '" data-i="' + i + '" src="' + s.src + '" alt="" draggable="false" style="left:' + (s.x * 100) + '%;top:' + (s.y * 100) + '%;width:' + (s.s * 100) + '%;transform:translate(-50%,-50%) rotate(' + s.r + 'deg)">').join('');
    q('#ph-tools').hidden = sel < 0; q('#ph-tip').textContent = placed.length ? (sel < 0 ? 'Tap a sticker to change it.' : 'Drag to move it.') : 'Tap a sticker to add it.';
  }
  function addSticker(st){ if(placed.length >= MAX_STICKERS){ toast('That is plenty of stickers. Remove one first.'); return; } const n = placed.length, strip = isStrip() && size().W < 1000;
    placed.push({src:st.src, ar:st.ar, x:strip ? (n % 2 ? .82 : .18) : .3 + (n % 3) * .2, y:strip ? .08 + (n % 5) * .2 : .3 + (Math.floor(n / 3) % 3) * .14, s:(st.wide ? .34 : .2) * (strip ? 1.5 : 1), r:n % 2 ? 6 : -6}); sel = placed.length - 1; sfx('tile', .5) || pip(700); layer(); }
  function tool(k){ const s = placed[sel]; if(!s) return; if(k === 'x'){ placed.splice(sel, 1); sel = -1; } else if(k === '+') s.s = Math.min(.9, s.s * 1.18); else if(k === '-') s.s = Math.max(.08, s.s / 1.18); else if(k === 'r') s.r = (s.r + 15) % 360; layer(); }
  function stickerTouch(){
    const L = q('#ph-stk'), pts = new Map(); let drag = null, pinch = null;
    const pos = e => { const r = L.getBoundingClientRect(); return {x:(e.clientX - r.left) / r.width, y:(e.clientY - r.top) / r.height}; };
    L.addEventListener('pointerdown', e => { const t = e.target.closest('.stk'); pts.set(e.pointerId, e);
      if(pts.size === 2 && sel >= 0){ const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), a:Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), s:placed[sel].s, r:placed[sel].r}; drag = null; return; }
      if(!t){ if(sel >= 0){ sel = -1; layer(); } return; }
      e.preventDefault(); sel = +t.dataset.i; const p = pos(e), s = placed[sel]; drag = {dx:s.x - p.x, dy:s.y - p.y}; layer(); try{ L.setPointerCapture(e.pointerId); }catch(x){} });
    L.addEventListener('pointermove', e => { if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); const s = placed[sel]; if(!s) return; const el = L.querySelector('.stk.sel');
      if(pinch && pts.size === 2){ const [a, b] = [...pts.values()]; s.s = Math.max(.08, Math.min(.9, pinch.s * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / (pinch.d || 1))); s.r = pinch.r + (Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) - pinch.a) * 180 / Math.PI; }
      else if(drag){ const p = pos(e); s.x = Math.max(0, Math.min(1, p.x + drag.dx)); s.y = Math.max(0, Math.min(1, p.y + drag.dy)); }
      if(el) el.style.cssText = 'left:' + (s.x * 100) + '%;top:' + (s.y * 100) + '%;width:' + (s.s * 100) + '%;transform:translate(-50%,-50%) rotate(' + s.r + 'deg)'; });
    const up = e => { pts.delete(e.pointerId); if(pts.size < 2) pinch = null; if(!pts.size) drag = null; };
    L.addEventListener('pointerup', up); L.addEventListener('pointercancel', up);
  }
  function setTab(t){ R().querySelectorAll('.ph-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); R().querySelectorAll('.ph-pane').forEach(p => p.hidden = p.dataset.t !== t); if(t !== 'stickers' && sel >= 0){ sel = -1; layer(); } fit(); }

  function build(){
    fi = Math.min(BOOTH_FRAMES.length - 1, store.get('booth.frame', 0) || 0); shapeS = LAYS[store.get('booth.shapeS', 'strip')] ? store.get('booth.shapeS', 'strip') : 'strip'; shapeO = store.get('booth.shapeO', store.get('booth.land', 0) ? 'land' : '45'); if(!SHAPE_O.some(s => s[0] === shapeO)) shapeO = '45'; pi = Math.min(BOOTH_PAPERS.length - 1, store.get('booth.paper', 0) || 0); mode = MODES[store.get('booth.mode', 'strip')] ? store.get('booth.mode', 'strip') : 'strip';
    R().innerHTML = roomBar('全家福', 'Family Photo') + `<div class="ph-howto" id="ph-howto" hidden><div class="ph-howbox"><span class="kick"><b>团圆</b>Reunion Strip</span><h2>One strip, two homes</h2>
        <ol><li><b>You take your half.</b>Choose Reunion Strip, open the camera and stand on the left. Four photos, your half of each.</li>
        <li><b>You send it.</b>Print it and tap Save My Half. Send that picture to your family, then tap Copy The Invite and paste it in the same chat.</li>
        <li><b>They open the link.</b>They tap Finish A Strip and choose the picture you sent.</li>
        <li><b>They take their half.</b>They stand on the right for four photos, and the strip comes out whole, both homes side by side.</li></ol>
        <p>Nothing is uploaded. The half strip travels as an ordinary picture.</p><button class="btn" id="ph-howok">Got It</button></div></div><div class="play ph" data-mode="${mode}">
      <div class="view ph-start">
        <p class="ph-invited" id="ph-invited" hidden><b>You're invited to finish a Reunion Strip.</b> Tap Finish A Strip and choose the picture your family sent you.</p>
        <div class="ph-top"><div class="ph-wrap"><div class="ph-stage"><canvas class="ph-frame" id="ph-demo"></canvas></div></div>
          <div class="ph-side-col"><span class="kick"><b>全家福</b>Photo Booth</span>
            <div class="ph-modes">${Object.keys(MODES).map(m => '<button data-m="' + m + '"><b>' + MODES[m].name + '</b><span>' + MODES[m].line + '</span></button>').join('')}</div></div></div>
        <div class="ph-foot"><div class="ph-shape" aria-label="Picture shape"></div><div data-for="strip">${papersHTML()}</div><div data-for="one" class="ph-fr">${framesHTML()}</div>
          <button class="ph-how" id="ph-how"><span><i>1</i>Take your half</span><span><i>2</i>Send it to family</span><span><i>3</i>They add theirs</span><em>How it works</em></button>
          <button class="btn" id="ph-open">Open The Camera</button><div class="ph-row even"><button class="btn line" id="ph-pick">Choose Photos</button><button class="btn line" id="ph-finish">Finish A Strip</button></div>
          <input type="file" accept="image/*" id="ph-file" hidden><input type="file" accept="image/*" id="ph-base" hidden>
          <p class="ph-note">Your photos stay on your phone. Nothing is sent to us.</p></div>
      </div>
      <div class="view ph-cam" hidden>
        <div class="ph-wrap"><div class="ph-stage" id="ph-live"><div class="ph-other" id="ph-other"></div><div class="ph-mine"><video id="ph-video" playsinline autoplay muted></video></div><canvas class="ph-frame" id="ph-over"></canvas><b class="ph-count" id="ph-count"></b><i class="ph-flash" id="ph-flash"></i></div></div>
        <div class="ph-thumbs" id="ph-thumbs"></div><p class="ph-status" id="ph-status"></p>
        <div class="ph-ctrl"><button class="ph-side" id="ph-flip"><i class="flip"></i>Flip</button><button class="ph-shutter" id="ph-snap" aria-label="Start"><i></i></button><button class="ph-side" id="ph-timer"><b>3s</b>Timer</button></div>
        <button class="link" id="ph-back">Back</button>
      </div>
      <div class="view ph-printing" hidden>
        <div class="ph-booth"><div class="ph-mach"></div>
          <div class="ph-sign"><em>全家福</em><b id="ph-pstat">Printing</b></div><span class="ph-lamp"></span>
          <div class="ph-wrap ph-chute"><div class="ph-stage" id="ph-feed"><canvas class="ph-frame" id="ph-printc"></canvas></div></div>
          <div class="ph-end"><button class="link" id="ph-skip">Skip</button>
            <div class="ph-after" id="ph-after"><p class="ph-note" id="ph-halfnote2" hidden>Send this picture and the invite to your family. They open the link and add their half.</p>
              <button class="btn" id="ph-keep">Save The Strip</button><button class="btn line" id="ph-invite" hidden>Copy The Invite</button><div class="ph-row even"><button class="btn line" id="ph-redo">Change Design</button><button class="btn line" id="ph-new">Take Another</button></div></div></div>
        </div>
      </div>
      <div class="view ph-done" hidden>
        <div class="ph-top"><div class="ph-wrap"><div class="ph-stage" id="ph-print"><canvas class="ph-frame" id="ph-out"></canvas><div class="ph-stk" id="ph-stk"></div>
          <div class="ph-tools" id="ph-tools" hidden><button data-k="-" aria-label="Smaller">−</button><button data-k="+" aria-label="Bigger">+</button><button data-k="r" aria-label="Turn">⟳</button><button data-k="x" aria-label="Remove">✕</button></div></div></div></div>
        <div class="ph-foot">
          <div class="ph-tabs"><button data-t="frames">Frame</button><button data-t="look">Look</button><button data-t="stickers">Stickers</button><button data-t="name">Name</button></div>
          <div class="ph-pane" data-t="frames"><div class="ph-shape" aria-label="Picture shape"></div><div data-for="strip">${papersHTML()}</div><div data-for="one" class="ph-fr">${framesHTML()}</div><p class="ph-note" id="ph-baked" hidden>The paper was chosen by whoever started this strip.</p></div>
          <div class="ph-pane" data-t="look" hidden><div class="ph-looks">${LOOKS.map(l => '<button data-l="' + l.id + '">' + l.name + '</button>').join('')}</div></div>
          <div class="ph-pane" data-t="stickers" hidden><div class="ph-tray" id="ph-tray"></div><p class="ph-note" id="ph-tip"></p></div>
          <div class="ph-pane" data-t="name" hidden><label class="ph-field"><span>Name on the strip</span><input id="ph-name" maxlength="26" placeholder="The Lim Family" autocomplete="off"></label></div>
          <div class="ph-row"><button class="btn line" id="ph-again">Retake</button><button class="btn" id="ph-save">Save</button></div></div>
      </div>
    </div>`;
    q('#ph-open').onclick = openCam; q('#ph-pick').onclick = () => q('#ph-file').click(); q('#ph-finish').onclick = () => q('#ph-base').click();
    const readFile = async f => { let bmp = null; try{ bmp = await createImageBitmap(f, {imageOrientation:'from-image'}); }catch(x){ try{ bmp = await load(URL.createObjectURL(f)); }catch(y){} } return bmp; };
    q('#ph-file').onchange = async e => { const fs = [...(e.target.files || [])].slice(0, 4); e.target.value = ''; if(!fs.length) return; audio(); await prep();
      const got = []; for(const f of fs){ const b = await readFile(f); if(b) got.push(still_(b, b.width || b.naturalWidth, b.height || b.naturalHeight, false)); }
      if(!got.length){ toast('That file could not be opened. Try another photo.'); return; } shots = []; lookCache = {}; for(let i = 0; i < need(); i++) shots.push(got[i % got.length]); done(); };
    q('#ph-base').onchange = async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if(!f) return; audio(); await prep(); const b = await readFile(f);
      const s = b && halfShape(b); if(!s){ toast('That is not a half strip. Pick the strip picture your family sent you.'); return; }
      base = b; baseShape = s; shots = []; lookCache = {}; setMode('finish'); toast('Their half is in. Now take yours.'); };
    R().addEventListener('click', e => { const o = e.target.closest('.ph-shape button'); if(!o || mode === 'finish') return; if(isStrip()){ shapeS = o.dataset.s; store.set('booth.shapeS', shapeS); } else { shapeO = o.dataset.s; store.set('booth.shapeO', shapeO); }
      pip(600); R().querySelectorAll('.ph-fr').forEach(d => d.innerHTML = framesHTML()); shapes(); setAR(); winCSS(); fit(); layer(); redraw(); });
    R().addEventListener('click', e => { const b = e.target.closest('.ph-frames button'); if(b){ fi = +b.dataset.f; store.set('booth.frame', fi); pip(640); pickers(); winCSS(); redraw(); }
      const p = e.target.closest('.ph-papers button'); if(p){ pi = +p.dataset.p; store.set('booth.paper', pi); pip(640); pickers(); redraw(); }
      const m = e.target.closest('.ph-modes button'); if(m){ base = null; pip(600); setMode(m.dataset.m); }
      const l = e.target.closest('.ph-looks button'); if(l){ look = l.dataset.l; pip(660); pickers(); redraw(); }
      const t = e.target.closest('.ph-tabs button'); if(t) setTab(t.dataset.t); const k = e.target.closest('.ph-tools button'); if(k) tool(k.dataset.k); const s = e.target.closest('#ph-tray button'); if(s) addSticker(JSON.parse(s.dataset.s)); });
    q('#ph-flip').onclick = () => { if(running) return; facing = facing === 'user' ? 'environment' : 'user'; startCam(); };
    q('#ph-timer').onclick = () => { if(running) return; timer = timer === 3 ? 5 : timer === 5 ? 10 : 3; q('#ph-timer b').textContent = timer + 's'; };
    q('#ph-snap').onclick = run; q('#ph-back').onclick = () => { stopCam(); start(); };
    q('#ph-again').onclick = () => start(); q('#ph-skip').onclick = () => printed(); q('#ph-redo').onclick = () => { ticks.forEach(clearTimeout); ticks = []; view('ph-done'); fit(); redraw(); }; q('#ph-new').onclick = () => start(); R().addEventListener('click', e => { if(e.target.closest('[data-street]')) sfxStop('print'); }); q('#ph-name').addEventListener('input', redraw);
    q('#ph-save').onclick = print; q('#ph-how').onclick = () => { q('#ph-howto').hidden = false; }; q('#ph-howok').onclick = () => { q('#ph-howto').hidden = true; }; q('#ph-howto').onclick = e => { if(e.target.id === 'ph-howto') q('#ph-howto').hidden = true; };
    q('#ph-keep').onclick = () => { const c = window.lastBooth; if(!c) return; const half = mode === 'half';
      c.toBlob(b => { if(b) share({title:'Family photo', text: half ? INVITE : SENT, url: half ? inviteURL() : boothURL(), file:new File([b], half ? 'mdm-ling-half-strip.jpg' : mode === 'one' ? 'mdm-ling-family-photo.jpg' : 'mdm-ling-photo-strip.jpg', {type:'image/jpeg'})}); }, 'image/jpeg', .95); };
    q('#ph-invite').onclick = async () => { const half = mode === 'half', t = half ? INVITE + ' ' + inviteURL() : SENT + ' ' + boothURL(); if(!half){ try{ await navigator.clipboard.writeText(t); toast('Link copied. Send it together with the picture you saved.'); }catch(e){ window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); } return; } try{ await navigator.clipboard.writeText(t); toast('Invite copied. Paste it in the chat with the picture.'); }catch(e){ window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); } };
    stickerTouch(); addEventListener('resize', fit);
  }
  async function start(){ stopCam(); if(mode === 'finish' && !base) mode = 'half'; view('ph-start'); setMode(mode); await prep(); redraw(); }

  /* ---- the camera ---- */
  function winCSS(){ const mine = q('.ph-mine'), other = q('#ph-other'), live = q('#ph-live'); if(!mine) return; live.dataset.kind = mode;
    if(mode === 'one'){ const f = frame(); live.dataset.ar = ONE.W / ONE.H; mine.style.cssText = 'left:' + (f.win[0] * 100) + '%;top:' + (f.win[1] * 100) + '%;width:' + ((f.win[2] - f.win[0]) * 100) + '%;height:' + ((f.win[3] - f.win[1]) * 100) + '%'; other.hidden = true; }
    else { const r = lay().cells[0]; live.dataset.ar = r.w / r.h; const halves = mode !== 'strip'; other.hidden = !halves; mine.style.cssText = halves ? 'top:0;height:100%;width:50%;left:' + (mode === 'finish' ? '50%' : '0') : 'inset:0;width:100%;height:100%'; other.style.cssText = 'top:0;height:100%;width:50%;left:' + (mode === 'finish' ? '0' : '50%'); }
    q('#ph-over').hidden = mode !== 'one'; }
  function otherHalf(i){ const o = q('#ph-other'); if(mode === 'finish' && base){ const L = lay('finish'), r = L.cells[i], kx = (base.width || base.naturalWidth) / L.W, ky = (base.height || base.naturalHeight) / L.H, c = document.createElement('canvas'); c.width = r.w / 2; c.height = r.h; c.getContext('2d').drawImage(base, r.x * kx, r.y * ky, r.w / 2 * kx, r.h * ky, 0, 0, c.width, c.height); o.style.backgroundImage = 'url(' + c.toDataURL('image/jpeg', .8) + ')'; o.textContent = ''; } else { o.style.backgroundImage = ''; o.textContent = 'Their half'; } }
  function thumbs(){ const n = need(); q('#ph-thumbs').hidden = n === 1; q('#ph-thumbs').innerHTML = Array.from({length:n}, (_, i) => '<i' + (shots[i] ? ' class="got" style="background-image:url(' + shots[i].thumb + ')"' : i === shots.length ? ' class="next"' : '') + '>' + (shots[i] ? '' : i + 1) + '</i>').join('');
    q('#ph-status').textContent = running ? 'Photo ' + Math.min(n, shots.length + 1) + ' of ' + n : n === 1 ? 'Tap the red button when everyone is in.' : mode === 'strip' ? 'Tap the red button. Four photos, one after another.' : 'Stay on your side of the flower. Four photos, one after another.'; }
  async function openCam(){ audio(); if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ toast('The camera is not available here. Choose photos instead.'); return; } shots = []; lookCache = {}; running = false; view('ph-cam'); winCSS(); otherHalf(0); thumbs(); fit(); await prep(); redraw(); startCam(); }
  async function startCam(){
    stopCam(); const v = q('#ph-video');
    try{ stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:facing, width:{ideal:1920}, height:{ideal:1080}}, audio:false}); }
    catch(e){ stream = null; toast(e && e.name === 'NotAllowedError' ? 'The camera was not allowed. Choose photos instead.' : 'The camera is not available here. Choose photos instead.'); start(); return; }
    if(!R().classList.contains('on') || q('.ph-cam').hidden){ stopCam(); return; }
    v.srcObject = stream; v.classList.toggle('mirror', facing === 'user'); try{ await v.play(); }catch(e){}
  }
  function stopCam(){ ticks.forEach(clearTimeout); ticks = []; running = false; const c = R() && q('#ph-count'); if(c) c.textContent = ''; if(stream){ stream.getTracks().forEach(t => t.stop()); stream = null; } const v = R() && q('#ph-video'); if(v) v.srcObject = null; }
  /* what the visitor sees in the live box is what is kept: cut the video frame to the box before storing it */
  function grab(){ const v = q('#ph-video'), box = q('.ph-mine').getBoundingClientRect(), ar = box.width / box.height, vw = v.videoWidth, vh = v.videoHeight; let sw = vw, sh = vw / ar; if(sh > vh){ sh = vh; sw = vh * ar; }
    const c = document.createElement('canvas'); c.width = Math.round(Math.min(sw, 1920)); c.height = Math.round(c.width / ar); const g = c.getContext('2d'); if(facing === 'user'){ g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    const t = document.createElement('canvas'); t.width = 120; t.height = Math.round(120 / ar); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); c.thumb = t.toDataURL('image/jpeg', .7); return c; }
  function run(){
    if(running || !stream) return; const v = q('#ph-video'); if(!v.videoWidth) return; running = true; shots = []; lookCache = {}; const c = q('#ph-count'), n = need(); thumbs();
    const one = i => { otherHalf(i); thumbs();
      for(let k = 0; k < timer; k++) later(() => { c.textContent = timer - k; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); pip(k === timer - 1 ? 880 : 620); }, k * 1000);
      later(() => { c.textContent = ''; sfx('shutter', .7) || knockSound(0); const f = q('#ph-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); shots.push(grab()); thumbs();
        if(shots.length < n) later(() => one(i + 1), 1100); else later(() => { stopCam(); done(); }, 420); }, timer * 1000); };
    one(0);
  }
  /* after the photos: straight to the designs */
  function done(){
    ticks.forEach(clearTimeout); ticks = []; placed = []; sel = -1; view('ph-done'); setAR(); pickers();
    q('#ph-tray').innerHTML = BOOTH_STICKERS.concat(words).map(s => '<button data-s=\'' + JSON.stringify({src:s.src, ar:s.ar, wide:s.wide || 0}).replace(/'/g, '&#39;') + '\'' + (s.wide ? ' class="wide"' : '') + '><img src="' + s.src + '" alt="" loading="lazy"></button>').join('');
    q('#ph-baked').hidden = mode !== 'finish'; R().querySelectorAll('.ph-done [data-for=strip]').forEach(e => { if(mode === 'finish') e.hidden = true; });
    q('#ph-save').textContent = mode === 'half' ? 'Print My Half' : mode === 'one' ? 'Print The Photo' : 'Print The Strip';
    q('.ph-field span').textContent = isStrip() ? 'Name on the strip' : 'Name on the frame';
    setTab('frames'); layer(); fit(); redraw();
  }
  /* once the design is done: the finished picture, stickers and all, feeds out of the booth's slot in short pushes, then the colour comes up */
  async function print(){
    ticks.forEach(clearTimeout); ticks = []; sel = -1; layer();
    const full = document.createElement('canvas'); if(isStrip()) await paintStrip(full, {stickers:1, scale:2}); else await paintOne(full, lookOf(shots[0]), caption(), {stickers:1, scale:1.5}); window.lastBooth = full;
    view('ph-printing'); q('#ph-halfnote2').hidden = false; q('#ph-halfnote2').textContent = mode === 'half' ? 'Send this picture and the invite to your family. They open the link and add their half.' : 'Sending it to family? Copy the link and send it together with the picture you saved, so they can take theirs.'; q('#ph-invite').hidden = false; q('#ph-invite').textContent = mode === 'half' ? 'Copy The Invite' : 'Copy The Link'; q('#ph-invite').classList.toggle('mini', mode !== 'half'); q('.ph-chute').style.bottom = (q('#ph-after').offsetHeight + 26) + 'px'; setAR(); fit();
    const c = q('#ph-printc'), feed = q('#ph-feed'), m = q('.ph-booth'); c.width = full.width; c.height = full.height; c.getContext('2d').drawImage(full, 0, 0);
    feed.className = 'ph-stage'; m.classList.remove('busy'); q('#ph-pstat').textContent = 'Printing'; q('#ph-after').classList.remove('on'); q('#ph-skip').hidden = false;
    q('#ph-keep').textContent = mode === 'half' ? 'Save My Half' : mode === 'one' ? 'Save The Photo' : 'Save The Strip'; 
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ printed(); return; }
    void feed.offsetWidth; feed.classList.add('feeding'); m.classList.add('busy'); if(window.earn) earn('photo');
    if(!sfx('print', .55)) for(let k = 0; k < 14; k++) later(() => pip(150 + (k % 2) * 26), 120 + k * 240);
    later(() => { m.classList.remove('busy'); feed.classList.add('out'); sfx('drop', .7) || sfx('tile', .5) || pip(300); q('#ph-pstat').textContent = isStrip() ? 'Take your strip' : 'Take your photo'; }, 3600);
    later(() => pip(880), 4500);
    later(printed, 5300);
  }
  function printed(){ ticks.forEach(clearTimeout); ticks = []; if(!q('#ph-feed').classList.contains('out')) sfxStop('print'); const feed = q('#ph-feed'); if(!feed.classList.contains('out')) feed.className = 'ph-stage shown'; q('.ph-booth').classList.remove('busy');
    q('#ph-pstat').textContent = isStrip() ? 'Take your strip' : 'Take your photo'; q('#ph-skip').hidden = true; q('#ph-after').classList.add('on'); }
  ROOMS.photo = { open(arg){ if(!R().innerHTML) build(); shots = []; base = null; const inv = !!(arg && arg.finish); if(inv) mode = 'half'; q('#ph-invited').hidden = !inv; q('#ph-finish').classList.toggle('pulse', inv); start(); }, close(){ stopCam(); } };
})();
