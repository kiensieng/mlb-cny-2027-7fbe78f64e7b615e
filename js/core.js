/* ============================================================
   CORE: the title lookup, pinyin, English, dialects, sound, sharing.
   Everything else builds on this file.
   ============================================================ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const uniq = a => a.filter((v,i) => a.indexOf(v) === i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Pinyin, character by character, for the characters kinship titles use. A title with a character missing here shows no pinyin. */
const PY = {爸:'bà',妈:'mā',爷:'yé',奶:'nǎi',外:'wài',公:'gōng',婆:'pó',伯:'bó',父:'fù',母:'mǔ',叔:'shū',婶:'shěn',姑:'gū',丈:'zhàng',舅:'jiù',姨:'yí',表:'biǎo',堂:'táng',哥:'gē',弟:'dì',姐:'jiě',妹:'mèi',嫂:'sǎo',子:'zi',侄:'zhí',女:'nǚ',甥:'shēng',孙:'sūn',儿:'ér',媳:'xí',婿:'xù',夫:'fū',大:'dà',小:'xiǎo',老:'lǎo',太:'tài',岳:'yuè',曾:'zēng',祖:'zǔ',高:'gāo',亲:'qīn',家:'jiā',妇:'fù',妻:'qī',兄:'xiōng',内:'nèi',娘:'niáng',阿:'ā',翁:'wēng',玄:'xuán',妯:'zhóu',娌:'li',连:'lián',襟:'jīn',自:'zì',己:'jǐ',戚:'qi',你:'nǐ',男:'nán',姊:'zǐ',眷:'juàn',姻:'yīn',问:'wèn',一:'yī',重:'chóng',来:'lái',远:'yuǎn',房:'fáng',郎:'láng',妗:'jìn',姆:'mǔ',嬷:'mā',长:'zhǎng',幼:'yòu',二:'èr',三:'sān',四:'sì'};
const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
const pinyin = s => { const out = []; let prev = ''; for(const c of s){ if(!PY[c]) return ''; out.push(c === prev ? flat(PY[c]) : PY[c]); prev = c; } return out.join(' '); };   /* a doubled character takes the neutral tone: yé ye */

/* Singapore usage: everyday speech drops the 舅/姑/姨 in front of cousins (表姐, not 舅表姐), and an aunt by marriage calls you what her husband does (外甥女, not 姑甥女). */
const sg = t => SPOUSE_SIDE[t] || t.replace(/^[舅姑姨]表/, '表').replace(/^姨(?=[哥弟姐妹嫂])/, '表').replace(/^[姑姨]甥/, '外甥').replace(/^[夫妻]侄/, '侄')
  .replace(/([侄甥])男$/, '$1').replace(/^(表|堂)(伯|叔|舅)父$/, '$1$2').replace(/^(表|堂)(姑|姨)母$/, '$1$2');
/* Everyday speech follows your husband or wife: his grandfather is 爷爷 to you too, and your nephew's wife calls you what he does. The library's written forms (祖公父, 姑婆母) are not said aloud. */
const SPOUSE_SIDE = {祖公父:'爷爷',祖婆母:'奶奶',外祖公父:'外公',外祖婆母:'外婆',祖岳父:'爷爷',祖岳母:'奶奶',外祖岳父:'外公',外祖岳母:'外婆',
  姑婆母:'姑姑',姑岳母:'姑姑',姨婆母:'姨妈',姨岳母:'姨妈',舅公父:'舅舅',舅岳父:'舅舅',叔公父:'叔叔',叔岳父:'叔叔',伯公父:'伯父',伯岳父:'伯父'};
/* A cousin's child, worked out from the path: the library answers with written forms (姨甥男, 舅表侄男) nobody says. */
function cousinChild(path, sex){
  if(path.length !== 4 || path[0].gen !== 1 || !/brother|sister/.test(path[1].en) || path[2].gen !== -1 || path[3].gen !== -1) return null;
  const pre = path[0].male && path[1].male ? '堂' : '表', boy = path[2].male, son = path[3].male;
  return {fwd:[pre + (boy ? (son ? '侄' : '侄女') : (son ? '外甥' : '外甥女'))], rev: boy ? (sex ? [pre + '伯', pre + '叔'] : [pre + '姑']) : [pre + (sex ? '舅' : '姨')]};
}

