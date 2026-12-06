'use strict';
/* Generic lesson engine. A world pack gives questions; this file shows them, scores them and hands out gifts.
   Question kinds: choice (layouts pics/words/he/list/tf/scenes), build (tap tiles in order), pairs (match two columns). */
BB.lesson = (function () {
  const U = BB.util;
  const L = { el: null, q: null, qs: [], i: 0, res: [], coins: 0, per: 4, b: null, mode: null, locked: false, mistakes: 0, shieldUsed: false, timer: null };
  const S = () => BB.S();
  const W = () => BB.app.world;

  /* ---------- intro ---------- */
  function open(b, modeId) {
    if (b.special === 'home') { BB.app.openHouse(); return; }
    if (modeId && b.modes) { const md = b.modes.find(z => z.id === modeId); if (md) { modeIntro(b, md); return; } }
    const topic = b.topic && W().topics[b.topic];
    const daily = BB.app.daily();
    const mis = m => daily.list.find(x => x.b === b.id && (x.mode || null) === (m || null));
    let body = '<p style="margin:0 0 12px;font-size:17px;line-height:1.45">' + (b.desc || '') + '</p>';
    if (b.modes && b.modes.length) {
      body += b.modes.map(m => {
        const x = mis(m.id), best = bestOf(b.id, m.id);
        return '<button class="mrow' + (x && x.done ? ' done' : '') + '" style="width:100%;text-align:start" data-m="' + m.id + '"><span class="ic emo">' + m.emoji + '</span><span class="tx"><b>' + U.esc(m.name) + '</b><span>' +
          (x ? (x.done ? '✅ משימה של היום — בוצעה!' : '⭐ משימה של היום') : (m.sub || '')) + '</span></span><span style="font-size:18px">' + stars(best) + '</span></button>';
      }).join('');
    } else {
      const x = mis(null);
      if (x) body += '<div class="reward-box" style="margin-bottom:12px">' + (x.done ? '✅ המשימה של היום כאן בוצעה! אפשר לשחק שוב בשביל עוד מתנות.' : '⭐ זו משימה של היום!') + '</div>';
      body += '<div class="row center" style="margin-top:6px">' + (topic && topic.learn ? '<button class="btn l" data-learn>📖 ללמוד קודם</button>' : '') + '<button class="btn" data-go>▶️ מתחילים!</button></div>';
      if (bestOf(b.id, null)) body += '<div class="muted" style="text-align:center;margin-top:10px">השיא שלי: ' + stars(bestOf(b.id, null)) + '</div>';
    }
    const m = BB.ui.modal({ title: b.emoji + ' ' + U.esc(b.name.he) + ' <span class="en muted" style="font-size:16px">' + U.esc(b.name.en) + '</span>', body });
    U.$$('[data-m]', m.bd).forEach(x => x.addEventListener('click', () => { BB.sfx.click(); const md = b.modes.find(z => z.id === x.dataset.m); m.close(); modeIntro(b, md); }));
    const go = U.$('[data-go]', m.bd); if (go) go.addEventListener('click', () => { BB.sfx.click(); m.close(); start(b, null); });
    const lr = U.$('[data-learn]', m.bd); if (lr) lr.addEventListener('click', () => { BB.sfx.click(); m.close(); learn(b, null); });
  }
  function modeIntro(b, md) {
    if (md.quest === 'kitchen') { BB.app.openKitchen(b, md); return; }
    const topic = W().topics[b.topic];
    if (!(topic && topic.learn && topic.learn(md.id))) { start(b, md.id); return; }
    const m = BB.ui.modal({
      title: md.emoji + ' ' + U.esc(md.name),
      body: '<p style="margin:0 0 14px;font-size:17px;line-height:1.45">' + (md.desc || '') + '</p><div class="row center"><button class="btn l" data-learn>📖 ללמוד קודם</button><button class="btn" data-go>▶️ מתחילים!</button></div>'
    });
    U.$('[data-go]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); start(b, md.id); });
    U.$('[data-learn]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); learn(b, md.id); });
  }
  function learn(b, mode) {
    const cards = W().topics[b.topic].learn(mode) || [];
    const m = BB.ui.modal({
      title: '📖 ללמוד: ' + U.esc(b.name.he),
      body: '<p class="muted" style="margin:0 0 10px">לחצי על כרטיס כדי לשמוע איך אומרים 🔊</p><div class="lcards">' +
        cards.map((c, i) => '<button class="lc" data-i="' + i + '">' + (c.html || U.pic(c.pic)) + '<b>' + U.esc(c.en) + '</b><span>' + U.esc(c.he || '') + '</span></button>').join('') +
        '</div><div class="row center" style="margin-top:16px"><button class="btn" data-go>▶️ אני מוכנה!</button></div>'
    });
    U.$$('.lc', m.bd).forEach(x => x.addEventListener('click', () => { const c = cards[+x.dataset.i]; BB.say(c.say || c.en); }));
    U.$('[data-go]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); start(b, mode); });
  }
  function bestOf(bid, mode) { const w = S().worlds[W().id] || {}; return (w.best || {})[bid + ':' + (mode || '')] || 0; }
  const stars = n => n ? '⭐'.repeat(n) + '<span style="opacity:.25">' + '⭐'.repeat(3 - n) + '</span>' : '';

  /* ---------- run ---------- */
  function start(b, mode) {
    const topic = b.topic ? W().topics[b.topic] : null;
    const n = b.mock ? 10 : 8;
    let qs = [];
    try {
      if (b.mock) qs = W().mockTest(n);
      else qs = topic.gen({ n, mode, rng: Math.random });
    } catch (e) { console.error(e); }
    qs = (qs || []).filter(Boolean).slice(0, n);
    if (!qs.length) { BB.toast('אופס, אין כאן שאלות כרגע', 1800); return; }
    qs.forEach(q => { if (!q.topic) q.topic = b.topic + (mode ? ':' + mode : ''); });
    Object.assign(L, { b, mode, qs, i: 0, res: [], coins: 0, per: 4, locked: false });
    if (S().bonus.lucky > 0) { S().bonus.lucky--; L.per = 8; BB.store.save(); }
    L.el = U.el('div', 'quiz'); L.el.setAttribute('role', 'dialog');
    BB.ui.push(L.el);
    if (L.per > 4) setTimeout(() => BB.toast('🍀 שיעור מזל! מטבעות כפולים על כל תשובה', 2400), 300);
    show();
  }
  function top() {
    const dots = L.qs.map((q, k) => '<i class="' + (L.res[k] === true ? 'ok' : L.res[k] === false ? 'no' : '') + (k === L.i ? ' cur' : '') + '"></i>').join('');
    return '<div class="qtop"><button class="x" data-exit aria-label="יציאה">✖</button><div class="qtitle">' + L.b.emoji + ' ' + U.esc(L.b.name.he) + '</div><div class="dots">' + dots + '</div><div class="gift" title="מטבעות בשיעור הזה"><b class="emo">🪙</b><b class="lc">' + L.coins + '</b></div></div>';
  }
  function tools() {
    const B = S().bonus;
    return '<div class="tools" style="margin-top:4px"><button class="btn y sm" data-hint ' + (B.hints > 0 ? '' : 'disabled') + '>💡 רמז ×' + B.hints + '</button>' +
      '<span class="chip" title="מגן: עוד ניסיון כשטועים">🛡️ ×' + B.shields + '</span></div>';
  }
  function showHtml(sh) {
    if (!sh) return '';
    const sp = sh.say ? '<button class="speak" data-say aria-label="השמעה">🔊</button>' : '';
    switch (sh.type) {
      case 'pic': return U.pic(sh.v) + sp;
      case 'word': return '<div class="word">' + U.esc(sh.v) + '</div>' + sp;
      case 'heword': return '<div class="heword">' + U.esc(sh.v) + '</div>' + sp;
      case 'sent': return '<div class="sent">' + U.esc(sh.v) + '</div>' + sp;
      case 'listen': return '<button class="speak big" data-say aria-label="השמעה">🔊</button>';
      case 'story': return '<div class="story">' + sh.v + (sh.q ? '<span class="q">' + U.esc(sh.q) + '</span>' : '') + '</div>' + sp;
      case 'html': return sh.v + sp;
      default: return '';
    }
  }
  function optHtml(o, layout, k) {
    let cls = 'opt', inner;
    if (layout === 'pics' || layout === 'scenes') { cls += ' pic-o'; inner = o.html || U.pic(o.pic); }
    else if (layout === 'list') { cls += ' sent-o'; inner = o.html || U.esc(o.text); }
    else if (layout === 'he') { cls += ' he-o'; inner = U.esc(o.he || o.text); }
    else if (layout === 'tf') { cls += ' tf'; inner = o.html || U.esc(o.text); }
    else inner = o.html || '<span class="en">' + U.esc(o.text) + '</span>';
    return '<button class="' + cls + '" data-o="' + k + '">' + inner + '</button>';
  }
  function show() {
    clearTimeout(L.timer);
    const q = L.q = L.qs[L.i]; L.locked = false; L.mistakes = 0; L.shieldUsed = false;
    let body = '<p class="qprompt">' + q.prompt + (q.sub ? '<small>' + q.sub + '</small>' : '') + '</p>';
    if (q.show) body += '<div class="qshow">' + showHtml(q.show) + '</div>';
    if (q.kind === 'choice') {
      const lay = q.layout || 'words';
      body += '<div class="opts' + (lay === 'list' ? ' list' : '') + '">' + q.options.map((o, k) => optHtml(o, lay, k)).join('') + '</div>';
    } else if (q.kind === 'build') {
      q._pos = 0; q._tiles = U.shuffle(q.tokens.concat(q.extra || []));
      body += '<div class="slots">' + q.tokens.map(() => '<span></span>').join('') + '</div><div class="tiles">' + q._tiles.map((t, k) => '<button class="tile" data-t="' + k + '">' + U.esc(t) + '</button>').join('') + '</div>';
    } else if (q.kind === 'pairs') {
      q._left = U.shuffle(q.pairs.map((p, k) => ({ k, s: p.a }))); q._right = U.shuffle(q.pairs.map((p, k) => ({ k, s: p.b }))); q._sel = null; q._done = 0;
      const cell = (side, it) => '<button class="opt' + (it.s.he ? ' he-o' : '') + '" data-side="' + side + '" data-k="' + it.k + '">' + (it.s.html || (it.s.pic ? U.pic(it.s.pic) : it.s.he ? U.esc(it.s.he) : '<span class="en">' + U.esc(it.s.text) + '</span>')) + '</button>';
      body += '<div class="pairs"><div class="col">' + q._left.map(it => cell('a', it)).join('') + '</div><div class="col">' + q._right.map(it => cell('b', it)).join('') + '</div></div>';
    }
    body += '<div class="fb"></div>';
    L.el.innerHTML = top() + '<div class="qcard">' + body + '</div>' + tools();
    L.el.scrollTop = 0;
    bind();
    if (q.show && (q.show.type === 'listen' || q.show.auto)) setTimeout(() => BB.say(q.show.say), 350);
  }
  function bind() {
    const q = L.q, el = L.el;
    U.$('[data-exit]', el).addEventListener('click', exitAsk);
    U.$$('[data-say]', el).forEach(b => b.addEventListener('click', () => BB.say(q.show.say)));
    const h = U.$('[data-hint]', el); if (h) h.addEventListener('click', hint);
    if (q.kind === 'choice') U.$$('[data-o]', el).forEach(b => b.addEventListener('click', () => choose(+b.dataset.o, b)));
    if (q.kind === 'build') U.$$('[data-t]', el).forEach(b => b.addEventListener('click', () => tile(+b.dataset.t, b)));
    if (q.kind === 'pairs') U.$$('[data-side]', el).forEach(b => b.addEventListener('click', () => pair(b)));
  }
  function choose(k, btn) {
    if (L.locked) return; const q = L.q, o = q.options[k];
    if (o.ok) { btn.classList.add('ok'); finish(true); return; }
    btn.classList.add('no'); BB.sfx.bad();
    if (S().bonus.shields > 0 && !L.shieldUsed) {
      L.shieldUsed = true; S().bonus.shields--; BB.store.save(); btn.classList.add('off');
      BB.toast('🛡️ המגן הציל אותך! נסי שוב', 1700); refreshTools(); return;
    }
    U.$$('[data-o]', L.el).forEach((b, j) => { if (q.options[j].ok) b.classList.add('ok'); });
    finish(false);
  }
  function tile(k, btn) {
    if (L.locked) return; const q = L.q, t = q._tiles[k];
    if (t === q.tokens[q._pos]) {
      btn.classList.add('used'); const s = U.$$('.slots span', L.el)[q._pos]; s.textContent = t; s.classList.add('f'); q._pos++; BB.sfx.pop();
      if (q.letters === false || q.sayEach) BB.say(t);
      if (q._pos >= q.tokens.length) finish(L.mistakes <= 1);
    } else {
      L.mistakes++; BB.sfx.bad(); btn.classList.remove('no'); void btn.offsetWidth; btn.classList.add('no');
      if (L.mistakes === 2) BB.toast('💡 אפשר להשתמש ברמז!', 1500);
    }
  }
  function pair(btn) {
    if (L.locked) return; const q = L.q;
    if (!q._sel) { q._sel = btn; btn.classList.add('sel'); BB.sfx.click(); return; }
    if (q._sel === btn) { btn.classList.remove('sel'); q._sel = null; return; }
    if (q._sel.dataset.side === btn.dataset.side) { q._sel.classList.remove('sel'); q._sel = btn; btn.classList.add('sel'); return; }
    const a = q._sel; q._sel = null; a.classList.remove('sel');
    if (a.dataset.k === btn.dataset.k) {
      a.classList.add('done'); btn.classList.add('done'); q._done++; BB.sfx.pop();
      const p = q.pairs[+a.dataset.k]; if (p.say) BB.say(p.say);
      if (q._done >= q.pairs.length) finish(L.mistakes <= 1);
    } else {
      L.mistakes++; BB.sfx.bad(); [a, btn].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); });
    }
  }
  function hint() {
    const B = S().bonus; if (B.hints <= 0 || L.locked) return; const q = L.q;
    if (q.kind === 'choice') {
      const wrong = U.$$('[data-o]', L.el).filter((b, j) => !q.options[j].ok && !b.classList.contains('off'));
      if (wrong.length < 2 || q.layout === 'tf') { BB.toast('כאן אין רמז — את יכולה! 💪', 1500); return; }
      U.shuffle(wrong).slice(0, Math.min(2, wrong.length - 1)).forEach(b => b.classList.add('off'));
    } else if (q.kind === 'build') {
      const k = q._tiles.findIndex((t, j) => t === q.tokens[q._pos] && !U.$$('[data-t]', L.el)[j].classList.contains('used'));
      if (k < 0) return; const b = U.$$('[data-t]', L.el)[k]; B.hints--; BB.store.save(); refreshTools(); tile(k, b); return;
    } else if (q.kind === 'pairs') {
      const left = U.$$('[data-side="a"]', L.el).find(b => !b.classList.contains('done')); if (!left) return;
      const right = U.$$('[data-side="b"]', L.el).find(b => b.dataset.k === left.dataset.k);
      if (q._sel) { q._sel.classList.remove('sel'); q._sel = null; }
      B.hints--; BB.store.save(); refreshTools(); pair(left); pair(right); return;
    }
    B.hints--; BB.store.save(); BB.sfx.pop(); refreshTools();
  }
  function refreshTools() { const t = U.$('.tools', L.el); if (t) { t.outerHTML = tools(); const h = U.$('[data-hint]', L.el); if (h) h.addEventListener('click', hint); } }
  function finish(ok) {
    L.locked = true; const q = L.q;
    L.res[L.i] = ok;
    BB.learn.record(q.key, ok, q.topic);
    const fb = U.$('.fb', L.el);
    if (ok) {
      BB.sfx.good(); if (q.answer) setTimeout(() => BB.say(q.answer), 250);
      const earn = L.mistakes || L.shieldUsed ? Math.ceil(L.per / 2) : L.per;   // half coins if it took a second try
      L.coins += earn; BB.coins.add(earn, true); setTimeout(() => BB.sfx.coin(), 260);
      const extra = ' <b class="earn">+' + earn + ' 🪙</b>';
      fb.className = 'fb ok'; fb.innerHTML = '<div class="t"><b class="big">' + U.pick(['מעולה!', 'כל הכבוד!', 'יופי!', 'נכון!', 'וואו!', 'אלופה!']) + '</b> ' + (q.okNote || '') + extra + '</div>';
      BB.store.save();
      L.timer = setTimeout(next, 1300);
      const r = fb.getBoundingClientRect(); BB.confetti(14, r.left + r.width / 2, r.top);
    } else {
      fb.className = 'fb no';
      fb.innerHTML = '<div class="t">' + (q.explain || 'לא נורא, ממשיכים!') + '</div>' + (q.answer ? '<button class="speak" data-sayans aria-label="השמעה">🔊</button>' : '') + '<button class="btn" data-next>המשך ⬅️</button>';
      const sa = U.$('[data-sayans]', fb); if (sa) sa.addEventListener('click', () => BB.say(q.answer));
      U.$('[data-next]', fb).addEventListener('click', () => { BB.sfx.click(); next(); });
      if (q.answer) setTimeout(() => BB.say(q.answer), 500);
      BB.store.save();
      setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    }
    const dots = U.$('.dots', L.el); if (dots) dots.children[L.i].className = ok ? 'ok' : 'no';
    const g = U.$('.gift .lc', L.el); if (g) g.textContent = L.coins;
  }
  function next() { clearTimeout(L.timer); if (!L.el) return; L.i++; if (L.i >= L.qs.length) results(); else show(); }
  async function exitAsk() {
    BB.sfx.click();
    const yes = await BB.ui.confirm('לצאת מהשיעור? המשימה לא תיחשב, אבל המטבעות שהרווחת נשארים שלך 🪙', 'לצאת', 'להמשיך לשחק');
    if (!yes) return;
    clearTimeout(L.timer); closeQuiz(); BB.ui.hud();
  }
  function closeQuiz() { if (L.el) { BB.ui.pop(L.el); L.el = null; } }

  /* ---------- results ---------- */
  function results() {
    const n = L.qs.length, c = L.res.filter(x => x === true).length, pct = c / n;
    const st = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : c >= Math.ceil(n / 2) ? 1 : 0;
    const passed = st > 0;
    const wid = W().id, w = S().worlds[wid] = S().worlds[wid] || {}; w.best = w.best || {};
    const key = L.b.id + ':' + (L.mode || '');
    const prevBest = w.best[key] || 0; if (st > prevBest) w.best[key] = st;
    const mission = passed ? BB.app.missionDone(L.b.id, L.mode, st) : null;
    BB.store.save();
    const b = L.b, mode = L.mode, bonus = st * 5;
    if (bonus) BB.coins.add(bonus, true);
    const earned = L.coins + bonus;
    closeQuiz();
    let html = '<div class="stars">' + (st ? '⭐'.repeat(st) + '<span style="opacity:.2">' + '⭐'.repeat(3 - st) + '</span>' : '💪') + '</div>' +
      '<p style="text-align:center;font-size:20px;margin:6px 0 4px"><b>ענית נכון על ' + c + ' מתוך ' + n + '</b></p>' +
      '<p class="muted" style="text-align:center;margin:0 0 10px">' + (st === 3 ? 'מושלם! את אלופה! 🏆' : st === 2 ? 'כל הכבוד! כמעט מושלם!' : st === 1 ? 'עברת! אפשר לנסות שוב בשביל עוד כוכבים ✨' : 'עוד קצת תרגול ואת שם! נסי שוב 💪') + '</p>';
    html += coinBox(earned, bonus);
    if (mission === 'done') html += '<div class="reward-box" style="text-align:center">✅ <b>משימה של היום הושלמה!</b></div>';
    if (st > prevBest && prevBest) html += '<div class="reward-box" style="text-align:center;margin-top:8px">🏅 שיא חדש!</div>';
    if (L.b.mock) html += mockBreakdown();
    html += '<div class="row center" style="margin-top:16px"><button class="btn y" data-shop>🛍️ לחנות</button><button class="btn l" data-again>🔁 שוב</button><button class="btn" data-town>🏙️ לעיר</button></div>';
    const m = BB.ui.modal({ title: st ? '🎉 סיימת!' : 'סיימת את השיעור', body: html, closable: false });
    if (st) { BB.sfx.fanfare(); BB.confetti(st * 40); }
    const done = () => { m.close(); BB.app.afterLesson(); };
    if (earned) setTimeout(() => BB.sfx.coin(), 500);
    U.$('[data-shop]', m.bd).addEventListener('click', () => { done(); if (!BB.ui.blocking()) BB.shop.open(); });
    U.$('[data-again]', m.bd).addEventListener('click', () => { m.close(); start(b, mode); });
    U.$('[data-town]', m.bd).addEventListener('click', done);
  }
  function coinBox(earned, bonus) {
    return '<div class="coinbox"><span class="emo">🪙</span> <b>+' + earned + '</b> מטבעות' + (bonus ? ' <small>(כולל בונוס כוכבים +' + bonus + ')</small>' : '') +
      '<br><small>יש לך עכשיו 🪙 ' + BB.coins.get() + ' · אפשר לקנות בגדים, רהיטים וחבילות הפתעה בחנות</small></div>';
  }
  function mockBreakdown() {
    const by = {};
    L.qs.forEach((q, k) => { const t = (q.topic || '').split(':')[0]; const x = by[t] = by[t] || { c: 0, n: 0 }; x.n++; if (L.res[k]) x.c++; });
    return '<h3>איך הלך בכל נושא</h3>' + Object.keys(by).map(t => {
      const tp = W().topics[t]; const x = by[t]; const p = Math.round(x.c / x.n * 100);
      return '<div class="stat"><span class="nm">' + (tp ? tp.emoji + ' ' + U.esc(tp.name) : t) + '</span><div class="bar"><i style="width:' + p + '%"></i></div><span class="pc">' + x.c + '/' + x.n + '</span></div>';
    }).join('');
  }
  /* Open gift boxes one by one. */
  function revealGifts(gifts, after) {
    let k = 0;
    const m = BB.ui.modal({ title: '🎁 מתנות!', body: '', closable: false });
    function draw() {
      if (k >= gifts.length) { m.close(); BB.app.refreshAvatar(); if (after) after(); else BB.app.afterLesson(); return; }
      m.bd.innerHTML = '<p class="muted" style="text-align:center;margin:0">מתנה ' + (k + 1) + ' מתוך ' + gifts.length + '</p><button class="giftbox emo" data-open aria-label="לפתוח מתנה">🎁</button><p style="text-align:center;font-weight:600">לחצי כדי לפתוח!</p>';
      U.$('[data-open]', m.bd).addEventListener('click', openOne);
    }
    function openOne() {
      const it = gifts[k]; BB.sfx.gift(); BB.confetti(60);
      const isWear = it.cat !== 'furn', canWear = isWear && it.cat !== 'emote';
      m.bd.innerHTML = '<div class="reveal"><span class="big emo">' + it.icon + '</span><b>' + U.esc(it.en) + '</b><span>' + U.esc(it.he) + ' · ' + catName(it) + '</span></div>' +
        '<div class="row center" style="margin-top:16px">' + (canWear ? '<button class="btn p" data-wear>👗 ללבוש עכשיו</button>' : '') + (!isWear ? '<button class="btn p" data-home>🏠 לשים בבית</button>' : '') +
        (it.cat === 'emote' ? '<button class="btn p" data-try>💃 לנסות</button>' : '') + '<button class="btn" data-next>' + (k + 1 < gifts.length ? 'למתנה הבאה ⬅️' : 'יופי! ✔️') + '</button></div>';
      setTimeout(() => BB.say(it.en), 300);
      const wb = U.$('[data-wear]', m.bd); if (wb) wb.addEventListener('click', () => { BB.ui.wear(it); wb.disabled = true; wb.textContent = '✔️ לבשת!'; BB.sfx.pop(); });
      const tb = U.$('[data-try]', m.bd); if (tb) tb.addEventListener('click', () => { S().outfit.emote = it.id; BB.store.save(); tb.disabled = true; tb.textContent = '✔️ בכפתור התנועה'; });
      const hb = U.$('[data-home]', m.bd); if (hb) hb.addEventListener('click', () => { m.close(); BB.app.refreshAvatar(); BB.app.openHouse(it.id); });
      U.$('[data-next]', m.bd).addEventListener('click', () => { BB.sfx.click(); k++; draw(); });
    }
    draw();
  }
  function catName(it) {
    if (it.cat === 'furn') return 'לבית';
    const c = BB.items.wearCats.find(x => x[0] === it.cat); return c ? c[2] : '';
  }
  return { open, start, revealGifts, coinBox, get active() { return !!L.el; } };
})();
