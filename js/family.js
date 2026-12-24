/* ============================================================
   WHO'S AT THE HOUSE (the mustard door).
   One person lists a house they are visiting and who will be there (more houses are optional), and saves it as a cheat sheet. The whole street travels inside the link,
   so nothing is stored anywhere. Whoever opens the link taps "I am…" and sees every title from their own seat.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const COLS = ['#4BA27C','#F3BDB6','#E5AC3E','#7FB7C9','#E3372A'];
  let fam = null, shared = false, seat = null, view = store.get('fam.view', 'tree');   /* seat: null = the builder, else {h, m} */

  const blank = () => ({n:'', me:'', s:state.sex, h:[]});
  /* compact form for the link: [name, sex, [[house, when, gift, [[path digits, name], …]], …]] */
  const pack = f => b64.enc([f.n, f.s, f.h.map(h => [h.n, h.w, h.g || '', h.m.map(m => [m.p.join(''), m.n || ''])]), f.me || '']);
  const unpack = s => { const d = b64.dec(s); if(!Array.isArray(d)) return null;
    try{ return {n:String(d[0] || '').slice(0,40), me:String(d[3] || '').slice(0,24), s:d[1] ? 1 : 0, h:d[2].slice(0,12).map(h => ({n:String(h[0]).slice(0,40), w:+h[1] || 0, g:GIFTS[h[2]] ? h[2] : '', m:h[3].slice(0,14).map(m => ({p:String(m[0]).split('').map(Number).filter(i => KEYS[i]).slice(0,5), n:String(m[1] || '').slice(0,24)})).filter(m => m.p.length)}))}; }catch(e){ return null; } };
  const save = () => { if(shared) return; const was = ROOMS.family.most(); store.set('family', fam); const now = ROOMS.family.most();
    /* the list's two tickets arrive the moment a house has its third person */
    if(was < 3 && now >= 3 && window.syncTickets){ if(!syncTickets() && RN.state === 'open' && !(window.drawState && drawState().ticket)) toast('Three people on the list: two chances in the lucky draw are waiting. Tap Enter The Lucky Draw.'); }
    if(window.paintChip) paintChip(); };
  const seatPath = () => seat ? keysOf(fam.h[seat.h].m[seat.m].p) : [];
  const isSeat = (hi, mi) => seat && seat.h === hi && seat.m === mi;
  const label = m => m.n || chainShort(keysOf(m.p));
  /* two people on far sides of the family (your mum's cousin, seen by your dad's cousin) have textbook titles nobody uses: say 亲戚, relative */
  const titleFor = m => { const t = seatOf(keysOf(m.p), seatPath(), fam.s).slice(0,2); return t.length && t.every(x => pinyin(x) && x.length <= 4) ? t : t.length ? ['亲戚'] : t; };
  const people = () => fam.h.reduce((n,h) => n + h.m.length, 0);

  function draw(){
    const el = $('#room-family'); const has = fam && fam.h.length;
    let h = roomBar('我的家', "Who's At The House", 1) + '<div class="rbody fam">';
    if(!has){
      h += `<div class="f-hero"><div class="f-pre" aria-hidden="true"><svg viewBox="0 0 280 150"><path d="M140 52C140 74 52 66 52 88"/><path d="M140 52V88"/><path d="M140 52C140 74 228 66 228 88"/></svg>
        <span class="p0"><i style="background-image:url(assets/people/elderF.webp)"></i><b>奶奶</b></span><span class="p1"><i style="background-image:url(assets/people/midM.webp)"></i><b>叔叔</b></span>
        <span class="p2 me"><i style="background-image:url(assets/people/peerF.webp)"></i><b>You</b></span><span class="p3"><i style="background-image:url(assets/people/kidM.webp)"></i><b>堂弟</b></span></div>
        <h2>Who's at the house today</h2>
        <p>Pick one house and add the people you'll meet there. It takes about a minute. You get a cheat sheet with what to call each of them, to save or send to the family chat.</p>
        <button class="btn" id="f-start">Start With One House</button>
        <button class="link" id="f-demo">See an example</button></div>`;
    }else{
      const who = seat ? label(fam.h[seat.h].m[seat.m]) : (shared ? (fam.me || 'the sender') : (fam.me || 'me'));
      h += `<div class="f-top"><div><small>${shared ? 'Sent to you' : 'Your house list'}</small><h2>${esc(fam.n || 'Our family')}</h2></div>
        <button class="seat" id="f-seat"><small>I am</small><b>${esc(who)}</b></button></div>`;
      if(shared && !seat && !store.get('seen-' + pack(fam).slice(0,12))) h += '<p class="f-hint">Tap <b>I am</b> and choose yourself. Every title below changes to what <b>you</b> call them.</p>';
      if(seat){ const t = seatOf([], seatPath(), fam.s).slice(0,2);
        h += `<article class="f-house from" style="--c:var(--navy)"><ul><li><span>${esc(fam.me || 'The one who sent this')}<em>made this list</em></span><b>${t.length && t.every(x => pinyin(x) && x.length <= 4) ? t.join(' · ') : t.length ? '亲戚' : '问一问'}</b><small>${t.length && t.every(x => pinyin(x) && x.length <= 4) ? t.map(pinyin).join(' · ') : ''}</small></li></ul></article>`; }
      fam.h.forEach((ho, hi) => {
        const g = GIFTS[ho.g];
        h += `<article class="f-house" style="--c:${COLS[hi % COLS.length]}"><header><i></i><div><b>${esc(ho.n)}</b><span>${HOUSE_WHEN[ho.w] || ''} · ${ho.m.length} ${ho.m.length === 1 ? 'person' : 'people'}</span></div>${shared ? '' : '<button class="link" data-edit="' + hi + '">Edit</button>'}</header><ul>`;
        const asList = view === 'list';
        if(!asList && ho.m.length){ h = h.slice(0, -4) + treeHTML(ho, hi) + '<ul hidden>'; }
        ho.m.forEach((m, mi) => { const t = titleFor(m), me = isSeat(hi, mi) || t[0] === '自己';
          h += `<li${me ? ' class="me"' : ''}><span>${esc(label(m))}</span><b>${me ? '你 You' : t.length ? t.join(' · ') : '问一问'}</b><small>${me ? '' : t.length ? t.map(pinyin).filter(Boolean).join(' · ') : 'ask the family'}</small></li>`; });
        if(!ho.m.length) h += '<li class="none"><span>Nobody here yet. Tap Edit to add them.</span></li>';
        h += '</ul>' + (ho.m.length ? '<p class="t-tip">' + (asList ? '' : (shared ? 'Drag anyone to move them around. ' : 'Drag anyone to move them. Tap a face to add a name or photo. ')) + '<button class="link" data-view>' + (asList ? 'Show as a family tree' : 'Show as a list') + '</button>' + (!asList && ho.m.some(m => m.x != null) || ho.rx != null ? ' · <button class="link" data-tidy="' + hi + '">Tidy up</button>' : '') + '</p>' : '') + (ho.m.length ? '<button class="f-save" data-save="' + hi + '">Save This Cheat Sheet</button>' : '') + (g ? `<a class="f-gift" href="${STORE + g.url}" target="_blank" rel="noopener"><img src="assets/gifts/${g.img}.jpg" alt=""><span><small>Bringing</small>${esc(g.name)}</span></a>` : '') + '</article>';
      });
      h += '<div class="f-act">';
      if(!shared) h += '<button class="btn" id="f-send">Send The Link To The Family</button><p class="f-note">Whoever opens the link picks who they are and sees their own titles.</p>';
      h += '<button class="btn line" id="f-play"' + (people() < 4 ? ' disabled' : '') + '>Play Our Family\'s Challenge</button>';
      if(people() < 4) h += '<p class="f-note">Add four people or more to unlock your family\'s own challenge.</p>';
      if(shared) h += '<button class="btn jade" id="f-own">Make My Own List</button>';
      else { const dn = ROOMS.family.most(), inn = (window.drawState && drawState().ticket);
        if(RN.state === 'open' || inn) h += '<button class="btn jade" id="f-draw">' + (inn ? 'See My Ticket' : 'Enter The Lucky Draw') + '</button>';
        if(RN.state === 'open') h += '<p class="f-note">' + (dn >= 3 ? 'This list is worth two chances in the lucky draw, this week and every week.' : 'A house with three people or more is worth two chances in the weekly lucky draw. Yours has ' + dn + '.') + '</p>';
        h += '<button class="link" id="f-add">Add another house</button><button class="link" id="f-clear">Start over</button>'; }
      h += '</div>';
    }
    el.innerHTML = h + '</div>';
    $$('#room-family .f-tree').forEach(el => wireTree(el));
    $$('[data-view]').forEach(b => b.onclick = () => { view = view === 'list' ? 'tree' : 'list'; store.set('fam.view', view); draw(); });
    $$('[data-tidy]').forEach(b => b.onclick = () => { const ho = fam.h[+b.dataset.tidy]; delete ho.rx; delete ho.ry; ho.m.forEach(m => { delete m.x; delete m.y; }); save(); draw(); });
    const on = (id, fn) => { const b = $(id); if(b) b.onclick = fn; };
    on('#f-start', () => { fam = blank(); editHouse(-1); });
    on('#f-demo', () => { fam = unpack(pack({n:'The Tan family', me:'Mei Ling', s:0, h:[
        {n:"Ah Ma's house", w:1, g:'tenfold', m:[{p:[0,1], n:'Ah Ma'},{p:[0,0], n:'Ah Gong'},{p:[0,2], n:'Uncle Boon'},{p:[0,2,7], n:'Auntie Mei'},{p:[0,2,8], n:'Jun Wei'}]}]})); shared = true; seat = null; draw(); toast('An example family. Tap "I am" to change seats.'); });
    on('#f-seat', pickSeat);
    on('#f-add', () => editHouse(-1));
    $$('[data-edit]').forEach(b => b.onclick = () => editHouse(+b.dataset.edit));
    $$('[data-save]').forEach(b => b.onclick = () => saveSheet(+b.dataset.save));
    on('#f-send', () => share({title:(fam.n || 'Our family') + ' · 拜年见面礼', text:'Who\'s at the house this Chinese New Year, and what to call everyone. Tap "I am" and choose yourself.', url:SITE_URL + '#fam=' + pack(fam)}));
    on('#f-play', () => { const r = rounds(); if(r.length < 3){ toast('Add a few more relatives first.'); return; } openRoom('play', {rounds:r, name:fam.n || 'Our family'}); });
    on('#f-own', () => { shared = false; seat = null; fam = store.get('family', null); setHash('family'); draw(); if(!fam || !fam.h.length){ fam = blank(); } });
    on('#f-draw', () => openEntry({}));
    on('#f-clear', () => confirmBox('Clear your list?', 'This removes every house and person you have added on this phone.', 'Clear It', () => { fam = blank(); save(); seat = null; draw(); }));
  }
  /* ---------- the family tree: one house drawn as people and the lines between them ----------
     Each person hangs from the relative their chain passes through (Dad's mum hangs from Dad), or from you. Rows run from the eldest down.
     Anyone can be dragged to a new spot; the spot is kept on this phone. */
  const NW = 80, RH = 124;
  const face = (ph, path, male) => ph ? 'url(' + ph + ')' : 'url(assets/people/' + (path ? portraitOf(path) : 'peer' + (male ? 'M' : 'F')) + '.webp)';
  function treeNodes(ho){ const ns = [{root:1, p:[], gen:0}]; ho.m.forEach((m, mi) => ns.push({m, mi, p:m.p, gen:genOf(keysOf(m.p))}));
    ns.forEach(n => { n.up = null; if(n.root) return; let best = ns[0]; ns.forEach(o => { if(o !== n && !o.root && o.p.length < n.p.length && o.p.length > best.p.length && o.p.every((k, i) => k === n.p[i])) best = o; }); n.up = best; });
    return ns; }
  function treeHTML(ho, hi, ed){ const ns = treeNodes(ho), S = ed ? null : seat; let h = '<div class="f-tree' + (ed ? ' ed' : '') + '" data-tree="' + hi + '"><svg aria-hidden="true"></svg>';
    ns.forEach((n, i) => { if(n.root){ const t = S ? seatOf([], seatPath(), fam.s).slice(0,2) : [], ok = t.length && t.every(x => pinyin(x) && x.length <= 4);
        h += `<button type="button" class="tn root${S ? '' : ' me'}" data-i="0"><i style="background-image:${face(fam.ph, null, fam.s)}"></i><span>${esc(fam.me || (shared ? 'Sender' : 'Me'))}</span><b>${S ? (ok ? t[0] : t.length ? '亲戚' : '问一问') : '你 You'}</b><small>${S && ok ? pinyin(t[0]) : ''}</small></button>`; return; }
      const k = keysOf(n.p), t = ed ? lookup(k, fam.s).fwd.slice(0,2) : titleFor(n.m), me = (!ed && isSeat(hi, n.mi)) || t[0] === '自己';
      h += `<button type="button" class="tn${me ? ' me' : ''}" data-i="${i}"><i style="background-image:${face(n.m.ph, k)}"></i><span>${esc(label(n.m))}</span><b>${me ? '你 You' : t.length ? t[0] : '问一问'}</b><small>${me ? '' : t.length ? pinyin(t[0]) || '' : 'ask the family'}</small>${ed ? '<s class="tx" aria-label="Remove">×</s>' : ''}</button>`; });
    return h + '</div>'; }
  function wireTree(el, ho0, ed){ const hi = +el.dataset.tree, ho = ho0 || fam.h[hi], ns = treeNodes(ho), btn = [...el.querySelectorAll('.tn')], svg = el.querySelector('svg'); let W = 0, H = 0;
    function lay(){ W = el.clientWidth; if(!W) return; const gens = uniq(ns.map(n => n.gen)).sort((a, b) => b - a), cap = Math.max(2, Math.floor(W / (NW + 2))); let y = 10;
      const side = n => n.root ? 2 : n.p[0] === 0 ? 0 : n.p[0] === 1 ? 4 : n.p[0] === 6 || n.p[0] === 7 ? 3 : n.p[0] > 7 ? 2.5 : 1;
      gens.forEach(gv => { const row = ns.filter(n => n.gen === gv).sort((a, b) => side(a) - side(b) || String(a.p.join('')).localeCompare(String(b.p.join(''))));
        for(let s = 0; s < row.length; s += cap){ const part = row.slice(s, s + cap); part.forEach((n, i) => { n.ax = W * (i + 1) / (part.length + 1); n.ay = y; }); y += RH; } });
      ns.forEach(n => { const sx = n.root ? ho.rx : n.m.x, sy = n.root ? ho.ry : n.m.y; n.x = sx != null ? Math.min(W - NW / 2, Math.max(NW / 2, sx * W)) : n.ax; n.y = sy != null ? Math.max(0, sy) : n.ay; });
      H = Math.max(y, Math.max.apply(null, ns.map(n => n.y)) + RH) + 6; el.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      ns.forEach((n, i) => { btn[i].style.left = (n.x - NW / 2) + 'px'; btn[i].style.top = n.y + 'px'; }); lines(); }
    function lines(){ svg.innerHTML = ns.filter(n => n.up).map(n => { const a = n.up, ax = a.x, ay = a.y + 32, bx = n.x, by = n.y + 32, mid = (ay + by) / 2;
      return '<path d="M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + (Math.abs(ay - by) < 40 ? ' L' : ' C' + ax.toFixed(1) + ' ' + mid.toFixed(1) + ' ' + bx.toFixed(1) + ' ' + mid.toFixed(1) + ' ') + bx.toFixed(1) + ' ' + by.toFixed(1) + '"/>'; }).join(''); }
    btn.forEach((b, i) => { const n = ns[i]; let d = null;
      b.addEventListener('pointerdown', e => { d = {x:e.clientX, y:e.clientY, nx:n.x, ny:n.y, moved:false, del:!!(e.target.closest && e.target.closest('.tx'))}; try{ b.setPointerCapture(e.pointerId); }catch(x){} });
      b.addEventListener('pointermove', e => { if(!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if(!d.moved && Math.hypot(dx, dy) < 7) return; d.moved = true; b.classList.add('drag');
        n.x = Math.min(W - NW / 2, Math.max(NW / 2, d.nx + dx)); n.y = Math.min(H - RH + 20, Math.max(0, d.ny + dy)); b.style.left = (n.x - NW / 2) + 'px'; b.style.top = n.y + 'px'; lines(); });
      const up = e => { if(!d) return; const moved = d.moved, del = d.del; d = null; b.classList.remove('drag');
        if(moved){ if(n.root){ ho.rx = n.x / W; ho.ry = n.y; } else { n.m.x = n.x / W; n.m.y = n.y; } clack(); if(ed){ lay(); return; } save(); lay(); if(!el.parentNode.querySelector('[data-tidy]')) draw(); }
        else if(ed){ if(del && !n.root && e.type === 'pointerup') ed.del(n.mi); }
        else if(!shared && e.type === 'pointerup') personSheet(hi, n.root ? -1 : n.mi); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('click', e => e.preventDefault()); });
    lay(); addEventListener('resize', () => { if(el.isConnected) lay(); }); }
  /* a square photo, small enough to keep on the phone. It never leaves the phone: the link carries names and relations only. */
  function pickPhoto(camera, done){ const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if(camera) inp.capture = 'user';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if(!f) return; const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const S = 160, c = document.createElement('canvas'); c.width = c.height = S; const s = Math.min(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, S, S); URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', .8)); };
      im.onerror = () => { URL.revokeObjectURL(url); toast('That picture could not be opened. Try another.'); }; im.src = url; };
    inp.click(); }
  window.famPickPhoto = pickPhoto;
  function personSheet(hi, mi){ const ho = fam.h[hi], root = mi < 0, m = root ? null : ho.m[mi]; let ph = root ? fam.ph : m.ph, rel = null;   /* rel: the new chain while "change how they're related" is open */
    const paint = () => { const k = root ? null : keysOf(rel || m.p), p = rel ? keysOf(rel) : null;
      modal(`<div class="mhead"><h3>${root ? 'You' : k.length ? esc(chainShort(k)) : 'How are they related'}</h3><button class="link" id="ps-x">Close</button></div>
      <div class="ps"><i id="ps-face" style="background-image:${face(ph, k && k.length ? k : null, fam.s)}"></i><div><button type="button" class="btn sm" id="ps-cam">Take A Photo</button><button type="button" class="btn sm line" id="ps-up">Choose A Photo</button>${ph ? '<button type="button" class="link" id="ps-no">Remove photo</button>' : ''}</div></div>
      <label class="fld"><span>${root ? 'Your name' : 'Their name'}</span><input id="ps-n" maxlength="24" placeholder="${root ? 'Mei Ling' : 'What the family calls them'}" value="${esc(root ? fam.me || '' : m.n || '')}" autocomplete="off"></label>
      ${root ? '' : rel ? `<div class="ps-rel"><div class="astep"><b>›</b>How are they related to you</div>
        <div class="apath"><span class="me">Me</span>${p.map((x,i) => '<span class="arrow">›</span><span class="tok">' + (i === p.length-1 ? x.en : x.poss) + '</span>').join('') || '<span class="arrow">›</span><span class="ghost">tap below, one step at a time</span>'}${p.length ? tcell(lookup(p, fam.s).fwd) + '<button type="button" class="link" id="ps-undo">Undo</button>' : ''}</div>
        <div class="akeys">${KEYS.map((x,i) => '<button type="button" class="' + x.cls + '" data-k="' + i + '"' + (p.length >= 5 || !allowed(x, p) ? ' disabled' : '') + '><b>' + x.cn + '</b><span>' + (x.sh || x.en) + '</span></button>').join('')}</div></div>`
        : '<button type="button" class="link" id="ps-rel">Change how they\'re related</button>'}
      <p class="f-note">Photos stay on this phone. The link you send carries names only.</p>
      <div class="mbtns"><button type="button" class="btn" id="ps-ok"${rel && !rel.length ? ' disabled' : ''}>Done</button></div>`);
      const keepN = () => $('#ps-n').value.trim();
      const hold = () => { const v = keepN(); if(root) fam.me = v; else m.n = v; };
      const set = v => { hold(); ph = v; paint(); };
      $('#ps-x').onclick = closeModal; $('#ps-cam').onclick = () => pickPhoto(true, set); $('#ps-up').onclick = () => pickPhoto(false, set); const no = $('#ps-no'); if(no) no.onclick = () => set('');
      const rb = $('#ps-rel'); if(rb) rb.onclick = () => { hold(); rel = []; paint(); };
      if(rel){ $$('.ps-rel .akeys button').forEach(b => b.onclick = () => { hold(); rel.push(+b.dataset.k); clack(); paint(); }); const un = $('#ps-undo'); if(un) un.onclick = () => { hold(); rel.pop(); paint(); }; }
      $('#ps-ok').onclick = () => { const v = keepN(); if(root){ fam.me = v; if(ph) fam.ph = ph; else delete fam.ph; } else { m.n = v; if(ph) m.ph = ph; else delete m.ph; if(rel && rel.length){ m.p = rel; delete m.x; delete m.y; } } save(); closeModal(); draw(); chime(); }; };
    paint(); }

  /* the family's own challenge: their real relatives, from the current seat */
  function rounds(){
    const out = []; fam.h.forEach((ho, hi) => ho.m.forEach((m, mi) => { if(isSeat(hi, mi)) return; const t = titleFor(m), p = keysOf(m.p); if(!t.length || t[0] === '自己') return;
      out.push({q: m.n ? m.n : chainShort(p), you: m.n ? 'What do you call' : 'You call ' + (p[p.length-1].male ? 'him' : 'her'), a:t[0], py:pinyin(t[0]), male:p[p.length-1].male, gen:genOf(p), who:portraitOf(p)}); }));
    return uniq(out.map(r => r.a)).length >= 3 ? out : [];
  }

  /* ---------- the cheat sheet: one house as a picture for the family chat ---------- */
  async function saveSheet(hi){
    const ho = fam.h[hi]; if(!ho || !ho.m.length) return; toast('Making your cheat sheet');
    const rows = ho.m.map((m, mi) => { const t = titleFor(m), me = isSeat(hi, mi) || t[0] === '自己';
      return me ? {n:label(m), cn:'你', sub:'You'} : t.length ? {n:label(m), cn:t.join(' · '), sub:[t.map(pinyin).filter(Boolean).join(' · '), uniq(t.map(gloss).filter(Boolean)).join(' · ')].filter(Boolean).join('   ')} : {n:label(m), cn:'问一问', sub:'wèn yī wèn   ask the family'}; });
    try{ await Promise.all([document.fonts.load('900 60px "Noto Serif SC"', rows.map(r => r.cn).join('') + '拜年见面礼先拜年再吃饼初一二三'), document.fonts.load('700 40px Inter'), document.fonts.load('500 40px Inter')]); }catch(e){}
    const W = 1080, R = 118, TOP = 430, H = Math.max(1350, TOP + rows.length * R + 300), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const [logo, flower] = await Promise.all([loadImg('assets/mlb-logo.png'), loadImg('assets/flower.png')]);
    const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const sp = (t, px, py, gap) => { let w = 0; for(const ch of t) w += x.measureText(ch).width + gap; let cx = px - (w - gap) / 2; x.textAlign = 'left'; for(const ch of t){ x.fillText(ch, cx, py); cx += x.measureText(ch).width + gap; } x.textAlign = 'center'; };
    const fit = (t, font, max, size) => { x.font = font.replace('#', size); while(x.measureText(t).width > max && size > 22){ size -= 2; x.font = font.replace('#', size); } };
    x.fillStyle = '#FFF7E6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#E5AC3E'; x.fillRect(0, 0, W, 26); for(let i = 0; i < 18; i++){ x.beginPath(); x.arc(30 + i * 60, 26, 30, 0, Math.PI); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#16324A'; x.font = '700 24px Inter'; sp('MDM LING BAKERY  ·  CHINESE NEW YEAR 2027', W / 2, 118, 6);
    x.fillStyle = '#E3372A'; x.font = '900 60px "Noto Serif SC"'; sp('先拜年，再吃饼', W / 2, 196, 6);
    x.fillStyle = '#16324A'; fit(ho.n, '700 #px Inter', W - 160, 66); x.fillText(ho.n, W / 2, 300);
    const who = seat ? label(fam.h[seat.h].m[seat.m]) : (fam.me || '');
    x.fillStyle = '#4E3C37'; x.font = '500 30px Inter'; x.fillText([HOUSE_WHEN[ho.w], who ? 'what ' + who + ' calls everyone' : 'what to call everyone'].filter(Boolean).join('  ·  ').slice(0, 60), W / 2, 356);
    /* the list */
    const X = 70, CW = W - 140, CH = rows.length * R + 24;
    x.save(); x.shadowColor = 'rgba(22,50,74,.16)'; x.shadowBlur = 50; x.shadowOffsetY = 22; rr(X, TOP - 12, CW, CH, 34); x.fillStyle = '#fff'; x.fill(); x.restore();
    x.fillStyle = '#E3372A'; rr(X, TOP - 12, CW, 12, 6); x.fill();
    rows.forEach((r, i) => { const y = TOP + i * R + 12;
      if(i){ x.strokeStyle = 'rgba(22,50,74,.09)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 40, y); x.lineTo(X + CW - 40, y); x.stroke(); }
      x.textAlign = 'left'; x.fillStyle = '#16324A'; fit(r.n, '600 #px Inter', 380, 38); x.fillText(r.n, X + 44, y + 72);
      x.textAlign = 'right'; x.fillStyle = r.cn === '你' ? '#2E8B6E' : '#E3372A'; fit(r.cn, '900 #px "Noto Serif SC"', 440, 52); x.fillText(r.cn, X + CW - 44, y + 62);
      x.fillStyle = '#4E3C37'; fit(r.sub, '500 #px Inter', 470, 24); x.fillText(r.sub, X + CW - 44, y + 98); });
    x.textAlign = 'center';
    if(flower){ x.fillStyle = '#FFF7E6'; x.beginPath(); x.arc(W / 2, TOP - 12, 46, 0, 7); x.fill(); x.drawImage(flower, W / 2 - 32, TOP - 44, 64, 64); }
    const F = TOP + CH + 30;
    x.fillStyle = '#16324A'; x.font = '700 30px Inter'; x.textAlign = 'left'; x.fillText('拜年见面礼  The Visiting Guide', X + 6, F + 70);
    x.font = '500 26px Inter'; x.fillStyle = '#4E3C37'; x.fillText('Make one for the house you are visiting.', X + 6, F + 114);
    if(PUBLIC_URL){ x.font = '500 22px Inter'; x.fillStyle = '#8A7468'; x.fillText(PUBLIC_URL.replace(/^https?:\/\//, ''), X + 6, F + 156); }
    if(logo){ const h = 76, w = logo.width * h / logo.height; x.drawImage(logo, W - X - w, F + 60, w, h); }
    window.lastSheet = cv;
    cv.toBlob(b => { if(!b){ toast('Could not make the picture on this phone.'); return; } share({title:ho.n, text:ho.n + ': what to call everyone.', url:SITE_URL, file:new File([b], 'whos-at-the-house.png', {type:'image/png'})}); }, 'image/png');
  }

  /* ---------- sheets ---------- */
  const modal = html => { const m = $('#modal'); m.innerHTML = '<div class="msheet">' + html + '</div>'; m.classList.add('open'); requestAnimationFrame(() => m.classList.add('on')); m.onclick = e => { if(e.target === m) closeModal(); }; if(window.navSync) navSync(); return m; };
  window.modalSheet = modal;
  window.closeModal = () => { $('#modal').classList.remove('on', 'open'); if(window.paintChip) paintChip(); if(window.navSync) navSync(); };
  window.confirmBox = (t, d, yes, fn) => { modal(`<div class="mhead"><h3>${t}</h3></div><p class="mp">${d}</p><div class="mbtns"><button class="btn" id="c-yes">${yes}</button><button class="btn line" id="c-no">Keep It</button></div>`); $('#c-yes').onclick = () => { closeModal(); fn(); }; $('#c-no').onclick = closeModal; };

  function pickSeat(){
    let h = '<div class="mhead"><h3>Who are you?</h3><button class="link" id="s-x">Close</button></div><p class="mp">Choose yourself. The titles change to what you call everyone.</p><div class="seats">';
    h += `<button class="sopt${seat ? '' : ' on'}" data-s="me"><b>${esc(fam.me || (shared ? 'The one who sent this' : 'Me'))}</b><span>${shared ? 'sent you the link' : 'I built this street'}</span></button>`;
    fam.h.forEach((ho, hi) => ho.m.forEach((m, mi) => h += `<button class="sopt${isSeat(hi, mi) ? ' on' : ''}" data-s="${hi}.${mi}"><b>${esc(label(m))}</b><span>${esc(ho.n)}</span></button>`));
    modal(h + '</div>'); $('#s-x').onclick = closeModal;
    $$('.sopt').forEach(b => b.onclick = () => { const v = b.dataset.s; seat = v === 'me' ? null : {h:+v.split('.')[0], m:+v.split('.')[1]}; store.set('seen-' + pack(fam).slice(0,12), 1); closeModal(); draw(); chime(); });
  }

  /* camera or library: phones show their own chooser for a plain picker, so one tap is enough; the camera button is offered where there is room */
  window.famPhotoMenu = done => pickPhoto(false, done);
  function editHouse(hi){
    const isNew = hi < 0; const ho = isNew ? {n:'', w:fam.h.length ? 1 : 0, g:'', m:[]} : JSON.parse(JSON.stringify(fam.h[hi]));
    let adding = null, fresh = -1;   /* adding: the path being built for a new person. fresh: the person just added, so their face can pop into the tree */
    const paint = () => {
      let h = `<div class="mhead"><h3>${isNew ? 'Add a house' : 'Edit this house'}</h3><button class="link" id="h-x">Cancel</button></div>`;
      if(isNew && !fam.h.length) h += `<div class="two"><label class="fld"><span>Your family</span><input id="h-fam" maxlength="30" placeholder="The Tan family" value="${esc(fam.n)}" autocomplete="off"></label><label class="fld"><span>Your name</span><input id="h-me" maxlength="24" placeholder="Mei Ling" value="${esc(fam.me || '')}" autocomplete="off"></label></div>`;
      h += `<label class="fld"><span>Whose house</span><input id="h-n" maxlength="30" placeholder="Ah Ma's house" value="${esc(ho.n)}" autocomplete="off"></label>
        <div class="chips" id="h-names">${HOUSE_NAMES.map(n => '<button type="button">' + n + '</button>').join('')}</div>
        <div class="fld"><span>When you visit</span></div><div class="chips pick" id="h-when">${HOUSE_WHEN.map((w,i) => '<button type="button" aria-pressed="' + (ho.w === i) + '">' + w + '</button>').join('')}</div>
        <div class="fld"><span>Who's there</span></div>${treeHTML(ho, -1, true)}<p class="t-tip ed">${ho.m.length ? 'Your family tree so far. Drag anyone to move them, tap × to take someone out.' : 'Your family tree starts with you. Add the first person below and watch it grow.'}</p>`;
      if(adding){
        const p = keysOf(adding.p), t = p.length ? tcell(lookup(p, fam.s).fwd) : '';
        h += `<div class="adder"><div class="astep"><b>1</b>Who is it</div>
          <div class="arow who"><button type="button" class="aface" id="a-ph" style="background-image:${adding.ph ? 'url(' + adding.ph + ')' : 'none'}" aria-label="Add a photo">${adding.ph ? '' : '<span>Add<br>photo</span>'}</button><input id="a-n" maxlength="24" placeholder="Their name, e.g. Uncle Boon" value="${esc(adding.n)}" autocomplete="off"></div>
          <div class="astep"><b>2</b>How are they related to you</div>
          <div class="apath"><span class="me">Me</span>${p.map((k,i) => '<span class="arrow">›</span><span class="tok">' + (i === p.length-1 ? k.en : k.poss) + '</span>').join('') || '<span class="arrow">›</span><span class="ghost">tap below, one step at a time</span>'}${t}${p.length ? '<button type="button" class="link" id="a-undo">Undo</button>' : ''}</div>
          <div class="akeys">${KEYS.map((k,i) => '<button type="button" class="' + k.cls + '" data-k="' + i + '"' + (p.length >= 5 || !allowed(k, p) ? ' disabled' : '') + '><b>' + k.cn + '</b><span>' + (k.sh || k.en) + '</span></button>').join('')}</div>
          <div class="mbtns two"><button type="button" class="btn line" id="a-x">Cancel</button><button type="button" class="btn" id="a-ok"${p.length ? '' : ' disabled'}>Add Them</button></div></div>`;
      }else{
        h += '<button type="button" class="f-add small" id="h-addm"><i>+</i>Add a person</button>';
        h += `<div class="fld"><span>What you're bringing</span></div><div class="gpick" id="h-g"><button type="button" aria-pressed="${!ho.g}" data-g=""><i>?</i><span>Not sure yet</span></button>${Object.keys(GIFTS).map(k => '<button type="button" aria-pressed="' + (ho.g === k) + '" data-g="' + k + '"><img src="assets/gifts/' + GIFTS[k].img + '.jpg" alt="" loading="lazy"><span>' + esc(GIFTS[k].name.replace(/^[一-鿿]+ /, '')) + '</span></button>').join('')}</div>
        <div class="mbtns${isNew ? '' : ' two'}">${isNew ? '' : '<button type="button" class="btn line" id="h-del">Remove</button>'}<button type="button" class="btn" id="h-ok">${isNew ? 'Create The House' : 'Save This House'}</button></div>`;
      }
      const m = modal(h), sh = m.querySelector('.msheet'); m.classList.add('on');
      const tr = sh.querySelector('.f-tree'); wireTree(tr, ho, {del: mi => { keep(); const y = sh.scrollTop; ho.m.splice(mi, 1); pip(420); paint(); $('#modal .msheet').scrollTop = y; }});
      if(fresh >= 0){ const nb = tr.querySelectorAll('.tn')[fresh + 1]; if(nb) nb.classList.add('pop'); sh.scrollTop = Math.max(0, tr.offsetTop - 64); fresh = -1; }
      const keep = () => { const n = $('#h-n'); if(n) ho.n = n.value.trim(); const f = $('#h-fam'); if(f) fam.n = f.value.trim(); const me = $('#h-me'); if(me) fam.me = me.value.trim(); const a = $('#a-n'); if(a && adding) adding.n = a.value.trim(); };
      $('#h-x').onclick = closeModal;
      $$('#h-names button').forEach(b => b.onclick = () => { $('#h-n').value = b.textContent; pip(600); });
      $$('#h-when button').forEach((b,i) => b.onclick = () => { keep(); ho.w = i; paint(); });
      $$('[data-del]').forEach(b => b.onclick = () => { keep(); ho.m.splice(+b.dataset.del, 1); paint(); });
      if(adding){
        $$('.akeys button').forEach(b => b.onclick = () => { keep(); adding.p.push(+b.dataset.k); clack(); paint(); });
        const un = $('#a-undo'); if(un) un.onclick = () => { keep(); adding.p.pop(); paint(); };
        $('#a-ph').onclick = () => famPhotoMenu(v => { keep(); adding.ph = v; paint(); });
        $('#a-x').onclick = () => { keep(); adding = null; paint(); };
        $('#a-ok').onclick = () => { keep(); ho.m.push(adding.ph ? {p:adding.p, n:adding.n, ph:adding.ph} : {p:adding.p, n:adding.n}); adding = null; fresh = ho.m.length - 1; chime(); paint(); };
        sh.scrollTop = sh.scrollHeight;
      }else{
        $('#h-addm').onclick = () => { keep(); adding = {p:[], n:'', ph:''}; paint(); };
        $$('#h-g button').forEach(b => b.onclick = () => { keep(); ho.g = b.dataset.g; const y = sh.scrollTop; paint(); $('#modal .msheet').scrollTop = y; });
        const del = $('#h-del'); if(del) del.onclick = () => { fam.h.splice(hi, 1); save(); closeModal(); draw(); };
        $('#h-ok').onclick = () => { keep(); if(!ho.n) ho.n = HOUSE_NAMES[Math.min(fam.h.length, HOUSE_NAMES.length - 1)]; if(isNew) fam.h.push(ho); else fam.h[hi] = ho; save(); closeModal(); draw(); chime(); };
      }
    };
    paint();
  }

  ROOMS.family = {
    open(arg){
      if(arg && arg.shared){ const f = unpack(arg.shared); if(f){ fam = f; shared = true; seat = null; draw(); if(!store.get('seen-' + pack(fam).slice(0,12))) setTimeout(() => { if(shared && !seat) pickSeat(); }, 900);   /* a relative opening the link is asked who they are, so the titles are theirs from the start */
        return; } toast('That link looks incomplete. Ask them to send it again.'); }
      if(!shared || !(arg && arg.keep)){ shared = false; fam = store.get('family', null); seat = null; }
      draw();
    },
    most: () => { const f = store.get('family', null); return f && f.h ? f.h.reduce((n,h) => Math.max(n, h.m ? h.m.length : 0), 0) : 0; }   /* the fullest house: three people or more earns the tickets */
  };
})();
