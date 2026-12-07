'use strict';
/* Christmas edition (1 December – 6 January).
   - Snow falls in town from time to time and slowly covers the ground.
   - A big Christmas tree in the plaza, a few snowmen.
   - Elfie the elf gives 3 dress-up orders a day, in English ("Put on a red hat and boots!").
     She dresses up in the wardrobe and comes back; Elfie checks the outfit. Practice for clothes and colour words.
     All 3 orders on 5 different days → a reindeer pet (never sold).
   - The Christmas collection in the shop (items.js marks it with season: 'xmas'). */
BB.xmas = (function () {
  const U = BB.util, K = BB.kit, G = K.G, I = BB.items;
  const S = () => BB.S();
  const X = { group: null, elf: null, tree: null, snow: null, cover: null, t: 0, k: 0, want: 0, next: 4, cov: 0, said: false, cool: false };
  const on = () => I.seasonOn.xmas();
  const STAMPS = 5, PER_ORDER = 25, ALL_BONUS = 40;
  const ELF_POS = { x: 2.7, z: -3.4 }, TREE_POS = { x: 0, z: -5.3 };

  function st() {
    const s = S(); s.xmas = s.xmas || { stamps: [], prize: false, intro: 0 };
    const x = s.xmas, d = U.dayKey();
    if (x.day !== d) { x.day = d; x.k = 0; x.cur = null; }
    return x;
  }

  /* ---------- words: what Elfie can ask for ---------- */
  // g: Hebrew gender/number for the colour word (0 m · 1 f · 2 m-plural · 3 f-plural)
  const WORDS = [
    { k: 'hat', en: 'a hat', he: 'כובע', g: 0, slot: 'head', col: 'headColor', ids: ['hd_cap', 'hd_backcap', 'hd_beanie', 'hd_bucket', 'hd_sunhat', 'hd_santa', 'hd_elf'] },
    { k: 'santa', en: 'a Santa hat', he: 'כובע סנטה', g: 0, slot: 'head', ids: ['hd_santa'], xmas: true },
    { k: 'antlers', en: 'reindeer antlers', he: 'קרני אייל', g: 3, slot: 'head', ids: ['hd_antlers'], xmas: true },
    { k: 'earmuffs', en: 'earmuffs', he: 'מחממי אוזניים', g: 2, slot: 'head', col: 'headColor', ids: ['hd_earmuffs'], xmas: true },
    { k: 'shirt', en: 'a shirt', he: 'חולצה', g: 1, slot: 'top', col: 'topColor', ids: ['t_tee', 't_jersey'] },
    { k: 'coat', en: 'a coat', he: 'מעיל', g: 0, slot: 'top', col: 'topColor', ids: ['t_coat', 't_santa'] },
    { k: 'sweater', en: 'a sweater', he: 'סוודר', g: 0, slot: 'top', col: 'topColor', ids: ['t_sweater', 't_xsweater', 't_hsweater'] },
    { k: 'jacket', en: 'a jacket', he: 'ז׳קט', g: 0, slot: 'top', col: 'topColor', ids: ['t_varsity', 't_denim'] },
    { k: 'dress', en: 'a dress', he: 'שמלה', g: 1, slot: 'top', col: 'topColor', ids: ['t_dress'] },
    { k: 'pants', en: 'pants', he: 'מכנסיים', g: 2, slot: 'bottom', col: 'bottomColor', ids: ['b_jeans', 'b_joggers', 'b_cargo', 'b_wide', 'b_leggings'] },
    { k: 'shorts', en: 'shorts', he: 'מכנסיים קצרים', g: 2, slot: 'bottom', col: 'bottomColor', ids: ['b_shorts'] },
    { k: 'skirt', en: 'a skirt', he: 'חצאית', g: 1, slot: 'bottom', col: 'bottomColor', ids: ['b_skirt'] },
    { k: 'shoes', en: 'shoes', he: 'נעליים', g: 3, slot: 'shoes', col: 'shoesColor', ids: ['s_sneakers', 's_hightops', 's_chunky', 's_elf'] },
    { k: 'boots', en: 'boots', he: 'מגפיים', g: 2, slot: 'shoes', col: 'shoesColor', ids: ['s_boots', 's_snowboots'] },
    { k: 'socks', en: 'socks', he: 'גרביים', g: 2, slot: 'shoes', col: 'shoesColor', ids: ['s_socks'] },
    { k: 'glasses', en: 'glasses', he: 'משקפיים', g: 2, slot: 'face', ids: ['fc_round', 'fc_heart', 'fc_sun', 'fc_sport'] },
    { k: 'nose', en: 'a red nose', he: 'אף אדום', g: 0, slot: 'face', ids: ['fc_rudolph'], xmas: true },
    { k: 'scarf', en: 'a scarf', he: 'צעיף', g: 0, slot: 'neck', col: 'neckColor', ids: ['nk_scarf', 'nk_xscarf'] },
    { k: 'bag', en: 'a bag', he: 'תיק', g: 0, slot: 'back', col: 'backColor', ids: ['bk_bag', 'bk_mini'] },
    { k: 'candy', en: 'a candy cane', he: 'מקל סוכריה', g: 0, slot: 'hand', ids: ['hn_candy'], xmas: true },
    { k: 'cocoa', en: 'hot cocoa', he: 'שוקו חם', g: 0, slot: 'hand', ids: ['hn_cocoa'], xmas: true },
    { k: 'gift', en: 'a present', he: 'מתנה', g: 1, slot: 'hand', ids: ['hn_gift'], xmas: true }
  ];
  const byK = {}; WORDS.forEach(w => { byK[w.k] = w; });
  const FIXED = { hd_santa: 'red', hd_antlers: 'brown' };   // things that always look the same colour
  const COLORS = {
    red: { hex: ['#ff4d5e'], he: ['אדום', 'אדומה', 'אדומים', 'אדומות'] },
    pink: { hex: ['#ff5fa2', '#ffb3d1'], he: ['ורוד', 'ורודה', 'ורודים', 'ורודות'] },
    orange: { hex: ['#ff8a3d'], he: ['כתום', 'כתומה', 'כתומים', 'כתומות'] },
    yellow: { hex: ['#ffd43b'], he: ['צהוב', 'צהובה', 'צהובים', 'צהובות'] },
    green: { hex: ['#2fc766', '#14c4ad', '#a8f0d8'], he: ['ירוק', 'ירוקה', 'ירוקים', 'ירוקות'] },
    blue: { hex: ['#38b6ff', '#4d7dff', '#6fa8dc'], he: ['כחול', 'כחולה', 'כחולים', 'כחולות'] },
    purple: { hex: ['#7b5cff', '#c56bff'], he: ['סגול', 'סגולה', 'סגולים', 'סגולות'] },
    white: { hex: ['#ffffff'], he: ['לבן', 'לבנה', 'לבנים', 'לבנות'] },
    brown: { hex: ['#b5835a'], he: ['חום', 'חומה', 'חומים', 'חומות'] }
  };
  const ASK_COLORS = ['red', 'green', 'blue', 'yellow', 'pink', 'purple', 'white', 'orange'];
  function colorOf(id, w, o) {
    if (FIXED[id]) return FIXED[id];
    const hex = (o[w.col] || '').toLowerCase();
    return Object.keys(COLORS).find(c => COLORS[c].hex.includes(hex)) || null;
  }
  const ownIds = w => w.ids.filter(id => I.byId[id] && I.owns(id));
  const canColor = w => !!w.col && ownIds(w).some(id => !FIXED[id]);
  function ok(p, o) {
    const w = byK[p.k], id = o[w.slot];
    return w.ids.includes(id) && (!p.c || colorOf(id, w, o) === p.c);
  }
  const enOf = p => { const w = byK[p.k]; if (!p.c) return w.en; return w.en.startsWith('a ') ? (/^[aeiou]/.test(p.c) ? 'an ' : 'a ') + p.c + ' ' + w.en.slice(2) : p.c + ' ' + w.en; };
  const heOf = p => { const w = byK[p.k]; return w.he + (p.c ? ' ' + COLORS[p.c].he[w.g] : ''); };
  const joinEn = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const joinHe = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + a[a.length - 1];

  /* An order she can always do with what she already has, that needs at least one change. */
  function makeOrder(k) {
    const o = S().outfit, n = k === 0 ? 1 : k === 1 ? 2 : 3, colP = k === 0 ? 0.85 : k === 1 ? 0.6 : 0.75;
    let pool = U.shuffle(WORDS.filter(w => ownIds(w).length));
    if (k === 2) pool = pool.filter(w => w.xmas).concat(pool.filter(w => !w.xmas));   // the last order shows off Christmas things she owns
    const out = [], slots = {};
    for (const w of pool) {
      if (out.length >= n) break;
      if (slots[w.slot]) continue;
      if (w.k === 'dress' && slots.bottom) continue;
      if (w.slot === 'bottom' && out.some(p => p.k === 'dress')) continue;
      const p = { k: w.k, c: null };
      if (canColor(w) && Math.random() < colP) p.c = U.pick(ASK_COLORS);
      if (ok(p, o) && canColor(w)) p.c = U.pick(ASK_COLORS.filter(c => c !== colorOf(o[w.slot], w, o)));
      out.push(p); slots[w.slot] = true;
    }
    if (out.every(p => ok(p, o))) {   // already dressed like that: ask for a new colour on something colourable
      const p = out.find(q => canColor(byK[q.k])); if (p) { const w = byK[p.k]; p.c = U.pick(ASK_COLORS.filter(c => c !== colorOf(o[w.slot], w, o))); }
    }
    const T = [
      ['Let\'s play dress-up! Please put on {x}.', 'בואי נשחק בהלבשה! בבקשה תלבשי {x}.'],
      ['We are going to the Christmas party! Wear {x}.', 'אנחנו הולכות למסיבת חג המולד! תלבשי {x}.'],
      ['Santa wants a photo! Can you wear {x}?', 'סנטה רוצה תמונה! את יכולה ללבוש {x}?']
    ][k];
    return { pieces: out, en: T[0].replace('{x}', joinEn(out.map(enOf))), he: T[1].replace('{x}', joinHe(out.map(heOf))), miss: 0 };
  }

  /* ---------- Elfie ---------- */
  const ELF_OUTFIT = () => Object.assign(I.defaultOutfit(), {
    skin: '#f7d2b6', hair: 'h_pigtails', hairColor: 'hc_ginger', top: 't_santa', topColor: '#2fc766', bottom: 'b_leggings', bottomColor: '#ff4d5e',
    bottomPattern: 'p_candy', bottomAccent: '#ffffff', shoes: 's_elf', shoesColor: '#2fc766', head: 'hd_elf', headColor: '#2fc766', neck: 'nk_bell', neckColor: '#ff4d5e'
  });
  const elfSay = (en, he, extra, buttons) => BB.quest.dialog({ icon: '🧝‍♀️', name: 'Elfie', en, he, extra, buttons });
  const stars = () => { const n = Math.min(STAMPS, st().stamps.length); return '⭐'.repeat(n) + '<span style="opacity:.25">' + '⭐'.repeat(STAMPS - n) + '</span>'; };
  function progress() {
    const x = st();
    return '<p class="qgift" style="margin-top:6px">🎁 משימה ' + Math.min(3, x.k + 1) + ' מתוך 3 היום · 🪙 +' + PER_ORDER + '</p>' +
      (x.prize ? '' : '<p class="muted" style="text-align:center;margin:2px 0 0;font-size:14px">' + stars() + ' · 5 ימים מלאים = 🦌 אייל צפון!</p>');
  }
  function meet() {
    if (!on()) return;
    const x = st();
    X.elf.talk = 2.2;
    if (x.k >= 3) {
      elfSay('You did all my jobs today! Thank you! Come back tomorrow for more.', 'עשית את כל המשימות שלי היום! תודה! תחזרי מחר לעוד.',
        x.prize ? '<p class="qgift">🦌 האייל שלך כבר אצלך!</p>' : '<p class="qgift">' + stars() + '</p>', [{ t: '👋 ביי', cls: 'g' }]);
      BB.say('You did all my jobs today! Thank you!');
      return;
    }
    if (!x.cur) { x.cur = makeOrder(x.k); BB.store.save(); }
    BB.say(x.cur.en);
    elfSay(x.cur.en, x.cur.he, progress(), [
      { t: '✅ אני מוכנה!', cls: 'g', fn: check },
      { t: '👗 לארון', cls: 'y', fn: dress },
      { t: 'אחר כך', cls: 'w' }
    ]);
  }
  function dress() {
    const x = st(); if (!x.cur) return;
    const note = '🧝‍♀️ <b>אלפי מבקשת:</b><div class="en" dir="ltr" style="text-align:left">' + U.esc(x.cur.en) + '</div>';
    BB.ui.wardrobe(() => setTimeout(() => { if (BB.app.view === 'town' && !BB.ui.blocking() && near()) meet(); }, 350), { cat: catFor(x.cur), note });
  }
  const WCAT = { head: 'head', top: 'top', bottom: 'bottom', shoes: 'shoes', face: 'face', neck: 'neck', back: 'back', hand: 'hand' };
  function catFor(ord) { const o = S().outfit, p = ord.pieces.find(q => !ok(q, o)) || ord.pieces[0]; return WCAT[byK[p.k].slot]; }
  const near = () => { const P = BB.town.T.player.position; return Math.hypot(P.x - ELF_POS.x, P.z - ELF_POS.z) < 4; };
  function check() {
    const x = st(), ord = x.cur; if (!ord) return;
    const o = S().outfit, res = ord.pieces.map(p => ({ p, ok: ok(p, o) }));
    const list = '<ul class="xcheck">' + res.map(r => '<li class="' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '✅' : '❌') + ' <span class="en">' + U.esc(enOf(r.p)) + '</span> <small>' + U.esc(heOf(r.p)) + '</small></li>').join('') + '</ul>';
    if (res.some(r => !r.ok)) {
      ord.miss++; BB.store.save(); BB.sfx.bad();
      const bad = res.filter(r => !r.ok).map(r => r.p);
      const en = 'Hmm, not yet! I want to see ' + joinEn(bad.map(enOf)) + '.', he = 'הממ, עוד לא! אני רוצה לראות ' + joinHe(bad.map(heOf)) + '.';
      BB.say(en);
      elfSay(en, he, list, [{ t: '👗 לארון', cls: 'y', fn: dress }, { t: 'אחר כך', cls: 'w' }]);
      return;
    }
    BB.learn.record(null, ord.miss === 0, 'reading:quests');
    x.k++; x.cur = null;
    let coins = PER_ORDER, extra = '', prize = null;
    if (x.k >= 3) {
      coins += ALL_BONUS;
      if (!x.stamps.includes(x.day)) x.stamps.push(x.day);
      extra = '<p class="qgift">⭐ כל 3 המשימות של היום! בונוס 🪙 +' + ALL_BONUS + '</p>';
      if (!x.prize && x.stamps.length >= STAMPS) { x.prize = true; prize = I.grant('pet_reindeer'); }
      else if (!x.prize) extra += '<p class="muted" style="text-align:center;margin:2px 0 0;font-size:14px">' + stars() + ' · עוד ' + (STAMPS - x.stamps.length) + ' ימים לאייל 🦌</p>';
    }
    BB.coins.add(coins); BB.store.save(); BB.ui.hud();
    BB.sfx.good(); BB.confetti(x.k >= 3 ? 120 : 60);
    X.elf.talk = 2.5; X.elf.cheer = 2.4;
    const en = U.pick(['Wow! You look great!', 'Perfect! Santa will love it!', 'So cool! Thank you!']);
    BB.say(en);
    elfSay(en, en === 'Wow! You look great!' ? 'וואו! את נראית מעולה!' : en.startsWith('Perfect') ? 'מושלם! סנטה יאהב את זה!' : 'מגניב! תודה!',
      list + '<p class="qgift">🪙 +' + coins + ' מטבעות!</p>' + extra,
      [{ t: x.k < 3 ? '🎁 למשימה הבאה' : '🎉 יש!', cls: 'g', fn: () => { if (prize) reindeer(prize); else if (x.k < 3) meet(); } }]);
    refreshMark();
  }
  function reindeer(it) {
    BB.sfx.fanfare(); BB.confetti(160);
    const m = BB.ui.modal({
      title: '🦌 פרס החג!',
      body: '<div class="reveal"><span class="big emo">🦌</span><b>Reindeer</b><span>אייל צפון — רק למי שהשלימה את כל המשימות של אלפי ב־5 ימים!</span></div>' +
        '<div class="row center" style="margin-top:14px"><button class="btn g" data-w>🐾 שיבוא איתי!</button><button class="btn l" data-n>אחר כך</button></div>'
    });
    BB.say('A reindeer! Merry Christmas!');
    U.$('[data-w]', m.bd).addEventListener('click', () => { S().outfit.pet = it.id; BB.store.save(); BB.app.refreshAvatar(); m.close(); });
    U.$('[data-n]', m.bd).addEventListener('click', () => m.close());
  }
  function refreshMark() { if (X.elf) X.elf.mk.visible = st().k < 3; }

  /* ---------- town decorations ---------- */
  function bigTree() {
    const g = new THREE.Group(); g.position.set(TREE_POS.x, 0, TREE_POS.z);
    g.add(K.mesh(G.cyl(0.35, 0.45, 1.2, 10), '#8a5a3a', 0, 0.6, 0));
    [[2.2, 2.4, 1.9], [1.75, 2.2, 3.3], [1.3, 2.0, 4.6], [0.8, 1.6, 5.8]].forEach(c => g.add(K.mesh(G.cone(c[0], c[1], 16), '#2e9e4f', 0, c[2], 0)));
    const cs = ['#ff4d5e', '#ffd43b', '#38b6ff', '#ff5fa2', '#ffffff', '#c56bff'], lights = [];
    for (let i = 0; i < 46; i++) {
      const y = 1.2 + (i / 46) * 5.2, rr = Math.max(0.3, 2.05 - (y - 1.0) * 0.36), a = i * 2.39996;
      const b = K.mesh(G.sphere(0.13, 10, 8), K.mat(cs[i % cs.length], { emissive: cs[i % cs.length] }), Math.cos(a) * rr * 0.93, y, Math.sin(a) * rr * 0.93); b.castShadow = false; g.add(b); lights.push(b);
    }
    const star = K.mesh(K.extrude(K.starShape(0.55, 0.24), 0.16), K.mat('#ffd43b', { emissive: '#d4a000' }), 0, 6.95, -0.08); g.add(star);
    [['#ff4d5e', 1.6, 1.2], ['#38b6ff', -1.7, 1.0], ['#2fc766', 0.4, 2.1], ['#ff5fa2', -0.9, 2.0], ['#ffd43b', 1.9, -0.6]].forEach(b => {
      const bx = new THREE.Group(); bx.position.set(b[1], 0, b[2]); bx.rotation.y = b[1];
      bx.add(K.mesh(G.box(0.7, 0.55, 0.7), b[0], 0, 0.28, 0)); bx.add(K.mesh(G.box(0.72, 0.57, 0.12), '#ffffff', 0, 0.28, 0)); bx.add(K.mesh(G.box(0.12, 0.57, 0.72), '#ffffff', 0, 0.28, 0));
      g.add(bx);
    });
    g.traverse(o => { o.userData.xmas = 'tree'; });
    X.tree = { g, lights, star, sparkle: 0 };
    return g;
  }
  function snowman(x, z, ry) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const sn = K.mat('#ffffff');
    g.add(K.mesh(G.sphere(0.75, 16, 12), sn, 0, 0.65, 0)); g.add(K.mesh(G.sphere(0.55, 16, 12), sn, 0, 1.65, 0)); g.add(K.mesh(G.sphere(0.4, 16, 12), sn, 0, 2.4, 0));
    const n = K.mesh(G.cone(0.08, 0.38, 8), '#ff8a3d', 0, 2.38, 0.5); n.rotation.x = Math.PI / 2; g.add(n);
    [1, -1].forEach(s => g.add(K.mesh(G.sphere(0.05, 8, 6), '#2b2220', s * 0.14, 2.52, 0.33)));
    g.add(K.mesh(G.cyl(0.3, 0.3, 0.45, 14), '#2b2220', 0, 2.88, 0)); g.add(K.mesh(G.cyl(0.45, 0.45, 0.05, 16), '#2b2220', 0, 2.67, 0));
    const sc = K.mesh(G.torus(0.36, 0.09, 8, 18), '#ff4d5e', 0, 2.05, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
    return g;
  }

  /* ---------- snow ---------- */
  function flakeTex() {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
  }
  const SN = { R: 30, H: 24 };
  function makeSnow(sc) {
    const n = U.isTouch() ? 900 : 1600, pos = new Float32Array(n * 3), sp = new Float32Array(n), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() * 2 - 1) * SN.R; pos[i * 3 + 1] = Math.random() * SN.H; pos[i * 3 + 2] = (Math.random() * 2 - 1) * SN.R; sp[i] = 1.3 + Math.random() * 1.5; ph[i] = Math.random() * 6.28; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: flakeTex(), color: '#ffffff', size: 0.6, transparent: true, opacity: 0, depthWrite: false, fog: true });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; sc.add(pts);
    X.snow = { pts, pos, sp, ph, n };
    // a thin white layer on the grass that grows while it snows and melts slowly after
    const cover = new THREE.Mesh(new THREE.CircleGeometry(35.6, 72), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    cover.rotation.x = -Math.PI / 2; cover.position.y = 0.035; cover.visible = false; cover.renderOrder = -1; sc.add(cover); X.cover = cover;   // drawn before sprites, which don't write depth
  }
  function jingle() { [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659].forEach((f, i) => { if (f) BB.sfx.tone(f, 0.16, 'triangle', 0.045, i * 0.16); }); }
  function snowTick(dt, P) {
    const free = BB.app.view === 'town';
    X.next -= dt;
    if (X.next <= 0) {
      X.want = X.want ? 0 : 1;
      X.next = X.want ? 55 + Math.random() * 35 : 100 + Math.random() * 80;
      if (X.want && free && !BB.ui.blocking()) {
        BB.toast('❄️ <span class="en">It is snowing!</span> · יורד שלג!', 2400);
        if (!X.said) { X.said = true; BB.say('It is snowing!'); jingle(); }
      }
    }
    X.k += (X.want - X.k) * Math.min(1, dt * 0.35);
    const N = X.snow, vis = X.k > 0.01;
    N.pts.visible = vis; N.pts.material.opacity = Math.min(0.95, X.k * 1.05);
    if (vis) {
      const p = N.pos, cx = P.x, cz = P.z, R = SN.R, t = X.t;
      for (let i = 0; i < N.n; i++) {
        const j = i * 3;
        p[j + 1] -= N.sp[i] * dt;
        p[j] += Math.sin(t * 0.8 + N.ph[i]) * 0.35 * dt;
        if (p[j + 1] < 0) { p[j + 1] += SN.H; p[j] = cx + (Math.random() * 2 - 1) * R; p[j + 2] = cz + (Math.random() * 2 - 1) * R; }
        if (p[j] - cx > R) p[j] -= 2 * R; else if (cx - p[j] > R) p[j] += 2 * R;
        if (p[j + 2] - cz > R) p[j + 2] -= 2 * R; else if (cz - p[j + 2] > R) p[j + 2] += 2 * R;
      }
      N.pts.geometry.attributes.position.needsUpdate = true;
    }
    X.cov = U.clamp(X.cov + (X.k > 0.5 ? dt / 45 : -dt / 140), 0, 1);
    X.cover.visible = X.cov > 0.005; X.cover.material.opacity = X.cov * 0.68;
  }

  /* ---------- more decorations ---------- */
  function wreath(s) {
    const g = new THREE.Group(); g.scale.setScalar(s || 1);
    const ring = K.mesh(G.torus(0.42, 0.15, 10, 26), '#2e9e4f'); g.add(ring);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(K.mesh(G.sphere(0.065, 8, 6), K.mat(i % 2 ? '#ffd43b' : '#ff4d5e', { emissive: i % 2 ? '#7a6000' : '#7a0010' }), Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.13)); }
    [1, -1].forEach(sd => { const b = K.mesh(G.sphere(0.12, 10, 8), '#e8323f', sd * 0.11, -0.44, 0.12); b.scale.set(1.3, 0.8, 0.5); g.add(b); });
    return g;
  }
  /* a wreath on every building door (buildings' doors face the plaza) */
  function doorWreaths() {
    BB.town.T.buildings.forEach(B => {
      const dir = B.door.clone().sub(B.g.position); dir.y = 0; const len = dir.length(); if (len < 0.1) return; dir.normalize();
      const w = wreath(0.85); w.position.copy(B.door).addScaledVector(dir, -1.5 + 0.2); w.position.y = 1.55; w.rotation.y = Math.atan2(dir.x, dir.z);
      X.group.add(w);
    });
  }
  /* big candy canes around the plaza */
  function candyCanes() {
    const cm = K.clothMat('#ffffff', 'p_candy', '#e8323f'), T = BB.town.T;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * 7.6, z = Math.cos(a) * 7.6;
      if (Math.hypot(x - TREE_POS.x, z - TREE_POS.z) < 3 || Math.hypot(x - ELF_POS.x, z - ELF_POS.z) < 2) continue;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a;
      g.add(K.mesh(G.cyl(0.1, 0.1, 1.9, 12), cm, 0, 0.95, 0));
      const hk = K.mesh(G.torus(0.3, 0.1, 10, 16, Math.PI), cm, 0.3, 1.9, 0); g.add(hk);
      const bow = K.mesh(G.sphere(0.13, 10, 8), '#2fc766', 0, 1.5, 0.1); bow.scale.set(1.5, 0.8, 0.6); g.add(bow);
      X.group.add(g); T.colliders.push({ type: 'c', x, z, r: 0.3 });
    }
  }
  /* the lamp posts on the ring road become candy-striped, with a red bow and a glowing star */
  function lampPosts() {
    const cm = K.clothMat('#ffffff', 'p_candy', '#e8323f');
    BB.town.T.colliders.filter(c => c.type === 'c' && c.r === 0.35 && Math.abs(Math.hypot(c.x, c.z) - 12.9) < 0.2).forEach(c => {
      const g = new THREE.Group(); g.position.set(c.x, 0, c.z);
      g.add(K.mesh(G.cyl(0.14, 0.14, 2.9, 12), cm, 0, 1.55, 0));
      const bow = K.mesh(G.sphere(0.16, 10, 8), '#e8323f', 0, 2.95, 0.12); bow.scale.set(1.6, 0.8, 0.6); g.add(bow);
      const st = K.mesh(K.extrude(K.starShape(0.22, 0.1), 0.06), K.mat('#ffd43b', { emissive: '#c09000' }), 0, 3.95, -0.03); g.add(st);
      X.group.add(g); X.lampStars.push(st);
    });
  }
  /* Santa's sleigh flies in a big circle over the town */
  function sleigh() {
    const g = new THREE.Group(), red = K.mat('#e8323f'), gold = K.mat('#ffcc33', { emissive: '#7a5200' });
    const body = K.mesh(G.box(1.4, 0.7, 2.4), red, 0, 0.75, 0); g.add(body);
    g.add(K.mesh(G.box(1.42, 0.5, 0.5), red, 0, 1.25, -1.0));
    const nose = K.mesh(G.cyl(0.35, 0.35, 1.4, 14, false), red, 0, 0.9, 1.2); nose.rotation.z = Math.PI / 2; g.add(nose);
    [1, -1].forEach(sd => { g.add(K.mesh(G.box(0.08, 0.08, 3.0), gold, sd * 0.6, 0.05, 0.2)); const tip = K.mesh(G.torus(0.3, 0.05, 6, 12, Math.PI), gold, sd * 0.6, 0.35, 1.7); tip.rotation.y = Math.PI / 2; g.add(tip); });
    // Santa
    g.add(K.mesh(G.sphere(0.5, 14, 12), red, 0, 1.6, -0.35));
    g.add(K.mesh(G.sphere(0.32, 14, 12), '#f7d2b6', 0, 2.25, -0.35));
    const beard = K.mesh(G.sphere(0.3, 12, 10), '#ffffff', 0, 2.08, -0.17); beard.scale.set(1, 1, 0.6); g.add(beard);
    g.add(K.mesh(G.cone(0.3, 0.55, 12), red, 0, 2.7, -0.35)); g.add(K.mesh(G.sphere(0.09, 8, 6), '#ffffff', 0, 2.98, -0.35));
    g.add(K.mesh(G.torus(0.3, 0.07, 8, 16), '#ffffff', 0, 2.47, -0.35)).rotation.x = Math.PI / 2;
    // presents in the back
    [['#2fc766', -0.3], ['#38b6ff', 0.3]].forEach(b => g.add(K.mesh(G.box(0.45, 0.45, 0.45), b[0], b[1], 1.3, -0.9)));
    // two reindeer in front, one with the red nose
    [[0, 3.4], [0, 5.0]].forEach((q, i) => { const d = BB.avatar.buildPet('pet_reindeer'); d.scale.setScalar(1.5); d.position.set(q[0], 0, q[1]); g.add(d); X.deer.push(d); if (i) d.userData.lead = true; });
    [1, -1].forEach(sd => { const rope = K.mesh(G.cyl(0.02, 0.02, 3.6, 4), '#8a5a3a', sd * 0.3, 0.9, 3.1); rope.rotation.x = Math.PI / 2; g.add(rope); });
    g.traverse(o => { o.castShadow = false; });
    X.group.add(g); X.sleigh = g;
  }

  /* Every minute or so Santa's sleigh crosses the sky in the background. It is placed by screen position
     (upper part of the view, far behind her), so it looks the same at any zoom or camera turn. */
  const _v = new THREE.Vector3(), _r = new THREE.Vector3();
  function flyBy(dt) {
    const F = X.fly = X.fly || { wait: 12, k: -1, dir: 1 };
    const S0 = X.sleigh, cam = BB.town.camera;
    if (F.k < 0) {
      S0.visible = false; F.wait -= dt;
      if (F.wait <= 0 && BB.app.view === 'town') {
        F.k = 0; F.dir = -F.dir;
        if (!BB.ui.blocking()) { BB.say('Ho ho ho! Merry Christmas!'); BB.toast('🎅 <span class="en">Ho ho ho!</span> סנטה עף מעל העיר!', 2400); jingle(); }
      }
      return;
    }
    F.k += dt / 13;
    if (F.k >= 1) { F.k = -1; F.wait = 45 + Math.random() * 40; S0.visible = false; return; }
    const sx = F.dir * (-1.5 + F.k * 3);
    _v.set(sx, 0.5 + Math.sin(F.k * Math.PI * 3) * 0.06, 0.5).unproject(cam).sub(cam.position).normalize();
    S0.position.copy(cam.position).addScaledVector(_v, 30);
    _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(F.dir); _r.y = 0;
    S0.rotation.set(0, Math.atan2(_r.x, _r.z), 0);
    S0.visible = true;
    X.deer.forEach((d, i) => { d.userData.update(dt, 1); d.position.y = Math.sin(X.t * 4 + i) * 0.25; });
  }

  /* ---------- lifecycle (called by town.js) ---------- */
  function spawn() {
    X.group = null; X.elf = null; X.tree = null; X.snow = null; X.cover = null; X.cool = false; X.sleigh = null; X.fly = null; X.deer = []; X.lampStars = [];
    if (!on()) return;
    const T = BB.town.T, sc = T.scene;
    X.group = new THREE.Group(); sc.add(X.group);
    X.group.add(bigTree()); T.colliders.push({ type: 'c', x: TREE_POS.x, z: TREE_POS.z, r: 2.2 });
    const r = U.rng('snowmen' + U.dayKey());
    for (let i = 0; i < 3; i++) { const sp = BB.town.freeSpot(r, 14, 30); X.group.add(snowman(sp.x, sp.z, Math.atan2(-sp.x, -sp.z))); T.colliders.push({ type: 'c', x: sp.x, z: sp.z, r: 0.9 }); }
    doorWreaths(); candyCanes(); lampPosts(); sleigh();
    // Elfie
    const g = new THREE.Group(); g.position.set(ELF_POS.x, 0, ELF_POS.z);
    const av = BB.avatar.build(ELF_OUTFIT()); g.add(av.root);
    const tag = K.labelSprite([{ t: 'Elfie', s: 0.8 }], { bg: '#ffffff', border: '#2fc766', scale: 0.85 }); tag.position.y = 3.45; g.add(tag);
    const mk = K.labelSprite([{ t: '🎁', s: 1 }], { bg: '#ffd43b', border: '#e8323f', scale: 0.85 }); mk.position.y = 4.4; g.add(mk);
    g.traverse(o => { o.userData.xmas = 'elf'; });
    X.group.add(g); T.colliders.push({ type: 'c', x: ELF_POS.x, z: ELF_POS.z, r: 0.5 });
    X.elf = { g, av, mk, talk: 0, cheer: 0 };
    refreshMark();
    makeSnow(sc);
    X.t = 0; X.k = 0; X.want = 0; X.next = 4; X.cov = 0;
  }
  /* a bug in the decorations must never stop the game: on an error the Christmas extras switch themselves off */
  function tick(dt, P) {
    if (!X.group) return;
    try { step(dt, P); } catch (e) { console.error('xmas off:', e); X.group.visible = false; if (X.snow) X.snow.pts.visible = false; X.group = null; X.snow = null; }
  }
  function step(dt, P) {
    X.t += dt; const t = X.t;
    const Tr = X.tree;
    if (Tr) {
      Tr.star.rotation.y = Math.sin(t * 0.8) * 0.5;
      const fast = Tr.sparkle > 0; if (fast) Tr.sparkle -= dt;
      Tr.lights.forEach((b, i) => { b.visible = ((t * (fast ? 7 : 1.6) + i * 0.618) % 2) > (fast ? 0.6 : 0.3); });
    }
    const E = X.elf;
    if (E) {
      const d = Math.hypot(P.x - ELF_POS.x, P.z - ELF_POS.z);
      if (E.cheer > 0) { E.cheer -= dt; E.av.update(dt, { emote: 'em_cheer', emoteT: 2.4 - E.cheer }); }
      else if (E.talk > 0) { E.talk -= dt; E.av.update(dt, { emote: 'em_wave', emoteT: 2.2 - E.talk }); }
      else E.av.update(dt, { speed: 0 });
      E.g.rotation.y = d < 9 ? Math.atan2(P.x - ELF_POS.x, P.z - ELF_POS.z) : Math.atan2(-ELF_POS.x, 6 - ELF_POS.z);
      E.mk.position.y = 4.4 + Math.sin(t * 3) * 0.15;
      if (d > 3.4) X.cool = false;
      if (BB.app.view === 'town' && !BB.ui.blocking() && d < 2.2 && !X.cool) { X.cool = true; meet(); }
    }
    if (X.sleigh) flyBy(dt);
    X.lampStars.forEach((st, i) => { st.rotation.y = t * 1.2 + i; });
    if (X.snow) snowTick(dt, P);
  }
  /* a tap on Elfie walks to her (talking starts when she arrives); a tap on the tree makes it sparkle */
  function tapped(what) {
    if (what === 'tree') {
      if (X.tree) X.tree.sparkle = 3;
      BB.sfx.gift(); BB.say('Merry Christmas!'); BB.toast('🎄 <span class="en">Merry Christmas!</span> · חג מולד שמח!', 2000);
      return;
    }
    const P = BB.town.T.player.position, d = Math.hypot(P.x - ELF_POS.x, P.z - ELF_POS.z);
    if (d < 3) { X.cool = true; meet(); return; }
    X.cool = false; BB.town.walkTo(ELF_POS.x - 0.2, ELF_POS.z + 1.6, null); BB.sfx.click();
  }

  /* first visit in the season: what's new */
  function boot() {
    if (!on()) return;
    const year = new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear();
    const wait = () => {
      if (!S().created || BB.ui.blocking() || BB.app.view !== 'town' || (BB.visit && BB.visit.active)) { setTimeout(wait, 1200); return; }
      const x = st(); if (x.intro === year) return;
      x.intro = year; BB.store.save();
      BB.sfx.fanfare(); BB.confetti(90); jingle();
      const hanu = BB.hanuka && BB.hanuka.on();   // the town celebrates both holidays: one welcome for both
      const m = BB.ui.modal({
        title: hanu ? '🕎🎄 חגים בגליז!' : '🎄 מהדורת חג המולד!',
        body: '<div class="xintro">' + (hanu ? '<p>בגליז גרים ילדים מכל מיני דתות, ובחורף חוגגים כאן גם <b>חנוכה</b> וגם <b>חג המולד</b>!</p>' : '') +
          '<p>❄️ <b>שלג!</b> מדי פעם יורד שלג בעיר ומכסה את הדשא.</p>' +
          (hanu ? '<p>🕎 <b>נועה</b> מחכה ליד החנוכייה הגדולה: 3 משימות חיפוש ביום, באנגלית — סביבונים, נרות וסופגניות בצבעים ובמספרים. החנוכייה דולקת לפי הלילה האמיתי של חנוכה!</p>' : '') +
          '<p>🧝‍♀️ <b>אלפי הגמדה</b> מחכה ליד העץ הגדול: 3 משימות הלבשה ביום, באנגלית. מתלבשים בארון וחוזרים אליה.</p>' +
          '<p>🎁 משלימים את כל המשימות ב־5 ימים ומקבלים פרס שאי אפשר לקנות: ' + (hanu ? '<b>סביבון זהב</b> מנועה, ' : '') + '<b>אייל צפון</b> מאלפי!</p>' +
          '<p>🛍️ <b>אוספי חג בחנות</b>: ' + (hanu ? 'כתר חנוכייה, סביבון, סופגנייה, ' : '') + 'כובע סנטה, קרני אייל, עץ אשוח ועוד. נמכר רק עד 6 בינואר.</p></div>' +
          '<div class="row center" style="margin-top:12px">' + (hanu ? '<button class="btn b" data-noa>🕎 לנועה!</button>' : '') + '<button class="btn g" data-go>🧝‍♀️ לאלפי!</button><button class="btn y" data-shop>🛍️ לחנות</button></div>'
      });
      BB.say(hanu ? 'Happy Hanukkah and Merry Christmas!' : 'Merry Christmas!');
      if (hanu) U.$('[data-noa]', m.bd).addEventListener('click', () => { m.close(); BB.hanuka.tapped('noa'); });
      U.$('[data-go]', m.bd).addEventListener('click', () => { m.close(); tapped('elf'); });
      U.$('[data-shop]', m.bd).addEventListener('click', () => { m.close(); BB.shop.open(hanu ? 'hanukkah' : 'xmas'); });
    };
    setTimeout(wait, 1500);
  }

  return { on, spawn, tick, tapped, boot, meet, makeOrder, ok, enOf, heOf, X, WORDS, get group() { return X.group; } };
})();
