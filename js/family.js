/* ============================================================
   WHO'S AT THE HOUSE (the mustard door).
   One person lists a house they are visiting and who will be there (more houses are optional), and saves it as a cheat sheet. The whole street travels inside the link,
   so nothing is stored anywhere. Whoever opens the link taps "I am…" and sees every title from their own seat.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const COLS = ['#4BA27C','#F3BDB6','#E5AC3E','#7FB7C9','#E3372A'];
  let fam = null, shared = false, seat = null;   /* seat: null = the builder, else {h, m} */

  const blank = () => ({n:'', me:'', s:state.sex, h:[]});
  /* compact form for the link: [name, sex, [[house, when, gift, [[path digits, name], …]], …]] */
  const pack = f => b64.enc([f.n, f.s, f.h.map(h => [h.n, h.w, h.g || '', h.m.map(m => [m.p.join(''), m.n || ''])]), f.me || '']);
  const unpack = s => { const d = b64.dec(s); if(!Array.isArray(d)) return null;
    try{ return {n:String(d[0] || '').slice(0,40), me:String(d[3] || '').slice(0,24), s:d[1] ? 1 : 0, h:d[2].slice(0,12).map(h => ({n:String(h[0]).slice(0,40), w:+h[1] || 0, g:GIFTS[h[2]] ? h[2] : '', m:h[3].slice(0,14).map(m => ({p:String(m[0]).split('').map(Number).filter(i => KEYS[i]).slice(0,5), n:String(m[1] || '').slice(0,24)})).filter(m => m.p.length)}))}; }catch(e){ return null; } };
  const save = () => { if(shared) return; const was = ROOMS.family.most(); store.set('family', fam); const now = ROOMS.family.most();
    /* the list's two tickets arrive the moment a house has its third person */
    if(was < 3 && now >= 3 && window.syncTickets){ if(!syncTickets() && RN.state === 'open' && !store.get('entered.' + GIVEAWAY.id, null)) toast('Three people on the list: two tickets are waiting. Tap Enter The Draw.'); }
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
      h += `<div class="f-hero"><div class="f-row one"><i style="--c:${COLS[2]}"></i></div>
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
        ho.m.forEach((m, mi) => { const t = titleFor(m), me = isSeat(hi, mi) || t[0] === '自己';
          h += `<li${me ? ' class="me"' : ''}><span>${esc(label(m))}</span><b>${me ? '你 You' : t.length ? t.join(' · ') : '问一问'}</b><small>${me ? '' : t.length ? t.map(pinyin).filter(Boolean).join(' · ') : 'ask the family'}</small></li>`; });
        if(!ho.m.length) h += '<li class="none"><span>Nobody here yet. Tap Edit to add them.</span></li>';
        h += '</ul>' + (ho.m.length ? '<button class="f-save" data-save="' + hi + '">Save This Cheat Sheet</button>' : '') + (g ? `<a class="f-gift" href="${STORE + g.url}" target="_blank" rel="noopener"><img src="assets/gifts/${g.img}.jpg" alt=""><span><small>Bringing</small>${esc(g.name)}</span></a>` : '') + '</article>';
      });
      h += '<div class="f-act">';
      if(!shared) h += '<button class="btn" id="f-send">Send The Link To The Family</button><p class="f-note">Whoever opens the link picks who they are and sees their own titles.</p>';
      h += '<button class="btn line" id="f-play"' + (people() < 4 ? ' disabled' : '') + '>Play Our Family\'s Challenge</button>';
      if(people() < 4) h += '<p class="f-note">Add four people or more to unlock your family\'s own challenge.</p>';
      if(shared) h += '<button class="btn jade" id="f-own">Make My Own List</button>';
      else { const dn = ROOMS.family.most(), inn = store.get('entered.' + GIVEAWAY.id, null);
        if(RN.state === 'open' || inn) h += '<button class="btn jade" id="f-draw">' + (inn ? 'See My Tickets' : 'Enter The Draw') + '</button>';
        if(RN.state === 'open') h += '<p class="f-note">' + (dn >= 3 ? 'This list is worth two tickets in the draw, this week and every week.' : 'A house with three people or more is worth two tickets in the weekly draw. Yours has ' + dn + '.') + '</p>';
        h += '<button class="link" id="f-add">Add another house</button><button class="link" id="f-clear">Start over</button>'; }
      h += '</div>';
    }
    el.innerHTML = h + '</div>';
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
    try{ await Promise.all([document.fonts.load('900 60px "Noto Serif SC"', rows.map(r => r.cn).join('') + '拜年见面礼先叫人后吃饼初一二三'), document.fonts.load('700 40px Inter'), document.fonts.load('500 40px Inter')]); }catch(e){}
    const W = 1080, R = 118, TOP = 430, H = Math.max(1350, TOP + rows.length * R + 300), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const [logo, flower] = await Promise.all([loadImg('assets/mlb-logo.png'), loadImg('assets/flower.png')]);
    const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const sp = (t, px, py, gap) => { let w = 0; for(const ch of t) w += x.measureText(ch).width + gap; let cx = px - (w - gap) / 2; x.textAlign = 'left'; for(const ch of t){ x.fillText(ch, cx, py); cx += x.measureText(ch).width + gap; } x.textAlign = 'center'; };
    const fit = (t, font, max, size) => { x.font = font.replace('#', size); while(x.measureText(t).width > max && size > 22){ size -= 2; x.font = font.replace('#', size); } };
    x.fillStyle = '#FFF7E6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#E5AC3E'; x.fillRect(0, 0, W, 26); for(let i = 0; i < 18; i++){ x.beginPath(); x.arc(30 + i * 60, 26, 30, 0, Math.PI); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#16324A'; x.font = '700 24px Inter'; sp('MDM LING BAKERY  ·  CHINESE NEW YEAR 2027', W / 2, 118, 6);
    x.fillStyle = '#E3372A'; x.font = '900 60px "Noto Serif SC"'; sp('先叫人，后吃饼', W / 2, 196, 6);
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

  function editHouse(hi){
    const isNew = hi < 0; const ho = isNew ? {n:'', w:fam.h.length ? 1 : 0, g:'', m:[]} : JSON.parse(JSON.stringify(fam.h[hi]));
    let adding = null;   /* the path being built for a new person */
    const paint = () => {
      let h = `<div class="mhead"><h3>${isNew ? 'Add a house' : 'Edit this house'}</h3><button class="link" id="h-x">Cancel</button></div>`;
      if(isNew && !fam.h.length) h += `<div class="two"><label class="fld"><span>Your family</span><input id="h-fam" maxlength="30" placeholder="The Tan family" value="${esc(fam.n)}" autocomplete="off"></label><label class="fld"><span>Your name</span><input id="h-me" maxlength="24" placeholder="Mei Ling" value="${esc(fam.me || '')}" autocomplete="off"></label></div>`;
      h += `<label class="fld"><span>Whose house</span><input id="h-n" maxlength="30" placeholder="Ah Ma's house" value="${esc(ho.n)}" autocomplete="off"></label>
        <div class="chips" id="h-names">${HOUSE_NAMES.map(n => '<button type="button">' + n + '</button>').join('')}</div>
        <div class="fld"><span>When you visit</span></div><div class="chips pick" id="h-when">${HOUSE_WHEN.map((w,i) => '<button type="button" aria-pressed="' + (ho.w === i) + '">' + w + '</button>').join('')}</div>
        <div class="fld"><span>Who's there</span></div><ul class="mlist">${ho.m.map((m,i) => '<li><span>' + esc(label(m)) + '</span>' + tcell(lookup(keysOf(m.p), fam.s).fwd) + '<button class="del" data-del="' + i + '" aria-label="Remove">×</button></li>').join('')}</ul>`;
      if(adding){
        const p = keysOf(adding.p), t = p.length ? tcell(lookup(p, fam.s).fwd) : '';
        h += `<div class="adder"><div class="apath"><span class="me">Me</span>${p.map((k,i) => '<span class="arrow">›</span><span class="tok">' + (i === p.length-1 ? k.en : k.poss) + '</span>').join('') || '<span class="arrow">›</span><span class="ghost">how are they related to you</span>'}${t}</div>
          <div class="akeys">${KEYS.map((k,i) => '<button type="button" class="' + k.cls + '" data-k="' + i + '"' + (p.length >= 5 || !allowed(k, p) ? ' disabled' : '') + '><b>' + k.cn + '</b><span>' + (k.sh || k.en) + '</span></button>').join('')}</div>
          <div class="arow"><input id="a-n" maxlength="24" placeholder="Their name, if you like" value="${esc(adding.n)}" autocomplete="off"><button type="button" class="link" id="a-undo">Undo</button></div>
          <div class="mbtns two"><button type="button" class="btn line" id="a-x">Cancel</button><button type="button" class="btn" id="a-ok"${p.length ? '' : ' disabled'}>Add Them</button></div></div>`;
      }else{
        h += '<button type="button" class="f-add small" id="h-addm"><i>+</i>Add a person</button>';
        h += `<div class="fld"><span>What you're bringing</span></div><div class="gpick" id="h-g"><button type="button" aria-pressed="${!ho.g}" data-g=""><i>?</i><span>Not sure yet</span></button>${Object.keys(GIFTS).map(k => '<button type="button" aria-pressed="' + (ho.g === k) + '" data-g="' + k + '"><img src="assets/gifts/' + GIFTS[k].img + '.jpg" alt="" loading="lazy"><span>' + esc(GIFTS[k].name.replace(/^[一-鿿]+ /, '')) + '</span></button>').join('')}</div>
        <div class="mbtns${isNew ? '' : ' two'}">${isNew ? '' : '<button type="button" class="btn line" id="h-del">Remove</button>'}<button type="button" class="btn" id="h-ok">Save This House</button></div>`;
      }
      const m = modal(h), sh = m.querySelector('.msheet'); m.classList.add('on');
      const keep = () => { const n = $('#h-n'); if(n) ho.n = n.value.trim(); const f = $('#h-fam'); if(f) fam.n = f.value.trim(); const me = $('#h-me'); if(me) fam.me = me.value.trim(); const a = $('#a-n'); if(a && adding) adding.n = a.value.trim(); };
      $('#h-x').onclick = closeModal;
      $$('#h-names button').forEach(b => b.onclick = () => { $('#h-n').value = b.textContent; pip(600); });
      $$('#h-when button').forEach((b,i) => b.onclick = () => { keep(); ho.w = i; paint(); });
      $$('[data-del]').forEach(b => b.onclick = () => { keep(); ho.m.splice(+b.dataset.del, 1); paint(); });
      if(adding){
        $$('.akeys button').forEach(b => b.onclick = () => { keep(); adding.p.push(+b.dataset.k); clack(); paint(); });
        $('#a-undo').onclick = () => { keep(); adding.p.pop(); paint(); };
        $('#a-x').onclick = () => { keep(); adding = null; paint(); };
        $('#a-ok').onclick = () => { keep(); ho.m.push({p:adding.p, n:adding.n}); adding = null; chime(); paint(); };
        sh.scrollTop = sh.scrollHeight;
      }else{
        $('#h-addm').onclick = () => { keep(); adding = {p:[], n:''}; paint(); };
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
