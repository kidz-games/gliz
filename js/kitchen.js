'use strict';
/* The restaurant kitchen: a 3D room where customers order in English and she cooks by reading the recipe step by step.
   Tap an ingredient on the shelf to take it (tap again to take more), then tap where it goes (sink, bowl, plate, cup, oven).
   Recipes and sentences come from the world pack (world.kitchen). */
BB.kitchen = (function () {
  const K = BB.kit, G = K.G, U = BB.util;
  const V3 = THREE.Vector3;
  const S = () => BB.S();
  const W = () => BB.app.world;
  const ISL = { x0: -1.3, x1: 2.5, z0: 0.25, z1: 1.55 };
  const ST = {
    sink: { x: -4.35, z: -1.9, y: 1.0, stand: [-3.35, -1.9], icon: '🚰' },
    oven: { x: -4.35, z: 1.2, y: 1.25, stand: [-3.35, 1.2], icon: '🔥' },
    bowl: { x: -0.6, z: 0.9, y: 1.0, stand: [-0.6, -0.4], icon: '🥣' },
    plate: { x: 0.6, z: 0.9, y: 1.0, stand: [0.6, -0.4], icon: '🍽️' },
    cup: { x: 1.8, z: 0.9, y: 1.0, stand: [1.8, -0.4], icon: '🥤' }
  };
  const CUST = { x: 4.1, z: -1.2, stand: [3.0, -1.2], door: [4.5, 4.6] };
  const ray = new THREE.Raycaster();
  const KT = {
    built: false, scene: null, camera: null, player: null, av: null, ui: null, tap: [], shelf: [], content: {}, csprite: {}, hand: null, hsprite: null,
    target: null, t: 0, b: null, md: null, round: null, cust: null, recipe: null, step: 0, phase: 'wait', stepMiss: 0, stepHelp: false, showHe: false, baking: 0, ring: null, topPx: 0, zoom: 1, topRes: 0
  };

  /* ---------- room ---------- */
  function tag(obj, kt) { obj.traverse(o => { o.userData.kt = kt; }); KT.tap.push(obj); }
  function init() {
    const sc = KT.scene = new THREE.Scene();
    sc.background = K.gradientTex('#fff0d6', '#ffd9ec');
    KT.camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 200);
    sc.add(new THREE.HemisphereLight('#ffffff', '#f5d8c4', 0.45)); sc.add(new THREE.AmbientLight('#ffffff', 0.14));
    const d = new THREE.DirectionalLight('#fff4e6', 0.6); d.position.set(7, 13, 9); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.near = 1; c.far = 40; d.shadow.bias = -0.0006; sc.add(d);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), K.texMat(K.patternTex('p_checker', '#fff7ea', '#ffd2a8', 6))); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const slab = K.mesh(G.box(10.5, 0.6, 10.5), '#ffe7c7', -0.25, -0.32, -0.25); slab.castShadow = false; slab.receiveShadow = true; sc.add(slab);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), K.texMat(K.patternTex('p_checker', '#d8f5ec', '#bfeedd', 10))); back.position.set(0, 3, -5); back.receiveShadow = true; sc.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), K.mat('#ffe0c2')); left.position.set(-5, 3, 0); left.rotation.y = Math.PI / 2; left.receiveShadow = true; sc.add(left);
    sc.add(K.mesh(G.box(10.5, 6, 0.3), '#ffffff', -0.25, 3, -5.16)); sc.add(K.mesh(G.box(0.3, 6, 10.5), '#ffffff', -5.16, 3, -0.25));
    sc.add(K.mesh(G.box(10.6, 0.22, 0.42), '#ff8a3d', -0.25, 6.1, -5.12)); sc.add(K.mesh(G.box(0.42, 0.22, 10.6), '#ff8a3d', -5.12, 6.1, -0.25));
    // sign on the back wall
    const sign = K.labelSprite([{ t: 'Gliz', s: 1 }, { t: 'Restaurant', s: 0.7 }], { bg: '#ffffff', border: '#ff8a3d', scale: 1.0 }); sign.position.set(-1.2, 4.4, -4.4); sc.add(sign); KT.sign = sign;
    // shelf counter with ingredients
    sc.add(K.mesh(G.box(7.2, 1.0, 1.1), '#f4a261', -0.75, 0.5, -4.42)); sc.add(K.mesh(G.box(7.3, 0.1, 1.2), '#ffffff', -0.75, 1.03, -4.42));
    KT.upper = K.mesh(G.box(7.2, 0.12, 0.6), '#c98a5e', -0.75, 2.9, -4.7); sc.add(KT.upper);
    // sink
    const sink = new THREE.Group(); sink.position.set(ST.sink.x, 0, ST.sink.z);
    sink.add(K.mesh(G.box(1.2, 1.0, 1.6), '#8ecae6', 0, 0.5, 0)); sink.add(K.mesh(G.box(1.25, 0.1, 1.65), '#ffffff', 0, 1.03, 0));
    const basin = K.mesh(G.box(0.8, 0.12, 1.1), '#4cc3f5', 0.05, 1.06, 0); basin.castShadow = false; sink.add(basin);
    sink.add(K.mesh(G.cyl(0.06, 0.06, 0.7, 8), '#c9d3e0', -0.45, 1.4, 0)); const tap = K.mesh(G.cyl(0.05, 0.05, 0.45, 8), '#c9d3e0', -0.25, 1.72, 0); tap.rotation.z = Math.PI / 2; sink.add(tap);
    sc.add(sink); tag(sink, 'st:sink');
    // oven
    const oven = new THREE.Group(); oven.position.set(ST.oven.x, 0, ST.oven.z);
    oven.add(K.mesh(G.box(1.2, 1.5, 1.6), '#ff6b6b', 0, 0.75, 0)); oven.add(K.mesh(G.box(1.25, 0.1, 1.65), '#2d2250', 0, 1.53, 0));
    KT.ovenWin = K.mesh(G.box(0.05, 0.6, 1.0), K.mat('#3a2a3a', { emissive: '#000000' }).clone(), 0.61, 0.7, 0); KT.ovenWin.material.userData.cached = false; oven.add(KT.ovenWin);
    [-0.45, 0, 0.45].forEach(z => oven.add(K.mesh(G.cyl(0.08, 0.08, 0.06, 10), '#ffd43b', 0.62, 1.3, z).rotateZ(Math.PI / 2)));
    sc.add(oven); tag(oven, 'st:oven');
    // island with bowl, plate, cup
    sc.add(K.mesh(G.box(ISL.x1 - ISL.x0, 1.0, ISL.z1 - ISL.z0), '#ffb4d6', (ISL.x0 + ISL.x1) / 2, 0.5, (ISL.z0 + ISL.z1) / 2));
    sc.add(K.mesh(G.box(ISL.x1 - ISL.x0 + 0.1, 0.1, ISL.z1 - ISL.z0 + 0.1), '#ffffff', (ISL.x0 + ISL.x1) / 2, 1.03, (ISL.z0 + ISL.z1) / 2));
    const bowl = new THREE.Group(); bowl.position.set(ST.bowl.x, 1.05, ST.bowl.z);
    bowl.add(K.mesh(G.sphere(0.45, 20, 12, 0), '#38b6ff', 0, 0.22, 0)); bowl.children[0].scale.set(1, 0.55, 1);
    bowl.add(K.mesh(G.cyl(0.42, 0.42, 0.04, 20), '#fff6e0', 0, 0.42, 0)); KT.bowl = bowl; sc.add(bowl); tag(bowl, 'st:bowl');
    const plate = new THREE.Group(); plate.position.set(ST.plate.x, 1.05, ST.plate.z);
    plate.add(K.mesh(G.cyl(0.5, 0.4, 0.08, 24), '#ffffff', 0, 0.04, 0)); plate.add(K.mesh(G.torus(0.42, 0.03, 6, 24), '#ff7ab8', 0, 0.09, 0).rotateX(Math.PI / 2));
    sc.add(plate); tag(plate, 'st:plate');
    const cup = new THREE.Group(); cup.position.set(ST.cup.x, 1.05, ST.cup.z);
    cup.add(K.mesh(G.cyl(0.24, 0.19, 0.55, 16), '#7b5cff', 0, 0.28, 0)); cup.add(K.mesh(G.torus(0.13, 0.04, 6, 14), '#7b5cff', 0.27, 0.3, 0));
    sc.add(cup); tag(cup, 'st:cup');
    // station name signs (English word + picture)
    Object.keys(ST).forEach(k => {
      const s = K.labelSprite([{ t: ST[k].icon + ' ' + k, s: 0.9 }], { bg: '#ffffff', border: '#ffd43b', scale: 0.8 });
      s.position.set(ST[k].x + (k === 'sink' || k === 'oven' ? 0.3 : 0), ST[k].y + (k === 'sink' || k === 'oven' ? 1.75 : 1.35), ST[k].z); sc.add(s); tag(s, 'st:' + k);
    });
    // customer spot: small counter with a bell
    sc.add(K.mesh(G.box(0.9, 1.0, 1.4), '#ffd43b', 3.55, 0.5, -2.6)); sc.add(K.mesh(G.box(0.95, 0.08, 1.45), '#ffffff', 3.55, 1.03, -2.6));
    sc.add(K.mesh(G.sphere(0.16, 12, 8), '#c9d3e0', 3.55, 1.12, -2.6));
    KT.player = new THREE.Group(); sc.add(KT.player);
    KT.ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.85, depthWrite: false }));
    KT.ring.rotation.x = -Math.PI / 2; KT.ring.visible = false; sc.add(KT.ring);
    KT.built = true;
  }
  function buildShelf() {
    KT.shelf.forEach(o => { KT.scene.remove(o.g); K.disposeTree(o.g); KT.tap.splice(KT.tap.indexOf(o.g), 1); });
    KT.shelf = [];
    const ids = W().kitchen.shelf, n = ids.length, x0 = -4.15, step = 6.9 / n;
    ids.forEach((id, i) => {
      const ing = W().kitchen.ing[id]; const g = new THREE.Group(); g.position.set(x0 + (i + 0.5) * step - 0.2, 1.08, -4.35);
      g.add(K.mesh(G.box(step - 0.1, 0.32, 0.8), i % 2 ? '#ffe8a3' : '#ffd1e6', 0, 0.16, 0));
      const s = K.labelSprite([{ t: ing.icon, s: 1.3 }], { bg: 'rgba(255,255,255,0)', scale: 1.25 }); s.position.y = 0.9; g.add(s);
      KT.scene.add(g); tag(g, 'ing:' + id); KT.shelf.push({ id, g, x: g.position.x });
    });
  }

  /* ---------- sprites for contents and hand ---------- */
  function setContent(st, icons) {
    KT.content[st] = icons;
    if (KT.csprite[st]) { KT.scene.remove(KT.csprite[st]); K.disposeTree(KT.csprite[st]); KT.csprite[st] = null; }
    if (!icons.length) return;
    const s = K.labelSprite([{ t: icons.slice(0, 6).join(''), s: 1.05 }], { bg: 'rgba(255,255,255,.9)', border: '#2fc766', scale: 0.62 });
    const p = ST[st]; s.position.set(p.x + (st === 'oven' || st === 'sink' ? 0.4 : 0), p.y + (st === 'oven' ? 0.55 : 0.75), p.z); KT.scene.add(s); KT.csprite[st] = s; tag(s, 'st:' + st);
  }
  function setHand(h) {
    KT.hand = h;
    if (KT.hsprite) { KT.player.remove(KT.hsprite); K.disposeTree(KT.hsprite); KT.hsprite = null; }
    if (h) {
      const txt = h.dish ? h.dish.join('') : W().kitchen.ing[h.ing].icon + (h.n > 1 ? '×' + h.n : '');
      KT.hsprite = K.labelSprite([{ t: (h.washed ? '💦' : '') + txt, s: 1 }], { bg: '#ffffff', border: '#38b6ff', scale: 0.7 }); KT.hsprite.position.y = 3.15; KT.player.add(KT.hsprite);
    }
    renderBar();
  }

  /* ---------- customers + recipes ---------- */
  function customerIn() {
    const kc = W().kitchen, R = KT.round;
    const c = U.pick(kc.customers.filter(x => !R.seenCust.includes(x.label)).length ? kc.customers.filter(x => !R.seenCust.includes(x.label)) : kc.customers);
    R.seenCust.push(c.label);
    const rec = kc.recipe(Math.random, c, R.seenRec); R.seenRec.push(rec.id);
    const av = BB.avatar.build(BB.quest.looks(c.look)); const g = new THREE.Group(); g.add(av.root); g.position.set(CUST.door[0], 0, CUST.door[1]);
    const tg = K.labelSprite([{ t: c.label, s: 0.8 }], { bg: '#ffffff', border: '#7b5cff', scale: 0.8 }); tg.position.y = 3.2; g.add(tg);
    KT.scene.add(g); tag(g, 'cust');
    KT.cust = { c, g, av, goal: [CUST.x, CUST.z], leaving: false };
    KT.recipe = rec; KT.step = 0; KT.phase = 'wait'; KT.showHe = false; KT.stepMiss = 0; KT.stepHelp = false;
    ['bowl', 'plate', 'cup', 'oven', 'sink'].forEach(s => setContent(s, [])); setHand(null);
    renderCard();
  }
  function customerOut() {
    const cu = KT.cust; if (!cu) return;
    cu.leaving = true; cu.goal = CUST.door.slice();
  }
  function bookOpen() {
    const kc = W().kitchen, rec = KT.recipe;
    const others = U.sample(kc.titles.filter(t => t !== rec.title), 2);
    const opts = U.shuffle([rec.title].concat(others));
    const m = BB.ui.modal({
      title: '📖 ספר המתכונים',
      body: '<p class="muted" style="margin:0 0 10px">איזה מתכון ' + U.esc(KT.cust.c.he) + ' ביקש/ה? קראי את ההזמנה ובחרי.</p><div class="opts list">' +
        opts.map((t, k) => '<button class="opt sent-o" data-k="' + k + '">📕 ' + U.esc(t) + '</button>').join('') + '</div>'
    });
    U.$$('[data-k]', m.bd).forEach(b => b.addEventListener('click', () => {
      if (opts[+b.dataset.k] === rec.title) {
        b.classList.add('ok'); BB.sfx.good(); BB.say(rec.title);
        setTimeout(() => { m.close(); KT.phase = 'cook'; KT.stepMiss = 0; KT.stepHelp = false; KT.showHe = false; renderCard(); }, 650);
      } else {
        b.classList.add('no'); b.classList.add('off'); mistake('🤔 זה לא מה שהוזמן — קראי שוב את ההזמנה');
      }
    }));
  }

  /* ---------- cooking rules ---------- */
  const cur = () => KT.recipe && KT.recipe.steps[KT.step];
  const ingName = id => W().kitchen.ing[id];
  function mistake(msg) {
    KT.round.mistakes++; KT.stepMiss++; BB.sfx.bad();
    if (msg) BB.toast(msg, 2200);
    const row = U.$('.kstep.cur', KT.ui); if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
    if (KT.stepMiss >= 2 && KT.phase === 'cook') { KT.showHe = true; showRing(); renderCard(); }
  }
  function walk(x, z) { KT.target = { x: U.clamp(x, -4.4, 4.6), z: U.clamp(z, -4.4, 4.6) }; }
  function tapObj(kt) {
    if (KT.phase === 'order' && kt === 'cust') { BB.say(KT.recipe.order.en); return; }
    if (KT.phase !== 'cook') { if (KT.phase === 'order') BB.toast('📖 קודם בוחרים מתכון בספר המתכונים', 1800); return; }
    const s = cur(); if (!s) return;
    if (kt.indexOf('ing:') === 0) return tapIng(kt.slice(4), s);
    if (kt.indexOf('st:') === 0) return tapStation(kt.slice(3), s);
    if (kt === 'cust') return tapStation('cust', s);
  }
  function tapIng(id, s) {
    const sh = KT.shelf.find(o => o.id === id); if (sh) walk(sh.x, -3.3);
    const ing = ingName(id);
    if (s.take !== id || (KT.hand && KT.hand.ing !== id)) {
      BB.say(ing.en);
      mistake('<span class="emo">' + ing.icon + '</span> <b class="en">' + U.esc(ing.en) + '</b> — זה לא מה שכתוב בשלב הזה');
      return;
    }
    const n = Math.min(9, (KT.hand ? KT.hand.n : 0) + 1);
    setHand({ ing: id, n }); BB.sfx.pop();
    BB.say(s.n > 1 || n > 1 ? W().kitchen.numWord(n) : ing.en);
  }
  function tapStation(st, s) {
    if (st !== 'cust') walk(ST[st].stand[0], ST[st].stand[1]); else walk(CUST.stand[0], CUST.stand[1]);
    if (s.take) {
      if (!KT.hand) { if (st === s.at) BB.toast('🧺 קודם לוקחים מהמדף: <span class="emo">' + ingName(s.take).icon + '</span>', 1800); else mistake('🤔 לא לשם — קראי שוב את השלב'); return; }
      if (st !== s.at) { mistake('🤔 לא לשם — לאן כתוב לשים?'); return; }
      if (KT.hand.n !== s.n) {
        const want = W().kitchen.numWord(s.n);
        mistake('🔢 ספרי שוב! כתוב <b class="en">' + U.esc(want) + '</b>');
        setHand(null); return;
      }
      return ok(s, st);
    }
    if (s.hand) { if (st === s.at) return ok(s, st); mistake('🤔 לא לשם — לאן כתוב לשים?'); return; }
    if (s.act) { if (st === s.at) return ok(s, st); mistake('🤔 קראי שוב — מה עושים ואיפה?'); return; }
    if (s.from) {
      if (!KT.hand) {
        if (st !== s.from) { mistake('🤔 קראי שוב — מאיפה לוקחים?'); return; }
        if (st === 'oven' && KT.baking > 0) { BB.toast('⏳ עוד רגע… זה עדיין באפייה', 1500); return; }
        const icons = KT.content[st] || []; if (!icons.length) return;
        setContent(st, []); setHand({ dish: icons, from: st }); BB.sfx.pop(); return;
      }
      if (st === s.at) return ok(s, st);
      mistake('🤔 לא לשם — לאן כתוב לשים?');
    }
  }
  function ok(s, st) {
    const kc = W().kitchen;
    BB.learn.record(s.take ? 'w:' + s.take : null, KT.stepMiss === 0 && !KT.stepHelp, 'reading:quests');
    if (KT.stepMiss === 0) { KT.round.coins += 2; BB.coins.add(2, true); }
    BB.sfx.good();
    const h = KT.hand;
    if (s.take && s.hold) setHand(Object.assign({}, h, { washed: true }));
    else if (s.act) { KT.mixT = 1; setContent(st, [s.make]); }
    else {
      const icons = h.dish ? h.dish : Array(h.n).fill(kc.ing[h.ing].icon);
      setHand(null);
      if (st === 'cust') return serve();
      if (st === 'oven') { KT.baking = 1.6; KT.bakeMake = s.make || icons[0]; setContent('oven', ['⏳']); }
      else setContent(st, s.make ? [s.make] : (KT.content[st] || []).concat(icons));
    }
    if (st === 'sink') BB.toast('💦 Splash! שטפת', 1100);
    KT.step++; KT.stepMiss = 0; KT.stepHelp = false; KT.showHe = false; KT.ring.visible = false;
    renderCard();
  }
  function serve() {
    const R = KT.round, kc = W().kitchen; R.served++;
    R.coins += 15; BB.coins.add(15);
    KT.phase = 'served'; KT.thanks = kc.thanks(Math.random);
    BB.say(KT.thanks.en); BB.confetti(60); BB.sfx.gift();
    KT.cust.av.update(0.01, {});
    renderCard(); KT.ring.visible = false;
  }
  function nextCustomer() {
    const R = KT.round;
    customerOut();
    if (R.served >= R.total) {
      KT.phase = 'done'; renderCard();
      setTimeout(() => BB.quest.results({
        b: KT.b, mode: KT.md.id, title: '🍳 המסעדה סגורה להיום!', line: 'בישלת ל-' + R.served + ' לקוחות!', mistakes: R.mistakes, helps: R.helps, coins: R.coins,
        again: () => open(KT.b, KT.md), onExit: () => BB.app.closeKitchen()
      }), 700);
      return;
    }
    KT.phase = 'wait'; renderCard();
    setTimeout(() => { if (BB.app.view === 'kitchen' && KT.round === R) customerIn(); }, 1300);
  }
  function showRing() {
    const s = cur(); if (!s) return;
    let x, z;
    if (s.take && !(KT.hand && KT.hand.n === s.n)) { const sh = KT.shelf.find(o => o.id === s.take); x = sh.x; z = -3.55; }
    else if (s.from && !KT.hand) { x = ST[s.from].x + (s.from === 'oven' ? 0.9 : 0); z = ST[s.from].z + (ST[s.from].x < -4 ? 0 : -0.9); }
    else if (s.at === 'cust') { x = CUST.x; z = CUST.z; }
    else { const p = ST[s.at]; x = p.stand[0]; z = p.stand[1]; }
    KT.ring.position.set(x, 0.06, z); KT.ring.visible = true;
  }

  /* ---------- UI ---------- */
  function renderCard() {
    if (!KT.ui) return;
    const R = KT.round, rec = KT.recipe, c = KT.cust && KT.cust.c;
    let h = '<div class="kcard"><div class="khd"><b>🍳 ' + (KT.phase === 'cook' && rec ? '<span class="en">' + U.esc(rec.title) + '</span> <span class="emo">' + rec.icon + '</span>' : 'המסעדה') + '</b><span class="chip">🪙 ' + KT.round.coins + '</span><span class="chip">👤 ' + Math.min(R.served + (KT.phase === 'served' || KT.phase === 'done' ? 0 : 1), R.total) + '/' + R.total + '</span><button class="x" data-k="exit" aria-label="יציאה">✖</button></div>';
    if (KT.phase === 'wait') h += '<p class="muted" style="margin:6px 0">👋 לקוח חדש נכנס…</p>';
    else if (KT.phase === 'order') {
      h += '<div class="korder"><span class="emo">' + c.icon + '</span><div><b class="en">' + U.esc(c.label) + ':</b><p class="en ksay">' + U.esc(rec.order.en) + '</p>' + (KT.showHe ? '<p class="khe">' + U.esc(rec.order.he) + '</p>' : '') + '</div></div>' +
        '<div class="row"><button class="btn s sm" data-k="say">🔊</button>' + (KT.showHe ? '' : '<button class="btn l sm" data-k="he">🇮🇱 תרגום</button>') + '<button class="btn y sm" data-k="book">📖 ספר המתכונים</button></div>';
    } else if (KT.phase === 'cook') {
      h += '<ol class="ksteps">' + rec.steps.map((s, k) => '<li class="kstep' + (k < KT.step ? ' done' : k === KT.step ? ' cur' : '') + '"><span class="kn">' + (k < KT.step ? '✓' : k + 1) + '</span><span class="en kt">' + U.esc(s.en) + '</span>' +
        (k === KT.step ? '<span class="kb"><button class="btn s sm" data-k="say" aria-label="להקשיב">🔊</button>' + (KT.showHe ? '' : '<button class="btn l sm" data-k="he" aria-label="תרגום">🇮🇱</button>') + '</span>' : '') +
        (k === KT.step && KT.showHe ? '<span class="khe">' + U.esc(s.he) + '</span>' : '') + '</li>').join('') + '</ol>';
    } else if (KT.phase === 'served') {
      h += '<div class="korder"><span class="emo">' + c.icon + '</span><div><b class="en">' + U.esc(c.label) + ':</b><p class="en ksay">' + U.esc(KT.thanks.en) + '</p></div></div><p class="qgift">🪙 +15 מטבעות!</p>' +
        '<div class="row"><button class="btn s sm" data-k="say">🔊</button><button class="btn g" data-k="next">' + (R.served >= R.total ? '🏁 סיום' : '👤 ללקוח הבא') + '</button></div>';
    } else h += '<p style="margin:6px 0">🎉 כל הכבוד!</p>';
    h += '</div>';
    U.$('.kwrap', KT.ui).innerHTML = h;
    U.$$('[data-k]', KT.ui).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); act(b.dataset.k); }));
    renderBar(); fit();
  }
  function renderBar() {
    if (!KT.ui) return;
    const h = KT.hand, kc = W().kitchen;
    let bar = '';
    if (h) bar = '<span class="chip khand">✋ <span class="emo">' + (h.dish ? h.dish.join('') : kc.ing[h.ing].icon + (h.n > 1 ? ' ×' + h.n : '')) + '</span></span><button class="btn w sm" data-k="drop">↩️ להחזיר</button>';
    else if (KT.phase === 'cook') bar = '<span class="chip khand muted">✋ הידיים ריקות · לחצי על משהו במטבח</span>';
    U.$('.hbar', KT.ui).innerHTML = bar;
    U.$$('[data-k]', U.$('.hbar', KT.ui)).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); act(b.dataset.k); }));
  }
  function act(a) {
    BB.sfx.click();
    const s = cur();
    if (a === 'exit') return exitAsk();
    if (a === 'say') BB.say(KT.phase === 'order' ? KT.recipe.order.en : KT.phase === 'served' ? KT.thanks.en : s ? s.en : '');
    else if (a === 'he') { KT.showHe = true; if (!KT.stepHelp) { KT.stepHelp = true; KT.round.helps++; } renderCard(); }
    else if (a === 'book') bookOpen();
    else if (a === 'next') nextCustomer();
    else if (a === 'drop') {
      const h = KT.hand; if (!h) return;
      if (h.dish) setContent(h.from, h.dish);
      setHand(null);
    }
  }
  async function exitAsk() {
    const yes = await BB.ui.confirm('לסגור את המסעדה? המשימה לא תיחשב, אבל המטבעות שהרווחת נשארים שלך 🪙', 'לצאת', 'להמשיך לבשל');
    if (!yes) return;
    BB.app.closeKitchen();
    BB.app.afterLesson();
  }

  /* ---------- lifecycle ---------- */
  function open(b, md) {
    if (!W().kitchen) { BB.toast('המטבח סגור כרגע', 1500); return; }
    if (!KT.built) init();
    KT.b = b; KT.md = md;
    buildShelf();
    if (KT.av) { KT.player.remove(KT.av.root); K.disposeTree(KT.av.root); }
    KT.av = BB.avatar.build(S().outfit); KT.player.add(KT.av.root);
    KT.player.position.set(1.5, 0, -2.2); KT.player.rotation.y = 0.5; KT.target = null;
    if (KT.cust) { KT.scene.remove(KT.cust.g); K.disposeTree(KT.cust.g); KT.tap.splice(KT.tap.indexOf(KT.cust.g), 1); KT.cust = null; }
    if (KT.oldCust) { KT.oldCust.forEach(cu => { KT.scene.remove(cu.g); K.disposeTree(cu.g); }); }
    KT.oldCust = [];
    KT.round = { total: 3, served: 0, mistakes: 0, helps: 0, coins: 0, seenCust: [], seenRec: [] };
    KT.baking = 0; KT.ring.visible = false; KT.topRes = 0;
    if (!KT.ui) { KT.ui = U.el('div'); KT.ui.id = 'kview'; KT.ui.innerHTML = '<div class="kwrap"></div><div class="hbar"></div>'; document.body.appendChild(KT.ui); }
    KT.ui.style.display = '';
    BB.app.setView('kitchen');
    resize(innerWidth, innerHeight);
    customerIn();
  }
  function close() {
    if (KT.ui) KT.ui.style.display = 'none';
    KT.ring && (KT.ring.visible = false);
  }
  function collide(p) {
    p.x = U.clamp(p.x, -4.4, 4.6); p.z = U.clamp(p.z, -3.4, 4.6);
    const x0 = ISL.x0 - 0.35, x1 = ISL.x1 + 0.35, z0 = ISL.z0 - 0.35, z1 = ISL.z1 + 0.35;
    if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
      const m = [[p.x - x0, 'x', x0], [x1 - p.x, 'x', x1], [p.z - z0, 'z', z0], [z1 - p.z, 'z', z1]].sort((a, b) => a[0] - b[0])[0]; p[m[1]] = m[2];
    }
    if (p.x < -3.3 && p.z > -2.8 && p.z < 2.1) p.x = -3.3;
  }
  function update(dt) {
    KT.t += dt; const P = KT.player.position; let sp = 0;
    if (KT.target) {
      const dx = KT.target.x - P.x, dz = KT.target.z - P.z, d = Math.hypot(dx, dz);
      if (d < 0.12) KT.target = null;
      else {
        const bx = P.x, bz = P.z; P.x += dx / d * Math.min(d, 5 * dt); P.z += dz / d * Math.min(d, 5 * dt); collide(P);
        if (Math.hypot(P.x - bx, P.z - bz) < 0.002) KT.target = null;
        KT.player.rotation.y = Math.atan2(dx, dz); sp = 0.8;
      }
    }
    if (KT.av) KT.av.update(dt, { speed: sp });
    const cu = KT.cust;
    if (cu) moveCust(cu, dt);
    (KT.oldCust || []).forEach(o => moveCust(o, dt));
    if (KT.baking > 0) {
      KT.baking -= dt; KT.ovenWin.material.emissive.setRGB(0.6 + Math.sin(KT.t * 10) * 0.3, 0.25, 0);
      if (KT.baking <= 0) { KT.baking = 0; KT.ovenWin.material.emissive.setRGB(0, 0, 0); setContent('oven', [KT.bakeMake]); BB.sfx.coin(); BB.toast('🔔 Ding! מוכן!', 1200); }
    }
    if (KT.mixT > 0) { KT.mixT -= dt; KT.bowl.rotation.y += dt * 14; KT.bowl.position.y = 1.05 + Math.abs(Math.sin(KT.t * 20)) * 0.06; if (KT.mixT <= 0) { KT.bowl.rotation.y = 0; KT.bowl.position.y = 1.05; } }
    if (KT.ring.visible) KT.ring.scale.setScalar(1 + Math.sin(KT.t * 5) * 0.12);
  }
  function moveCust(cu, dt) {
    const g = cu.g, dx = cu.goal[0] - g.position.x, dz = cu.goal[1] - g.position.z, d = Math.hypot(dx, dz);
    let sp = 0;
    if (d > 0.08) { g.position.x += dx / d * Math.min(d, 3 * dt); g.position.z += dz / d * Math.min(d, 3 * dt); g.rotation.y = Math.atan2(dx, dz); sp = 0.7; }
    else if (cu.leaving) { if (!cu.gone) { cu.gone = true; KT.scene.remove(g); K.disposeTree(g); KT.oldCust = KT.oldCust.filter(x => x !== cu); } return; }
    else { g.rotation.y = -Math.PI / 2; if (KT.phase === 'wait' && cu === KT.cust) { KT.phase = 'order'; BB.sfx.pop(); renderCard(); } }
    cu.av.update(dt, { speed: sp, emote: KT.phase === 'served' && cu === KT.cust ? 'em_wave' : null, emoteT: KT.t % 2 });
    if (cu.leaving && cu === KT.cust) { KT.oldCust.push(cu); KT.tap.splice(KT.tap.indexOf(cu.g), 1); KT.cust = null; }
  }
  function tap(cx, cy) {
    if (BB.ui.blocking()) return;
    ray.setFromCamera(new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), KT.camera);
    const hits = ray.intersectObjects(KT.tap, true);
    for (const h of hits) { const kt = h.object.userData.kt; if (kt) { tapObj(kt); return; } }
    const p = new V3(); if (ray.ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), 0), p)) walk(p.x, p.z);
  }
  function fit() {
    if (!KT.camera) return;
    const W0 = innerWidth, H = innerHeight, a = W0 / H;
    const card = U.$('.kcard', KT.ui); const r = card ? card.getBoundingClientRect() : { right: 0 };
    const side = W0 >= 900;                       // wide screens: card on the left, room on the right
    // the space the card takes at the top: it only grows during a visit, so the room doesn't jump back and forth
    if (!side && card) KT.topRes = Math.max(KT.topRes, Math.min(r.bottom + 6, H * 0.5));
    const top = side ? 0 : (KT.topRes || Math.min(H * 0.3, 240));
    const bot = 64;
    const avail = Math.max(0.35, (H - top - bot) / H);
    const tall = a < 0.8;                         // phones: look from the side, so the long room runs along the tall screen
    if (KT.sign) KT.sign.visible = KT.upper.visible = !tall;   // from the side they would hide the ingredients
    if (tall) { fitBox(W0, H, top, bot, avail); return; }
    const k = ((a < 1 ? U.clamp(1.25 / a, 1.15, 2.45) : (a < 1.3 ? 1.1 : 1)) / Math.pow(avail, 0.8) * (side ? 0.9 : 0.66)) * KT.zoom;
    const tgt = new V3(-0.2, 1.2, -0.4), off = new V3(9.6, 8.6, 11.2).multiplyScalar(k);
    KT.camera.position.copy(tgt).add(off); KT.camera.lookAt(tgt);
    if (side) KT.camera.setViewOffset(W0, H, -(r.right) / 2.4, 0, W0, H);
    else KT.camera.setViewOffset(W0, H, 0, -(top - bot) / 2, W0, H);
  }
  /* Phones: the closest camera that still shows every station, the shelf and the customer, in the space under the card. */
  const ROOM = new THREE.Box3(new V3(-5.1, 0, -5), new V3(4.8, 2.6, 2.1)), SIDE = new V3(7.5, 13.2, 0.01).normalize();
  function fitBox(W0, H, top, bot, avail) {
    const cam = KT.camera, tgt = ROOM.getCenter(new V3()), pts = [], v = new V3();
    [ROOM.min.x, ROOM.max.x].forEach(x => [ROOM.min.y, ROOM.max.y].forEach(y => [ROOM.min.z, ROOM.max.z].forEach(z => pts.push(new V3(x, y, z)))));
    cam.clearViewOffset();
    const at = d => { cam.position.copy(tgt).addScaledVector(SIDE, d); cam.lookAt(tgt); cam.updateMatrixWorld(); };
    const span = () => { let lo = 9, hi = -9, wx = 0; pts.forEach(p => { v.copy(p).project(cam); wx = Math.max(wx, Math.abs(v.x)); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }); return { lo, hi, wx }; };
    let a = 3, b = 80;
    for (let i = 0; i < 26; i++) { const m = (a + b) / 2; at(m); const s = span(); if (s.wx <= 0.96 && s.hi - s.lo <= 2 * avail * 0.97) b = m; else a = m; }
    at(b); const s = span(), mid = (s.lo + s.hi) / 2;   // center the room in the free band, then apply her zoom
    at(b * KT.zoom);
    cam.setViewOffset(W0, H, 0, -(mid * H / 2) - (top - bot) / 2, W0, H);
  }
  function resize(w, h) { if (!KT.camera) return; KT.camera.aspect = w / h; KT.camera.updateProjectionMatrix(); fit(); }
  function setZoom(z) { KT.zoom = U.clamp(z, 0.62, 1.3); fit(); }

  return { open, close, update, resize, tap, setZoom, KT, _tapObj: kt => tapObj(kt), get scene() { return KT.scene; }, get camera() { return KT.camera; } };
})();
