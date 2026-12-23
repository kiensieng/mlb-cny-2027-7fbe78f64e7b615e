/* ============================================================
   Mdm Ling Bakery · 拜年见面礼 The Visiting Guide
   CONTENT. Every word a visitor reads lives in this file, so a
   wording change is one edit here and nothing else.
   Not yet checked by a native speaker: Mandarin titles and pinyin,
   the greetings, and every dialect name (marked unchecked on the page).
   ============================================================ */

/* The public web address, once Derek has set one up, e.g. 'https://visit.mdmlingbakery.com/'. Until then links use wherever the page is open. */
const PUBLIC_URL = '';

/* The ten steps a path is built from. */
const KEYS = [
  {cn:'爸爸', en:'Dad',             poss:"Dad's",             gen:1,  male:1, cls:'c-teal'},
  {cn:'妈妈', en:'Mum',             poss:"Mum's",             gen:1,  male:0, cls:'c-red'},
  {cn:'哥哥', en:'Elder brother',   sh:'Big brother',    poss:"elder brother's",   gen:0, male:1, cls:'c-jade'},
  {cn:'弟弟', en:'Younger brother', sh:'Little brother', poss:"younger brother's", gen:0, male:1, cls:'c-jade'},
  {cn:'姐姐', en:'Elder sister',    sh:'Big sister',     poss:"elder sister's",    gen:0, male:0, cls:'c-pink'},
  {cn:'妹妹', en:'Younger sister',  sh:'Little sister',  poss:"younger sister's",  gen:0, male:0, cls:'c-pink'},
  {cn:'老公', en:'Husband',         poss:"husband's",         gen:0,  male:1, cls:'c-teal'},
  {cn:'老婆', en:'Wife',            poss:"wife's",            gen:0,  male:0, cls:'c-red'},
  {cn:'儿子', en:'Son',             poss:"son's",             gen:-1, male:1, cls:'c-mustard'},
  {cn:'女儿', en:'Daughter',        poss:"daughter's",        gen:-1, male:0, cls:'c-mustard'}
];

/* The street: one door per part of the guide. */
const HOUSES = [
  {id:'call',   img:'assets/door-closed.jpg', cn:'叫人', en:'What To Call Them', line:'Know what to call whoever opens the door.',           door:'50% 80%'},
  {id:'play',   alt:"Grandparents and a small boy in red stand outside a pink Peranakan shophouse; the boy points at the door", img:'assets/houses/pink.jpg',    room:'assets/rooms/play.jpg',   at:'50% 60%', cn:'玩一玩', en:'The Call Them Right Challenge', line:'Thirty seconds. Name the relative, collect red packets.', door:'50% 78%'},
  {id:'family', alt:"A young couple with a baby arrive at a mustard Peranakan shophouse; the father takes off his shoes beside the rows at the door", img:'assets/houses/mustard.jpg', room:'assets/rooms/family.jpg', at:'50% 33%', cn:'我的家', en:"Who's At The House", line:"One house, the people you'll meet, and what to call each of them.", door:'50% 78%'},
  {id:'photo',  alt:"A grandmother sits on a stool outside a lilac Peranakan shophouse with two teenagers beside her, as an uncle takes their photo", img:'assets/houses/lilac.jpg',   room:'assets/rooms/photo.jpg',  at:'50% 52%', cn:'全家福', en:'Family Photo', line:'A New Year frame for the whole family. Take it, save it, send it.', door:'50% 78%'},
  {id:'lohei',  alt:"A family of five toss yusheng high with their chopsticks at a round red table outside a jade green Peranakan shophouse", img:'assets/houses/jade.jpg', cn:'捞鱼生', en:'Lo Hei', line:'What to say as each thing goes on the plate. Eleven lines, one cheat sheet.', door:'50% 60%'},
  {id:'guests', alt:"Three friends stand outside a blue Peranakan shophouse: a woman in a baju kurung holding two oranges, a man in a kurta with a box of cookies, and their friend in red welcoming them", img:'assets/houses/blue.jpg',    room:'assets/rooms/guests.jpg', at:'50% 66%', cn:'做客', en:'First Visit',        line:'New to a Chinese home at New Year. Start here.',      door:'50% 78%'},
  {id:'bring',  alt:"A father and two children carry gift boxes to a red Peranakan shophouse with gifts piled at its door", img:'assets/houses/red.jpg',     room:'assets/rooms/bring.jpg',  at:'50% 47%', cn:'见面礼', en:'What To Bring',      line:'A gift for every door, and a weekly draw for one of them.', door:'50% 78%'}
];

/* SAY. Greetings by who is at the door. `goat` lines are for the Year of the Goat, 2027.
   Left out on purpose: 洋洋得意, which reads as "smug". */