/* English for each title. A title missing here falls back to the plain chain ("your wife's dad's elder brother"). */
const EN = {};
[['Dad','爸爸'],['Mum','妈妈'],['Elder brother','哥哥'],['Younger brother','弟弟'],['Elder sister','姐姐'],['Younger sister','妹妹'],['Husband','老公'],['Wife','老婆'],['Son','儿子'],['Daughter','女儿'],['Yourself','自己'],
 ["Grandpa, Dad's side",'爷爷'],["Grandma, Dad's side",'奶奶'],["Grandpa, Mum's side",'外公'],["Grandma, Mum's side",'外婆'],
 ['Great grandpa','曾祖父 曾外祖父 外曾祖父 外曾外祖父'],['Great grandma','曾祖母 曾外祖母 外曾祖母 外曾外祖母'],
 ['Granduncle','伯公 叔公 舅爷 伯外公 叔外公 舅外公 姑爷爷 姨爷爷 姑外公 姨外公 舅公 姑公 姨公'],['Grandaunt','姑奶奶 姨奶奶 姑外婆 姨外婆 伯婆 叔婆 舅婆 姑婆 姨婆 舅奶奶 舅外婆'],
 ['Uncle','伯父 叔叔 舅舅 舅 姑丈 姨丈'],['Aunt','伯母 婶婶 姑妈 姑姑 姑 姨妈 姨 舅妈'],
 ['Cousin','堂哥 堂弟 堂姐 堂妹 表哥 表弟 表姐 表妹 堂嫂 表嫂 堂弟媳 表弟媳 堂姐夫 表姐夫 堂妹夫 表妹夫'],
 ['Sister in law','嫂子 弟妹 弟媳 姑子 姨子 婶子 舅妇'],['Brother in law','姐夫 妹夫 大伯子 小叔子 舅子 姑夫 姨夫'],
 ['Nephew','侄子 外甥 妻侄子 表侄 堂侄 表外甥 堂外甥'],['Niece','侄女 外甥女 妻侄女 表侄女 堂侄女 表外甥女 堂外甥女'],
 ['Uncle','表伯 表叔 表舅 堂伯 堂叔 堂舅'],['Aunt','表姑 表姨 堂姑 堂姨'],
 ['Grandnephew','侄孙 甥孙 侄外孙 甥外孙'],['Grandniece','侄孙女 甥孙女 侄外孙女 甥外孙女'],
 ["Nephew's wife",'侄媳妇 甥媳妇'],["Niece's husband",'侄女婿 甥女婿'],["Grandson's wife",'孙媳妇 外孙媳妇'],["Granddaughter's husband",'孙女婿 外孙女婿'],
 ["Your child's father in law",'亲家公'],["Your child's mother in law",'亲家母'],
 ['Grandson','孙子 外孙'],['Granddaughter','孙女 外孙女'],
 ['Great grandson','曾孙 曾外孙 外曾孙 外曾外孙'],['Great granddaughter','曾孙女 曾外孙女 外曾孙女 外曾外孙女'],
 ['Father in law','公公 岳父'],['Mother in law','婆婆 岳母'],['Daughter in law','儿媳'],['Son in law','女婿']
].forEach(([en,cn]) => cn.split(' ').forEach(c => EN[c] = en));
/* Rare titles the table above doesn't list get their English from the shape of the word, so nothing shows without a translation. */
const RARE = [[/曾.*祖父$/, 'Great granduncle'], [/曾.*祖母$/, 'Great grandaunt'], [/[侄甥].*曾.*孙女$/, 'Great grandniece'], [/[侄甥].*曾.*孙$/, 'Great grandnephew'],
  [/[侄甥].*孙妇$/, "Grandnephew's wife"], [/[侄甥].*孙婿$/, "Grandniece's husband"], [/[侄甥].*孙女$/, 'Grandniece'], [/[侄甥].*孙$/, 'Grandnephew'],
  [/[侄甥]媳妇$/, "Nephew's wife"], [/[侄甥]女婿$/, "Niece's husband"], [/[侄甥]女$/, 'Niece'], [/[侄甥]子?$/, 'Nephew'],
  [/爷爷$|[公爷]$/, 'Granduncle'], [/奶奶$|婆$/, 'Grandaunt'], [/姑子$|姨子$|嫂子?$|弟妹$|弟媳$/, 'Sister in law'], [/伯子$|叔子$|舅子$|连襟$|姐夫$|妹夫$/, 'Brother in law']];
