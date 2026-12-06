'use strict';
/* Friends in the town: their characters walk where they walk, wave and dance when they do, and say ready-made
   English phrases in speech bubbles. Plus the "play with friends" screen (code, share, who is here). Network: js/net.js. */
BB.friends = (function () {
  const U = BB.util, K = BB.kit, I = BB.items;
  const S = () => BB.S();
  const F = { list: {}, group: null, myBub: null, myBubT: 0 };
  const COLORS = ['#ff5fa2', '#4d7dff', '#14c4ad', '#ff8a3d', '#7b5cff', '#e6a700', '#e63946', '#2a9d8f'];
  const colorOf = uid => COLORS[[...String(uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  const W = () => BB.app.world;
  const base = () => location.origin + location.pathname;

  /* An outfit from someone else: only known items and plain colors, everything else from the default. */
  function safeOutfit(o) {
    const d = I.defaultOutfit(), r = {};
    Object.keys(d).forEach(k => {
      const v = o && o[k];
      r[k] = (typeof v === 'string' && (/^#[0-9a-f]{6}$/i.test(v) || I.byId[v] || /^[a-z]{1,4}_none$/.test(v))) ? v : d[k];
    });
    if (o && typeof o.emote === 'string' && I.byId[o.emote]) r.emote = o.emote;
    return r;
  }

  /* ---------- characters in the town ---------- */
  function group() {
    const sc = BB.town.scene;
    if (!F.group || F.group.parent !== sc) { F.group = new THREE.Group(); sc.add(F.group); Object.values(F.list).forEach(f => { f.g = null; }); }
    return F.group;
  }
  const sig = rec => JSON.stringify(rec.o || {}) + '|' + rec.n;
  function build(f) {
    const G0 = group();
    if (f.g) { if (f.g.parent) f.g.parent.remove(f.g); K.disposeTree(f.g); }
    let av;
    try { av = BB.avatar.build(safeOutfit(f.rec.o)); } catch (e) { av = BB.avatar.build(I.defaultOutfit()); }
    const g = new THREE.Group(); g.add(av.root);
    const tag = K.labelSprite([{ t: f.rec.n, s: 0.75 }], { bg: '#ffffff', border: f.color, scale: 0.72 }); tag.position.y = 3.15; g.add(tag);
    g.position.set(+f.rec.x || 0, 0, +f.rec.z || 0); g.rotation.y = +f.rec.r || 0;
    g.traverse(o => { o.userData.friend = f.uid; });
    G0.add(g); f.g = g; f.av = av; f.bub = null; f.sig = sig(f.rec);
  }
  function peer(uid, rec) {
    let f = F.list[uid];
    if (!f) {
      f = F.list[uid] = { uid, rec, color: colorOf(uid), es: rec.es || 0, ps: rec.ps || 0, js: rec.js || 0, vy: 0, y: 0, emote: null, emoteT: 0, bubT: 0 };
      build(f);
      if (BB.app.booted) { BB.sfx.pop(); BB.toast('👭 <b>' + U.esc(rec.n) + '</b> בעיר!', 1800); }
    }
    f.rec = rec;
    if (!f.g || f.g.parent !== group() || f.sig !== sig(rec)) build(f);
    if ((rec.es || 0) > f.es) { f.es = rec.es; if (typeof rec.e === 'string' && I.byId[rec.e]) { f.emote = rec.e; f.emoteT = 0; } }
    if ((rec.ps || 0) > f.ps) { f.ps = rec.ps; say(f, rec.p); }
    if ((rec.js || 0) > f.js) { f.js = rec.js; if (f.y <= 0) f.vy = 9; }
    badge();
  }
  function gone(uid, quiet) {
    const f = F.list[uid]; if (!f) return;
    if (f.g) { if (f.g.parent) f.g.parent.remove(f.g); K.disposeTree(f.g); }
    delete F.list[uid];
    if (!quiet) BB.toast('👋 ' + U.esc(f.rec.n) + ' יצאה מהעיר', 1600);
    badge();
  }
  const phrase = i => { const P = (W().phrases || [])[i]; return P ? { en: P[0], he: P[1] } : null; };
  function bubble(g, text) {
    const b = K.labelSprite([{ t: text, s: 0.85, w: 600 }], { tail: true, scale: 0.85, border: '#7b5cff' });
    b.position.y = 4.05; b.userData.friend = g.userData.friend; g.add(b); return b;
  }
  function dropBub(g, b) { if (b) { g.remove(b); K.disposeTree(b); } }
  function say(f, i) {
    const p = phrase(i); if (!p || !f.g) return;
    dropBub(f.g, f.bub); f.bub = bubble(f.g, p.en); f.bubT = 5.5;
    if (BB.app.view === 'town' && !(BB.lesson && BB.lesson.active)) {
      BB.toast('<b>' + U.esc(f.rec.n) + ':</b> <span class="en">' + U.esc(p.en) + '</span><br><span style="opacity:.8">' + U.esc(p.he) + '</span>', 3800);
      if (f.g.position.distanceTo(BB.town.T.player.position) < 18) BB.say(p.en);
    }
  }
  function tick(dt) {
    for (const uid in F.list) {
      const f = F.list[uid], r = f.rec, g = f.g; if (!g) continue;
      const vis = !r.in && (!r.w || r.w === W().id); g.visible = vis; if (!vis) continue;
      const p = g.position, dx = (+r.x || 0) - p.x, dz = (+r.z || 0) - p.z, d = Math.hypot(dx, dz);
      if (d > 12) { p.x += dx; p.z += dz; } else { const k = 1 - Math.exp(-dt * 9); p.x += dx * k; p.z += dz * k; }
      let df = (+r.r || 0) - g.rotation.y; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2;
      g.rotation.y += df * Math.min(1, dt * 10);
      f.vy -= 26 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; f.vy = 0; } p.y = f.y;
      if (f.emote) { f.emoteT += dt; if (f.emoteT > (f.emote === 'em_jump' ? 1 : 2.4)) f.emote = null; }
      f.av.update(dt, { speed: r.m ? 1 : (d > 0.15 ? 0.6 : 0), air: f.y > 0, emote: f.emote, emoteT: f.emoteT });
      if (f.bub) { f.bubT -= dt; if (f.bubT <= 0) { dropBub(g, f.bub); f.bub = null; } }
    }
    if (F.myBub) { F.myBubT -= dt; if (F.myBubT <= 0) { dropBub(BB.town.T.player, F.myBub); F.myBub = null; } }
  }
  /* She says a phrase: a bubble over her own head, the voice reads it, and friends see it. */
  function sayMine(i) {
    const p = phrase(i); if (!p) return;
    const pl = BB.town.T.player; dropBub(pl, F.myBub); F.myBub = bubble(pl, p.en); F.myBubT = 5.5;
    BB.say(p.en); BB.net.event('phrase', i);
  }

  /* ---------- screens ---------- */
  function badge() {
    const b = BB.util.$('#hud [data-a="friends"]'); if (!b) return;
    const n = Object.keys(F.list).length;
    b.innerHTML = '👭' + (BB.net.live() ? '<span class="badge on">' + n + '</span>' : '');
  }
  async function share(text, url) {
    if (navigator.share) { try { await navigator.share({ title: 'גליז', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text + ' ' + url); BB.sfx.pop(); BB.toast('📋 הקישור הועתק! עכשיו מדביקים אותו בהודעה לחברה', 2600); }
    catch (e) {
      const m = BB.ui.modal({ title: '📋 להעתיק', body: '<p>לחצי על התיבה, סמני הכל והעתיקי:</p><textarea class="field" style="height:90px;font-size:13px;direction:ltr" readonly></textarea>' });
      const t = U.$('textarea', m.bd); t.value = text + ' ' + url; t.focus(); t.select();
    }
  }
  const shareRoom = code => share('👭 בואי לשחק איתי בגליז! הקוד של העיר שלנו: ' + code, base() + '#room=' + code);
  const ERR = { code: 'הקוד צריך להיות 6 אותיות ומספרים 🔤', timeout: 'אין חיבור כרגע 📶 נסי שוב עוד רגע', net: 'אין חיבור כרגע 📶 נסי שוב עוד רגע', PERMISSION_DENIED: 'משהו בקוד לא תקין 🤔', off: 'העיר המשותפת עוד לא הופעלה כאן' };
  const errText = e => ERR[(e && (e.code || e.message)) || ''] || ERR[String(e && e.code || '').replace(/^.*\//, '').toUpperCase()] || 'אופס, זה לא הצליח 😕 נסי שוב';
  const visitBox = () => '<div class="reward-box" style="margin-top:14px"><b>🏠 להזמין חברה לבית שלך</b><br><small>שולחים לה קישור, והיא רואה את הבית והדמות שלך — גם כשאת לא מחוברת.</small><div class="row center" style="margin-top:8px"><button class="btn y sm" data-visit>💌 לשלוח הזמנה לבית</button></div></div>';
  const bindVisit = m => { const b = U.$('[data-visit]', m.bd); if (b) b.addEventListener('click', () => { BB.sfx.click(); BB.visit.share(); }); };
  const WHERE = { '': '🏙️ בעיר', lesson: '📚 משחקת', house: '🏠 בבית', kitchen: '🍳 במסעדה', studio: '👕 בארון', away: '💤 לא כאן' };

  function open(code) {
    if (BB.net.live()) { openLive(); return; }
    if (!BB.net.mode()) {
      const m = BB.ui.modal({ title: '👭 לשחק עם חברות', body: '<p style="line-height:1.5">העיר המשותפת עוד לא הופעלה באתר הזה 🛠️</p>' + visitBox() });
      bindVisit(m); return;
    }
    const st = S().settings.net || {};
    const m = BB.ui.modal({
      title: '👭 לשחק עם חברות',
      body: '<p style="line-height:1.5;margin-top:0">חברות שנכנסות עם <b>אותו קוד</b> רואות אחת את השנייה בעיר, מנפנפות, רוקדות ומדברות במשפטים באנגלית 💬</p>' +
        '<div class="lbl">השם שהחברות יראו</div><input class="field" data-nick maxlength="12" autocomplete="off"><p class="muted" style="font-size:13px;margin:4px 0 0">רק שם פרטי או כינוי 🙂</p>' +
        '<div class="lbl">יש לך קוד מחברה?</div><div class="row" style="flex-wrap:nowrap"><input class="field roomin" data-code maxlength="7" placeholder="ABC234" autocomplete="off" autocapitalize="characters"><button class="btn g" data-join>🚪 להיכנס</button></div>' +
        '<div class="row center" style="margin-top:12px"><button class="btn p" data-new>🆕 לפתוח עיר חדשה ולקבל קוד</button></div>' +
        '<p class="neterr" hidden></p>' + visitBox()
    });
    const nick = U.$('[data-nick]', m.bd), cin = U.$('[data-code]', m.bd), err = U.$('.neterr', m.bd);
    nick.value = st.nick || BB.net.cleanNick(S().name); cin.value = code || st.room || '';
    cin.addEventListener('input', () => { cin.value = BB.net.cleanCode(cin.value); });
    const go = async c => {
      err.hidden = true; U.$$('button', m.bd).forEach(b => { b.disabled = true; });
      const n = BB.net.cleanNick(nick.value);
      if (!n) { err.hidden = false; err.textContent = 'כתבי שם שהחברות יראו ✏️'; U.$$('button', m.bd).forEach(b => { b.disabled = false; }); return; }
      try { await BB.net.join(c, n); m.close(); BB.sfx.good(); openLive(true); }
      catch (e) { err.hidden = false; err.textContent = errText(e); U.$$('button', m.bd).forEach(b => { b.disabled = false; }); }
    };
    U.$('[data-join]', m.bd).addEventListener('click', () => { BB.sfx.click(); go(cin.value); });
    cin.addEventListener('keydown', e => { if (e.key === 'Enter') go(cin.value); });
    U.$('[data-new]', m.bd).addEventListener('click', () => { BB.sfx.click(); go(BB.net.newCode()); });
    bindVisit(m);
  }
  function openLive(fresh) {
    const room = BB.net.room, list = Object.values(F.list);
    const m = BB.ui.modal({
      title: '👭 העיר המשותפת',
      body: '<div class="roombox"><small>הקוד של העיר</small><div class="roomcode en">' + room + '</div><button class="btn g" data-share>📤 לשלוח את הקוד לחברה</button></div>' +
        (fresh ? '<p style="text-align:center;margin:8px 0 0">חברה שתיכנס עם הקוד הזה תופיע לידך בעיר ✨</p>' : '') +
        '<div class="lbl">חברות בעיר עכשיו (' + list.length + ')</div>' +
        (list.length ? '<div class="frlist">' + list.map(f => '<div class="fr"><i style="background:' + f.color + '"></i><b>' + U.esc(f.rec.n) + '</b><span>' + (WHERE[f.rec.in || ''] || '') + '</span></div>').join('') + '</div>'
          : '<p class="muted" style="margin:4px 0">עוד אף אחת לא נכנסה. שלחי לחברה את הקוד!</p>') +
        '<div class="row center" style="margin-top:12px"><button class="btn p" data-say>💬 להגיד משהו</button><button class="btn l" data-leave>🚪 לצאת מהעיר המשותפת</button></div>' + visitBox()
    });
    U.$('[data-share]', m.bd).addEventListener('click', () => { BB.sfx.click(); shareRoom(room); });
    U.$('[data-say]', m.bd).addEventListener('click', () => { m.close(); phrases(); });
    U.$('[data-leave]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); BB.net.leave(); BB.toast('יצאת מהעיר המשותפת 👋', 1600); });
    bindVisit(m);
  }
  /* The ready-made phrases, in groups. */
  function phrases() {
    const P = W().phrases || [], groups = W().phraseGroups || [['', '💬', '']];
    if (!P.length) return;
    const m = BB.ui.modal({
      title: '💬 מה להגיד?',
      body: groups.map(g => {
        const items = P.map((p, i) => [p, i]).filter(x => !g[0] || x[0][2] === g[0]);
        return items.length ? '<div class="lbl">' + g[1] + ' ' + g[2] + '</div><div class="phr">' + items.map(x => '<button class="qopt" data-i="' + x[1] + '"><span class="en">' + U.esc(x[0][0]) + '</span><small>' + U.esc(x[0][1]) + '</small></button>').join('') + '</div>' : '';
      }).join('')
    });
    m.card.classList.add('phrcard');
    U.$$('[data-i]', m.bd).forEach(b => b.addEventListener('click', () => { m.close(); sayMine(+b.dataset.i); }));
  }
  /* Tapping a friend in the town. */
  function card(uid) {
    const f = F.list[uid]; if (!f) return;
    BB.sfx.click();
    const m = BB.ui.modal({
      title: '👭 ' + U.esc(f.rec.n),
      body: '<div class="row center" style="flex-wrap:wrap"><button class="btn y" data-w>👋 לנפנף</button><button class="btn p" data-s>💬 להגיד משהו</button><button class="btn g" data-g>🚶‍♀️ ללכת אליה</button></div>'
    });
    U.$('[data-w]', m.bd).addEventListener('click', () => { m.close(); const P = BB.town.T.player; P.rotation.y = Math.atan2(f.g.position.x - P.position.x, f.g.position.z - P.position.z); BB.town.emote('em_wave'); });
    U.$('[data-s]', m.bd).addEventListener('click', () => { m.close(); phrases(); });
    U.$('[data-g]', m.bd).addEventListener('click', () => { m.close(); const p = f.g.position, P = BB.town.T.player.position, d = Math.hypot(p.x - P.x, p.z - P.z) || 1; BB.town.walkTo(p.x - (p.x - P.x) / d * 1.4, p.z - (p.z - P.z) / d * 1.4, null); });
  }

  /* ---------- start ---------- */
  BB.net.handlers({
    peer, gone,
    status(s) { if (BB.app.booted && (s === 'on' || s === 'off')) BB.ui.hud(); }
  });
  function boot() {
    const m = location.hash.match(/#room=([A-Za-z0-9]{4,8})/);
    if (m) {
      try { history.replaceState(null, '', base()); } catch (e) { /* ignore */ }
      const code = BB.net.cleanCode(m[1]);
      const wait = () => { if (S().created && !BB.ui.blocking()) open(code); else setTimeout(wait, 800); };
      wait(); return;
    }
    const st = S().settings.net;
    if (st && st.room && BB.net.mode() && S().created) {
      BB.net.join(st.room, st.nick).then(() => BB.toast('👭 חזרת לעיר המשותפת · ' + st.room, 2200)).catch(() => {});
    }
  }

  return { tick, card, open, phrases, sayMine, boot, safeOutfit, share, badge, get group() { return F.group; }, F };
})();