const SAY = {
  elder: [
    {cn:'身体健康', py:'shēn tǐ jiàn kāng',  en:'Good health. The one elders like to hear most.'},
    {cn:'龙马精神', py:'lóng mǎ jīng shén',  en:'The energy of a dragon and a horse.'},
    {cn:'笑口常开', py:'xiào kǒu cháng kāi', en:'May you always have a reason to smile.'},
    {cn:'福寿安康', py:'fú shòu ān kāng',    en:'Blessings, long life and good health.'}
  ],
  peer: [
    {cn:'万事如意', py:'wàn shì rú yì',      en:'May everything go your way.'},
    {cn:'心想事成', py:'xīn xiǎng shì chéng', en:'May what you wish for come true.'},
    {cn:'步步高升', py:'bù bù gāo shēng',    en:'A step higher with every step. Good for anyone with a career.'},
    {cn:'恭喜发财', py:'gōng xǐ fā cái',     en:'Wishing you prosperity. The classic.'}
  ],
  junior: [
    {cn:'学业进步', py:'xué yè jìn bù',      en:'Do well in your studies. Say it as the red packet changes hands.'},
    {cn:'快高长大', py:'kuài gāo zhǎng dà',  en:'Grow up tall and strong.'},
    {cn:'聪明伶俐', py:'cōng míng líng lì',  en:'Bright and clever.'}
  ],
  /* finer groups for the guide's What To Say tab. Each line says why it suits that person. */
  grand: [
    {cn:'身体健康', py:'shēn tǐ jiàn kāng',  en:'Good health. The wish grandparents like to hear most.'},
    {cn:'福寿安康', py:'fú shòu ān kāng',    en:'Blessings, long life and good health. Made for the eldest in the house.'},
    {cn:'长命百岁', py:'cháng mìng bǎi suì', en:'May you live to a hundred. Only ever said to the old.'},
    {cn:'笑口常开', py:'xiào kǒu cháng kāi', en:'May you always have a reason to smile.'}
  ],
  parent: [
    {cn:'身体健康', py:'shēn tǐ jiàn kāng',  en:'Good health. What a child wishes a parent first.'},
    {cn:'平安喜乐', py:'píng ān xǐ lè',      en:'Peace and joy. A gentle wish for the people who raised you.'},
    {cn:'笑口常开', py:'xiào kǒu cháng kāi', en:'May you always have a reason to smile.'},
    {cn:'万事如意', py:'wàn shì rú yì',      en:'May everything go your way.'}
  ],
  uncle: [
    {cn:'恭喜发财', py:'gōng xǐ fā cái',     en:'Wishing you prosperity. The classic for uncles and aunties, said as the red packet arrives.'},
    {cn:'身体健康', py:'shēn tǐ jiàn kāng',  en:'Good health. Always right for someone older than you.'},
    {cn:'财源广进', py:'cái yuán guǎng jìn', en:'May wealth flow in from every side. For the uncle or auntie who works hard.'},
    {cn:'万事如意', py:'wàn shì rú yì',      en:'May everything go your way.'}
  ],
  partner: [
    {cn:'平安喜乐', py:'píng ān xǐ lè',      en:'Peace and joy, for the year you will share.'},
    {cn:'心想事成', py:'xīn xiǎng shì chéng', en:'May what you wish for come true.'},
    {cn:'幸福美满', py:'xìng fú měi mǎn',    en:'Happiness, full and complete. A wish for a couple.'}
  ],
  sibling: [
    {cn:'步步高升', py:'bù bù gāo shēng',    en:'A step higher with every step. For a brother, sister or cousin with a career.'},
    {cn:'心想事成', py:'xīn xiǎng shì chéng', en:'May what you wish for come true.'},
    {cn:'事业有成', py:'shì yè yǒu chéng',   en:'Success in your work. For someone your own age.'},
    {cn:'恭喜发财', py:'gōng xǐ fā cái',     en:'Wishing you prosperity. The classic.'}
  ],
  child: [
    {cn:'学业进步', py:'xué yè jìn bù',      en:'Do well in your studies. Say it as the red packet changes hands.'},
    {cn:'快高长大', py:'kuài gāo zhǎng dà',  en:'Grow up tall and strong. For the little ones.'},
    {cn:'聪明伶俐', py:'cōng míng líng lì',  en:'Bright and clever.'},
    {cn:'步步高升', py:'bù bù gāo shēng',    en:'A step higher with every step. For a niece, nephew or grown child who is already working.'}
  ],
  goat: [
    {cn:'喜气洋洋', py:'xǐ qì yáng yáng',    en:'Full of joy. 洋 sounds like 羊, the goat, so it suits this year.', goat:1},
    {cn:'三羊开泰', py:'sān yáng kāi tài',   en:'Three goats bring good fortune. A greeting for the Year of the Goat.', goat:1}
  ],
  first: {cn:'新年快乐', py:'xīn nián kuài lè', en:'Happy New Year.'}
};

/* BRING. Names, contents and links are from the live store listing (read 17 Dec 2026).
   No prices, sale or dates here: those live on the product page. */