const gloss = t => { const hit = EN[t] || EN[t.replace(/^[大小二三四]/, '')]; if(hit) return hit; const r = RARE.find(r => r[0].test(t)); return r ? r[1] : ''; };
const chainEn = path => 'Your ' + path.map((k,i) => (i === path.length-1 ? k.en : k.poss).toLowerCase()).join(' ');
const chainShort = path => path.map((k,i) => i === path.length-1 ? k.en : k.poss).join(' ');
const glosses = (titles, path) => { const inlaw = path.length && /^(Husband|Wife)$/.test(path[0].en);   /* on a husband's or wife's side, "Dad's side" would point at the wrong dad */
  const g = uniq(titles.map(gloss).filter(Boolean).map(x => inlaw ? x.split(',')[0] : x)); return g.length ? g.join(' · ') : chainEn(path); };
/* a title with its pinyin underneath, for lists. No title found reads 问一问, ask. */
const tcell = fwd => { const m = fwd.slice(0,2); return '<b class="tc">' + (m.join(' · ') || '问一问') + '<small>' + (m.length ? m.map(pinyin).filter(Boolean).join(' · ') : 'wèn yī wèn · ask') + '</small></b>'; };
const cnText = path => path.map(k => k.cn).join('的');
const keysOf = idx => idx.map(i => KEYS[i]);
const idxOf = path => path.map(k => KEYS.indexOf(k));

/* The lookup. `sex` is the speaker: 0 woman, 1 man. Returns what you call them (fwd) and what they call you (rev). */
function lookup(path, sex){
  if(!path.length) return {fwd:[], rev:[], same:false};
  const text = cnText(path); let fwd = [], rev = [];
  /* the library only knows husband-and-wife pairs. For a woman's wife or a man's husband, the spouse's family keep the titles of a wife's or a husband's side */
  const sp = path[0].en, same = (sp === 'Wife' && sex === 0) || (sp === 'Husband' && sex === 1), sx = same ? 1 - sex : sex;
  try{ fwd = relationship({text, sex:sx}); rev = same ? [] : relationship({text, sex:sx, reverse:true}); }catch(e){}
  if(same && path.length === 1) rev = [sex === 0 ? '老婆' : '老公'];
  const cc = cousinChild(path, sex); if(cc) return {fwd:cc.fwd, rev:cc.rev, same};
  /* 眷 and 姻 forms (a brother's wife's brother) are written, not spoken: there is no everyday title, so the guide says to ask */
  const said = a => uniq(a.map(sg)).filter(x => !/[眷姻]/.test(x));
  return {fwd:said(fwd), rev:said(rev), same};
}
/* The same family from somebody else's seat. `who` and `seat` are both paths from the person who built the family
   (`sex` is the builder's). We walk from the seat back up to where the two paths part, then down to `who`:
   so a cousin sees his own father as 爸爸, not as the builder's uncle. */
const K = name => KEYS.find(k => k.en === name);
function backStep(step, fromMale, toMale){   /* undo one step: `step` led from A to B; return the step that leads from B back to A, where A is male or not */
  if(step.gen === 1)  return K(fromMale ? 'Son' : 'Daughter');
  if(step.gen === -1) return K(fromMale ? 'Dad' : 'Mum');
  if(/brother|sister/.test(step.en)) return K((/Elder/.test(step.en) ? 'Younger ' : 'Elder ') + (fromMale ? 'brother' : 'sister'));
  return K(fromMale ? 'Husband' : 'Wife');
}
function pathBetween(who, seat, sex){
  let k = 0; while(k < who.length && k < seat.length && who[k] === seat[k]) k++;
  const up = []; for(let i = seat.length - 1; i >= k; i--){ const fromMale = i === 0 ? sex === 1 : !!seat[i-1].male; up.push(backStep(seat[i], fromMale, !!seat[i].male)); }
  return up.concat(who.slice(k));
}
function seatOf(who, seat, sex){
  if(!seat.length) return lookup(who, sex).fwd;
  if(who.length === seat.length && who.every((k,i) => k === seat[i])) return ['自己'];
  const rel = pathBetween(who, seat, sex), seatSex = seat[seat.length-1].male ? 1 : 0;
  let r = lookup(rel, seatSex).fwd;
  /* a path that doubles back (my dad's wife, my son's mum) can come out as a step title; fall back to the library's own two-person lookup */
  if(!r.length){ try{ r = uniq(relationship({text: who.length ? cnText(who) : '自己', target: cnText(seat), sex}).map(sg)); }catch(e){} }
  return r.filter(t => t !== '自己');
}
const bandOf = path => { const g = path.reduce((n,k) => n + k.gen, 0); return g > 0 ? 'elder' : g < 0 ? 'junior' : 'peer'; };
const genOf = path => path.reduce((n,k) => n + k.gen, 0);
const portraitOf = path => { const g = genOf(path), m = path.length ? path[path.length-1].male : 0; return (g >= 2 ? 'elder' : g === 1 ? 'mid' : g === 0 ? 'peer' : 'kid') + (m ? 'M' : 'F'); };
const dialectOf = title => { const row = DIALECT.find(r => r[0].test(title)); return row ? {hk:row[1], tc:row[2], ct:row[3]} : null; };

