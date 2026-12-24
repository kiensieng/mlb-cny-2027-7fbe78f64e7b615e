/* ============================================================
   SAVE AS A CARD: the answer drawn as a picture for the family chat (1080 x 1350).
   ============================================================ */
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
async function saveCard(c){
  toast('Making your card');
  try{ await Promise.all([document.fonts.load('900 200px "Noto Serif SC"', c.title + '拜年见面礼先拜年再吃饼' + (c.rev || '')), document.fonts.load('700 40px Inter'), document.fonts.load('500 40px Inter')]); }catch(e){}
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const [who, logo, flower] = await Promise.all([loadImg('assets/people/' + c.portrait + '.webp'), loadImg('assets/mlb-logo.png'), loadImg('assets/flower.png')]);
  const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const sp = (t, px, py, gap) => { let w = 0; for(const ch of t) w += x.measureText(ch).width + gap; let cx = px - (w - gap) / 2; x.textAlign = 'left'; for(const ch of t){ x.fillText(ch, cx, py); cx += x.measureText(ch).width + gap; } x.textAlign = 'center'; };
  x.fillStyle = '#FFF7E6'; x.fillRect(0, 0, W, H);
  /* scalloped mustard band, like the shophouse eaves */
  x.fillStyle = '#E5AC3E'; x.fillRect(0, 0, W, 26); for(let i = 0; i < 18; i++){ x.beginPath(); x.arc(30 + i * 60, 26, 30, 0, Math.PI); x.fill(); }
  x.textAlign = 'center'; x.fillStyle = '#16324A'; x.font = '700 24px Inter'; sp('MDM LING BAKERY  ·  CHINESE NEW YEAR 2027', W / 2, 118, 6);
  x.fillStyle = '#E3372A'; x.font = '900 64px "Noto Serif SC"'; sp('先拜年，再吃饼', W / 2, 200, 6);
  /* the red packet */
  const X = 70, Y = 262, CW = W - 140, CH = 800;
  x.save(); x.shadowColor = 'rgba(190,40,28,.35)'; x.shadowBlur = 60; x.shadowOffsetY = 28; rr(X, Y, CW, CH, 44); const g = x.createRadialGradient(W / 2, Y, 40, W / 2, Y + 300, 900); g.addColorStop(0, '#EE4A3A'); g.addColorStop(1, '#CE271B'); x.fillStyle = g; x.fill(); x.restore();
  const fg = x.createLinearGradient(X, Y, X + CW, Y + CH); [[0,'#B88A2E'],[.3,'#F3DC97'],[.52,'#C99B3F'],[.74,'#F8E7AE'],[1,'#B48530']].forEach(s => fg.addColorStop(s[0], s[1]));
  x.strokeStyle = fg; x.lineWidth = 4; rr(X + 18, Y + 18, CW - 36, CH - 36, 30); x.stroke();
  x.fillStyle = '#FFDF9A'; x.font = '700 24px Inter'; sp(c.chain.toUpperCase().slice(0, 52), W / 2, Y + 96, 5);
  let size = c.title.length > 5 ? 150 : c.title.length > 3 ? 190 : 240; x.fillStyle = '#FFF3D6'; x.font = '900 ' + size + 'px "Noto Serif SC"';
  while(x.measureText(c.title).width > CW - 120 && size > 80){ size -= 10; x.font = '900 ' + size + 'px "Noto Serif SC"'; }
  x.save(); x.shadowColor = 'rgba(120,20,10,.35)'; x.shadowOffsetY = 5; x.fillText(c.title, W / 2, Y + 330); x.restore();
  x.font = '500 46px Inter'; x.fillStyle = '#FFE9C4'; x.fillText(c.py || '', W / 2, Y + 410);
  x.font = '700 30px Inter'; x.fillStyle = '#FFDF9A'; sp((c.en || '').toUpperCase().slice(0, 44), W / 2, Y + 474, 7);
  x.strokeStyle = 'rgba(255,223,154,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 120, Y + 530); x.lineTo(X + CW - 120, Y + 530); x.stroke();
  if(c.rev){ x.font = '500 32px Inter'; x.fillStyle = '#FFE9C4'; const a = 'They call you  ', wa = x.measureText(a).width; x.font = '900 46px "Noto Serif SC"'; const wb = x.measureText(c.rev).width, sx = W / 2 - (wa + wb) / 2;
    x.textAlign = 'left'; x.font = '500 32px Inter'; x.fillText(a, sx, Y + 606); x.font = '900 46px "Noto Serif SC"'; x.fillStyle = '#FFF3D6'; x.fillText(c.rev, sx + wa, Y + 610); x.textAlign = 'center'; }
  if(who){ const h = 330, w = who.width * h / who.height; x.drawImage(who, X + CW - w - 30, Y + CH - h + 96, w, h); }
  if(flower){ x.fillStyle = '#FFF7E6'; x.beginPath(); x.arc(W / 2, Y, 62, 0, 7); x.fill(); x.strokeStyle = '#E3372A'; x.lineWidth = 5; x.beginPath(); x.arc(W / 2, Y, 54, 0, 7); x.stroke(); x.drawImage(flower, W / 2 - 42, Y - 42, 84, 84); }
  x.fillStyle = '#16324A'; x.font = '700 30px Inter'; x.textAlign = 'left'; x.fillText('拜年见面礼  The Visiting Guide', X + 6, Y + CH + 112);
  x.font = '500 26px Inter'; x.fillStyle = '#4E3C37'; x.fillText('Find what to call everyone this New Year.', X + 6, Y + CH + 156);
  if(logo){ const h = 76, w = logo.width * h / logo.height; x.drawImage(logo, W - X - w, Y + CH + 196, w, h); }
  if(PUBLIC_URL){ x.font = '500 22px Inter'; x.fillStyle = '#8A7468'; x.fillText(PUBLIC_URL.replace(/^https?:\/\//, ''), X + 6, Y + CH + 240); }
  cv.toBlob(b => { if(!b){ toast('Could not make the card on this phone.'); return; } share({title:'How to address them', text:c.chain.replace('Me › ', 'My ') + ' is ' + c.title + '.', url:SITE_URL, file:new File([b], 'what-to-call-them.png', {type:'image/png'})}); }, 'image/png');
  return cv;
}