const STORE = 'https://www.mdmlingbakery.com/products/';
const GIFTS = {
  tenfold:   {name:'十全团圆 Tenfold Reunion Bundle', img:'tenfold',   url:'tenfold-reunion-bundle/',  fact:'Ten standard size jars, ten flavours.', why:'For the house everyone gathers in.'},
  eight:     {name:'八方丰盈 Abundance Eight Bundle', img:'eight',     url:'abundance-eight-bundle/',  fact:'Eight standard size jars.',             why:'Something for every taste around the table.'},
  ruby:      {name:'Grand Ruby Chest',               img:'ruby',      url:'grand-ruby-chest/',        fact:'A red keepsake chest with a lid above and a drawer below.', why:'For the one visit that matters most this year.'},
  lapis:     {name:'Layers To Success Kueh Lapis',   img:'lapis',     url:'layers-to-success-kueh-lapis-2-pieces/', fact:'Two pieces of kueh lapis, original plus a flavour you choose.', why:'Kueh lapis stands for moving up in life, one layer at a time.'},
  turntable: {name:'Elegance Reunion Turntable (Painted Garden)', img:'turntable', url:'elegance-reunion-turntable-painted-garden-cookies/', fact:'Seven jars on a spinning tray.', why:'Set it in the middle and turn it, so every jar reaches every seat.'},
  cloudnine: {name:'Cloud Nine Gift Box',            img:'cloudnine', url:'cloud-nine-gift-box/',     fact:'Nine fun size jars in one gift box.',    why:'Everyone at the table finds the one they like.'},
  tote:      {name:'Tote of Good Health (Fuchsia Pink)', img:'tote',  url:'tote-of-good-health-fuchsia-pink-cookies/', fact:'A fuchsia tote filled with cookies.', why:'It wishes them a healthy year ahead.'},
  blossom:   {name:'Blossom Drawer Chest Pink',      img:'blossom',   url:'blossom-drawer-chest/',    fact:'A pink keepsake chest with a drawer.',   why:'She keeps it on the dressing table long after the visit.'},
  chess:     {name:'Premium Chinese Chess Set',      img:'chess',     url:'premium-chinese-chess-set-cookies/', fact:'A wooden chessboard chest holding four fun size jars.', why:'For the uncle who always wants one more game.'},
  funsize:   {name:'Fun Size Cookie Bundle',         img:'funsize',   url:'fun-size-cookie-bundle/',  fact:'Pick any six fun size jars.',            why:'Small jars for small hands.'},
  gamebox:   {name:'SG60 Cookie Game Box',           img:'gamebox',   url:'sg60-cookie-game-box/',    fact:'Twenty wrapped cookies with a game board, tokens and dice.', why:'It keeps the cousins busy after lunch.'},
  tiles:     {name:'A Thousand Tiles (Cookie Tin)',  img:'tiles',     url:'a-thousand-tiles-cookie-tin/', fact:'Six individually wrapped cookies in a small tin.', why:'A small tin made to travel and to share.'},
  pineapple: {name:'Premium Pineapple Balls',        img:'pineapple', url:'premium-pineapple-ball/',  fact:'Buttery pastry around a pineapple filling.', why:'In Hokkien, pineapple is ong lai: fortune arriving.'}
};
const BRING = {
  elder:  ['tenfold','ruby','lapis','chess'],
  peer:   ['turntable','cloudnine','tote','blossom'],
  junior: ['funsize','gamebox','tiles']
};
const BRING_GROUPS = [
  {title:'For the house everyone gathers in', cn:'长辈', keys:['tenfold','eight','ruby','lapis']},
  {title:'For the table you sit at',          cn:'平辈', keys:['turntable','cloudnine','tote','blossom','chess']},
  {title:'For the young ones',                cn:'晚辈', keys:['funsize','gamebox','tiles','pineapple']}
];

/* DIALECTS. Best effort, NOT yet checked by native speakers. Each row: a test on the Mandarin title, then
   Hokkien, Teochew, Cantonese as families here usually write them. */
const DIALECT = [
  [/^爷爷$/,        'Ah Gong',  'Ah Gong',  'Yeh Yeh'],
  [/^奶奶$/,        'Ah Ma',    'Ah Ma',    'Mah Mah'],
  [/^外公$/,        'Gua Gong', 'Gua Gong', 'Gung Gung'],
  [/^外婆$/,        'Gua Ma',   'Gua Ma',   'Po Po'],
  [/伯父$|^大伯$/,   'Ah Pek',   'Ah Bek',   'Bak Fu'],
  [/伯母$/,         'Ah Um',    'Ah Um',    'Bak Leung'],
  [/叔叔$|^.叔$/,    'Ah Chek',  'Ah Zek',   'Suk Suk'],
  [/婶婶$|^.婶$/,    'Ah Chim',  'Ah Sim',   'Sum Sum'],
  [/姑丈$|姑父$/,    'Kor Tiu',  'Gou Dio',  'Gu Jeung'],
  [/姑妈$|姑姑$|^.姑$/, 'Ah Kor', 'Ah Gou',   'Gu Ma'],
  [/舅妈$|舅母$/,    'Ah Kim',   'Ah Gim',   'Kau Mou'],
  [/舅舅$|^.舅$/,    'Ah Ku',    'Ah Gu',    'Kau Fu'],
  [/姨丈$|姨父$/,    'Ee Tiu',   'Yi Dio',   'Yi Jeung'],
  [/姨妈$|阿姨$|^.姨$/, 'Ah Ee',  'Ah Yi',    'Yi Ma']
];

/* THE CHALLENGE. Each round is a path (numbers are KEYS positions). `pick` chooses the elder (0) or younger (1) title
   where the answer depends on age. */
const ROUNDS = [
  {p:[0,0]}, {p:[0,1]}, {p:[1,0]}, {p:[1,1]},
  {p:[0,2]}, {p:[0,3]}, {p:[0,4]}, {p:[0,5]},
  {p:[1,2]}, {p:[1,3]}, {p:[1,4]}, {p:[1,5]},
  {p:[0,2,7]}, {p:[0,3,7]}, {p:[0,4,6]}, {p:[1,2,7]}, {p:[1,4,6]},
  {p:[0,2,8], pick:0, q:"Your dad's brother's son, older than you"}, {p:[0,2,9], pick:1, q:"Your dad's brother's daughter, younger than you"},
  {p:[1,2,8], pick:1, q:"Your mum's brother's son, younger than you"}, {p:[1,4,9], pick:0, q:"Your mum's sister's daughter, older than you"},
  {p:[2,7]}, {p:[4,6]}, {p:[3,7]}, {p:[5,6]},
  {p:[2,8]}, {p:[4,9]}, {p:[8,8]}, {p:[9,9]}
]
/* Kien, 19 Dec 2026: game cards only ever show a husband after a woman and a wife after a man, and never the player's own spouse
   (the player can be either). The guide itself stays open to every family; this guard is for cards read aloud to a room. */
.filter(r => r.p.every((k, i) => (k !== 6 && k !== 7) || (i > 0 && KEYS[r.p[i - 1]].male === (k === 7 ? 1 : 0))));
const RANKS = [
  {min:0,  cn:'再练练',   en:'One more round'},
  {min:4,  cn:'有礼貌',   en:'Well Brought Up'},
  {min:8,  cn:'叫人高手', en:'Title Master'},
  {min:12, cn:'全家最乖', en:'The Family Favourite'}
];