/* which next steps make sense: anyone can have a husband or a wife; what is switched off is a step that only walks back to someone a shorter path already reaches */
const SIB = ['Elder brother','Younger brother','Elder sister','Younger sister'];
const BLOCK = {Dad:['Wife','Son','Daughter'], Mum:['Husband','Son','Daughter'], Husband:['Husband','Wife','Son','Daughter'], Wife:['Husband','Wife','Son','Daughter'], Son:['Dad','Mum',...SIB], Daughter:['Dad','Mum',...SIB]};
SIB.forEach(s => BLOCK[s] = ['Dad','Mum',...SIB]);
const allowed = (k, path) => { const last = path[path.length-1]; return !(last && BLOCK[last.en].includes(k.en)); };

/* ---------- sound, made in code, only after a tap ---------- */
let ac = null, muted = false;
const SFX = {}; let sfxAsked = false;
function audio(){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state !== 'running'){ const r = ac.resume(); if(r && r.catch) r.catch(() => {}); } }catch(e){ ac = null; return; }
  if(sfxAsked) return; sfxAsked = true;
  ['knock','tile','gong','packet','print','drop','coin','drums','door','shutter','crackers','bleat1','bleat2','bleat3'].forEach(n => { try{ fetch('assets/sfx/' + n + '.wav').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(buf => { SFX[n] = buf; }).catch(() => {}); }catch(e){} }); }
/* play a sampled sound; false when it is not loaded, so the caller can fall back to the code-made one */
function sfx(n, vol, at, rate){ if(!ac || muted || !SFX[n]) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = SFX[n]; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(ac.currentTime + (at || 0)); SFXON[n] = s; return true; }
const SFXON = {}; function sfxStop(n){ try{ SFXON[n] && SFXON[n].stop(); }catch(e){} SFXON[n] = null; }
/* the home screen theme (20 Dec 2026): bamboo flute and guzheng under the street. Starts with the first tap (phones allow nothing before it),
   fades out on a knock, comes back a little softer when the visitor returns to the street, pauses when the phone is locked */
