'use strict';
/* Town adventures (90s-style quests). A quest-giver stands outside a building with a ❗ over their head.
   Walk up to them, read what they need (in English), and solve it in the 3D town.
   Each adventure is a few stages. A stage is plain data made by the world pack (world.adventures):
     { intro: { en, he }, short, goal: 'collect' | 'touch', need: [item ids], objs: [...], lines: {...}, reward }
   objs: { kind: 'item' | 'npc' | 'sign', id, at, side, icon, label, role: 'target' | 'decoy', outfit, say: { en, he } }
   - collect: pick up the items on the list and bring them back to the quest-giver (extras = a mistake).
   - touch: walk to the right person / sign (a wrong one = a mistake, it tells you why). */
BB.adv = (function () {
  const U = BB.util, K = BB.kit, G = K.G;
  const S = () => BB.S();
  const W = () => BB.app.world;
  const A = { gGroup: null, givers: [], group: null, objs: [], t: 0, beacon: null, beaconT: 0 };
  const defs = () => (W() && W().adventures) || [];
  const def = id => defs().find(d => d.id === id);
  function ws() { const id = W().id; return S().worlds[id] = S().worlds[id] || {}; }
  function run() { const r = ws().adv; return r && r.active ? r : null; }
  const stage = () => { const r = run(); return r ? r.stages[r.k] : null; };
  const fill = (L, x) => ({ en: (L.en || '').replace(/\{x\}/g, x ? x.en : ''), he: (L.he || '').replace(/\{x\}/g, x ? x.he : '') });
  function doneToday() { const w = ws(), d = U.dayKey(); if (!w.advDone || w.advDone.date !== d) w.advDone = { date: d, ids: [] }; return w.advDone; }

  /* ---------- quest-givers ---------- */
  function giverPos(at) {
    const B = BB.town.T.buildings.find(b => b.b.id === at); if (!B) return { x: 0, z: 6 };
    const rl = Math.hypot(B.door.x, B.door.z), rx = B.door.x / rl, rz = B.door.z / rl;
    const q = { x: B.door.x - rx * 2.4 + rz * 2.6, z: B.door.z - rz * 2.4 - rx * 2.6 };
    return q;
  }
  function clearGivers() { if (A.gGroup) { A.gGroup.parent && A.gGroup.parent.remove(A.gGroup); K.disposeTree(A.gGroup); } A.gGroup = null; A.givers = []; }
  function spawnGivers() {
    clearGivers();
    if (!BB.town.T.scene || !defs().length) return;
    A.gGroup = new THREE.Group(); BB.town.T.scene.add(A.gGroup);
    defs().forEach(d => {
      const p = giverPos(d.at), g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      const av = BB.avatar.build(d.outfit()); g.add(av.root);
      const tag = K.labelSprite([{ t: d.giver.name, s: 0.8 }], { bg: '#ffffff', border: '#ff8a3d', scale: 0.85 }); tag.position.y = 3.25; g.add(tag);
      const mk = K.labelSprite([{ t: '❗', s: 1 }], { bg: '#ffd43b', border: '#ff8a3d', scale: 0.85 }); mk.position.y = 4.2; g.add(mk);
      g.rotation.y = Math.atan2(-p.x, -p.z);
      g.traverse(o => { o.userData.adv = d.id; });
      A.gGroup.add(g); A.givers.push({ d, g, av, mk, x: p.x, z: p.z, cool: false });
    });
    refreshMarks();
  }
  function refreshMarks() {
    const r = run(), done = doneToday().ids;
    A.givers.forEach(G0 => {
      const active = r && r.id === G0.d.id;
      G0.mk.material.opacity = done.includes(G0.d.id) && !active ? 0.45 : 1;
    });
  }
  function giverOf(id) { return A.givers.find(x => x.d.id === id); }

  /* ---------- stage objects ---------- */
  function clear() { if (A.group) { A.group.parent && A.group.parent.remove(A.group); K.disposeTree(A.group); } A.group = null; A.objs = []; A.beacon = null; }
  function spawn() {
    clear();
    const st = stage(); if (!st || !BB.town.T.scene) return;
    A.group = new THREE.Group(); BB.town.T.scene.add(A.group);
    const bag = run().bag || [];
    st.objs.forEach((o, i) => {
      const p = BB.town.placePos(o.at, o.side || 1), g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      // something that appears right where she stands waits until she walks away (no surprise "mistake")
      const P = BB.town.T.player.position, ob = { o, i, g, x: p.x, z: p.z, cool: Math.hypot(P.x - p.x, P.z - p.z) < 3.5 };
      if (o.kind === 'npc') {
        ob.av = BB.avatar.build(o.outfit); g.add(ob.av.root);
        if (o.label) { const t = K.labelSprite([{ t: o.label, s: 0.8 }], { bg: '#ffffff', border: '#7b5cff', scale: 0.85 }); t.position.y = 3.25; g.add(t); }
        g.rotation.y = Math.atan2(-p.x, -p.z);
      } else if (o.kind === 'sign') {
        g.add(K.mesh(G.cyl(0.09, 0.11, 1.6, 8), '#a8714a', 0, 0.8, 0));
        ob.s = K.labelSprite([{ t: o.icon || '', s: 1.1 }].concat(o.label ? [{ t: o.label, s: 0.75 }] : []), { bg: '#fffdf2', border: o.color || '#ff8a3d', scale: 0.9 }); ob.s.position.y = 2.2; g.add(ob.s);
      } else {
        ob.s = K.labelSprite([{ t: o.icon, s: 1.4 }], { bg: 'rgba(255,255,255,.92)', border: '#ffd43b', scale: 0.95 }); ob.s.position.y = 1.3; g.add(ob.s);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.8, 28), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.7, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
        g.visible = !bag.some(b => b.i === i);
      }
      A.group.add(g); A.objs.push(ob);
    });
  }
  function showBeacon() {
    const st = stage(), r = run(); if (!st) return;
    let x, z;
    if (st.goal === 'collect') {
      const have = (r.bag || []).map(b => b.id), miss = st.need.filter(id => !have.includes(id));
      const o = miss.length ? A.objs.find(ob => ob.o.kind === 'item' && ob.o.role === 'target' && ob.o.id === miss[0] && ob.g.visible) : null;
      const gv = giverOf(r.id); if (o) { x = o.x; z = o.z; } else if (gv) { x = gv.x; z = gv.z; }
    } else { const o = A.objs.find(ob => ob.o.role === 'target'); if (o) { x = o.x; z = o.z; } }
    if (x == null) return;
    if (A.beacon) A.group.remove(A.beacon);
    A.beacon = new THREE.Mesh(G.cyl(0.7, 0.7, 24, 20, true), new THREE.MeshBasicMaterial({ color: '#ffe66b', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }));
    A.beacon.position.set(x, 12, z); A.group.add(A.beacon); A.beaconT = 25;
  }

  /* ---------- talking ---------- */
  const giverIcon = d => d.giver.icon;
  function busyWith() { if (run()) return 'adv'; if (BB.quest && BB.quest.run && BB.quest.run()) return 'post'; return null; }
  function busy() {
    const r = run();
    const what = r ? (def(r.id) ? '<b>' + U.esc(def(r.id).title) + '</b>' : 'הרפתקה') : '📮 המכתבים מהדואר';
    BB.ui.confirm('את באמצע ' + what + '. אפשר לעשות הרפתקה אחת בכל פעם. לעזוב אותה ולהתחיל חדשה?', 'לעזוב ולהתחיל', 'להמשיך').then(y => {
      if (!y) return;
      if (run()) stopRun(); else if (BB.quest.run()) { const q = BB.quest.run(); q.active = false; BB.store.save(); BB.quest.spawn(); BB.ui.hud(); }
      BB.toast('אפשר להתחיל הרפתקה חדשה ✨', 1600);
    });
  }
  function meetGiver(G0) {
    const d = G0.d, r = run();
    if (r && r.id === d.id) { onGiver(G0); return; }
    if (busyWith()) { BB.quest.dialog({ icon: giverIcon(d), name: d.giver.name, en: 'Oh, you are busy now. Come back later!', he: 'אוי, את עסוקה עכשיו. תחזרי אחר כך!', buttons: [{ t: '🚪 לעזוב את מה שאני עושה', cls: 'l', fn: () => busy() }, { t: 'ביי 👋', cls: 'w' }] }); return; }
    const done = doneToday().ids.includes(d.id);
    BB.quest.dialog({
      icon: giverIcon(d), name: d.giver.name, en: d.hello.en, he: d.hello.he,
      extra: '<p class="qgift" style="margin-top:6px">' + d.emoji + ' <b>' + U.esc(d.title) + '</b>' + (done ? ' · ✅ עשית היום — אפשר שוב!' : '') + '</p>',
      buttons: [{ t: '✅ אני אעזור!', cls: 'g', fn: () => start(d) }, { t: 'לא עכשיו', cls: 'w' }]
    });
  }
  function start(d) {
    const stages = d.make(Math.random, { name: S().name || '' });
    ws().adv = { active: true, id: d.id, k: 0, stages, bag: [], mistakes: 0, helps: 0, coins: 0, missAt: 0 };
    BB.store.save(); spawn(); refreshMarks(); BB.ui.hud();
    BB.sfx.gift();
    showStage();
  }
  function showStage() {
    const r = run(), st = stage(); if (!st) return;
    const d = def(r.id);
    BB.quest.dialog({
      icon: giverIcon(d), name: d.giver.name + ' · ' + (r.k + 1) + '/' + r.stages.length, en: st.intro.en, he: st.intro.he, onHelp: () => { r.helps++; BB.store.save(); },
      buttons: [{ t: '👍 יוצאת לדרך!', cls: 'g' }, { t: '💡 איפה?', cls: 'y', fn: () => beaconAsk() }, { t: '🚪', cls: 'w', fn: () => quit() }]
    });
  }
  function beaconAsk() {
    const B = S().bonus;
    if (B.hints <= 0) { BB.toast('אין לך רמזים 💡 — נסי לקרוא שוב, או ללחוץ 🔊', 2400); return; }
    B.hints--; run().helps++; BB.store.save(); BB.ui.hud();
    showBeacon(); BB.toast('✨ עקבי אחרי האור הצהוב!', 2000);
  }
  async function quit() {
    if (!run()) return;
    const y = await BB.ui.confirm('לעזוב את ההרפתקה? המטבעות שכבר הרווחת נשארים שלך 🪙', 'לעזוב', 'להמשיך');
    if (y) stopRun(); else showStage();
  }
  function stopRun() { const r = run(); if (!r) return; r.active = false; BB.store.save(); clear(); refreshMarks(); BB.ui.hud(); }

  function onGiver(G0) {
    const r = run(), st = stage(), d = G0.d;
    if (st.goal !== 'collect') { showStage(); return; }
    const bag = r.bag || [];
    if (!bag.length) { showStage(); return; }
    const extras = bag.filter(b => !st.need.includes(b.id)), have = bag.map(b => b.id), missing = st.need.filter(id => !have.includes(id));
    if (extras.length) {
      r.mistakes++; BB.sfx.bad();
      const x = extras[0], L = fill(st.lines.extra, x);
      extras.forEach(e => { const ob = A.objs[e.i]; if (ob) ob.g.visible = true; });
      r.bag = bag.filter(b => !extras.includes(b)); BB.store.save(); BB.ui.hud();
      const complete = () => st.need.every(id => r.bag.some(b => b.id === id));
      BB.quest.dialog({ icon: giverIcon(d), name: d.giver.name, en: L.en, he: L.he, onHelp: () => { r.helps++; }, buttons: [{ t: '👍 הבנתי', cls: 'g', fn: () => { if (run() && complete()) onGiver(G0); } }] });
      return;
    }
    if (missing.length) {
      const it = st.objs.find(o => o.id === missing[0]); const L = fill(st.lines.missing, it);
      BB.quest.dialog({ icon: giverIcon(d), name: d.giver.name, en: L.en, he: L.he, onHelp: () => { r.helps++; }, buttons: [{ t: '👍 הבנתי', cls: 'g' }] });
      return;
    }
    r.bag = []; stageDone(st.lines.thanks, giverIcon(d), d.giver.name);
  }
  function touch(ob) {
    const r = run(), st = stage(), o = ob.o;
    if (o.role !== 'target') {
      r.mistakes++; BB.sfx.bad(); BB.store.save();
      BB.quest.dialog({ icon: o.icon || '❔', name: o.label || '', en: o.say.en, he: o.say.he, onHelp: () => { r.helps++; }, buttons: [{ t: '👍 הבנתי', cls: 'g' }] });
      return;
    }
    if (ob.av) ob.av.update(0.01, { emote: 'em_wave', emoteT: 0.2 });
    stageDone(o.say, o.icon || '⭐', o.label || '');
    void st;
  }
  function pickup(ob) {
    const r = run(); r.bag = r.bag || [];
    if (r.bag.length >= 4) { BB.toast('🎒 התיק מלא! קודם תביאי את מה שיש לך', 2000); ob.cool = true; return; }
    r.bag.push({ i: ob.i, id: ob.o.id, icon: ob.o.icon, en: ob.o.en, he: ob.o.he });
    ob.g.visible = false; BB.sfx.coin(); BB.say(ob.o.en);
    BB.toast('🎒 <span class="emo">' + ob.o.icon + '</span> <b class="en">' + U.esc(ob.o.en) + '</b>', 1700);
    BB.store.save(); BB.ui.hud();
  }
  function stageDone(L, icon, name) {
    const r = run(), st = stage();
    const firstTry = r.mistakes === r.missAt; r.missAt = r.mistakes;
    BB.learn.record(st.learn || null, firstTry, 'reading:quests');
    const add = 10 + (st.reward || 0); r.coins += add; BB.coins.add(add);
    BB.sfx.good(); BB.confetti(st.reward ? 120 : 50); BB.store.save(); BB.ui.hud();
    const last = r.k >= r.stages.length - 1;
    BB.quest.dialog({
      icon, name, en: L.en, he: L.he, onHelp: () => { r.helps++; },
      extra: '<p class="qgift">🪙 +' + add + ' מטבעות!' + (st.reward ? ' 💰 אוצר!' : '') + '</p>',
      buttons: [{ t: last ? '🏁 סיימתי!' : '➡️ הלאה', cls: 'g', fn: () => next() }]
    });
  }
  function next() {
    const r = run(); if (!r) return;
    r.k++;
    if (r.k >= r.stages.length) {
      r.active = false; const d = def(r.id); const dt = doneToday(); if (!dt.ids.includes(d.id)) dt.ids.push(d.id);
      BB.store.save(); clear(); refreshMarks(); BB.ui.hud();
      const b = W().buildings.find(x => x.id === d.at);
      BB.quest.results({ b, mode: 'adv-' + d.id, title: d.emoji + ' ' + d.title + ' — הושלם!', line: d.doneLine, mistakes: r.mistakes, helps: r.helps, coins: r.coins, again: () => start(d) });
      return;
    }
    BB.store.save(); spawn(); BB.ui.hud();
    setTimeout(showStage, 250);
  }

  /* ---------- every frame ---------- */
  function tick(dt, P) {
    A.t += dt;
    const free = BB.app.view === 'town' && !BB.ui.blocking();
    for (const G0 of A.givers) {
      const d = Math.hypot(P.x - G0.x, P.z - G0.z);
      G0.av.update(dt, { speed: 0 }); G0.mk.position.y = 4.2 + Math.sin(A.t * 3 + G0.x) * 0.15;
      if (d < 7) G0.g.rotation.y = Math.atan2(P.x - G0.x, P.z - G0.z);
      if (d > 3.4) G0.cool = false;
      if (free && d < 2.1 && !G0.cool) { G0.cool = true; meetGiver(G0); return; }
    }
    if (!A.group) return;
    for (const ob of A.objs) {
      const d = Math.hypot(P.x - ob.x, P.z - ob.z);
      if (ob.o.kind === 'npc') {
        ob.av.update(dt, { speed: 0 });
        if (d < 6) ob.g.rotation.y = Math.atan2(P.x - ob.x, P.z - ob.z);
        if (d > 3.4) ob.cool = false;
        if (free && d < 2.1 && !ob.cool) { ob.cool = true; touch(ob); return; }
      } else if (ob.o.kind === 'sign') {
        ob.s.position.y = 2.2 + Math.sin(A.t * 2 + ob.x) * 0.08;
        if (d > 3) ob.cool = false;
        if (free && d < 1.8 && !ob.cool) { ob.cool = true; touch(ob); return; }
      } else {
        ob.s.position.y = 1.3 + Math.sin(A.t * 2.6 + ob.x) * 0.18;
        if (d > 2.4) ob.cool = false;
        if (free && ob.g.visible && d < 1.4 && !ob.cool) { pickup(ob); return; }
      }
    }
    if (A.beacon) { A.beaconT -= dt; A.beacon.material.opacity = 0.25 + Math.sin(A.t * 4) * 0.12; if (A.beaconT <= 0) { A.group.remove(A.beacon); A.beacon = null; } }
  }
  function walkToGiver(id) { const G0 = giverOf(id); if (!G0) return; G0.cool = false; BB.town.walkTo(G0.x, G0.z); }

  function hudHtml() {
    const r = run(); if (!r) return '';
    const st = stage(), bag = r.bag || [];
    return '<button class="qchip" data-a="adv"><span class="emo">' + (def(r.id) ? def(r.id).emoji : '📜') + '</span><span class="en qtx">' + U.esc(st.short) + '</span>' +
      (bag.length ? '<span class="qbag">🎒 ' + bag.map(b => '<span class="emo">' + b.icon + '</span>').join('') + '</span>' : '') + '</button>';
  }

  return { spawnGivers, spawn, tick, hudHtml, showStage, run, busy, walkToGiver, refreshMarks, get givers() { return A.givers; }, _A: A };
})();