/* MY FAMILY STREET. */
const HOUSE_NAMES = ["Ah Ma's house", "Ah Gong's house", "Popo's house", "Gong Gong's house", "Uncle's house", "Aunt's house", "Our house"];
const HOUSE_WHEN  = ['Reunion dinner', 'Day 1 初一', 'Day 2 初二', 'Day 3 初三', 'Another day'];

/* FIRST VISIT. For anyone walking into a Chinese home at New Year for the first time. */
const GUESTS = [
  {cn:'橘子', t:'Bring two mandarin oranges', d:"Hand them to your host with both hands as you greet them. They'll hand two back before you leave. Oranges come in pairs, never one, and never four."},
  {cn:'拜年', t:'Say this at the door',       d:'新年快乐 (xīn nián kuài lè), Happy New Year. Then 恭喜发财 (gōng xǐ fā cái), wishing you prosperity. Say it to the eldest person in the room first.'},
  {cn:'叫人', t:'Greet everyone by their title', d:"Elders are greeted by what they are to you, not by name. If you don't know the title, ask the person who brought you, or look it up next door."},
  {cn:'红包', t:'About red packets',          d:"Married adults give red packets to children and unmarried juniors. If you're given one, take it with both hands, say thank you, and open it later, never in front of the giver."},
  {cn:'穿着', t:'What to wear',               d:'Something bright. Red is the lucky one. Leave the all black and the all white outfits at home.'},
  {cn:'见面礼', t:"Don't arrive empty handed", d:"A box of cookies to share is always welcome. Many of ours are halal certified, and each product page says which."},
  {cn:'吉利', t:'Small things to avoid',      d:"Skip gifts of clocks, sharp things and anything in fours. Keep the talk happy on the day, and don't sweep or tidy up in someone else's home."}
];

/* THE GAMES. One is the ticket game each week (set per week in DRAWS below as `game`; 'any' = any of the four).
   The Chinese labels here are new and not yet checked by a native speaker. */
const GAMES = [
  {id:'play',   cn:'玩一玩', en:'The Call Them Right Challenge', line:'Thirty seconds. Name the relative, collect red packets.'},
  {id:'door',   cn:'拜年',   en:'At The Door',                  line:'A relative walks in. Pick the right greeting, collect a red packet.'},
  {id:'packer', cn:'打包',   en:'Packer For A Day',             line:'One shift at Mdm Ling. Pack every order before the van leaves.'},
  {id:'wrong',  cn:'找一找', en:"What's Wrong In This House",    line:'Six things in this room should not be here at New Year. Find them.'},
  {id:'leap',   cn:'金羊迎春', en:'Lucky Goat Run',             line:'Tap to jump. Collect red packets and more goats join your run.'}
];

/* LO HEI. Ingredients and lines follow the brand's own 2026 guide (WHAT TO SAY DURING LO HEI.png); the English meanings and the two
   goat-year phrases are new (21 Dec 2026) and not yet checked by a native speaker. */
const LOHEI = [
  {id:'fish',    item:'Raw fish',        cn:'年年有余', py:'nián nián yǒu yú',      en:'Abundance year after year'},
  {id:'lime',    item:'Lime juice',      cn:'大吉大利', py:'dà jí dà lì',           en:'Good luck and great prosperity'},
  {id:'pepper',  item:'Pepper',          cn:'招财进宝', py:'zhāo cái jìn bǎo',      en:'Wealth and treasures come in'},
  {id:'oil',     item:'Sesame oil',      cn:'一帆风顺', py:'yī fān fēng shùn',      en:'Smooth sailing all the way'},
  {id:'carrot',  item:'Carrots',         cn:'鸿运当头', py:'hóng yùn dāng tóu',     en:'Good luck is right ahead'},
  {id:'green',   item:'Green radish',    cn:'青春常驻', py:'qīng chūn cháng zhù',   en:'Forever young'},
  {id:'white',   item:'White radish',    cn:'风生水起', py:'fēng shēng shuǐ qǐ',    en:'Everything on the rise'},
  {id:'peanut',  item:'Crushed peanuts', cn:'金银满屋', py:'jīn yín mǎn wū',        en:'A house full of gold and silver'},
  {id:'sesame',  item:'Sesame seeds',    cn:'生意兴隆', py:'shēng yì xīng lóng',    en:'A thriving business'},
  {id:'cracker', item:'Crispy crackers', cn:'遍地黄金', py:'biàn dì huáng jīn',     en:'Gold all over the floor'},
  {id:'plum',    item:'Plum sauce',      cn:'甜甜蜜蜜', py:'tián tián mì mì',       en:'A sweet year together'}
];
const LOHEI_BONUS = [
  {cn:'三羊开泰', py:'sān yáng kāi tài', en:'Three goats bring a fresh start and good fortune'},
  {cn:'喜气洋洋', py:'xǐ qì yáng yáng', en:'Full of joy. 洋 sounds just like 羊, the goat'}
];

/* AT THE DOOR. Who walks in, the three greetings on offer, what they say back (re, in a speech bubble) and what happens after each (say). One greeting fits (ok).
   Greetings are looked up in SAY above; the three below are only ever wrong answers. */
