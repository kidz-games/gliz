'use strict';
/* Quests that happen in the 3D world instead of a quiz screen:
   - a 90s-adventure style dialog box (portrait, typed text, 🔊 and 🇮🇱 help)
   - shared quest results (stars, daily mission, coins)
   - post-office errands in the town: read a letter in English, find the thing, bring it to the right person.
   The words and sentences come from the world pack (world.errands), so other worlds can reuse the engine. */
BB.quest = (function () {
  const U = BB.util, K = BB.kit, G = K.G;
  const V3 = THREE.Vector3;
  const S = () => BB.S();
  const W = () => BB.app.world;
  const Q = { group: null, objs: [], beacon: null, beaconT: 0, t: 0 };

  /* ---------- dialog box ---------- */
  /* o: { icon, name, en, he, onHelp(), extra (html), buttons: [{ t, cls, fn, keep }], onOpen(api) } */
  function dialog(o) {
    const el = U.el('div', 'qdlg-wrap');
    el.innerHTML = '<div class="qdlg" role="dialog" aria-modal="true"><div class="qp"><span class="emo">' + o.icon + '</span><b class="en">' + U.esc(o.name || '') + '</b></div>' +
      '<div class="qt"><p class="en qen"></p>' + (o.he ? '<p class="qhe" hidden>' + U.esc(o.he) + '</p>' : '') + (o.extra || '') +
      '<div class="qb"><button class="btn s sm" data-say aria-label="להקשיב">🔊</button>' + (o.he ? '<button class="btn l sm" data-he>🇮🇱 תרגום</button>' : '') +
      (o.buttons || []).map((b, k) => '<button class="btn sm ' + (b.cls || '') + '" data-b="' + k + '">' + b.t + '</button>').join('') + '</div></div></div>';
    const api = { el, closed: false, close() { if (api.closed) return; api.closed = true; clearInterval(timer); BB.ui.pop(el); if (o.onClose) o.onClose(); } };
    const pEl = U.$('.qen', el), full = o.en || ''; let i = 0;
    const timer = setInterval(() => { i += 2; pEl.textContent = full.slice(0, i); if (i >= full.length) clearInterval(timer); }, 28);
    pEl.addEventListener('click', () => { i = full.length; pEl.textContent = full; });
    U.$('[data-say]', el).addEventListener('click', () => BB.say(full));
    const he = U.$('[data-he]', el);
    if (he) he.addEventListener('click', () => { const h = U.$('.qhe', el); if (!h.hidden) return; h.hidden = false; he.disabled = true; BB.sfx.click(); if (o.onHelp) o.onHelp(); });
    U.$$('[data-b]', el).forEach(btn => btn.addEventListener('click', () => { const b = o.buttons[+btn.dataset.b]; BB.sfx.click(); if (!b.keep) api.close(); if (b.fn) b.fn(api); }));
    BB.ui.push(el);
    if (o.onOpen) o.onOpen(api);
    return api;
  }

  /* ---------- shared results ---------- */
  const starsOf = (m, h) => m <= 2 && h <= 1 ? 3 : m <= 5 ? 2 : 1;
  function results(o) {
    const st = starsOf(o.mistakes, o.helps);
    const wid = W().id, w = S().worlds[wid] = S().worlds[wid] || {}; w.best = w.best || {};
    const key = o.b.id + ':' + (o.mode || ''), prevBest = w.best[key] || 0; if (st > prevBest) w.best[key] = st;
    const mission = BB.app.missionDone(o.b.id, o.mode, st);
    const bonus = st * 10; BB.coins.add(bonus, true);
    BB.store.save();
    let html = '<div class="stars">' + '⭐'.repeat(st) + '<span style="opacity:.2">' + '⭐'.repeat(3 - st) + '</span></div>' +
      '<p style="text-align:center;font-size:20px;margin:6px 0 4px"><b>' + o.line + '</b></p>' +
      '<p class="muted" style="text-align:center;margin:0 0 10px">' + (st === 3 ? 'מעולה — אלופה! 🏆' : st === 2 ? 'כל הכבוד! בפעם הבאה נסי עם פחות טעויות ✨' : 'סיימת! כל פעם זה יהיה יותר קל 💪') +
      (o.mistakes ? ' · טעויות: ' + o.mistakes : '') + '</p>' + BB.lesson.coinBox(o.coins + bonus, bonus);
    if (mission === 'done') html += '<div class="reward-box" style="text-align:center">✅ <b>משימה של היום הושלמה!</b></div>';
    if (st > prevBest && prevBest) html += '<div class="reward-box" style="text-align:center;margin-top:8px">🏅 שיא חדש!</div>';
    html += '<div class="row center" style="margin-top:16px"><button class="btn y" data-shop>🛍️ לחנות</button>' +
      (o.again ? '<button class="btn l" data-again>🔁 עוד פעם</button>' : '') + '<button class="btn" data-town>🏙️ לעיר</button></div>';
    const m = BB.ui.modal({ title: o.title, body: html, closable: false });
    BB.sfx.fanfare(); BB.confetti(st * 40);
    const back = () => { m.close(); if (o.onExit) o.onExit(); BB.app.afterLesson(); };
    U.$('[data-shop]', m.bd).addEventListener('click', () => { back(); if (!BB.ui.blocking()) BB.shop.open(); });
    const ag = U.$('[data-again]', m.bd); if (ag) ag.addEventListener('click', () => { m.close(); o.again(); });
    U.$('[data-town]', m.bd).addEventListener('click', back);
  }

  /* ---------- errands: state ---------- */
  function ws() { const id = W().id; return S().worlds[id] = S().worlds[id] || {}; }
  function run() { const r = ws().post; return r && r.active ? r : null; }
  const spec = () => { const r = run(); return r ? r.specs[r.k] : null; };
  const line = (kind, ctx) => W().errands.line(spec(), kind, ctx || {});

  function openPost(b) {
    if (!W().errands) { BB.toast('אין כאן מכתבים כרגע', 1600); return; }
    if (run()) { showLetter(); return; }
    if (BB.adv && BB.adv.run()) { BB.adv.busy(); return; }
    const x = BB.app.daily().list.find(m => m.b === b.id);
    const body = '<p style="margin:0 0 12px;font-size:17px;line-height:1.5">' + (b.desc || '') + '</p>' +
      (x ? '<div class="reward-box" style="margin-bottom:12px">' + (x.done ? '✅ המשימה של היום כאן בוצעה! אפשר לעשות עוד סבב בשביל עוד מתנות.' : '⭐ זו משימה של היום!') + '</div>' : '') +
      '<div class="row center"><button class="btn" data-go>✉️ לקבל מכתב</button></div>';
    const m = BB.ui.modal({ title: b.emoji + ' ' + U.esc(b.name.he) + ' <span class="en muted" style="font-size:16px">' + U.esc(b.name.en) + '</span>', body });
    U.$('[data-go]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); startRun(b); });
  }
  function startRun(b) {
    const gen = W().errands.gen, specs = [];
    for (let k = 0; k < 3; k++) specs.push(gen(Math.random, k, specs));
    ws().post = { active: true, b: b.id, k: 0, specs, bag: null, mistakes: 0, helps: 0, coins: 0, stepMiss: 0 };
    BB.store.save(); spawn(); BB.ui.hud();
    showLetter(true);
  }
  function showLetter(isNew) {
    const r = run(); if (!r) return;
    const L = line('letter');
    dialog({
      icon: '✉️', name: (isNew ? 'New letter ' : 'Letter ') + (r.k + 1) + '/3', en: L.en, he: L.he, onHelp: () => { r.helps++; BB.store.save(); },
      buttons: [{ t: '👍 יוצאת לדרך!', cls: 'g' }, { t: '💡 איפה?', cls: 'y', fn: () => beaconAsk() }, { t: '🚪', cls: 'w', fn: () => quit() }]
    });
    if (isNew) { BB.sfx.gift(); }
  }
  function beaconAsk() {
    const B = S().bonus;
    if (B.hints <= 0) { BB.toast('אין לך רמזים 💡 — נסי לקרוא שוב את המכתב, או ללחוץ 🔊', 2400); return; }
    B.hints--; run().helps++; BB.store.save(); BB.ui.hud();
    showBeacon(); BB.toast('✨ עקבי אחרי האור הצהוב!', 2000);
  }

  /* ---------- errands: 3D objects ---------- */
  function clear() {
    if (Q.group) { Q.group.parent && Q.group.parent.remove(Q.group); K.disposeTree(Q.group); }
    Q.group = null; Q.objs = []; Q.beacon = null;
  }
  function spawn() {
    clear();
    const sp = spec(); if (!sp || !BB.town.T.scene) return;
    Q.group = new THREE.Group(); BB.town.T.scene.add(Q.group);
    const r = run(), bag = r.bag;
    addNpc(sp.giver, sp.giverAt, -1, 'target');
    (sp.decoyNpcs || []).forEach((d, i) => addNpc(d, d.at, i % 2 ? 1 : -1, 'decoy', i));
    if (sp.type === 'count') addPile(sp.item, sp.itemAt);
    else addItem(sp.item, sp.itemAt, 1, 'target', -1, !(bag && bag.src === 'item'));
    (sp.decoyItems || []).forEach((d, i) => addItem(d, d.at, i % 2 ? -1 : 1, 'decoy', i, !(bag && bag.src === 'decoy' && bag.di === i)));
  }
  function looks(look) {
    const o = BB.town.randomOutfit(U.rng(look + Math.random()));
    o.head = 'hd_none'; o.back = 'bk_none'; o.face = 'fc_none';
    if (look === 'oldF') Object.assign(o, { hair: 'h_bob', hairColor: 'hc_silver' });
    else if (look === 'oldM') Object.assign(o, { hair: 'h_short', hairColor: 'hc_silver', top: 't_tee', bottom: 'b_pants' });
    else if (look === 'boy') Object.assign(o, { hair: 'h_short', hairColor: U.pick(['hc_brown', 'hc_black', 'hc_ginger']), bottom: 'b_pants' });
    else if (look === 'girl') Object.assign(o, { hair: U.pick(['h_pigtails', 'h_braids', 'h_pony']), hairColor: U.pick(['hc_brown', 'hc_blond', 'hc_black']) });
    else if (look === 'teacher') Object.assign(o, { hair: 'h_long', hairColor: 'hc_brown', face: 'fc_glasses' });
    ['top', 'bottom', 'hair', 'face'].forEach(k => { if (!BB.items.byId[o[k]]) o[k] = BB.items.defaultOutfit()[k]; });
    return o;
  }
  function addNpc(d, at, side, role, di) {
    const p = BB.town.placePos(at, side); const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    const av = BB.avatar.build(looks(d.look)); g.add(av.root);
    const tag = K.labelSprite([{ t: d.label, s: 0.8 }], { bg: '#ffffff', border: '#7b5cff', scale: 0.85 }); tag.position.y = 3.25; g.add(tag);
    const mk = K.labelSprite([{ t: '💬', s: 0.9 }], { bg: '#ffd43b', border: '#ff8a3d', scale: 0.8 }); mk.position.y = 4.15; g.add(mk);
    g.rotation.y = Math.atan2(-p.x, -p.z);
    Q.group.add(g); Q.objs.push({ kind: 'npc', role, d, di, g, av, mk, x: p.x, z: p.z, cool: false });
  }
  function addItem(d, at, side, role, di, visible) {
    const p = BB.town.placePos(at, side); const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    const s = K.labelSprite([{ t: d.icon, s: 1.4 }], { bg: 'rgba(255,255,255,.92)', border: '#ffd43b', scale: 0.95 }); s.position.y = 1.3; g.add(s);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.8, 28), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.7, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
    g.visible = visible; Q.group.add(g); Q.objs.push({ kind: 'item', role, d, di, g, s, x: p.x, z: p.z });
  }
  function addPile(d, at) {
    const p = BB.town.placePos(at, 1); const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    g.add(K.mesh(G.box(1.5, 0.8, 1.1), '#c98a5e', 0, 0.4, 0)); g.add(K.mesh(G.box(1.6, 0.12, 1.2), '#a8714a', 0, 0.82, 0));
    const s = K.labelSprite([{ t: d.icon + d.icon + d.icon, s: 1.1 }], { bg: 'rgba(255,255,255,.92)', border: '#14c4ad', scale: 0.9 }); s.position.y = 1.75; g.add(s);
    Q.group.add(g); Q.objs.push({ kind: 'pile', role: 'target', d, g, s, x: p.x, z: p.z, cool: false });
  }
  function showBeacon() {
    const sp = spec(), r = run(); if (!sp) return;
    const haveRight = r.bag && r.bag.src === 'item' && (sp.type !== 'count' || r.bag.n === sp.n);
    const o = Q.objs.find(x => x.role === 'target' && (haveRight ? x.kind === 'npc' : x.kind !== 'npc'));
    if (!o) return;
    if (Q.beacon) Q.group.remove(Q.beacon);
    Q.beacon = new THREE.Mesh(G.cyl(0.7, 0.7, 24, 20, true), new THREE.MeshBasicMaterial({ color: '#ffe66b', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }));
    Q.beacon.position.set(o.x, 12, o.z); Q.group.add(Q.beacon); Q.beaconT = 25;
  }

  /* ---------- errands: walking around ---------- */
  function tick(dt, P) {
    if (!Q.group) return;
    Q.t += dt;
    const free = BB.app.view === 'town' && !BB.ui.blocking();
    for (const o of Q.objs) {
      const d = Math.hypot(P.x - o.x, P.z - o.z);
      if (o.kind === 'npc') {
        o.av.update(dt, { speed: 0 }); o.mk.position.y = 4.15 + Math.sin(Q.t * 3) * 0.15;
        if (d < 6) o.g.rotation.y = Math.atan2(P.x - o.x, P.z - o.z);
        if (d > 3.4) o.cool = false;
        if (free && d < 2.2 && !o.cool) { o.cool = true; talk(o); return; }
      } else if (o.kind === 'item') {
        o.s.position.y = 1.3 + Math.sin(Q.t * 2.6 + o.x) * 0.18;
        if (free && o.g.visible && d < 1.4) { pickup(o); return; }
      } else if (o.kind === 'pile') {
        if (d > 3) o.cool = false;
        if (free && d < 1.9 && !o.cool) { o.cool = true; countDialog(o); return; }
      }
    }
    if (Q.beacon) { Q.beaconT -= dt; Q.beacon.material.opacity = 0.25 + Math.sin(Q.t * 4) * 0.12; if (Q.beaconT <= 0) { Q.group.remove(Q.beacon); Q.beacon = null; } }
  }
  function returnBag() {
    const r = run(); if (!r || !r.bag) return;
    const b = r.bag;
    if (b.src === 'item') { const o = Q.objs.find(x => x.kind === 'item' && x.role === 'target'); if (o) o.g.visible = true; }
    else if (b.src === 'decoy') { const o = Q.objs.find(x => x.kind === 'item' && x.role === 'decoy' && x.di === b.di); if (o) o.g.visible = true; }
    r.bag = null;
  }
  function pickup(o) {
    const r = run(); returnBag();
    r.bag = { src: o.role === 'target' ? 'item' : 'decoy', di: o.di, id: o.d.id, icon: o.d.icon, en: o.d.en, n: 1 };
    o.g.visible = false; BB.sfx.coin(); BB.say(o.d.en);
    BB.toast('🎒 <span class="emo">' + o.d.icon + '</span> <b class="en">' + U.esc(o.d.en) + '</b>', 1800);
    BB.store.save(); BB.ui.hud();
  }
  function countDialog(o) {
    let n = 10;
    const L = W().errands.line(spec(), 'pile', {});
    const api = dialog({
      icon: o.d.icon, name: o.d.label || 'Box', en: L.en, he: L.he, onHelp: () => { run().helps++; BB.store.save(); },
      extra: '<div class="stepper"><button class="btn p sm" data-m aria-label="פחות">➖</button><b class="num">10</b><button class="btn p sm" data-p aria-label="יותר">➕</button><span class="emo">' + o.d.icon + '</span></div>',
      buttons: [{ t: '🎒 לקחת', cls: 'g', fn: () => {
        const r = run(); returnBag(); r.bag = { src: 'item', id: o.d.id, icon: o.d.icon, en: o.d.pl || o.d.en, n };
        BB.sfx.coin(); BB.say(W().errands.numWord(n) + ' ' + (o.d.pl || o.d.en));
        BB.toast('🎒 <span class="emo">' + o.d.icon + '</span> ×' + n, 1800); BB.store.save(); BB.ui.hud();
      } }, { t: 'לא עכשיו', cls: 'w' }]
    });
    const num = U.$('.num', api.el);
    const set = v => { n = U.clamp(v, 1, 20); num.textContent = n; BB.sfx.pop(); };
    U.$('[data-m]', api.el).addEventListener('click', () => set(n - 1));
    U.$('[data-p]', api.el).addEventListener('click', () => set(n + 1));
  }
  function talk(o) {
    const r = run(), sp = spec(), bag = r.bag;
    if (o.role === 'decoy') {
      const holdingRight = bag && bag.src === 'item';
      if (holdingRight) { r.mistakes++; BB.sfx.bad(); }
      const L = W().errands.line(sp, holdingRight ? 'notMe' : 'hello', { who: o.d });
      dialog({ icon: o.d.icon, name: o.d.label, en: L.en, he: L.he, onHelp: () => { r.helps++; }, buttons: [{ t: 'ביי 👋', cls: 'w' }] });
      BB.store.save(); return;
    }
    let L, ok = false;
    if (!bag) L = line('need');
    else if (bag.src !== 'item') { r.mistakes++; L = line('wrong', { have: bag }); returnBag(); BB.sfx.bad(); }
    else if (sp.type === 'count' && bag.n !== sp.n) { r.mistakes++; L = line('count', { have: bag.n }); r.bag = null; BB.sfx.bad(); }
    else { ok = true; L = line('thanks'); }
    BB.store.save(); BB.ui.hud();
    if (!ok) { dialog({ icon: o.d.icon, name: o.d.label, en: L.en, he: L.he, onHelp: () => { r.helps++; }, buttons: [{ t: '👍 הבנתי', cls: 'g' }] }); return; }
    // success
    const firstTry = r.mistakes === (r.missAt || 0);
    BB.learn.record('w:' + sp.item.id, firstTry, 'reading:quests');
    r.missAt = r.mistakes;
    r.bag = null; o.mk.visible = false; o.av.update(0.01, { emote: 'em_wave', emoteT: 0.2 });
    r.coins = (r.coins || 0) + 20; BB.coins.add(20);
    BB.sfx.good(); BB.confetti(50); BB.store.save(); BB.ui.hud();
    dialog({
      icon: o.d.icon, name: o.d.label, en: L.en, he: L.he, onHelp: () => { r.helps++; },
      extra: '<p class="qgift">🪙 +20 מטבעות!</p>',
      buttons: [{ t: r.k < 2 ? '✉️ למכתב הבא' : '🏁 סיימתי!', cls: 'g', fn: () => next() }]
    });
  }
  function next() {
    const r = run(); if (!r) return;
    r.k++;
    if (r.k >= r.specs.length) {
      r.active = false; BB.store.save(); clear(); BB.ui.hud();
      const b = W().buildings.find(x => x.id === r.b) || W().buildings.find(x => x.quest === 'errands');
      results({ b, mode: null, title: '📮 כל המכתבים נמסרו!', line: 'עזרת ל-3 אנשים בעיר!', mistakes: r.mistakes, helps: r.helps, coins: r.coins || 0, again: () => startRun(b) });
      return;
    }
    BB.store.save(); spawn(); BB.ui.hud();
    setTimeout(() => showLetter(true), 250);
  }

  /* ---------- HUD chip ---------- */
  function hudHtml() {
    const r = run(); if (!r) return '';
    const sp = r.specs[r.k], b = r.bag;
    return '<button class="qchip" data-a="quest"><span class="emo">📜</span><span class="en qtx">' + U.esc(W().errands.short(sp)) + '</span>' +
      (b ? '<span class="qbag">🎒 <span class="emo">' + b.icon + '</span>' + (b.n > 1 ? '×' + b.n : '') + '</span>' : '') + '</button>';
  }
  async function quit() {
    if (!run()) return;
    const yes = await BB.ui.confirm('לעזוב את המכתבים? המטבעות שכבר הרווחת נשארים שלך 🪙', 'לעזוב', 'להמשיך');
    if (!yes) return;
    const r = run(); r.active = false; BB.store.save(); clear(); BB.ui.hud();
  }

  return { dialog, results, openPost, showLetter, spawn, tick, hudHtml, quit, run, starsOf, looks, spots: () => Q.objs.map(o => ({ x: o.x, z: o.z })) };
})();
