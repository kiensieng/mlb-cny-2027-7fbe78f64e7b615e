/* ============================================================
   The blue door (First Visit), the red door (What To Bring), and the giveaway entry.
   ============================================================ */
(function(){
  const ROOMS = window.ROOMS = window.ROOMS || {};
  const RANGE = 'https://www.mdmlingbakery.com/category/cookies-snacks';

  ROOMS.guests = { open(){
    if($('#room-guests').innerHTML) return;
    $('#room-guests').innerHTML = roomBar('做客', 'First Visit', 1) + `<div class="rbody">
      <div class="g-hero"><img src="assets/people/peerF.webp" alt=""><div><h2>Invited to a Chinese home this New Year</h2><p>Seven things to know before you ring the bell. Nobody expects you to get everything right. Turning up and trying is the point.</p></div></div>
      <ol class="g-list">${GUESTS.map((g,i) => `<li><i>${g.cn}</i><div><b>${g.t}</b><p>${g.d}</p></div></li>`).join('')}</ol>
      <button class="g-lohei" data-go="lohei"><img src="assets/lohei/plate.webp" alt=""><span><small>捞鱼生 · At the table</small><b>What To Say At Lo Hei</b>Eleven lines, one for each thing that goes on the plate.</span></button>
      <div class="g-next"><button class="btn" data-go="call">Learn What To Call Them</button><button class="btn line" data-go="bring">See What To Bring</button></div>
      <p class="tiny">Many Mdm Ling Bakery cookies are halal certified by JAKIM. Each product page says which.</p></div>`;
  }};

  ROOMS.bring = { open(){
    if($('#room-bring').innerHTML) return;
    const card = k => { const g = GIFTS[k]; return `<a class="b-card" href="${STORE + g.url}" target="_blank" rel="noopener"><img src="assets/gifts/${g.img}.jpg" alt="${esc(g.name)}" loading="lazy"><div><b>${esc(g.name)}</b><p>${g.fact} ${g.why}</p><span class="link">See It</span></div></a>`; };
    $('#room-bring').innerHTML = roomBar('见面礼', 'What To Bring', 1) + `<div class="rbody">
      <div class="b-prize"><img src="assets/gifts/${GIVEAWAY.prize.img}.jpg" alt=""><div><small>${GIVEAWAY.round} · the giveaway</small><h2>${GIVEAWAY.title}</h2><p>Each week we knock on one door, and that family takes home <b>${esc(/^the /i.test(GIVEAWAY.prize.name) ? GIVEAWAY.prize.name : 'the ' + GIVEAWAY.prize.name)}</b>.</p><button class="btn" id="b-enter">How To Enter</button></div></div>
      <p class="b-lead">见面礼 is the gift you carry through the door. It says you thought of them before you arrived.</p>
      <p class="b-theme"><i class="theme">A Spring of Prosperity</i>Our Chinese New Year 2027 collection</p>
      ${BRING_GROUPS.map(gr => `<section class="b-group"><h3><i>${gr.cn}</i>${gr.title}</h3>${gr.keys.map(card).join('')}</section>`).join('')}
      <a class="btn line" href="${RANGE}" target="_blank" rel="noopener">See The Full Range</a>
      <p class="tiny">What's in each set comes from our store listing. Prices and delivery dates are on each product page.</p></div>`;
    $('#b-enter').onclick = () => openEntry({});
  }};

  /* ---------- the giveaway ----------
     Entries cannot leave this phone until there is a server. submitEntry() is the one place to connect it:
     replace the body with a POST to the server and keep the returned promise. */
  window.submitEntry = function(entry){
    const all = store.get('entries', []); all.push(entry); store.set('entries', all);
    return Promise.resolve({ok:true, saved:'local'});
  };
  /* What has been earned this week. A house list counts once one house has three people or more. */
  const earnedNow = () => { const played = !!store.get('played.' + GIVEAWAY.id, 0), most = ROOMS.family.most(), doors = most >= 3 ? 3 : 0; return {played, doors, most, chances:(played ? 1 : 0) + (doors >= 3 ? 2 : 0)}; };
  const newTicket = have => { let n; do{ n = String(1000 + Math.floor(Math.random() * 9000)); }while(have.includes(n)); return n; };
  const dayOf = s => new Intl.DateTimeFormat('en-GB', {weekday:'long', day:'numeric', month:'long', timeZone:'Asia/Singapore'}).format(new Date(Date.parse(s))).replace(',', '');
  /* Tickets follow what has been earned. Called after a game and whenever the street changes, so nobody has to
     come back to the form to collect a ticket they earned after entering. */
  window.syncTickets = function(quiet){
    const done = store.get('entered.' + GIVEAWAY.id, null); if(!done || RN.state !== 'open') return 0;
    const e = earnedNow(), tk = done.tickets || [], before = tk.length;
    while(tk.length < e.chances) tk.push(newTicket(tk));
    const added = tk.length - before;
    if(added){ crackers(); done.tickets = tk; store.set('entered.' + GIVEAWAY.id, done); submitEntry({round:GIVEAWAY.id, name:done.name, topup:true, tickets:tk, at:new Date().toISOString()});
      if(!quiet) toast(added === 1 ? 'One more ticket is in this week\'s draw.' : 'Two more tickets are in this week\'s draw.'); }
    paintChip(); return added;
  };
  /* The draw button on the street: says where the visitor stands this week, and opens the draw. */
  window.paintChip = function(){
    const c = $('#drawchip'); if(!c) return;
    const done = store.get('entered.' + GIVEAWAY.id, null), any = DRAWS.some(d => store.get('entered.' + d.id, null)), e = earnedNow(), n = done ? (done.tickets || []).length : 0;
    let k = '', v = '';
    if(RN.state === 'soon'){ k = 'Weekly draw'; v = 'Opens ' + RN.opensOn.replace(/, 12 noon$/, ''); }
    else if(RN.state === 'over'){ if(!any){ c.hidden = true; return; } k = 'The draws have ended'; v = 'See my tickets'; }
    else if(done){ k = RN.state === 'shut' ? 'Winner shown ' + RN.drawnOn.replace(/, 12 noon$/, '') : 'You\'re in this week'; v = n + (n === 1 ? ' ticket' : ' tickets'); }
    else if(RN.state === 'shut'){ k = 'This week\'s list is closed'; v = 'Next draw ' + RN.drawnOn.replace(/, 12 noon$/, ''); }
    else if(e.chances){ k = e.chances + (e.chances === 1 ? ' ticket waiting' : ' tickets waiting'); v = 'Put my name down'; }
    else { k = GIVEAWAY.round + ' draw'; v = GIVEAWAY.prize.name; }
    c.hidden = false; c.innerHTML = '<i></i><span><small>' + esc(k) + '</small><b>' + esc(v) + '</b></span><em></em>';
    c.classList.toggle('in', !!done); c.classList.toggle('wait', !done && RN.state === 'open' && e.chances > 0);
  };

  window.openEntry = function(ctx){
    syncTickets(true);
    const e = earnedNow(), played = e.played, doors = e.doors, chances = e.chances, done = store.get('entered.' + GIVEAWAY.id, null), me = store.get('me', null), open = RN.state === 'open';
    let h = `<div class="mhead"><h3>${GIVEAWAY.title}</h3><button class="link" id="e-x">Close</button></div>
      <div class="e-prize"><img src="assets/gifts/${GIVEAWAY.prize.img}.jpg" alt=""><p><small>${GIVEAWAY.round}</small><b>${esc(GIVEAWAY.prize.name)}</b></p></div>`;
    const how = `<ul class="e-how"><li class="${played ? 'ok' : ''}"><i></i>${GIVEAWAY.how[0]}</li><li class="${doors >= 3 ? 'ok' : ''}"><i></i>${GIVEAWAY.how[1]}${e.most && e.most < 3 ? ' Your list has ' + e.most + ' so far.' : ''}</li></ul>`;
    const more = () => (open && !played ? '<button class="btn" id="e-play">' + (chances || done ? 'Play For One More Ticket' : "Play This Week's Game") + '</button>' : '') + (open && doors < 3 ? '<button class="btn line" data-go="family" id="e-fam">' + (chances || done ? 'Make A House List For Two More' : 'Make A House List') + '</button>' : '');
    if(done){
      const tk = done.tickets || [];
      h += `<div class="e-in${ctx && ctx.fresh ? ' fresh' : ''}"><div class="hb sm open"><div class="hb-card"><b>${tk.length}</b><span>${tk.length === 1 ? 'ticket' : 'tickets'}</span></div><div class="hb-front"><i class="hb-seal">福</i></div><div class="hb-flap"><i></i></div></div><p><b>You're in, ${esc(done.name)}.</b>${!open ? 'This week\'s list is closed. Your tickets are in.' : played && doors >= 3 ? (RN.isLast ? 'All three tickets are in. This is our last door of the season.' : 'All three tickets are in. A new gift and a new week follow this one.') : 'There are more tickets to collect this week.'}</p></div>
        <div class="e-tix"><small>${tk.length === 1 ? 'Your ticket number' : 'Your ticket numbers'}</small><div>${tk.map(n => '<b>' + n + '</b>').join('')}</div><p>Keep ${tk.length === 1 ? 'this number' : 'these numbers'}. If ${tk.length === 1 ? 'it is' : 'one is'} on the doors in our draw film on ${GIVEAWAY.announce}, the gift is yours. We show the number only, never a name.${RN.isLast ? '' : ' They stay on this page after the week ends.'}</p></div>` + how + more();
    }
    else if(RN.state === 'soon') h += how + '<p class="e-shut">We start knocking on ' + RN.opensOn + '. Come back then to put your name down.</p>';
    else if(RN.state === 'shut') h += '<p class="e-shut">This week\'s list is closed. We knock on the winning door on ' + RN.drawnOn + (RN.isLast ? '.' : ', and a new week opens then.') + '</p>';
    else if(RN.state === 'over') h += '<p class="e-shut">We\'ve knocked on all four doors. Thank you for visiting with us this New Year.</p>';
    else if(!chances) h += how + '<p class="e-lead">Either one gets your name on the list. Do both for three tickets.</p>' + more();
    else h += how + `<form id="e-form" novalidate>
        <label class="fld"><span>Your name</span><input name="name" maxlength="40" autocomplete="name" value="${me ? esc(me.name) : ''}" required></label>
        <label class="fld"><span>Mobile number</span><input name="mobile" type="tel" maxlength="16" autocomplete="tel" inputmode="tel" value="${me ? esc(me.mobile || '') : ''}" required></label>
        <label class="fld"><span>Email, so we know where to find you</span><input name="email" type="email" maxlength="60" autocomplete="email" inputmode="email" value="${me ? esc(me.email || '') : ''}" required></label>
        <label class="tick"><input type="checkbox" name="ok" required><span>I live in Singapore and agree to the terms below. Mdm Ling Bakery may contact me about this giveaway.</span></label>
        <p class="e-err" id="e-err" hidden></p>
        <button class="btn" type="submit">Put Me In With ${chances} ${chances === 1 ? 'Ticket' : 'Tickets'}</button></form>` + (chances < 3 ? '<p class="e-lead after">' + (3 - chances === 1 ? 'One more ticket can still be collected after this. It is added to your name by itself.' : 'Two more tickets can still be collected after this. They are added to your name by themselves.') + '</p>' : '');
    /* tickets from the weeks before stay here, because the winning number is shown just as the next week opens */
    const past = DRAWS.filter(d => d.id !== GIVEAWAY.id && store.get('entered.' + d.id, null)).map(d => { const en = store.get('entered.' + d.id, null), n = DRAWS.indexOf(d) + 1, shown = Date.parse(d.drawn) <= RN.now;
      return '<li><small>Week ' + n + ' · ' + esc(d.prize.name) + '</small><div>' + (en.tickets || []).map(x => '<b>' + x + '</b>').join('') + '</div><p>' + (shown ? 'The winning number was shown in our draw film on ' + dayOf(d.drawn) + '. If it matches, look for our email.' : 'The winning number is shown on ' + dayOf(d.drawn) + ', 12 noon.') + '</p></li>'; }).join('');
    if(past) h += '<div class="e-past"><h4>Your earlier tickets</h4><ul>' + past + '</ul></div>';
    h += `<ul class="e-terms">${GIVEAWAY.terms.map(t => '<li>' + t + '</li>').join('')}</ul>` + (GIVEAWAY.live ? '' : '<p class="e-test">Test mode: entries stay on this phone until the giveaway goes live.</p>');
    modalSheet(h); $('#e-x').onclick = closeModal;
    const pl = $('#e-play'); if(pl) pl.onclick = () => { closeModal(); goTo(WEEK_GAME === 'any' ? 'games' : WEEK_GAME); };
    const fm = $('#e-fam'); if(fm) fm.addEventListener('click', closeModal);
    const f = $('#e-form'); if(f) f.onsubmit = ev => { ev.preventDefault(); const d = new FormData(f), name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), mobile = (d.get('mobile') || '').replace(/[\s-]/g, '').replace(/^\+?65(?=\d{8}$)/, ''), err = $('#e-err');
      const bad = !name ? 'Add your name.' : !/^[89]\d{7}$/.test(mobile) ? 'Add your Singapore mobile number, eight digits.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? 'Add an email we can write to you on.' : !d.get('ok') ? 'Tick the box to confirm you live in Singapore and agree to the terms.' : '';
      if(bad){ err.textContent = bad; err.hidden = false; const ms = $('#modal .msheet'); ms.scrollTop += err.getBoundingClientRect().bottom - ms.getBoundingClientRect().bottom + 90; buzz(); return; }
      const tickets = []; while(tickets.length < chances) tickets.push(newTicket(tickets));
      submitEntry({round:GIVEAWAY.id, name, mobile, email, tickets, played, doors, packets:store.get('best', 0), at:new Date().toISOString()}).then(() => { crackers(); store.set('entered.' + GIVEAWAY.id, {name, tickets}); store.set('me', {name, mobile, email}); rustle(); setTimeout(fanfare, 350); paintChip(); openEntry(Object.assign({}, ctx, {fresh:1})); }); };
  };
})();