const GREET_EXTRA = {
  '早生贵子': {py:'zǎo shēng guì zǐ',   en:'May you have a child soon. One for newlyweds.'},
  '生意兴隆': {py:'shēng yì xīng lóng', en:'May business boom. One for shop owners.'},
  '红包拿来': {py:'hóng bāo ná lái',    en:'Hand over the red packet. Said by cheeky children.'}
};
const GREET_SHORT = {'身体健康':'Good health', '龙马精神':'Full of vigour', '笑口常开':'Always smiling', '福寿安康':'Long life and health', '万事如意':'All goes your way', '心想事成':'Wishes come true',
  '步步高升':'Rise step by step', '恭喜发财':'Wishing you prosperity', '学业进步':'Do well in school', '快高长大':'Grow up tall', '聪明伶俐':'Bright and clever',
  '早生贵子':'A baby soon', '生意兴隆':'Booming business', '红包拿来':'Red packet, please'};
const DOOR = [
  {who:'elderF', name:'Grandma', cn:'奶奶', py:'nǎi nai', opts:[
    {g:'身体健康', ok:1, say:'She squeezes both your hands. Good health is the one she waits for.', re:"Good, good. You stay healthy too."},
    {g:'学业进步', say:'Grandma finished school before your parents were born. She laughs anyway.', re:"Aiyo, my school days are long over."},
    {g:'早生贵子', say:'That one is for newlyweds. Grandma raises an eyebrow.', re:"Aiyo. At my age."}]},
  {who:'elderM', name:'Grandpa', cn:'爷爷', py:'yé ye', opts:[
    {g:'福寿安康', ok:1, say:'He nods slowly, very pleased. Blessings, long life and health, in four words.', re:"Thank you. Come, come in and eat."},
    {g:'快高长大', say:'Grandpa is as tall as he is going to get.', re:"I'm already shrinking, you know."},
    {g:'步步高升', say:'He retired years ago. There is no ladder left to climb.', re:"I retired long ago lah."}]},
  {who:'midF', name:'Auntie', cn:'阿姨', py:'ā yí', opts:[
    {g:'万事如意', ok:1, say:'She beams. May everything go your way too, she says.', re:"So sweet. Same to you."},
    {g:'聪明伶俐', say:'That one is for children. Auntie is flattered, and a little confused.', re:"Wah, you think I'm still a kid."},
    {g:'红包拿来', say:'Cheeky. She laughs, and holds the red packet a little higher.', re:"So cheeky. Greet me properly first."}]},
  {who:'midM', name:'Uncle', cn:'叔叔', py:'shū shu', opts:[
    {g:'步步高升', ok:1, say:'He stands a little straighter. A step higher with every step.', re:"Ha! I'll tell my boss you said that."},
    {g:'快高长大', say:'Uncle looks down at his shoes, then back at you.', re:"I stopped growing forty years ago."},
    {g:'学业进步', say:'His last exam was thirty years ago. He passed.', re:"No more exams for me, thank goodness."}]},
  {who:'peerF', name:'Your cousin', cn:'表姐', py:'biǎo jiě', opts:[
    {g:'心想事成', ok:1, say:'She grins. May what you wish for come true as well.', re:"Thanks! Yours too."},
    {g:'福寿安康', say:'Long life and good health. She is twenty nine.', re:"Eh, I'm not that old."},
    {g:'快高长大', say:'She stopped growing in secondary school. She lets it go.', re:"I'm older than you leh."}]},
  {who:'peerM', name:'Your big brother', cn:'哥哥', py:'gē ge', opts:[
    {g:'恭喜发财', ok:1, say:'The classic. He says it straight back, louder.', re:"恭喜发财! Huat ah!"},
    {g:'聪明伶俐', say:'Bright and clever is for the little ones. He takes it as a compliment.', re:"Finally, someone noticed."},
    {g:'福寿安康', say:'He is thirty two. Long life can wait.', re:"I'm thirty two, not eighty two."}]},
  {who:'kidF', name:'Your little niece', cn:'侄女', py:'zhí nǚ', opts:[
    {g:'学业进步', ok:1, say:'She says thank you in her best voice. Her mum slips a red packet into your hand.', re:"Thank you! I got a star for spelling."},
    {g:'生意兴隆', say:'She is six. Her only business is colouring.', re:"I don't have a shop."},
    {g:'步步高升', say:'No office, no ladder. She stares at you.', re:"I don't know what that means."}]},
  {who:'kidM', name:'Your little nephew', cn:'侄子', py:'zhí zi', opts:[
    {g:'快高长大', ok:1, say:'He stands on tiptoe to show you he already has. His dad hands you a red packet.', re:"Look, I'm taller already!"},
    {g:'龙马精神', say:'That one is for elders. He gallops off like a horse anyway.', re:"Neigh! I'm a horse!"},
    {g:'早生贵子', say:'He is seven. The whole room goes quiet.', re:"I'm only seven."}]}
];
const DOOR_RANKS = [{min:0, cn:'再练练', en:'One more round'}, {min:3, cn:'有礼貌', en:'Well Brought Up'}, {min:5, cn:'嘴巴甜', en:'Sweet Talker'}, {min:6, cn:'拜年高手', en:'Greeting Master'}];

/* PACKER FOR A DAY. Short shelf names for the gifts in GIFTS (plus the two prizes that are not in it). Pay is play money. */
const PACK_NAMES = {tenfold:'Tenfold Reunion Bundle', eight:'Abundance Eight Bundle', ruby:'Grand Ruby Chest', lapis:'Kueh Lapis', turntable:'Reunion Turntable', cloudnine:'Cloud Nine Gift Box',
  tote:'Tote of Good Health', blossom:'Blossom Chest Pink', blossomred:'Blossom Chest Red', chess:'Chinese Chess Set', funsize:'Fun Size Bundle', gamebox:'Cookie Game Box', tiles:'A Thousand Tiles', pineapple:'Pineapple Balls', dusk:'The Dusk Bag'};
const PACK_RANKS = [{min:0, en:'Trainee'}, {min:2, en:'Packer'}, {min:5, en:'Senior Packer'}, {min:8, en:'Employee Of The Day'}];

