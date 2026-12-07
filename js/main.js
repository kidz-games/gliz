'use strict';
/* Boot, render loop, input, daily missions, streak, bonuses, letter hunt. */
(function () {
  const U = BB.util, I = BB.items;
  const S = () => BB.S();
  let renderer = null, lastT = 0, today = U.dayKey(), dayCompletePending = false;

  const app = BB.app = {
    world: null, view: 'town', booted: false, inset: { bottom: 0, right: 0 }, pendingMode: null,

    setView(v) {
      if (app.view === v) return;
      app.view = v; BB.ui.prompt(null); document.body.dataset.view = v;
      if (v === 'studio') BB.ui.studio.open();
      U.$('#hud').classList.toggle('hide', v !== 'town' || BB.ui.blocking());
      U.$('#joy').style.visibility = v === 'town' ? '' : 'hidden';
      resize();
    },
    setInset(b, r) { app.inset = { bottom: b || 0, right: r || 0 }; applyInsets(); BB.ui.studio.resize(innerWidth, innerHeight); BB.house.resize(innerWidth, innerHeight); },

    enterBuilding(B) {
      const b = B && B.b ? B.b : B; if (!b || BB.ui.blocking()) return;
      BB.town.T.target = null; BB.town.T.autoEnter = null;
      BB.sfx.ensure(); BB.voice.unlock();
      const mode = app.pendingMode && app.pendingMode.b === b.id ? app.pendingMode.mode : null; app.pendingMode = null;
      if (b.special === 'home') { app.openHouse(); return; }
      if (b.quest === 'errands') { BB.quest.openPost(b); return; }
      BB.lesson.open(b, mode);
    },
    goTo(bid, mode) {
      if (app.view === 'house') app.closeHouse();
      const B = BB.town.T.buildings.find(x => x.b.id === bid); if (!B) return;
      app.pendingMode = { b: bid, mode: mode || null };
      if (Math.hypot(BB.town.T.player.position.x - B.door.x, BB.town.T.player.position.z - B.door.z) < 2.4) { app.enterBuilding(B); return; }
      BB.town.walkTo(B.door.x, B.door.z, B);
    },
    openHouse(itemId) {
      app.setView('house'); BB.house.open();
      if (itemId && !S().house.placed.some(p => p.id === itemId)) BB.house.startPlace(itemId);
    },
    closeHouse() { BB.house.close(); app.setView('town'); BB.town.placeAtDoor('home'); BB.ui.hud(); },
    openKitchen(b, md) { if (app.view === 'house') BB.house.close(); BB.kitchen.open(b, md); },
    closeKitchen() { const b = BB.kitchen.KT.b; BB.kitchen.close(); app.setView('town'); if (b) BB.town.placeAtDoor(b.id); BB.ui.hud(); },

    daily() { ensureDaily(); return S().worlds[app.world.id].daily; },
    hunt() { ensureDaily(); return S().worlds[app.world.id].hunt; },
    missionState() {
      const out = {}; app.daily().list.forEach(x => { if (!x.done) out[x.b] = 'todo'; else if (out[x.b] !== 'todo') out[x.b] = 'done'; }); return out;
    },
    missionDone(bid, mode, stars) {
      const d = app.daily(); const x = d.list.find(m => m.b === bid && (m.mode || null) === (mode || null) && !m.done) || d.list.find(m => m.b === bid && (m.mode || null) === (mode || null));
      if (!x) return null;
      const was = x.done; x.done = true; x.best = Math.max(x.best || 0, stars);
      if (!d.complete && d.list.every(m => m.done)) dayCompletePending = true;
      BB.store.save();
      return was ? null : 'done';
    },
    afterLesson() {
      BB.town.refreshMarkers(); BB.ui.hud();
      if (dayCompletePending) { dayCompletePending = false; completeDay(); }
    },
    huntGot(idx, ch) {
      const H = app.hunt(); if (H.done || H.got.indexOf(idx) >= 0) return;
      H.got.push(idx); BB.sfx.coin(); BB.store.save();
      if (H.got.length >= H.word.length) {
        H.done = true; BB.store.save(); BB.sfx.fanfare(); BB.confetti(90);
        const info = app.world.wordInfo ? app.world.wordInfo('w:' + H.word) : null;
        BB.coins.add(25, true); BB.store.save(); BB.ui.hud();
        BB.say(H.word);
        const m = BB.ui.modal({
          title: '🔤 מצאת את כל האותיות!',
          body: '<div style="text-align:center"><div class="word en" style="font-size:52px;font-weight:700;letter-spacing:6px">' + U.esc(H.word.toUpperCase()) + '</div>' +
            (info ? '<p style="font-size:20px;margin:6px 0">' + (info.pic ? U.pic(info.pic) + ' ' : '') + '<b class="en">' + U.esc(H.word) + '</b> = ' + U.esc(info.he) + '</p>' : '') +
            '<div class="coinbox"><span class="emo">🪙</span> <b>+25</b> מטבעות</div><div class="row center" style="margin-top:12px"><button class="btn s" data-say>🔊</button><button class="btn" data-g>יופי!</button></div></div>'
        });
        U.$('[data-say]', m.bd).addEventListener('click', () => BB.say(H.word));
        U.$('[data-g]', m.bd).addEventListener('click', () => { m.close(); BB.ui.hud(); });
      } else {
        BB.toast('🔤 <b class="en">' + U.esc(ch.toUpperCase()) + '</b> · עוד ' + (H.word.length - H.got.length), 1300);
        BB.ui.hud();
      }
    },
    refreshAvatar() {
      BB.town.setAvatar(S().outfit);
      if (BB.house.H.built) BB.house.setAvatar(S().outfit);
      if (BB.net) BB.net.event('outfit');
      if (app.view === 'studio') BB.ui.studio.rebuild();
    },
    refreshAll() { ensureDaily(); app.applySettings(); app.refreshAvatar(); BB.town.refreshMarkers(); BB.town.spawnHunt(); BB.ui.hud(); },
    applySettings() { const st = S().settings; BB.sfx.on = !!st.sfx; BB.voice.on = !!st.voice; BB.voice.slow = !!st.slow; },
    switchWorld(id) {
      const w = BB.worlds.find(x => x.id === id); if (!w) return;
      S().world = id; app.world = w; BB.store.save();
      ensureDaily(); BB.town.load(w); resize(); BB.ui.hud();
    },
    resetAll() {
      try { localStorage.removeItem(BB.store.KEY); } catch (e) { /* ignore */ }
      const fresh = BB.newState(); fresh.updatedAt = Date.now(); BB.store.state = fresh;
      BB.store.save(); BB.store.flush().finally(() => location.reload());
    }
  };

  /* ---------- daily ---------- */
  function ensureDaily() {
    const s = S(), w = app.world, wid = w.id, t = U.dayKey();
    const ws = s.worlds[wid] = s.worlds[wid] || {};
    let changed = false;
    if (!ws.daily || ws.daily.date !== t) {
      ws.daily = { date: t, list: w.dailyPlan(t).map(x => ({ b: x.b, mode: x.mode || null, done: false, best: 0 })), complete: false }; changed = true;
    }
    if (!ws.hunt || ws.hunt.date !== t) { ws.hunt = { date: t, word: U.pick(w.huntWords, U.rng(t + wid)), got: [], done: false }; changed = true; }
    if (!s.daysPlayed[t]) { s.daysPlayed[t] = true; changed = true; }
    if (s.streak.last && U.daysBetween(s.streak.last, t) > 1 && s.streak.count) { s.streak.count = 0; changed = true; }
    if (changed) BB.store.save();
  }
  function checkPending() {
    const B = S().bonus, p = B.pending;
    if (p && p.date <= U.dayKey()) {
      B.hints += p.hints || 0; B.shields += p.shields || 0; B.lucky += p.lucky || 0; B.pending = null; BB.store.save();
      return p;
    }
    return null;
  }
  function completeDay() {
    const s = S(), d = app.daily(), t = U.dayKey(), st = s.streak;
    if (d.complete) return;
    d.complete = true;
    if (st.last !== t) { st.count = st.last && U.daysBetween(st.last, t) === 1 ? st.count + 1 : 1; st.last = t; st.best = Math.max(st.best || 0, st.count); }
    BB.coins.add(100, true);
    s.bonus.pending = { date: U.addDays(t, 1), hints: 3, shields: 2, lucky: 1 };
    let milestone = null;
    const m = I.milestones.find(x => x.d === st.count && !s.milestones[x.d]);
    if (m) { s.milestones[m.d] = true; milestone = I.grant(m.id); }
    BB.store.save(); BB.ui.hud(); BB.town.refreshMarkers();
    BB.ui.dayComplete({ coins: 100, streak: st.count, milestone });
  }
  function dayTick() {
    const t = U.dayKey(); if (t === today) return; today = t;
    ensureDaily(); BB.town.refreshMarkers(); BB.town.spawnHunt(); BB.ui.hud();
    const p = checkPending(); if (p) BB.ui.newDayBonus(p);
  }

  /* ---------- render ---------- */
  function applyInsets() {
    const ins = app.inset, W = innerWidth, H = innerHeight;
    [BB.town.camera, BB.house.camera, BB.ui.studio.camera].forEach(c => {
      if (!c) return;
      if (ins.bottom || ins.right) c.setViewOffset(W, H, ins.right / 2, ins.bottom / 2, W, H); else c.clearViewOffset();
    });
  }
  function resize() {
    const W = innerWidth, H = innerHeight;
    if (renderer) renderer.setSize(W, H, false);
    BB.town.resize(W, H); BB.house.resize(W, H); BB.ui.studio.resize(W, H); BB.kitchen.resize(W, H);
    applyInsets();
  }
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (t - lastT) / 1000)); lastT = t;
    if (document.hidden || !renderer) return;
    if (BB.lesson.active) return; // the quiz covers the whole screen
    const v = app.view;
    if (v === 'town') { BB.town.update(dt); renderer.render(BB.town.scene, BB.town.camera); }
    else if (v === 'house') { BB.house.update(dt); renderer.render(BB.house.scene, BB.house.camera); }
    else if (v === 'studio') { BB.ui.studio.update(dt); renderer.render(BB.ui.studio.scene, BB.ui.studio.camera); }
    else if (v === 'kitchen') { BB.kitchen.update(dt); renderer.render(BB.kitchen.scene, BB.kitchen.camera); }
  }

  /* ---------- input ---------- */
  function bindInput(canvas) {
    let down = null, unlocked = false, pinch = null, camSave = null;
    const pts = new Map();
    const unlock = () => { BB.sfx.ensure(); if (!unlocked) { unlocked = true; BB.voice.unlock(); } };
    const camViews = () => (app.view === 'town' || app.view === 'kitchen') && !BB.ui.blocking();
    const zoomOf = () => app.view === 'kitchen' ? BB.kitchen.KT.zoom : BB.town.T.zoom;
    const setZoom = z => { if (app.view === 'kitchen') BB.kitchen.setZoom(z); else BB.town.T.zoom = U.clamp(z, 0.45, 1.45); };
    const camDone = () => { clearTimeout(camSave); camSave = setTimeout(() => { if (app.view === 'town') BB.town.saveCam(); }, 400); };
    const spread = () => { const a = [...pts.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; };
    canvas.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && camViews()) { pinch = { d: spread(), z: zoomOf() }; if (down) down.moved = true; }
      if (!e.isPrimary) return; unlock();
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, t: performance.now(), moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      if (app.view === 'house') BB.house.pointer('down', e.clientX, e.clientY);
      else if (app.view === 'studio') BB.ui.studio.pointer('down', e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', e => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) { setZoom(pinch.z * pinch.d / spread()); camDone(); return; }
      if (!e.isPrimary || !down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down.moved = true;
      if (app.view === 'town' && down.moved && !BB.ui.blocking()) { BB.town.rotate(-(e.clientX - down.lx) * Math.PI * 1.3 / Math.max(320, innerWidth)); camDone(); }
      down.lx = e.clientX;
      if (app.view === 'house') BB.house.pointer('move', e.clientX, e.clientY);
      else if (app.view === 'studio') BB.ui.studio.pointer('move', e.clientX, e.clientY);
    });
    const up = e => {
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (!e.isPrimary || !down) return;
      const tap = !down.moved && performance.now() - down.t < 700; down = null;
      if (app.view === 'house') BB.house.pointer('up', e.clientX, e.clientY);
      else if (app.view === 'studio') BB.ui.studio.pointer('up', e.clientX, e.clientY);
      else if (app.view === 'town' && tap && !BB.ui.blocking()) BB.town.tap(e.clientX, e.clientY);
      else if (app.view === 'kitchen' && tap && !BB.ui.blocking()) BB.kitchen.tap(e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
      if (!camViews()) return; e.preventDefault();
      setZoom(zoomOf() * Math.exp(U.clamp(e.deltaY, -120, 120) * 0.0016)); camDone();
    }, { passive: false });

    // joystick
    const joy = U.$('#joy'), knob = U.$('#joyKnob'); let jid = null;
    const jmove = e => {
      const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = (e.clientX - cx) / 52, dy = (e.clientY - cy) / 52; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      BB.town.T.joy = { x: dx, y: dy, on: true }; knob.style.transform = 'translate(' + dx * 40 + 'px,' + dy * 40 + 'px)';
    };
    joy.addEventListener('pointerdown', e => { unlock(); jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (er) { /* ignore */ } jmove(e); e.preventDefault(); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); });
    const jend = e => { if (e.pointerId !== jid) return; jid = null; BB.town.T.joy = { x: 0, y: 0, on: false }; knob.style.transform = ''; };
    joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);

    // keyboard
    const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    addEventListener('keydown', e => {
      const tag = e.target && e.target.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      unlock();
      if (KEYS[e.code]) { BB.town.T.keys[KEYS[e.code]] = true; if (app.view === 'town' && !BB.ui.blocking()) e.preventDefault(); return; }
      if (app.view !== 'town' || BB.ui.blocking()) return;
      if (e.code === 'Space') { e.preventDefault(); BB.town.jump(); }
      else if (e.code === 'KeyQ' || e.code === 'KeyE' && !BB.ui.promptB) { BB.town.rotate(e.code === 'KeyQ' ? 0.35 : -0.35); camDone(); }
      else if (e.code === 'Equal' || e.code === 'NumpadAdd' || e.code === 'Minus' || e.code === 'NumpadSubtract') { BB.town.zoomBy(e.code === 'Equal' || e.code === 'NumpadAdd' ? 0.88 : 1.14); camDone(); }
      else if ((e.code === 'Enter' || e.code === 'KeyE') && BB.ui.promptB) { e.preventDefault(); app.enterBuilding(BB.ui.promptB); }
    });
    addEventListener('keyup', e => { if (KEYS[e.code]) BB.town.T.keys[KEYS[e.code]] = false; });
    addEventListener('blur', () => { BB.town.T.keys = {}; });
    addEventListener('resize', resize);
    addEventListener('orientationchange', () => setTimeout(resize, 250));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) dayTick(); else BB.store.flush(); });
    addEventListener('pagehide', () => BB.store.flush());
    setInterval(dayTick, 60000);
  }

  /* ---------- boot ---------- */
  function fail(msg) {
    const l = U.$('#loading'); if (!l) return;
    U.$('#loadMsg').innerHTML = msg; const b = U.$('.bar', l); if (b) b.style.display = 'none';
  }
  async function boot() {
    if (!window.THREE) { fail('לא הצלחנו לטעון את המנוע התלת-ממדי. בדקו את החיבור לאינטרנט ורעננו את הדף.'); return; }
    BB.store.load(); app.applySettings(); BB.voice.init();
    app.world = BB.worlds.find(w => w.id === S().world) || BB.worlds[0];
    if (!app.world) { fail('לא נמצא עולם משחק.'); return; }
    S().world = app.world.id;
    const canvas = U.$('#c3d');
    try {
      const touch = U.isTouch();
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch || devicePixelRatio < 2, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.75 : 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    } catch (e) { fail('הדפדפן הזה לא תומך בתלת-ממד (WebGL). נסו בדפדפן אחר, למשל Chrome או Safari.'); return; }
    try { await Promise.race([document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 44px Fredoka'), document.fonts.load('600 44px Fredoka')]) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* fonts optional */ }
    ensureDaily();
    BB.town.load(app.world);
    bindInput(canvas);
    resize();
    requestAnimationFrame(t => { lastT = t; frame(t); });
    app.booted = true;
    BB.ui.hud();
    const l = U.$('#loading'); l.style.opacity = '0'; setTimeout(() => l.remove(), 520);
    if (await BB.transfer.checkIncoming()) { /* she decides in the transfer card */ }
    else if (BB.visit && await BB.visit.checkIncoming()) { /* visiting a friend's house */ }
    else if (!S().created) BB.ui.onboarding();
    else { const p = checkPending(); if (p) { BB.ui.hud(); BB.ui.newDayBonus(p); } }
    BB.store.initCloud(() => app.refreshAll());
    if (BB.friends) BB.friends.boot();
    if (BB.xmas) BB.xmas.boot();
  }
  boot().catch(e => { console.error(e); fail('אופס, משהו השתבש 😕<br><small class="en">' + U.esc(e && e.message) + '</small>'); });
})();
