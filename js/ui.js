'use strict';
/* Screens and panels: HUD, modals, sheets, wardrobe studio, missions, progress, worlds, settings, onboarding, daily rewards. */
BB.ui = (function () {
  const U = BB.util, I = BB.items, K = BB.kit;
  const S = () => BB.S();
  const W = () => BB.app.world;
  const layer = () => U.$('#layer');
  const stack = [];

  /* ---------- layer stack ---------- */
  function push(el) { layer().appendChild(el); stack.push(el); sync(); }
  function pop(el) { const k = stack.indexOf(el); if (k >= 0) stack.splice(k, 1); if (el.parentNode) el.parentNode.removeChild(el); sync(); }
  function sync() {
    const town = BB.app.view === 'town', hard = stack.filter(x => !x.classList.contains('empick-wrap')).length;
    U.$('#hud').classList.toggle('hide', !town || hard > 0 || !BB.app.booted);
    U.$('#joy').style.visibility = town && !hard ? '' : 'hidden';
    if (stack.length) prompt(null);
  }
  const blocking = () => stack.length > 0;
  function modal(o) {
    const el = U.el('div', 'modal'); const closable = o.closable !== false;
    el.innerHTML = '<div class="card" role="dialog" aria-modal="true"><div class="hd"><h2>' + (o.title || '') + '</h2>' + (closable ? '<button class="x" aria-label="סגירה">✖</button>' : '') + '</div><div class="bd"></div></div>';
    const bd = U.$('.bd', el); if (typeof o.body === 'string') bd.innerHTML = o.body; else if (o.body) bd.appendChild(o.body);
    const api = { el, card: U.$('.card', el), bd, closed: false, close() { if (api.closed) return; api.closed = true; pop(el); if (o.onClose) o.onClose(); } };
    if (closable) { U.$('.x', el).addEventListener('click', () => { BB.sfx.click(); api.close(); }); el.addEventListener('click', e => { if (e.target === el) api.close(); }); }
    push(el); return api;
  }
  function sheet(o) {
    const el = U.el('div'); el.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    el.innerHTML = '<div class="sheet"><div class="hd"><h2>' + (o.title || '') + '</h2><button class="x" aria-label="סגירה">✖</button></div><div class="tabs"></div><div class="sbody"></div><div class="sfoot"></div></div>';
    const api = { el, hd: U.$('.hd', el), tabs: U.$('.tabs', el), sbody: U.$('.sbody', el), sfoot: U.$('.sfoot', el), closed: false,
      close() { if (api.closed) return; api.closed = true; pop(el); if (o.inset) BB.app.setInset(0, 0); if (o.onClose) o.onClose(); } };
    U.$('.x', el).addEventListener('click', () => { BB.sfx.click(); api.close(); });
    push(el);
    if (o.inset) { const r = U.$('.sheet', el).getBoundingClientRect(); if (U.wide()) BB.app.setInset(0, r.width); else BB.app.setInset(r.height, 0); }
    return api;
  }
  function confirm(text, yes, no) {
    return new Promise(res => {
      const m = modal({ title: '🤔', body: '<p style="font-size:19px;line-height:1.45;margin:0 0 16px">' + text + '</p><div class="row center"><button class="btn" data-y>' + (yes || 'כן') + '</button><button class="btn l" data-n>' + (no || 'לא') + '</button></div>', onClose: () => res(false) });
      U.$('[data-y]', m.bd).addEventListener('click', () => { BB.sfx.click(); res(true); m.close(); });
      U.$('[data-n]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); });
    });
  }

  /* ---------- HUD ---------- */
  function countdown() {
    const w = W(); if (!w || !w.testDate) return '';
    const d = U.daysBetween(U.dayKey(), w.testDate);
    if (d > 1) return innerWidth < 600 ? '⏳ ' + d + ' ימים' : '⏳ עוד ' + d + ' ימים למבחן';
    if (d === 1) return '⏳ המבחן מחר!';
    if (d <= 0 && d > -5) return '📝 שבוע המבחן — בהצלחה!';
    return '';
  }
  function hud() {
    const s = S(), B = s.bonus, d = BB.app.daily(), done = d.list.filter(x => x.done).length, H = BB.app.hunt();
    const freshW = I.wear.filter(i => s.fresh[i.id]).length, freshF = I.furn.filter(i => s.fresh[i.id]).length;
    const cd = countdown();
    let hunt = '';
    if (H && !H.done) hunt = '<div class="hunt" title="מצאי את האותיות בעיר">' + H.word.split('').map((c, k) => '<b class="' + (H.got.indexOf(k) >= 0 ? 'got' : '') + '">' + (H.got.indexOf(k) >= 0 ? U.esc(c.toUpperCase()) : '?') + '</b>').join('') + '</div>';
    U.$('#hud').innerHTML =
      '<div class="top"><div class="chips"><span class="chip name">' + (s.name ? U.esc(s.name) : 'גליז') + '</span><button class="chip coin" data-a="shop" title="מטבעות — לחנות">🪙 <b>' + (s.coins || 0) + '</b></button><span class="chip" title="ימים ברצף">🔥 ' + s.streak.count + '</span><span class="chip" title="רמזים">💡 ' + B.hints + '</span><span class="chip" title="מגנים">🛡️ ' + B.shields + '</span>' + (B.lucky ? '<span class="chip" title="שיעורי מזל">🍀 ' + B.lucky + '</span>' : '') + '</div>' +
      '<div class="chips">' + (cd ? '<span class="chip">' + cd + '</span>' : '') + '<button class="mini cam" data-a="cam" aria-label="להחזיר את המבט" title="להחזיר את המבט">🧭</button><button class="mini fr" data-a="friends" aria-label="לשחק עם חברות" title="לשחק עם חברות">👭' + (BB.net && BB.net.live() ? '<span class="badge on">' + Object.keys(BB.net.peers).length + '</span>' : '') + '</button><button class="mini" data-a="worlds" aria-label="עולמות">🌍</button><button class="mini" data-a="settings" aria-label="הגדרות">⚙️</button></div></div>' +
      '<div class="mid"><button class="mission-pill' + (d.complete ? ' done' : '') + '" data-a="missions">' + (d.complete ? '✅ כל המשימות הושלמו!' : '⭐ משימות ' + done + '/' + d.list.length) + '</button>' + hunt + (BB.quest ? BB.quest.hudHtml() : '') + (BB.adv ? BB.adv.hudHtml() : '') + '</div>' +
      '<div class="side"><button class="rbtn" data-a="missions">📋<small>משימות</small></button><button class="rbtn shopb" data-a="shop">🛍️<small>חנות</small></button><button class="rbtn" data-a="wardrobe">👕<small>בגדים</small>' + (freshW ? '<span class="badge">' + freshW + '</span>' : '') + '</button>' +
      '<button class="rbtn" data-a="house">🏠<small>הבית</small>' + (freshF ? '<span class="badge">' + freshF + '</span>' : '') + '</button><button class="rbtn" data-a="progress">📊<small>התקדמות</small></button></div>' +
      '<div class="act">' + (BB.net && BB.net.live() ? '<button class="sayb" data-a="phrase" aria-label="להגיד משהו">💬</button>' : '') + '<button class="emob" data-a="emote" aria-label="תנועה (לחיצה ארוכה: כל התנועות)" title="לחיצה ארוכה: כל התנועות">💃<i></i></button><button id="jumpBtn" data-a="jump" aria-label="קפיצה">⬆️</button></div>' +
      '<div class="keys-hint">⌨️ חצים ללכת · רווח לקפוץ · Enter להיכנס · 🖱️ גרירה = לסובב · גלגלת = זום · Q/E לסובב</div>';
    U.$$('[data-a]', U.$('#hud')).forEach(b => { if (b.dataset.a !== 'emote') b.addEventListener('click', e => { e.stopPropagation(); action(b.dataset.a); }); });
    bindEmote(U.$('.emob', U.$('#hud')));
    sync();
  }
  function action(a) {
    BB.sfx.ensure();
    if (a === 'jump') { BB.town.jump(); return; }
    if (a === 'emote') { BB.town.emote(S().outfit.emote || 'em_wave'); return; }
    BB.sfx.click();
    if (a === 'missions') missions();
    else if (a === 'wardrobe') wardrobe();
    else if (a === 'house') BB.app.openHouse();
    else if (a === 'progress') progress();
    else if (a === 'worlds') worlds();
    else if (a === 'settings') settings();
    else if (a === 'quest') BB.quest.showLetter();
    else if (a === 'adv') BB.adv.showStage();
    else if (a === 'cam') BB.town.resetView();
    else if (a === 'friends') BB.friends.open();
    else if (a === 'phrase') BB.friends.phrases();
    else if (a === 'shop') BB.shop.open();
  }
  /* ---------- the dance button: tap = your dance, long press (or right click) = all the moves ---------- */
  function bindEmote(eb) {
    if (!eb) return;
    let t = null, long = false;
    const cancel = () => { clearTimeout(t); t = null; };
    eb.addEventListener('pointerdown', e => { e.stopPropagation(); long = false; cancel(); t = setTimeout(() => { t = null; long = true; BB.sfx.pop(); emotePicker(eb); }, 430); });
    eb.addEventListener('pointerup', e => { e.stopPropagation(); if (t) { cancel(); if (!long) action('emote'); } });
    eb.addEventListener('pointerleave', cancel); eb.addEventListener('pointercancel', cancel);
    eb.addEventListener('contextmenu', e => { e.preventDefault(); cancel(); if (!long) { long = true; emotePicker(eb); } });
    eb.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) action('emote'); });
  }
  function emotePicker(anchor) {
    if (stack.some(x => x.classList && x.classList.contains('empick-wrap'))) return;
    const cur = S().outfit.emote || 'em_wave', list = I.wear.filter(i => i.cat === 'emote' && I.shown(i));
    const el = U.el('div', 'empick-wrap');
    el.innerHTML = '<div class="empick" role="dialog" aria-label="כל התנועות"><div class="hd"><button class="x" data-x aria-label="סגירה">✖</button><b>💃 כל התנועות</b><small>לחיצה ארוכה על 💃 פותחת את זה</small></div><div class="grid">' +
      list.map(it => {
        const own = I.owns(it.id), p = own ? null : BB.shop.price(it);
        return '<button class="it' + (it.id === cur ? ' on' : '') + (own ? '' : (p == null ? ' lock' : ' buy')) + '" data-id="' + it.id + '"><span class="emo">' + it.icon + '</span><span class="nm">' + U.esc(it.he) + '<i>' + U.esc(it.en) + '</i></span>' +
          (own ? '' : '<span class="price' + (p != null && BB.coins.get() < p ? ' no' : '') + '">' + (p == null ? '🏆' : '🪙 ' + p) + '</span>') + '</button>';
      }).join('') + '</div></div>';
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const close = () => { removeEventListener('keydown', esc, true); pop(el); };
    addEventListener('keydown', esc, true);
    el.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === el) { e.preventDefault(); close(); } });
    el.addEventListener('contextmenu', e => e.preventDefault());
    U.$('[data-x]', el).addEventListener('click', () => { BB.sfx.click(); close(); });
    U.$$('[data-id]', el).forEach(b => b.addEventListener('click', () => {
      const it = I.byId[b.dataset.id]; close();
      if (I.owns(it.id)) { S().outfit.emote = it.id; BB.store.save(); BB.town.emote(it.id); BB.say(it.en); return; }
      if (it.rare) { BB.sfx.bad(); BB.toast(it.how ? '🏆 ' + U.esc(it.how) : '🏆 פרס מיוחד על ימים ברצף!', 2600); return; }
      BB.sfx.click(); wardrobe(null, { cat: 'emote', preview: it.id });
    }));
    push(el);
    const r = anchor.getBoundingClientRect(), box = U.$('.empick', el);
    box.style.bottom = Math.max(8, innerHeight - r.top + 10) + 'px';
    box.style.right = Math.max(8, Math.min(innerWidth - r.right, innerWidth - box.offsetWidth - 8)) + 'px';
  }

  let promptB = null;
  function prompt(b) {
    const el = U.$('#prompt');
    if (!b || stack.length || BB.app.view !== 'town') { el.style.display = 'none'; promptB = null; return; }
    promptB = b;
    el.innerHTML = '<button class="btn y">🚪 להיכנס: ' + b.emoji + ' ' + U.esc(b.name.he) + (U.isTouch() ? '' : ' <small style="opacity:.6">(Enter)</small>') + '</button>';
    el.style.display = 'block';
    U.$('button', el).onclick = () => { BB.sfx.click(); BB.app.enterBuilding(b); };
  }

  /* ---------- wear ---------- */
  function wear(it) {
    const o = S().outfit;
    if (it.cat === 'pattern') o.topPattern = it.id; else o[it.cat] = it.id;
    delete S().fresh[it.id];
    BB.store.save(); BB.app.refreshAvatar();
  }

  /* ---------- studio (wardrobe 3D) ---------- */
  const ST = { scene: null, camera: null, holder: null, av: null, pet: null, rot: 0.35, drag: null, t: 0, emote: null, et: 0 };
  function studioInit() {
    const sc = ST.scene = new THREE.Scene(); sc.background = K.gradientTex('#ffd6ec', '#c9ecff');
    ST.camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 100);
    sc.add(new THREE.HemisphereLight('#ffffff', '#ffd1e6', 0.5)); sc.add(new THREE.AmbientLight('#ffffff', 0.14));
    const d = new THREE.DirectionalLight('#ffffff', 0.55); d.position.set(3, 7, 5); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); sc.add(d);
    const pod = K.mesh(K.G.cyl(1.7, 1.8, 0.3, 48), K.clothMat('#ffffff', 'p_stars', '#ffd6ec'), 0, -0.15, 0); pod.receiveShadow = true; pod.castShadow = false; sc.add(pod);
    const ring = K.mesh(K.G.torus(1.75, 0.07, 8, 60), '#ff4f9a', 0, 0.0, 0); ring.rotation.x = Math.PI / 2; sc.add(ring);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 40), K.mat('#ffe6f3')); fl.rotation.x = -Math.PI / 2; fl.position.y = -0.3; fl.receiveShadow = true; sc.add(fl);
    ST.deco = [];
    for (let i = 0; i < 9; i++) {
      const sh = i % 2 ? K.heartShape(0.25) : K.starShape(0.3, 0.14); const m = K.mesh(K.extrude(sh, 0.08), K.mat(['#ffd43b', '#ff7ab8', '#7b5cff', '#38b6ff'][i % 4]));
      const a = i / 9 * Math.PI * 2; m.position.set(Math.cos(a) * 3.6, 1 + (i % 3) * 1.1, Math.sin(a) * 3.6 - 1.5); sc.add(m); ST.deco.push(m);
    }
    ST.holder = new THREE.Group(); sc.add(ST.holder);
  }
  function studioBuild() {
    if (ST.av) { ST.holder.remove(ST.av.root); K.disposeTree(ST.av.root); }
    const o = ST.preview || S().outfit;
    ST.av = BB.avatar.build(o); ST.holder.add(ST.av.root);
    if (ST.pet) { ST.holder.remove(ST.pet); K.disposeTree(ST.pet); ST.pet = null; }
    const p = o.pet; if (p && p !== 'pet_none') { ST.pet = BB.avatar.buildPet(p); ST.pet.position.set(1.1, 0, 0.5); ST.pet.rotation.y = -0.4; ST.holder.add(ST.pet); }
  }
  function studioFit() {
    if (!ST.camera) return;
    const ins = BB.app.inset, Hh = innerHeight, avail = Math.max(0.3, (Hh - ins.bottom) / Hh), a = innerWidth / innerHeight;
    const availW = Math.max(0.3, (innerWidth - ins.right) / innerWidth) * a;
    const visH = Math.max(3.9 / avail, 2.8 / Math.max(0.35, availW));
    const dist = visH / (2 * Math.tan(THREE.MathUtils.degToRad(ST.camera.fov / 2)));
    ST.camera.position.set(0, 1.45 + dist * 0.06, dist); ST.camera.lookAt(0, 1.4, 0);
  }
  const studio = {
    open() { if (!ST.scene) studioInit(); studioBuild(); ST.rot = 0.35; studio.resize(innerWidth, innerHeight); },
    update(dt) {
      ST.t += dt; ST.holder.rotation.y = ST.rot;
      if (ST.emote) { ST.et += dt; if (ST.et > 2.8) ST.et = 0; }
      if (ST.av) ST.av.update(dt, { speed: 0, emote: ST.emote && ST.et < 2.3 ? ST.emote : null, emoteT: ST.et });
      if (ST.pet) ST.pet.userData.update(dt, 0);
      ST.deco.forEach((m, i) => { m.rotation.y = ST.t * 0.8 + i; m.position.y += Math.sin(ST.t * 1.5 + i) * 0.002; });
    },
    resize(w, h) { if (!ST.camera) return; ST.camera.aspect = w / h; ST.camera.updateProjectionMatrix(); studioFit(); },
    pointer(type, x) {
      if (type === 'down') ST.drag = { x, r: ST.rot };
      else if (type === 'move' && ST.drag) ST.rot = ST.drag.r + (x - ST.drag.x) * 0.012;
      else if (type === 'up') ST.drag = null;
    },
    rebuild: studioBuild,
    get scene() { return ST.scene; }, get camera() { return ST.camera; }
  };

  /* ---------- wardrobe ---------- */
  const COLOR_KEY = { top: 'topColor', bottom: 'bottomColor', shoes: 'shoesColor', head: 'headColor', back: 'backColor', neck: 'neckColor' };
  const NO_COLOR = { hd_santa: 1, hd_antlers: 1, hd_menorah: 1, nk_lights: 1, nk_magen: 1, bk_sack: 1 };   // these come in one look
  function wardrobe(onDone, opts) {
    opts = opts || {};
    let cat = opts.cat || 'hair', patTarget = 'top', prev = null;
    ST.preview = null;
    BB.app.setView('studio');
    const title = () => '👕 הארון שלי <span class="chip coin" style="font-size:15px">🪙 ' + BB.coins.get() + '</span>';
    const sh = sheet({ title: title(), inset: true, onClose: () => { ST.preview = null; ST.emote = null; I.wear.forEach(i => { delete S().fresh[i.id]; }); BB.store.save(); BB.app.refreshAvatar(); BB.app.setView('town'); hud(); if (onDone) onDone(); } });
    sh.tabs.innerHTML = I.wearCats.map(c => {
      const fresh = I.wear.some(i => i.cat === c[0] && S().fresh[i.id]);
      return '<button class="tab' + (c[0] === cat ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + ' ' + c[2] + (fresh ? '<span class="dot"></span>' : '') + '</button>';
    }).join('');
    U.$$('.tab', sh.tabs).forEach(t => t.addEventListener('click', () => { cat = t.dataset.c; U.$$('.tab', sh.tabs).forEach(x => x.classList.toggle('on', x === t)); BB.sfx.click(); ST.emote = null; unpreview(); draw(); }));
    setTimeout(() => { const t = U.$('.tab.on', sh.tabs); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 50);
    const apply = () => { BB.store.save(); if (prev) ST.preview = previewOf(prev); studio.rebuild(); };
    const swatches = (list, cur, attr) => '<div class="sw">' + list.map(c => '<button aria-label="צבע" class="' + (cur === c ? 'on' : '') + '" ' + attr + '="' + c + '" style="background:' + c + '"></button>').join('') + '</div>';
    function itemBtn(it, on) {
      const locked = !I.owns(it.id), p = locked ? BB.shop.price(it) : null;
      return '<button class="it' + (on || (prev && prev.id === it.id) ? ' on' : '') + (locked ? (p == null ? ' lock' : ' buy') : '') + '" data-id="' + it.id + '"><span class="emo">' + it.icon + '</span><span class="nm">' + U.esc(it.he) + '<i>' + U.esc(it.en) + '</i></span>' +
        (S().fresh[it.id] ? '<span class="new">חדש!</span>' : '') + (locked && p != null ? '<span class="price' + (BB.coins.get() < p ? ' no' : '') + '">🪙 ' + p + '</span>' : '') + (locked && p == null ? '<span class="price">🏆</span>' : '') + '</button>';
    }
    function draw() {
      const o = S().outfit; let h = '';
      if (cat === 'skin') {
        h += '<div class="lbl">צבע עור</div>' + swatches(I.skins, o.skin, 'data-skin') + '<div class="lbl">צבע עיניים</div>' + swatches(I.eyes, o.eyes, 'data-eyes');
      } else {
        let list = I.wear.filter(i => i.cat === cat && I.shown(i));
        const own = list.filter(i => I.owns(i.id)), lock = list.filter(i => !I.owns(i.id));
        let curId = cat === 'pattern' ? o[patTarget + 'Pattern'] : o[cat];
        if (cat === 'emote') curId = o.emote || 'em_wave';
        if (cat === 'pattern') h += '<div class="seg"><button data-pt="top" class="' + (patTarget === 'top' ? 'on' : '') + '">👕 על החולצה</button><button data-pt="bottom" class="' + (patTarget === 'bottom' ? 'on' : '') + '">👖 על המכנסיים</button></div>';
        if (COLOR_KEY[cat] && !(cat === 'head' && o.head === 'hd_none') && !(cat === 'back' && o.back === 'bk_none') && !(cat === 'neck' && (!o.neck || o.neck === 'nk_none')) && !NO_COLOR[o[cat]]) h += '<div class="lbl">🎨 צבע</div>' + swatches(I.colors, o[COLOR_KEY[cat]], 'data-col');
        if (cat === 'pattern') h += '<div class="lbl">🎨 צבע ההדפס</div>' + swatches(I.colors, o[patTarget + 'Accent'], 'data-acc');
        h += '<div class="lbl">' + (cat === 'emote' ? 'בחרי תנועה לכפתור 💃' : 'יש לי (' + own.length + ')') + '</div><div class="grid">' + own.map(i => itemBtn(i, i.id === curId)).join('') + '</div>';
        if (lock.length) h += '<div class="lbl" style="margin-top:14px">🛍️ אפשר לקנות (' + lock.length + ') — לחצי כדי למדוד!</div><div class="grid">' + lock.map(i => itemBtn(i, false)).join('') + '</div>';
      }
      if (opts.note) h = '<div class="xnote">' + opts.note + '</div>' + h;
      sh.sbody.innerHTML = h;
      U.$$('[data-skin]', sh.sbody).forEach(b => b.addEventListener('click', () => { S().outfit.skin = b.dataset.skin; BB.sfx.pop(); apply(); draw(); }));
      U.$$('[data-eyes]', sh.sbody).forEach(b => b.addEventListener('click', () => { S().outfit.eyes = b.dataset.eyes; BB.sfx.pop(); apply(); draw(); }));
      U.$$('[data-col]', sh.sbody).forEach(b => b.addEventListener('click', () => { S().outfit[COLOR_KEY[cat]] = b.dataset.col; BB.sfx.pop(); apply(); draw(); }));
      U.$$('[data-acc]', sh.sbody).forEach(b => b.addEventListener('click', () => { S().outfit[patTarget + 'Accent'] = b.dataset.acc; BB.sfx.pop(); apply(); draw(); }));
      U.$$('[data-pt]', sh.sbody).forEach(b => b.addEventListener('click', () => { patTarget = b.dataset.pt; BB.sfx.click(); draw(); }));
      U.$$('[data-id]', sh.sbody).forEach(b => b.addEventListener('click', () => {
        const it = I.byId[b.dataset.id];
        if (!I.owns(it.id)) { if (it.rare) { BB.sfx.bad(); BB.toast(it.how ? '🏆 ' + U.esc(it.how) : '🏆 פרס מיוחד על ימים ברצף!', 2600); return; } tryOn(it); return; }
        unpreview(false);
        delete S().fresh[it.id];
        if (cat === 'emote') { S().outfit.emote = it.id; ST.emote = it.id; ST.et = 0; }
        else if (cat === 'pattern') S().outfit[patTarget + 'Pattern'] = it.id;
        else S().outfit[cat] = it.id;
        BB.sfx.pop(); BB.say(it.en); apply(); draw();
      }));
    }
    function foot() {
      if (prev) {
        const p = BB.shop.price(prev), can = BB.coins.get() >= p;
        sh.sfoot.innerHTML = '<div class="buybar"><span class="emo">' + prev.icon + '</span><span class="tx"><b>' + U.esc(prev.he) + '</b><small>🪙 ' + p + (can ? '' : ' · חסרים ' + (p - BB.coins.get())) + '</small></span></div>' +
          '<button class="btn ' + (can ? 'g' : 'l') + '" data-buy>🛒 לקנות</button><button class="btn w" data-unp aria-label="ביטול">✖</button>';
        U.$('[data-buy]', sh.sfoot).addEventListener('click', () => {
          const it = BB.shop.buy(prev.id); if (!it) return;
          const keep = prev; unpreview(false);
          if (keep.cat === 'emote') S().outfit.emote = keep.id; else if (keep.cat === 'pattern') S().outfit[patTarget + 'Pattern'] = keep.id; else S().outfit[keep.cat] = keep.id;
          BB.store.save(); BB.say(keep.en); apply(); sh.hd.querySelector('h2').innerHTML = title(); draw();
        });
        U.$('[data-unp]', sh.sfoot).addEventListener('click', () => { BB.sfx.click(); unpreview(); draw(); });
        return;
      }
      sh.sfoot.innerHTML = '<button class="btn l" data-r>🎲 הפתעה</button><button class="btn y" data-shop>🛍️ חנות</button><button class="btn g" data-d>✔️ סיום</button>';
      U.$('[data-r]', sh.sfoot).addEventListener('click', () => { randomize(); BB.sfx.gift(); apply(); draw(); });
      U.$('[data-shop]', sh.sfoot).addEventListener('click', () => { BB.sfx.click(); sh.close(); BB.shop.open('packs'); });
      U.$('[data-d]', sh.sfoot).addEventListener('click', () => { BB.sfx.click(); sh.close(); });
    }
    function tryOn(it) {
      prev = it; if (it.cat === 'emote') { ST.emote = it.id; ST.et = 0; }
      ST.preview = previewOf(it); studio.rebuild(); BB.sfx.pop(); BB.say(it.en); foot(); draw();
    }
    function previewOf(it) {
      const o = JSON.parse(JSON.stringify(S().outfit));
      if (it.cat === 'pattern') o[patTarget + 'Pattern'] = it.id; else if (it.cat !== 'emote') o[it.cat] = it.id;
      return o;
    }
    function unpreview(redraw) {
      if (!prev) return; prev = null; ST.preview = null; if (redraw !== false) studio.rebuild(); foot();
    }
    foot();
    draw();
    if (opts.preview && I.byId[opts.preview]) tryOn(I.byId[opts.preview]);
    return sh;
  }
  function randomize() {
    const o = S().outfit, own = cat => I.wear.filter(i => i.cat === cat && I.owns(i.id));
    ['hair', 'hairColor', 'top', 'bottom', 'shoes'].forEach(c => { const l = own(c); if (l.length) o[c] = U.pick(l).id; });
    ['head', 'face', 'neck', 'back', 'hand'].forEach(c => { const l = own(c); if (l.length) o[c] = Math.random() < 0.45 ? U.pick(l).id : l[0].id; });
    o.topColor = U.pick(I.colors); o.bottomColor = U.pick(I.colors); o.shoesColor = U.pick(I.colors); o.headColor = U.pick(I.colors); o.backColor = U.pick(I.colors); o.neckColor = U.pick(I.colors);
    const pats = own('pattern'); o.topPattern = Math.random() < 0.5 && pats.length ? U.pick(pats).id : 'p_plain';
  }

  /* ---------- missions ---------- */
  function missions() {
    const d = BB.app.daily(), s = S();
    const rows = d.list.map((x, k) => {
      const b = W().buildings.find(z => z.id === x.b); if (!b) return '';
      const md = x.mode && b.modes ? b.modes.find(z => z.id === x.mode) : null;
      return '<button class="mrow' + (x.done ? ' done' : '') + '" data-k="' + k + '" style="width:100%;text-align:start"><span class="ic emo">' + (x.done ? '✔️' : (md ? md.emoji : b.emoji)) + '</span><span class="tx"><b>' + (k + 1) + '. ' + U.esc(md ? md.name : b.name.he) + '</b><span>' + b.emoji + ' ' + U.esc(b.name.he) + (x.done ? ' · ' + '⭐'.repeat(x.best || 1) : ' · לחצי ואלך לשם') + '</span></span></button>';
    }).join('');
    const next = I.milestones.find(m => m.d > s.streak.count);
    const nx = next ? I.byId[next.id] : null;
    const body = '<p class="muted" style="margin:0 0 10px">7 משימות · בערך חצי שעה. שיעורים קצרים, וגם הרפתקאות: 🍳 לבשל במסעדה ו-📮 לחלק מכתבים בעיר.</p>' + rows +
      '<div class="reward-box"><b>🎁 כשמסיימים את כל המשימות של היום:</b><br>🪙 100 מטבעות + 🎁 חבילת ענק במתנה<br>🌅 מחר בבוקר: 💡×3 רמזים, 🛡️×2 מגנים, 🍀 שיעור מזל<br>🔥 עוד יום ברצף' +
      (nx ? '<br>🏆 ביום ' + next.d + ' ברצף: <span class="emo">' + nx.icon + '</span> ' + U.esc(nx.he) : '') + '</div>' +
      '<div class="reward-box" style="margin-top:8px"><b>❗ הרפתקאות בעיר:</b> אנשים עם ❗ ליד בית הספר, מגדל השעון, בית המשפחה והלונה פארק צריכים עזרה. 💬 אפשר לדבר עם כל מי שיש מעליו בועה.<br>' +
      '<b>🥚 סודות בעיר: ' + ['duck', 'party', 'night'].filter(k => (s.eggs || {})[k]).length + '/3</b> — יש בעיר 3 סודות מוסתרים. מי ימצא אותם? 🤫</div>';
    const m = modal({ title: d.complete ? '✅ כל המשימות הושלמו!' : '⭐ המשימות של היום', body });
    U.$$('[data-k]', m.bd).forEach(b => b.addEventListener('click', () => {
      const x = d.list[+b.dataset.k]; m.close(); BB.sfx.click();
      BB.app.goTo(x.b, x.mode);
    }));
  }

  /* ---------- progress ---------- */
  function progress() {
    const s = S(), w = W(), c = I.counts();
    let h = '<div class="row" style="gap:8px;margin-bottom:6px"><span class="chip">✅ ' + s.totalCorrect + ' תשובות נכונות</span><span class="chip">🔥 שיא: ' + s.streak.best + ' ימים</span><span class="chip">👕 ' + c.wear + '/' + c.wearAll + '</span><span class="chip">🛋️ ' + c.furn + '/' + c.furnAll + '</span></div>';
    h += '<h3>כמה אני יודעת בכל נושא</h3>';
    Object.keys(w.topics).forEach(k => {
      const t = w.topics[k]; const subs = t.progressKeys ? t.progressKeys() : [[k, t.emoji + ' ' + t.name]];
      subs.forEach(sk => {
        const a = BB.learn.acc(sk[0]), n = BB.learn.count(sk[0]);
        const p = a == null ? 0 : Math.round(a * 100);
        h += '<div class="stat"><span class="nm">' + sk[1] + '</span><div class="bar"><i style="width:' + p + '%;' + (p < 60 && n ? 'background:linear-gradient(90deg,#ff8a3d,#ffd43b)' : '') + '"></i></div><span class="pc">' + (n ? p + '%' : '—') + '</span></div>';
      });
    });
    const weak = w.weakList ? w.weakList(10) : [];
    if (weak.length) h += '<h3>💪 כדאי לתרגל עוד</h3><div class="lcards">' + weak.map((x, i) => '<button class="lc" data-i="' + i + '">' + U.pic(x.pic) + '<b>' + U.esc(x.en) + '</b><span>' + U.esc(x.he || '') + '</span></button>').join('') + '</div>';
    else h += '<p class="muted">כשתשחקי, כאן יופיעו מילים שכדאי לתרגל עוד.</p>';
    h += '<p class="muted" style="font-size:14px;margin-top:14px">💾 ההתקדמות נשמרת ' + (BB.store.cloud ? 'בחשבון שלך' : 'בדפדפן הזה, במכשיר הזה') + '.</p>';
    const m = modal({ title: '📊 ההתקדמות שלי', body: h });
    U.$$('.lc', m.bd).forEach(b => b.addEventListener('click', () => BB.say(weak[+b.dataset.i].say || weak[+b.dataset.i].en)));
  }

  /* ---------- worlds ---------- */
  function worlds() {
    const cur = W().id;
    let h = '<p class="muted" style="margin:0 0 12px">כל עולם הוא נושא ללמידה. הבגדים והבית שלך משותפים לכל העולמות!</p>';
    h += BB.worlds.map(w => '<button class="wcard' + (w.id === cur ? ' cur' : '') + '" data-w="' + w.id + '" style="width:100%;text-align:start"><span class="emo">' + w.emoji + '</span><span style="flex:1"><b style="font-size:18px">' + U.esc(w.name) + '</b><br><span class="muted">' + U.esc(w.sub || '') + '</span></span>' + (w.id === cur ? '<span class="chip">כאן עכשיו</span>' : '') + '</button>').join('');
    h += '<div class="wcard soon"><span class="emo">📚</span><span><b style="font-size:18px">מבחן בלשון</b><br><span class="muted">בקרוב — מביאים את החומר ובונים עולם חדש</span></span></div>';
    h += '<div class="wcard soon"><span class="emo">🔢</span><span><b style="font-size:18px">חשבון</b><br><span class="muted">בקרוב — מביאים את החומר ובונים עולם חדש</span></span></div>';
    const m = modal({ title: '🌍 העולמות שלי', body: h });
    U.$$('[data-w]', m.bd).forEach(b => b.addEventListener('click', () => { m.close(); if (b.dataset.w !== cur) BB.app.switchWorld(b.dataset.w); }));
  }

  /* ---------- settings ---------- */
  function settings() {
    const s = S(), st = s.settings;
    const tog = (k, label) => '<div class="row" style="justify-content:space-between;margin:8px 0"><span style="font-size:17px">' + label + '</span><div class="seg" style="margin:0;width:150px"><button data-k="' + k + '" data-v="1" class="' + (st[k] ? 'on' : '') + '">כן</button><button data-k="' + k + '" data-v="0" class="' + (!st[k] ? 'on' : '') + '">לא</button></div></div>';
    const h = '<div class="lbl">השם שלי</div><input class="field" maxlength="14" value="' + U.esc(s.name) + '" data-name>' +
      tog('sfx', '🔔 צלילים') + tog('voice', '🗣️ קול באנגלית') + tog('slow', '🐢 קול לאט') +
      '<div class="row center" style="margin-top:10px"><button class="btn s sm" data-test>🔊 בדיקת קול</button></div>' +
      '<p class="muted" style="font-size:14px;margin-top:16px">💾 השמירה: ' + (BB.store.cloud ? 'בחשבון שלך — אפשר להמשיך גם במכשיר אחר.' : 'בדפדפן הזה במכשיר הזה.') + '</p>' +
      '<div class="row center" style="margin-top:6px"><button class="btn g sm" data-send>📲 להעביר למכשיר אחר</button><button class="btn w sm" data-recv>📥 לקבל ממכשיר אחר</button></div>' +
      '<div class="row center" style="margin-top:8px"><button class="btn l sm" data-reset>🗑️ להתחיל הכל מחדש</button></div>';
    const m = modal({ title: '⚙️ הגדרות', body: h, onClose: () => { const v = U.$('[data-name]', m.bd).value.trim(); if (v) s.name = v.slice(0, 14); BB.store.save(); BB.app.applySettings(); hud(); } });
    U.$$('[data-k]', m.bd).forEach(b => b.addEventListener('click', () => { st[b.dataset.k] = b.dataset.v === '1'; U.$$('[data-k="' + b.dataset.k + '"]', m.bd).forEach(x => x.classList.toggle('on', x === b)); BB.app.applySettings(); BB.sfx.click(); }));
    U.$('[data-test]', m.bd).addEventListener('click', () => { BB.voice.unlock(); BB.say('Hello! Welcome to Gliz!'); });
    U.$('[data-send]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); BB.transfer.sendOpen(); });
    U.$('[data-recv]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); BB.transfer.receiveOpen(); });
    U.$('[data-reset]', m.bd).addEventListener('click', async () => {
      m.close();
      if (!await confirm('בטוח? כל הבגדים, הבית וההתקדמות יימחקו ואי אפשר להחזיר.', 'כן, למחוק הכל', 'לא, ביטול')) return;
      if (!await confirm('ממש בטוח? 😮 זה ימחק הכל.', 'כן', 'לא')) return;
      BB.app.resetAll();
    });
  }

  /* ---------- onboarding ---------- */
  function onboarding() {
    const m = modal({
      title: '', closable: false,
      body: '<div style="text-align:center"><div class="emo" style="font-size:72px">🏙️</div><h1 class="big-title">ברוכה הבאה לגליז!</h1>' +
        '<p style="font-size:18px;line-height:1.5">עיר שלמה של אנגלית 🇬🇧<br>כל בניין = משחק קצר. כל תשובה נכונה = 🪙 מטבעות לקנות בגדים ורהיטים!</p>' +
        '<div class="lbl" style="text-align:start">איך קוראים לך?</div><input class="field" maxlength="14" placeholder="השם שלי" data-name>' +
        '<div class="row center" style="margin-top:16px"><button class="btn" data-go>✨ בואי נעצב את הדמות שלי</button></div>' +
        '<button class="linkbtn" data-have>📲 כבר יש לי משחק במכשיר אחר</button></div>'
    });
    const inp = U.$('[data-name]', m.bd);
    U.$('[data-have]', m.bd).addEventListener('click', () => { BB.sfx.click(); BB.transfer.receiveOpen(); });
    U.$('[data-go]', m.bd).addEventListener('click', () => {
      BB.sfx.ensure(); BB.voice.unlock();
      const v = inp.value.trim(); if (!v) { inp.focus(); inp.style.borderColor = 'var(--pink)'; BB.sfx.bad(); return; }
      S().name = v.slice(0, 14); BB.store.save(); m.close();
      wardrobe(() => {
        if (S().created) return;
        S().created = true; BB.store.save(); hud();
        const t = modal({
          title: '🗺️ איך משחקים?',
          body: '<div class="mrow"><span class="ic emo">🚶‍♀️</span><span class="tx"><b>הולכים בעיר</b><span>' + (U.isTouch() ? 'עם הג׳ויסטיק, או לחיצה על המקום' : 'עם החצים / WASD, או לחיצה עם העכבר') + '</span></span></div>' +
            '<div class="mrow"><span class="ic emo">🏫</span><span class="tx"><b>נכנסים לבניין</b><span>לחיצה על בניין — ואת שם. בכל בניין יש נושא מהמבחן</span></span></div>' +
            '<div class="mrow"><span class="ic emo">⭐</span><span class="tx"><b>7 משימות כל יום</b><span>בניינים עם כוכב צהוב הם המשימות של היום</span></span></div>' +
            '<div class="mrow"><span class="ic emo">🪙</span><span class="tx"><b>מרוויחים מטבעות</b><span>כל תשובה נכונה = מטבעות. בחנות 🛍️ קונים בגדים, רהיטים וחבילות הפתעה</span></span></div>' +
            '<div class="mrow"><span class="ic emo">🔤</span><span class="tx"><b>ציד אותיות</b><span>אותיות צהובות מסתתרות בעיר. אספי את כולן!</span></span></div>' +
            '<div class="row center" style="margin-top:12px"><button class="btn" data-ok>🚀 יאללה!</button></div>'
        });
        U.$('[data-ok]', t.bd).addEventListener('click', () => { t.close(); BB.say('Let\'s go, ' + S().name + '!'); });
      });
    });
  }

  /* ---------- daily rewards ---------- */
  function dayComplete(r) {
    BB.sfx.fanfare(); BB.confetti(140);
    let h = '<div style="text-align:center"><div class="emo" style="font-size:70px">🏆</div><h1 class="big-title" style="font-size:34px">סיימת את כל המשימות של היום!</h1>' +
      '<p style="font-size:18px">🔥 <b>' + r.streak + '</b> ' + (r.streak === 1 ? 'יום' : 'ימים') + ' ברצף!</p></div>' +
      '<div class="reward-box"><b>🪙 +' + r.coins + ' מטבעות</b><br><b>🎁 חבילת הפתעה במתנה!</b><br><b>🌅 מחכה לך מחר:</b> 💡×3 · 🛡️×2 · 🍀×1' +
      (r.milestone ? '<br><b>🏆 פרס רצף!</b> <span class="emo">' + r.milestone.icon + '</span> ' + U.esc(r.milestone.he) : '') + '</div>' +
      '<div class="row center" style="margin-top:14px"><button class="btn y" data-open>🎁 לפתוח את החבילה</button></div>';
    const m = modal({ title: '🎉 כל הכבוד!', body: h, closable: false });
    U.$('[data-open]', m.bd).addEventListener('click', () => { m.close(); BB.shop.freePack('small', () => { BB.app.refreshAvatar(); hud(); }, r.milestone ? [r.milestone] : []); });
  }
  function newDayBonus(p) {
    BB.sfx.coin();
    const m = modal({
      title: '🌅 בוקר טוב!',
      body: '<p style="font-size:18px;line-height:1.5;margin-top:0">אתמול סיימת את כל המשימות, אז היום יש לך בונוסים:</p><div class="glist">' +
        '<div class="gitem"><span class="emo">💡</span><b>+' + p.hints + '</b><span>רמזים</span></div><div class="gitem"><span class="emo">🛡️</span><b>+' + p.shields + '</b><span>מגנים</span></div><div class="gitem"><span class="emo">🍀</span><b>+' + p.lucky + '</b><span>שיעור מזל</span></div></div>' +
        '<p class="muted" style="text-align:center">💡 רמז מוחק 2 תשובות לא נכונות · 🛡️ מגן נותן עוד ניסיון · 🍀 בשיעור מזל מקבלים מטבעות כפולים</p><div class="row center"><button class="btn" data-ok>יופי! 🚀</button></div>'
    });
    U.$('[data-ok]', m.bd).addEventListener('click', () => m.close());
  }

  return { push, pop, modal, sheet, confirm, blocking, hud, prompt, wear, wardrobe, missions, progress, worlds, settings, onboarding, dayComplete, newDayBonus, studio, get promptB() { return promptB; } };
})();