/* WHAT'S WRONG IN THIS HOUSE. Six drawn rooms, six things in each that should not be there. The game moves to the next room on every play.
   box = left, top, right, bottom, as a share of the picture. The living room's reasons match the First Visit tips below. */
const WRONG_ROOMS = [
 {img:'assets/rooms/wrong.jpg', alt:'A drawn living room dressed for Chinese New Year, with lanterns, plum blossom, a sideboard, a rattan sofa and a round coffee table', items:[
  {id:'clock',    box:[.14,.37,.29,.49], t:'A clock as a gift',  d:'Giving a clock sounds like seeing someone off for the last time. Never a New Year gift.'},
  {id:'broom',    box:[0,.33,.15,.63],   t:'The broom is out',   d:'Sweeping on New Year\'s Day sweeps the luck out of the door. It stays in the cupboard.'},
  {id:'oranges',  box:[.42,.66,.595,.765], t:'Four oranges',     d:'Four sounds like the word for death. Oranges come in pairs.'},
  {id:'scissors', box:[.595,.69,.74,.78], t:'Scissors as a gift', d:'Sharp things cut ties. Leave them out of the gift bag.'},
  {id:'jacket',   box:[.80,.30,1,.54],   t:'An all black outfit', d:'Black is for mourning. New Year calls for something bright, red most of all.'},
  {id:'flowers',  box:[.86,.585,1,.775], t:'White flowers',      d:'White chrysanthemums are for funerals. Bring blossoms in pink or red.'}]},
 {img:'assets/rooms/wrong-dining.jpg', alt:'A drawn dining room dressed for Chinese New Year, with a round table set for a meal, a display cabinet and two red lanterns', items:[
  {id:'chopsticks', box:[.27,.41,.39,.56], t:'Chopsticks standing in the rice', d:'Upright chopsticks look like incense offered to the dead. Lay them across the bowl.'},
  {id:'bowl',     box:[.64,.83,.95,.96], t:'A broken bowl',      d:'Breaking things at New Year is a bad sign for the year. Chipped and cracked bowls stay off the table.'},
  {id:'envelope', box:[.59,.49,.78,.58], t:'A white envelope',   d:'White envelopes are for funerals. New Year money goes in red.'},
  {id:'pears',    box:[.82,.29,.99,.44], t:'Pears as a gift',    d:'The word for pear sounds like the word for parting. Bring oranges.'},
  {id:'rubbish',  box:[0,.44,.19,.62],   t:'Taking the rubbish out', d:'Throwing things out on New Year\'s Day throws the luck out with them. It waits.'},
  {id:'jar',      box:[.02,.77,.45,.96], t:'An empty rice jar',  d:'A full rice jar means a year with enough to eat. It is filled before New Year.'}]},
 {img:'assets/rooms/wrong-porch.jpg', alt:'A drawn shophouse porch dressed for Chinese New Year, with teal doors, lanterns, a bench and a kumquat tree', items:[
  {id:'lantern',  box:[.76,.07,.93,.25], t:'A white lantern',    d:'White lanterns are hung for mourning. New Year lanterns are red.'},
  {id:'washing',  box:[.03,.06,.50,.26], t:'Washing on the line', d:'Washing clothes on the first days is said to wash the luck away. The laundry waits.'},
  {id:'shoes',    box:[.04,.60,.28,.72], t:'Shoes as a gift',    d:'The word for shoes sounds like bad luck in Mandarin, and like a sigh in Cantonese.'},
  {id:'umbrella', box:[.90,.56,1,.82],   t:'An umbrella as a gift', d:'The word for umbrella sounds like the word for breaking apart.'},
  {id:'plant',    box:[.78,.79,.96,.98], t:'A wilted plant',     d:'A dying plant at the door is a poor welcome for the year. Fresh blossoms and kumquats only.'},
  {id:'hankies',  box:[.30,.61,.47,.71], t:'Handkerchiefs as a gift', d:'Handkerchiefs are given at funerals, for wiping tears. Leave them out.'}]},
 {img:'assets/rooms/wrong-kitchen.jpg', alt:'A drawn shophouse kitchen dressed for Chinese New Year, with a stove, hanging pans, shelves of jars and a small table', items:[
  {id:'cleaver',  box:[.11,.45,.41,.54], t:'The cleaver is out',   d:'Knives are put away on New Year\'s Day so the luck is not cut. The chopping is done the day before.'},
  {id:'porridge', box:[.44,.40,.68,.53], t:'Plain porridge',       d:'Porridge was the food of lean times. Starting the year with it is said to invite a lean year.'},
  {id:'fish',     box:[.29,.62,.71,.78], t:'The fish is finished', d:'Some of the fish is left on the plate, so there is plenty left over for the year ahead.'},
  {id:'medicine', box:[.71,.43,.91,.54], t:'Medicine on the counter', d:'Taking medicine on the first day is said to mean a year of being unwell. It is kept out of sight.'},
  {id:'mop',      box:[.80,.38,.98,.80], t:'Mopping the floor',    d:'Like sweeping, mopping on New Year\'s Day washes the luck out. The cleaning is done before.'},
  {id:'cobweb',   box:[0,0,.20,.18],     t:'A cobweb',             d:'The house is spring cleaned before New Year, so the old year\'s dust does not follow you in.'}]},
 {img:'assets/rooms/wrong-living2.jpg', alt:'A drawn living room in a flat dressed for Chinese New Year, with a mustard sofa, a coffee table, a bookshelf and peach blossom', items:[
  {id:'white',    box:[0,.33,.21,.68],   t:'An all white outfit',  d:'White, like black, is for mourning. New Year calls for red and bright colours.'},
  {id:'sewing',   box:[.21,.52,.41,.67], t:'Needle and thread',    d:'Needlework is put away over New Year. Sharp needles are said to prick the luck.'},
  {id:'bills',    box:[.55,.57,.70,.72], t:'Unpaid bills',         d:'Debts are settled before New Year, so nothing owed is carried into the new one.'},
  {id:'mirror',   box:[.55,.21,.77,.39], t:'A cracked mirror',     d:'Broken things are mended or replaced before New Year. A crack is a poor sign for the year.'},
  {id:'hat',      box:[.73,.52,.98,.64], t:'A green hat as a gift', d:'In Chinese, wearing a green hat means your spouse is unfaithful. Never a gift.'},
  {id:'fan',      box:[.74,.80,1,.95],   t:'A fan as a gift',      d:'The word for fan sounds like the word for parting ways.'}]},
 {img:'assets/rooms/wrong-hall.jpg', alt:'A drawn entrance hall dressed for Chinese New Year, with a carved console table under a red cloth, lanterns and a kumquat tree', items:[
  {id:'orange',   box:[.14,.43,.32,.52], t:'One orange on its own', d:'Good things come in pairs. Oranges are given two at a time.'},
  {id:'books',    box:[.32,.39,.54,.50], t:'Books as a gift',      d:'The word for book sounds like the word for losing. A poor gift, most of all for anyone who plays mahjong.'},
  {id:'tray',     box:[.03,.76,.37,.96], t:'An empty sweet tray',  d:'The tray of togetherness is kept full for guests. Full tray, full year.'},
  {id:'candles',  box:[.54,.28,.67,.48], t:'White candles',        d:'White candles are for funerals. New Year candles are red.'},
  {id:'blackbox', box:[.60,.70,.95,.92], t:'A gift wrapped in black', d:'Black and white wrapping is for mourning. Gifts come in red or gold.'},
  {id:'banner',   box:[.03,.03,.50,.40], t:'Last year\'s torn banners', d:'Old couplets come down and fresh ones go up before New Year.'}]}
];
let WRONG = WRONG_ROOMS[0].items;
const WRONG_RANKS = [{min:0, cn:'再看看', en:'Look again'}, {min:3, cn:'有眼光', en:'Sharp Eyes'}, {min:5, cn:'懂规矩', en:'Knows The Customs'}, {min:6, cn:'过年专家', en:'New Year Expert'}];