let THEME = null, themeAsked = false, theme = null, themeWant = 0, themeTries = 0;
function themeOn(level){ themeWant = level || .3; if(!ac || muted) return;
  if(!THEME){ if(!themeAsked){ themeAsked = true; fetch('assets/sfx/theme.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(buf => { THEME = buf; if(themeWant) themeOn(themeWant); })
      /* a dropped connection must not silence the page for good (24 Dec 2026): ask again, a little later each time */
      .catch(() => { themeAsked = false; if(++themeTries < 5) setTimeout(() => { if(themeWant) themeOn(themeWant); }, 1500 * themeTries); }); } return; }
  if(!theme){ const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = THEME; s.loop = true; s.loopStart = .06; s.loopEnd = THEME.duration - .06; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(); theme = {s, g}; }
  try{ theme.g.gain.cancelScheduledValues(ac.currentTime); theme.g.gain.setTargetAtTime(themeWant, ac.currentTime, 1.1); }catch(e){} }
function themeOff(){ themeWant = 0; if(!theme) return; const t = theme; theme = null; try{ t.g.gain.cancelScheduledValues(ac.currentTime); t.g.gain.setTargetAtTime(0, ac.currentTime, .3); t.s.stop(ac.currentTime + 1.6); }catch(e){} }
/* coming back from another app, a call or a locked screen: phones leave the sound paused until the next touch, so every touch checks it (see wake in street.js) */
const soundBack = () => { if(!ac || muted || document.hidden || ac.state === 'running') return; try{ const r = ac.resume(); if(r && r.catch) r.catch(() => {}); }catch(e){} };
document.addEventListener('visibilitychange', () => { if(!ac) return; if(document.hidden){ try{ ac.suspend(); }catch(e){} } else soundBack(); });
addEventListener('pageshow', soundBack); addEventListener('focus', soundBack);
function tone(f, at, dur, type, vol, to){ if(!ac || muted) return; const t = ac.currentTime + (at||0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if(to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02); }
function noise(at, dur, freq, vol){ if(!ac || muted) return; const t = ac.currentTime + (at||0), n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = (Math.random()*2 - 1) * Math.pow(1 - i/n, 3);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = vol;
  s.connect(f).connect(g).connect(ac.destination); s.start(t); }
const knockSound = at => { if(!sfx('knock', .8, at, .94 + Math.random() * .1)) tone(190, at, .12, 'sine', .5, 70); };
const pip = f => tone(f, 0, .12, 'triangle', .08);
const clack = () => { if(!sfx('tile', .5, 0, .93 + Math.random() * .14)){ noise(0, .05, 2600, .5); tone(900, 0, .04, 'square', .03, 500); } };            /* a mahjong tile set down */
const chime = () => [0,.09,.18].forEach((d,i) => tone([784,988,1319][i], d, .5, 'sine', .07));      /* the answer */
const coin = () => { if(!sfx('coin', .5, 0, .96 + Math.random() * .1)){ tone(1568, 0, .09, 'square', .04); tone(2093, .07, .28, 'square', .04); } };     /* a red packet */
const buzz = () => { tone(430, 0, .1, 'sine', .32, 250); tone(860, 0, .04, 'triangle', .1, 500); noise(0, .03, 1800, .25); };     /* a soft wooden tok, made in code */
const fanfare = () => { if(sfx('drums', .55)) return; sfx('gong', .5); [0,.12,.24,.42].forEach((d,i) => tone([659,784,988,1319][i], d + .12, .45, 'triangle', .08)); };   /* lion dance drums */
const doorOpen = () => { if(!sfx('door', .55)){ pip(660); setTimeout(() => pip(880), 120); } };
const crackers = () => sfx('crackers', .4);
const rustle = () => { if(!sfx('packet', .6)) noise(0, .3, 3200, .2); };                       /* a red packet opened */

/* ---------- small helpers ---------- */
const store = { get(k, d){ try{ const v = localStorage.getItem('mlbvg.' + k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }, set(k, v){ try{ localStorage.setItem('mlbvg.' + k, JSON.stringify(v)); }catch(e){} } };
const SITE_URL = PUBLIC_URL || (location.origin + location.pathname);   /* links people send carry this address */
const b64 = { enc: o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
              dec: s => { try{ return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))))); }catch(e){ return null; } } };
let toastT = null;
function toast(msg){ let t = $('#toast'); if(!t){ t = document.createElement('div'); t.id = 'toast'; $('#stage').appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
/* share a link (and optionally an image) with the phone's share sheet; fall back to WhatsApp, then to copying */
async function share({title, text, url, file}){
  try{
    if(file && navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title, text: text + (url ? ' ' + url : '')}); return 'shared'; }
    if(navigator.share && !file){ await navigator.share({title, text, url}); return 'shared'; }
  }catch(e){ if(e && e.name === 'AbortError') return 'cancelled'; }
  if(file){ const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); toast('Saved to your downloads'); return 'saved'; }
  try{ await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied. Paste it in the family chat.'); return 'copied'; }catch(e){}
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); return 'whatsapp';
}
const speak = t => { try{ const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = .8; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} };
const canSpeak = 'speechSynthesis' in window;

/* a game was played. It earns the week's ticket only if it is that week's game (or the week allows any game). */
/* the grand stretch (26 Jan to 9 Feb): each game or activity done once adds a chance */
function earn(act){ if(RN.round.grand && RN.state === 'open' && !store.get('did.grand.' + act, 0)){ store.set('did.grand.' + act, 1); if(window.syncTickets) setTimeout(syncTickets, 60); } }
function markPlayed(game){ earn(game); store.set('played', (store.get('played', 0) || 0) + 1); if(WEEK_GAME === 'any' || WEEK_GAME === game){ store.set('played.' + GIVEAWAY.id, 1); return true; } return false; }
const ticketLine = game => RN.state !== 'open' ? '' : RN.round.grand ? (store.get('did.grand.' + game, 0) ? "This game's chance in the grand draw is earned." : 'One round earns a chance in the grand draw.') : store.get('played.' + GIVEAWAY.id, 0) ? 'Your chance for this week is earned.' : (WEEK_GAME === 'any' || WEEK_GAME === game) ? "One round earns a chance in this week's lucky draw." : "This week's lucky draw game is " + gameOf(WEEK_GAME).en + '.';
