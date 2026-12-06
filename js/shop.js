'use strict';
/* Coins and the shop. Right answers and quests earn coins 🪙; she spends them on clothes (tried on first in the wardrobe),
   furniture for the house, or surprise packs. Streak prizes (rare items) are never for sale. */
BB.coins = (function () {
  const U = BB.util;
  const S = () => BB.S();
  function fx(n) {
    const el = U.el('div', 'coinfx', '+' + n + ' <span class="emo">🪙</span>');
    U.$('#fx').appendChild(el);
    el.animate([{ transform: 'translate(-50%,0) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-60px) scale(1)', opacity: 0 }], { duration: 1200, easing: 'ease-out' }).onfinish = () => el.remove();
  }
  return {
    get: () => S().coins || 0,
    add(n, quiet) {
      if (!n) return; S().coins = (S().coins || 0) + n; BB.store.save();
      if (!quiet) { fx(n); BB.sfx.coin(); }
      const c = U.$('#hud [data-a="shop"].chip b'); if (c) c.textContent = S().coins;
    },
    spend(n) { if ((S().coins || 0) < n) return false; S().coins -= n; BB.store.save(); return true; }
  };
})();

BB.shop = (function () {
  const U = BB.util, I = BB.items;
  const S = () => BB.S();
  const WEAR_PRICE = { hair: 40, hairColor: 25, top: 45, bottom: 40, shoes: 35, head: 40, face: 30, back: 55, hand: 35, pattern: 25, pet: 90, emote: 45 };
  function price(it) {
    if (!it || it.rare || it.start) return null;
    if (it.cat === 'furn') return U.clamp(Math.round((35 + it.w * it.d * 12) / 5) * 5, 40, 150);
    return WEAR_PRICE[it.cat] || 40;
  }
  const forSale = it => !it.rare && !it.start && !I.owns(it.id);
  const PACKS = [
    { id: 'small', icon: '📦', name: 'חבילת הפתעה', desc: 'בגד או אביזר אחד בהפתעה', price: 35, give: ['wear'] },
    { id: 'big', icon: '🎁', name: 'חבילת ענק', desc: '3 הפתעות: 2 בגדים ורהיט אחד', price: 130, give: ['wear', 'wear', 'furn'] },
    { id: 'home', icon: '🏠', name: 'חבילת בית', desc: '2 רהיטים בהפתעה לבית שלך', price: 120, give: ['furn', 'furn'] }
  ];
  const left = kind => (kind === 'furn' ? I.furn : I.wear).filter(forSale).length;

  /* Buy one item. Returns the item, or null if she can't afford it. */
  function buy(id) {
    const it = I.byId[id], p = price(it);
    if (p == null || I.owns(id)) return null;
    if (!BB.coins.spend(p)) { BB.sfx.bad(); BB.toast('חסרים לך ' + (p - BB.coins.get()) + ' 🪙 — עוד קצת משימות ואת שם! 💪', 2200); return null; }
    S().owned[id] = true; BB.store.save(); BB.sfx.gift(); BB.confetti(40);
    BB.toast('🛍️ קנית: <span class="emo">' + it.icon + '</span> ' + U.esc(it.he), 1800);
    BB.ui.hud();
    return it;
  }
  /* A small "are you sure?" card for furniture. */
  function confirmBuy(it, then) {
    const p = price(it), c = BB.coins.get(), can = c >= p;
    const m = BB.ui.modal({
      title: '🛍️ לקנות?',
      body: '<div class="reveal"><span class="big emo">' + it.icon + '</span><b>' + U.esc(it.en) + '</b><span>' + U.esc(it.he) + '</span></div>' +
        '<p style="text-align:center;font-size:19px;margin:12px 0 4px"><b>מחיר: 🪙 ' + p + '</b> · יש לך 🪙 ' + c + '</p>' +
        (can ? '' : '<p class="muted" style="text-align:center;margin:0">חסרים לך ' + (p - c) + ' מטבעות</p>') +
        '<div class="row center" style="margin-top:14px">' + (can ? '<button class="btn g" data-y>🛒 לקנות</button>' : '') + '<button class="btn l" data-n>' + (can ? 'לא עכשיו' : 'סגירה') + '</button></div>'
    });
    const y = U.$('[data-y]', m.bd); if (y) y.addEventListener('click', () => { const got = buy(it.id); m.close(); if (got && then) then(got); });
    U.$('[data-n]', m.bd).addEventListener('click', () => { BB.sfx.click(); m.close(); });
  }
  function openPack(p, after) {
    const kinds = p.give.filter(k => left(k) > 0 || left(k === 'furn' ? 'wear' : 'furn') > 0);
    if (!kinds.length || (!left('wear') && !left('furn'))) { BB.toast('יש לך כבר הכול! 🏆', 1800); return; }
    if (!BB.coins.spend(p.price)) { BB.sfx.bad(); BB.toast('חסרים לך ' + (p.price - BB.coins.get()) + ' 🪙', 1800); return; }
    const items = p.give.map(k => I.grantRandom(k)).filter(Boolean);
    BB.store.save(); BB.ui.hud();
    BB.lesson.revealGifts(items, after || (() => BB.ui.hud()));
  }
  /* Free pack (for finishing the day). */
  function freePack(id, after, extra) {
    const p = PACKS.find(x => x.id === id); const items = p.give.map(k => I.grantRandom(k)).filter(Boolean).concat(extra || []);
    BB.store.save(); BB.lesson.revealGifts(items, after);
  }

  /* ---------- the shop sheet ---------- */
  function open(tab) {
    tab = tab || 'packs';
    const sh = BB.ui.sheet({ title: '🛍️ החנות', inset: true, onClose: () => BB.ui.hud() });
    const tabs = [['packs', '🎁', 'חבילות הפתעה'], ['wear', '👕', 'בגדים'], ['furn', '🛋️', 'לבית']];
    sh.tabs.innerHTML = tabs.map(t => '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + ' ' + t[2] + '</button>').join('');
    U.$$('.tab', sh.tabs).forEach(t => t.addEventListener('click', () => { tab = t.dataset.t; U.$$('.tab', sh.tabs).forEach(x => x.classList.toggle('on', x === t)); BB.sfx.click(); draw(); }));
    const head = () => '<div class="wallet"><span class="emo">🪙</span><b>' + BB.coins.get() + '</b><span>מטבעות</span><small>מרוויחים מטבעות על כל תשובה נכונה ועל כל משימה</small></div>';
    const card = it => '<button class="it" data-id="' + it.id + '"><span class="emo">' + it.icon + '</span><span class="nm">' + U.esc(it.he) + '<i>' + U.esc(it.en) + '</i></span><span class="price' + (BB.coins.get() < price(it) ? ' no' : '') + '">🪙 ' + price(it) + '</span></button>';
    function draw() {
      let h = head();
      if (tab === 'packs') {
        h += PACKS.map(p => '<div class="pack"><span class="emo">' + p.icon + '</span><div class="tx"><b>' + p.name + '</b><span>' + p.desc + '</span></div><button class="btn ' + (BB.coins.get() >= p.price ? 'y' : 'l') + ' sm" data-p="' + p.id + '">🪙 ' + p.price + '</button></div>').join('') +
          '<p class="muted" style="font-size:14px;text-align:center">בחבילה מקבלים תמיד משהו שעוד אין לך ✨</p>';
      } else if (tab === 'wear') {
        h += '<p class="muted" style="margin:4px 0 8px;font-size:14px">לחצי על פריט כדי למדוד אותו בארון לפני שקונים 👀</p>';
        I.wearCats.filter(c => c[0] !== 'skin').forEach(c => {
          const list = I.wear.filter(i => i.cat === c[0] && forSale(i)).sort((a, b) => price(a) - price(b));
          if (list.length) h += '<div class="lbl">' + c[1] + ' ' + c[2] + '</div><div class="grid">' + list.map(card).join('') + '</div>';
        });
        if (!left('wear')) h += '<p style="text-align:center">יש לך את כל הבגדים! 👑</p>';
      } else {
        const list = I.furn.filter(forSale).sort((a, b) => price(a) - price(b));
        h += list.length ? '<div class="grid">' + list.map(card).join('') + '</div>' : '<p style="text-align:center">יש לך את כל הרהיטים! 🏰</p>';
      }
      sh.sbody.innerHTML = h;
      U.$$('[data-p]', sh.sbody).forEach(b => b.addEventListener('click', () => { BB.sfx.click(); const p = PACKS.find(x => x.id === b.dataset.p); openPack(p, () => { BB.ui.hud(); draw(); }); }));
      U.$$('[data-id]', sh.sbody).forEach(b => b.addEventListener('click', () => {
        BB.sfx.click(); const it = I.byId[b.dataset.id];
        if (it.cat === 'furn') confirmBuy(it, got => { draw(); afterFurn(got, sh); });
        else { sh.close(); BB.ui.wardrobe(null, { cat: it.cat, preview: it.id }); }
      }));
    }
    draw();
    sh.sfoot.innerHTML = '<button class="btn w" data-x>סגירה</button>'; U.$('[data-x]', sh.sfoot).addEventListener('click', () => sh.close());
    return sh;
  }
  function afterFurn(it, sh) {
    const m = BB.ui.modal({ title: '🏠 ' + U.esc(it.he) + ' שלך!', body: '<p style="text-align:center;font-size:18px">לשים את זה בבית עכשיו?</p><div class="row center"><button class="btn p" data-h>🏠 לשים בבית</button><button class="btn l" data-n>אחר כך</button></div>' });
    U.$('[data-h]', m.bd).addEventListener('click', () => { m.close(); if (sh) sh.close(); BB.app.openHouse(it.id); });
    U.$('[data-n]', m.bd).addEventListener('click', () => m.close());
  }

  return { price, buy, confirmBuy, open, openPack, freePack, PACKS };
})();