/* THE GIVEAWAY: four weekly rounds, each Tuesday 12 noon to the next Monday 11.59pm, from 29 Dec 2026. The site moves to the next round by itself.
   To change a week's prize, edit its line in DRAWS. Prizes confirmed by Kien, 17 Dec 2026; names are the store's.
   Entries go to the ticket desk: js/desk.js here, giveaway/Code.gs in the company Google account. */
const GIVEAWAY_LIVE = false;     /* false = try-out: behaves as week 1, open. Set true at launch, with the server. */
const DRAWS = [
  {id:'week-1', opens:'2026-12-29T12:00:00+08:00', closes:'2027-01-04T23:59:59+08:00', drawn:'2027-01-05T12:00:00+08:00', prize:{name:'The Dusk Bag', img:'dusk'}, game:'play'},
  {id:'week-2', opens:'2027-01-05T12:00:00+08:00', closes:'2027-01-11T23:59:59+08:00', drawn:'2027-01-12T12:00:00+08:00', prize:{name:'Blossom Drawer Chest Red', img:'blossomred'}, game:'door'},
  {id:'week-3', opens:'2027-01-12T12:00:00+08:00', closes:'2027-01-18T23:59:59+08:00', drawn:'2027-01-19T12:00:00+08:00', prize:{name:'Elegance Reunion Turntable (Painted Garden)', img:'turntable'}, game:'packer'},
  {id:'week-4', opens:'2027-01-19T12:00:00+08:00', closes:'2027-01-25T23:59:59+08:00', drawn:'2027-01-26T12:00:00+08:00', prize:{name:'Cloud Nine Gift Box', img:'cloudnine'}, game:'any'},
  /* THE GRAND DRAW. No weekly rounds after 25 January: from 26 January to 9 February every game and activity adds a chance (up to ten),
     and every chance collected since week 1 counts. PRIZE AND DRAW DAY STILL TO COME FROM KIEN: put the prize name and a photo
     (assets/gifts/<img>.jpg) here and remove tba; `drawn` is a placeholder for the day the number is shown. */
  {id:'grand', grand:true, opens:'2027-01-26T12:00:00+08:00', closes:'2027-02-09T23:59:59+08:00', drawn:'2027-02-10T12:00:00+08:00', prize:{name:'The Grand Prize', img:'grand', tba:true}, game:'any'},
];

