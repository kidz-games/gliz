'use strict';
/* Hanukkah edition (same season as Christmas: 1 December – 6 January). The town celebrates both holidays.
   - A big menorah in the plaza: the candles that are lit match the real Hanukkah night (items.hanukkahNight).
   - Giant spinning dreidels around town and a donut stand.
   - Noa gives 3 search missions a day, in English: "Find the blue dreidel!", "Find the red candle!",
     "Find the plate with five donuts!" Four choices appear around town; walking to the right one solves it.
     Colours and numbers practice. All 3 on 5 different days → a golden dreidel (never sold).
   - The Hanukkah collection in the shop (items.js, season: 'hanukkah'). */
BB.hanuka = (function () {
  const U = BB.util, K = BB.kit, G = K.G, I = BB.items;
  const S = () => BB.S();
  const H = { group: null, finds: null, noa: null, menorah: null, dreidels: [], t: 0, cool: false };
  const on = () => I.seasonOn.hanukkah();
  const STAMPS = 5, PER_ORDER = 25, ALL_BONUS = 40;
  const MENORAH_POS = { x: -4.7, z: -3.1 }, NOA_POS = { x: -3.5, z: -0.9 }, STAND_POS = { x: -5.6, z: 0.6 };

  function st() {
    const s = S(); s.hanukkah = s.hanukkah || { stamps: [], prize: false };
    const x = s.hanukkah, d = U.dayKey();
    if (x.day !== d) { x.day = d; x.k = 0; x.cur = null; }
    return x;
  }

  /* ---------- the missions ---------- */
  const COLORS = {
    blue: ['#2f6fdf', 'כחול'], red: ['#e8323f', 'אדום'], green: ['#2fc766', 'ירוק'], yellow: ['#ffd43b', 'צהוב'],
    purple: ['#7b5cff', 'סגול'], orange: ['#ff8a3d', 'כתום'], pink: ['#ff5fa2', 'ורוד'], white: ['#ffffff', 'לבן']
  };
  const NUM = { 2: ['two', 'שתי'], 3: ['three', 'שלוש'], 4: ['four', 'ארבע'], 5: ['five', 'חמש'], 6: ['six', 'שש'], 7: ['seven', 'שבע'], 8: ['eight', 'שמונה'], 9: ['nine', 'תשע'] };
  // order k: 0 dreidel (colour) · 1 candle (colour) · 2 donuts (number)
  function makeOrder(k) {
    const seed = Math.floor(Math.random() * 1e9);
    if (k === 2) { const ns = U.shuffle(Object.keys(NUM).map(Number)).slice(0, 4); return { type: 'donuts', opts: ns, target: ns[0], seed, miss: 0 }; }
    const cs = U.shuffle(Object.keys(COLORS)).slice(0, 4);
    return { type: k === 0 ? 'dreidel' : 'candle', opts: cs, target: cs[0], seed, miss: 0 };
  }
  function words(o) {
    if (o.type === 'donuts') return { en: 'Can you find the plate with ' + NUM[o.target][0] + ' donuts?', he: 'את יכולה למצוא את הצלחת עם ' + NUM[o.target][1] + ' סופגניות?', short: 'the plate with ' + NUM[o.target][0] + ' donuts' };
    const th = o.type === 'dreidel' ? ['dreidel', 'סביבון'] : ['candle', 'נר'];
    return { en: 'Can you find the ' + o.target + ' ' + th[0] + '?', he: 'את יכולה למצוא את ה' + th[1] + ' ה' + COLORS[o.target][1] + '?', short: 'the ' + o.target + ' ' + th[0] };
  }
  function wrongLine(o, v) {
    if (o.type === 'donuts') return { en: 'This plate has ' + NUM[v][0] + ' donuts. Find ' + NUM[o.target][0] + '!', he: 'בצלחת הזאת יש ' + NUM[v][1] + ' סופגניות. חפשי ' + NUM[o.target][1] + '!' };
    const th = o.type === 'dreidel' ? ['dreidel', 'סביבון'] : ['candle', 'נר'];
    return { en: 'This is the ' + v + ' ' + th[0] + '. Find the ' + o.target + ' one!', he: 'זה ה' + th[1] + ' ה' + COLORS[v][1] + '. חפשי את ה' + COLORS[o.target][1] + '!' };
  }

  /* the 4 things to choose from, placed around town (same places after a reload: they come from the order's seed) */
  function thing(o, v) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    if (o.type === 'dreidel') {
      const m = K.mat(COLORS[v][0]); inner.position.y = 0.75;
      inner.add(K.mesh(G.box(0.6, 0.6, 0.6), m, 0, 0.25, 0));
      const tip = K.mesh(G.cone(0.43, 0.45, 4), m, 0, -0.27, 0); tip.rotation.set(Math.PI, Math.PI / 4, 0); inner.add(tip);
      inner.add(K.mesh(G.cyl(0.07, 0.07, 0.35, 8), '#ffcc33', 0, 0.72, 0));
      [0, 1, 2, 3].forEach(i => { const f = K.mesh(G.box(0.3, 0.3, 0.02), '#ffffff', Math.sin(i * Math.PI / 2) * 0.31, 0.25, Math.cos(i * Math.PI / 2) * 0.31); f.rotation.y = i * Math.PI / 2; inner.add(f); });
    } else if (o.type === 'candle') {
      g.add(K.mesh(G.cyl(0.4, 0.45, 0.18, 16), '#ffcc33', 0, 0.09, 0));
      g.add(K.mesh(G.cyl(0.18, 0.18, 1.4, 14), COLORS[v][0], 0, 0.88, 0));
      const fl = K.mesh(G.cone(0.14, 0.38, 10), K.mat('#ffb020', { emissive: '#ff7a00' }), 0, 1.8, 0); g.add(fl); g.userData.flame = fl;
    } else {
      g.add(K.mesh(G.cyl(0.75, 0.62, 0.08, 24), '#ffffff', 0, 0.3, 0));
      g.add(K.mesh(G.cyl(0.12, 0.2, 0.28, 10), '#e0e4ee', 0, 0.13, 0));
      for (let i = 0; i < v; i++) {
        const a = i / v * Math.PI * 2, r = v > 1 ? 0.42 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r;
        const d = K.mesh(G.sphere(0.2, 12, 8), '#d99a4e', x, 0.45, z); d.scale.y = 0.65; g.add(d);
        const pw = K.mesh(new THREE.SphereGeometry(0.202, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.3), '#ffffff', x, 0.45, z); pw.scale.y = 0.65; g.add(pw);
        g.add(K.mesh(G.sphere(0.05, 6, 6), '#d6243a', x, 0.58, z));
      }
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.1, 28), new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: 0.75, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
    g.userData.inner = inner;
    return g;
  }
  function clearFinds() { if (H.finds) { H.finds.g.parent && H.finds.g.parent.remove(H.finds.g); K.disposeTree(H.finds.g); } H.finds = null; }
  function spawnFinds() {
    clearFinds();
    const o = st().cur; if (!o || !H.group) return;
    const r = U.rng('hanu' + o.seed), gg = new THREE.Group(), list = [];
    const T = BB.town.T, P = T.player.position;
    // keep away from people who talk when you come close (quest givers, townsfolk, Noa, Elfie), or their dialog opens instead
    const people = (BB.quest.spots ? BB.quest.spots() : []).concat(BB.adv ? BB.adv.givers.concat(BB.adv._A.objs) : [], T.npcs.map(n => n.g.position), [NOA_POS, { x: 2.7, z: -3.4 }]);
    const bad = p => list.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 5) || people.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 4);
    U.shuffle(o.opts.slice(), r).forEach(v => {
      let p = BB.town.freeSpot(r, 9, 21);
      for (let k = 0; k < 25 && bad(p); k++) p = BB.town.freeSpot(r, 9, 21);
      const g = thing(o, v); g.position.set(p.x, 0, p.z); gg.add(g);
      list.push({ v, g, x: p.x, z: p.z, cool: Math.hypot(P.x - p.x, P.z - p.z) < 3 });
    });
    BB.town.T.scene.add(gg); H.finds = { g: gg, list };
  }

  /* ---------- Noa ---------- */
  const NOA_OUTFIT = () => Object.assign(I.defaultOutfit(), {
    skin: '#e8b48f', hair: 'h_curly', hairColor: 'hc_black', top: 't_hsweater', topColor: '#2f6fdf', bottom: 'b_skirt', bottomColor: '#ffffff',
    shoes: 's_boots', shoesColor: '#2f6fdf', neck: 'nk_magen', hand: 'hn_donut'
  });
  const noaSay = (en, he, extra, buttons) => BB.quest.dialog({ icon: '🕎', name: 'Noa', en, he, extra, buttons });
  const stars = () => { const n = Math.min(STAMPS, st().stamps.length); return '⭐'.repeat(n) + '<span style="opacity:.25">' + '⭐'.repeat(STAMPS - n) + '</span>'; };
  function progress() {
    const x = st();
    return '<p class="qgift" style="margin-top:6px">🔍 משימה ' + Math.min(3, x.k + 1) + ' מתוך 3 היום · 🪙 +' + PER_ORDER + '</p>' +
      (x.prize ? '' : '<p class="muted" style="text-align:center;margin:2px 0 0;font-size:14px">' + stars() + ' · 5 ימים מלאים = ✨ סביבון זהב!</p>');
  }
  function nightLine() {
    const n = I.hanukkahNight();
    if (n === 0) return ['Hanukkah is coming soon!', 'חנוכה מגיע בקרוב!'];
    return ['Tonight we light ' + (n === 1 ? 'one candle' : NUM[n] ? NUM[n][0] + ' candles' : n + ' candles') + '. Happy Hanukkah!', 'הלילה מדליקים ' + (n === 1 ? 'נר אחד' : (NUM[n] ? NUM[n][1] : n) + ' נרות') + '. חג חנוכה שמח!'];
  }
  function meet() {
    if (!on() || !H.noa) return;
    const x = st();
    H.noa.talk = 2.2;
    if (x.k >= 3) {
      const L = nightLine();
      noaSay('You found everything today! Thank you! ' + L[0], 'מצאת הכול היום! תודה! ' + L[1], x.prize ? '<p class="qgift">✨ סביבון הזהב שלך כבר אצלך!</p>' : '<p class="qgift">' + stars() + '</p>', [{ t: '👋 ביי', cls: 'g' }]);
      BB.say('You found everything today! Thank you!');
      return;
    }
    const fresh = !x.cur;
    if (fresh) { x.cur = makeOrder(x.k); BB.store.save(); spawnFinds(); }
    const W = words(x.cur);
    BB.say(W.en);
    noaSay(W.en, W.he, progress() + '<p class="muted" style="text-align:center;margin:4px 0 0;font-size:14px">🔵 ' + (fresh ? 'הופיעו בעיר 4 דברים עם עיגול כחול. ' : '') + 'לכי לנכון!</p>',
      [{ t: '🔍 יאללה!', cls: 'g' }, { t: 'אחר כך', cls: 'w' }]);
  }
  function choose(f) {
    const x = st(), o = x.cur; if (!o) return;
    if (f.v !== o.target) {
      o.miss++; BB.store.save(); BB.sfx.bad();
      const L = wrongLine(o, f.v); BB.say(L.en);
      BB.toast('🕎 <b>Noa:</b> <span class="en">' + U.esc(L.en) + '</span><br><span style="opacity:.8">' + U.esc(L.he) + '</span>', 3600);
      return;
    }
    BB.learn.record(null, o.miss === 0, 'reading:quests');
    clearFinds();
    x.k++; x.cur = null;
    let coins = PER_ORDER, extra = '', prize = null;
    if (x.k >= 3) {
      coins += ALL_BONUS;
      if (!x.stamps.includes(x.day)) x.stamps.push(x.day);
      extra = '<p class="qgift">⭐ כל 3 המשימות של היום! בונוס 🪙 +' + ALL_BONUS + '</p>';
      if (!x.prize && x.stamps.length >= STAMPS) { x.prize = true; prize = I.grant('hn_golddreidel'); }
      else if (!x.prize) extra += '<p class="muted" style="text-align:center;margin:2px 0 0;font-size:14px">' + stars() + ' · עוד ' + (STAMPS - x.stamps.length) + ' ימים לסביבון הזהב ✨</p>';
    }
    BB.coins.add(coins); BB.store.save(); BB.ui.hud();
    BB.sfx.good(); BB.confetti(x.k >= 3 ? 120 : 60);
    const en = 'You found ' + words(o).short + '! Great job!';
    BB.say(en);
    noaSay(en, 'מצאת! כל הכבוד!', '<p class="qgift">🪙 +' + coins + ' מטבעות!</p>' + extra,
      [{ t: x.k < 3 ? '🕎 לנועה למשימה הבאה' : '🎉 יש!', cls: 'g', fn: () => { if (prize) goldPrize(prize); else if (x.k < 3) tapped('noa'); } }]);
    refreshMark();
  }
  function goldPrize(it) {
    BB.sfx.fanfare(); BB.confetti(160);
    const m = BB.ui.modal({
      title: '✨ פרס החנוכה!',
      body: '<div class="reveal"><span class="big emo">✨</span><b>Golden dreidel</b><span>סביבון זהב שמסתובב ביד — רק למי שהשלימה את כל המשימות של נועה ב־5 ימים!</span></div>' +
        '<div class="row center" style="margin-top:14px"><button class="btn g" data-w>✋ לשים ביד!</button><button class="btn l" data-n>אחר כך</button></div>'
    });
    BB.say('A golden dreidel! Happy Hanukkah!');
    U.$('[data-w]', m.bd).addEventListener('click', () => { S().outfit.hand = it.id; BB.store.save(); BB.app.refreshAvatar(); m.close(); });
    U.$('[data-n]', m.bd).addEventListener('click', () => m.close());
  }
  function refreshMark() { if (H.noa) H.noa.mk.visible = st().k < 3; }

  /* ---------- decorations ---------- */
  function bigMenorah() {
    const g = new THREE.Group(); g.position.set(MENORAH_POS.x, 0, MENORAH_POS.z); g.rotation.y = Math.atan2(-MENORAH_POS.x, -MENORAH_POS.z);
    const gold = K.mat('#ffcc33', { emissive: '#5a3c00' }), flames = [];
    g.add(K.mesh(G.cyl(0.9, 1.1, 0.35, 20), gold, 0, 0.18, 0));
    g.add(K.mesh(G.cyl(0.14, 0.18, 2.6, 12), gold, 0, 1.6, 0));
    for (let k = 1; k <= 4; k++) {   // the branches: half-circles, outer ones bigger
      const r = k * 0.42, arc = K.mesh(G.torus(r, 0.07, 8, 28, Math.PI), gold, 0, 2.9, 0); arc.rotation.z = Math.PI; g.add(arc);
    }
    const lit = I.hanukkahNight();
    for (let i = 0; i < 9; i++) {
      const mid = i === 4, x = (i - 4) * 0.42, y = mid ? 3.35 : 2.92;
      if (mid) g.add(K.mesh(G.cyl(0.07, 0.07, 0.45, 8), gold, 0, 3.12, 0));
      g.add(K.mesh(G.cyl(0.12, 0.1, 0.14, 10), gold, x, y, 0));
      g.add(K.mesh(G.cyl(0.06, 0.06, 0.45, 8), mid ? '#ffffff' : '#4d7dff', x, y + 0.29, 0));
      const k = i > 4 ? i - 1 : i;
      if (mid || k >= 8 - lit) { const f = K.mesh(G.cone(0.09, 0.26, 10), K.mat('#ffb020', { emissive: '#ff7a00' }), x, y + 0.66, 0); f.castShadow = false; g.add(f); flames.push(f); }
    }
    g.traverse(o => { o.userData.hanuka = 'menorah'; });
    H.menorah = { g, flames, lit };
    return g;
  }
  function bigDreidel(x, z, c) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const p = new THREE.Group(); p.position.y = 1.25; g.add(p);
    const m = K.mat(c);
    p.add(K.mesh(G.box(1.2, 1.2, 1.2), m, 0, 0.45, 0));
    const tip = K.mesh(G.cone(0.85, 0.9, 4), m, 0, -0.6, 0); tip.rotation.set(Math.PI, Math.PI / 4, 0); p.add(tip);
    p.add(K.mesh(G.cyl(0.13, 0.13, 0.7, 10), '#ffcc33', 0, 1.4, 0));
    [0, 1, 2, 3].forEach(i => { const f = K.mesh(G.box(0.7, 0.7, 0.03), '#ffffff', Math.sin(i * Math.PI / 2) * 0.61, 0.45, Math.cos(i * Math.PI / 2) * 0.61); f.rotation.y = i * Math.PI / 2; p.add(f); });
    H.dreidels.push(p);
    return g;
  }
  function donutStand() {
    const g = new THREE.Group(); g.position.set(STAND_POS.x, 0, STAND_POS.z); g.rotation.y = Math.atan2(-STAND_POS.x, -STAND_POS.z);
    g.add(K.mesh(G.box(2.2, 1.0, 1.0), '#2f6fdf', 0, 0.5, 0));
    g.add(K.mesh(G.box(2.3, 0.08, 1.1), '#ffffff', 0, 1.04, 0));
    [1, -1].forEach(s => g.add(K.mesh(G.cyl(0.05, 0.05, 1.5, 6), '#ffffff', s * 1.05, 1.8, -0.4)));
    const roof = K.mesh(G.box(2.5, 0.12, 1.3), K.clothMat('#ffffff', 'p_stripes', '#2f6fdf'), 0, 2.6, -0.1); roof.rotation.x = 0.25; g.add(roof);
    for (let i = 0; i < 7; i++) { const x = -0.8 + i * 0.27, d = K.mesh(G.sphere(0.13, 10, 8), '#d99a4e', x, 1.18, 0.1 + (i % 2) * 0.12); d.scale.y = 0.65; g.add(d); g.add(K.mesh(G.sphere(0.035, 6, 6), '#d6243a', x, 1.26, 0.1 + (i % 2) * 0.12)); }
    const sign = K.labelSprite([{ t: '🍩 Donuts', s: 0.8 }, { t: 'סופגניות', s: 0.6, rtl: true, c: '#2f6fdf' }], { border: '#2f6fdf', scale: 0.75 }); sign.position.y = 3.3; g.add(sign);
    g.traverse(o => { o.userData.hanuka = 'stand'; });
    return g;
  }

  /* ---------- lifecycle (called by town.js) ---------- */
  function spawn() {
    H.group = null; H.noa = null; H.menorah = null; H.dreidels = []; H.cool = false; H.finds = null;
    if (!on()) return;
    const T = BB.town.T, sc = T.scene;
    H.group = new THREE.Group(); sc.add(H.group);
    H.group.add(bigMenorah()); T.colliders.push({ type: 'c', x: MENORAH_POS.x, z: MENORAH_POS.z, r: 1.3 });
    H.group.add(donutStand()); T.colliders.push({ type: 'c', x: STAND_POS.x, z: STAND_POS.z, r: 1.2 });
    const r = U.rng('dreidels' + U.dayKey());
    ['#2f6fdf', '#7b5cff', '#2fc766'].forEach(c => { const p = BB.town.freeSpot(r, 14, 30); H.group.add(bigDreidel(p.x, p.z, c)); T.colliders.push({ type: 'c', x: p.x, z: p.z, r: 1.0 }); });
    const g = new THREE.Group(); g.position.set(NOA_POS.x, 0, NOA_POS.z);
    const av = BB.avatar.build(NOA_OUTFIT()); g.add(av.root);
    const tag = K.labelSprite([{ t: 'Noa', s: 0.8 }], { bg: '#ffffff', border: '#2f6fdf', scale: 0.85 }); tag.position.y = 3.25; g.add(tag);
    const mk = K.labelSprite([{ t: '🕎', s: 1 }], { bg: '#ffffff', border: '#2f6fdf', scale: 0.85 }); mk.position.y = 4.2; g.add(mk);
    g.traverse(o => { o.userData.hanuka = 'noa'; });
    H.group.add(g); T.colliders.push({ type: 'c', x: NOA_POS.x, z: NOA_POS.z, r: 0.5 });
    H.noa = { g, av, mk, talk: 0 };
    refreshMark();
    if (st().cur) spawnFinds();
    H.t = 0;
  }
  function tick(dt, P) {
    if (!H.group) return;
    try { step(dt, P); } catch (e) { console.error('hanukkah off:', e); H.group.visible = false; H.group = null; clearFinds(); }
  }
  function step(dt, P) {
    H.t += dt; const t = H.t;
    if (H.menorah) H.menorah.flames.forEach((f, i) => { f.scale.set(1, 0.85 + Math.abs(Math.sin(t * 8 + i * 1.9)) * 0.35, 1); });
    H.dreidels.forEach((p, i) => { p.rotation.y = t * (1.2 + i * 0.3); p.rotation.z = Math.sin(t * 2.2 + i) * 0.08; });
    const N = H.noa;
    if (N) {
      const d = Math.hypot(P.x - NOA_POS.x, P.z - NOA_POS.z);
      if (N.talk > 0) { N.talk -= dt; N.av.update(dt, { emote: 'em_wave', emoteT: 2.2 - N.talk }); } else N.av.update(dt, { speed: 0 });
      N.g.rotation.y = d < 9 ? Math.atan2(P.x - NOA_POS.x, P.z - NOA_POS.z) : Math.atan2(-NOA_POS.x, 6 - NOA_POS.z);
      N.mk.position.y = 4.2 + Math.sin(t * 3 + 1) * 0.15;
      if (d > 3.4) H.cool = false;
      if (BB.app.view === 'town' && !BB.ui.blocking() && d < 2.2 && !H.cool) { H.cool = true; meet(); return; }
    }
    if (H.finds) {
      const free = BB.app.view === 'town' && !BB.ui.blocking();
      for (const f of H.finds.list) {
        const inner = f.g.userData.inner; if (inner) inner.rotation.y = t * 1.5;
        if (f.g.userData.flame) f.g.userData.flame.scale.y = 0.85 + Math.abs(Math.sin(t * 8 + f.x)) * 0.35;
        const d = Math.hypot(P.x - f.x, P.z - f.z);
        if (d > 2.6) f.cool = false;
        if (free && d < 1.5 && !f.cool) { f.cool = true; choose(f); return; }
      }
    }
  }
  function tapped(what) {
    if (what === 'menorah') {
      const L = nightLine(); BB.sfx.gift(); BB.say(L[0]);
      BB.toast('🕎 <span class="en">' + U.esc(L[0]) + '</span><br>' + U.esc(L[1]), 3000);
      return;
    }
    if (what === 'stand') { BB.sfx.pop(); BB.say('Yummy donuts!'); BB.toast('🍩 <span class="en">Yummy donuts!</span> · סופגניות טעימות!', 2000); return; }
    const P = BB.town.T.player.position, d = Math.hypot(P.x - NOA_POS.x, P.z - NOA_POS.z);
    if (d < 3) { H.cool = true; meet(); return; }
    H.cool = false; BB.town.walkTo(NOA_POS.x + 0.6, NOA_POS.z + 1.5, null); BB.sfx.click();
  }

  return { on, spawn, tick, tapped, meet, makeOrder, words, H, get group() { return H.group; }, get findGroup() { return H.finds ? H.finds.g : null; } };
})();