/* Which round is it now. Times are Singapore time. `at` in the address (…?at=2027-01-09T13:00) or LIVE=false lets the schedule be tried before launch. */
function roundNow(rounds, live, key){
  let now = Date.now(), forced = null;
  try{ forced = new URLSearchParams(location.search).get('at') || localStorage.getItem(key); }catch(e){}
  if(forced){ const f = Date.parse(/[+Z]/.test(forced.slice(10)) ? forced : forced + '+08:00'); if(!isNaN(f)) now = f; }
  else if(!live) now = Date.parse(rounds[0].opens) + 1000;          /* before launch the site behaves as week 1, open */
  const T = s => Date.parse(s), last = rounds[rounds.length - 1];
  const day = s => new Intl.DateTimeFormat('en-GB', {weekday:'long', day:'numeric', month:'long', timeZone:'Asia/Singapore'}).format(new Date(T(s))).replace(',', '');
  let i = 0, state = 'soon';
  if(now >= T(last.drawn)){ i = rounds.length - 1; state = 'over'; }
  else if(now >= T(rounds[0].opens)){ i = rounds.findIndex(r => now < T(r.drawn)); state = now <= T(rounds[i].closes) ? 'open' : 'shut'; }
  const r = rounds[i];
  return {now, i, n:rounds.length, state, round:r, isLast:i === rounds.length - 1, opensOn:day(r.opens) + ', 12 noon', closesOn:day(r.closes) + ', 11.59pm', drawnOn:day(r.drawn) + ', 12 noon'};
}
const RN = roundNow(DRAWS, GIVEAWAY_LIVE, 'mlbvg.now');
const WEEK_GAME = RN.round.game || 'play';
const NUMW = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const gameOf = id => GAMES.find(g => g.id === id);
/* door 2 on the street is the games room, every week; its line names the week's ticket game */
(() => { const IN0 = !!RN.round.grand, h = HOUSES[1]; h.id = 'games'; h.cn = '玩一玩'; h.en = 'The Games Room'; h.line = RN.state !== 'open' ? NUMW[GAMES.length + 1] + ' games for the visiting days.' : IN0 ? NUMW[GAMES.length + 1] + ' games. Each one is a chance in the grand draw.' : WEEK_GAME === 'any' ? NUMW[GAMES.length + 1] + " games. Play any one for this week's chance in the lucky draw." : NUMW[GAMES.length + 1] + " games. This week's lucky draw game is " + gameOf(WEEK_GAME).en + '.'; })();
const GDRAW = DRAWS.find(d => d.grand), IN_GRAND = !!RN.round.grand;
const GRAND = {on:true, name:GDRAW.prize.name, tba:!!GDRAW.prize.tba, img:GDRAW.prize.img, closesOn:'Tuesday 9 February'};
/* what earns chances. In a week: the game of the week (1) and a house list (2). In the grand stretch: every game and activity. */
const WAYS = IN_GRAND ? GAMES.map(g => ({id:g.id, to:g.id, n:1, text:'Play ' + g.en + '.', cta:'Play'})).concat([
    {id:'shout', to:'shout', n:1, text:'Play a round of Shout It Out with the family.', cta:'Play'},
    {id:'photo', to:'photo', n:1, text:'Take a picture in the Family Photo booth.', cta:'Open'},
    {id:'lohei', to:'lohei', n:1, text:'Open the Lo Hei guide.', cta:'Open'},
    {id:'list', to:'family', n:2, text:'Make a house list with three people or more. That is 2 chances.', cta:'Make it'}])
  : [{id:'game', to:WEEK_GAME === 'any' ? 'games' : WEEK_GAME, n:1, text:WEEK_GAME === 'any' ? 'Play any one of the games this week. That is 1 chance.' : "Play this week's game, " + gameOf(WEEK_GAME).en + '. That is 1 chance.', cta:'Play'},
     {id:'list', to:'family', n:2, text:'Make a house list with three people or more. That is 2 more chances, and it counts again every week.', cta:'Make it'}];
const GIVEAWAY = {
  live: GIVEAWAY_LIVE,
  title: "A gift for your visiting list",
  prize: RN.round.prize,
  id: RN.round.id,
  round: IN_GRAND ? 'Grand draw' : 'Week ' + (RN.i + 1) + ' of ' + (RN.n - 1),
  max: WAYS.reduce((n, w) => n + w.n, 0), ways: WAYS,
  announce: RN.drawnOn,   /* the day the winning number is shown, e.g. 'Friday 8 January'. Left empty until the draw day is set. */
  how: [WEEK_GAME === 'any' ? 'Play any one of the games this week. That is 1 chance.' : "Play this week's game, " + gameOf(WEEK_GAME).en + '. That is 1 chance.', 'Make a house list with three people or more. That is 2 more chances, and it counts again every week.'],
  terms: ['Four weekly lucky draws. Each opens on a Tuesday at 12 noon and closes the following Monday at 11.59pm (Singapore time), from 29 December 2026 to 25 January 2027. Winning ticket numbers are shown on 5, 12, 19 and 26 January at 12 noon.',
    'One ticket number per person for the whole New Year, by mobile number and email. You get it the first time you put your name down, and it stays yours for every draw.',
    'Each week your ticket can earn up to three chances in that week\'s draw: one for playing the game of the week, two for a house list with three people or more. A ticket with three chances is in that draw three times. Chances for a week have to be earned in that week: a house list you have already made counts again, and the game of the week has to be played again.',
    'The grand draw follows the four weeks. It closes on Tuesday 9 February 2027 at 11.59pm, and every chance a ticket has collected since week 1 counts in it. From 26 January to 9 February a ticket can earn up to ten more chances: one for each of the five games, one for a round of Shout It Out, one for a picture in the Family Photo booth, one for opening the Lo Hei guide, and two for a house list with three people or more. A new visitor can still get a ticket number in that time.',
    'One weekly prize per person. Once a ticket has won a weekly draw, it is left out of the later weekly draws. A weekly winner can still win the grand prize.',
    'The winning ticket number is shown in a short draw film on Mdm Ling Bakery\'s social pages. No name is shown. We also contact the holder on the email or mobile number they entered with. Each entry needs a name, a Singapore mobile number and an email.',
    'The holder has 3 days to reply. After that the prize goes to a reserve ticket drawn at the same time.',
    'To win, you must be following @mdmlingbakery on Instagram or Mdm Ling Bakery on Facebook when the draw is made. We check before the gift is given.',
    'Open to Singapore residents only.', 'Prizes cannot be exchanged for cash.', 'Mdm Ling Bakery reserves the right to amend or interpret the giveaway and its terms.'].filter(Boolean)
};
