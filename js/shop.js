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
  /* Prices are set so the whole collection takes about a month of daily play: a simple item costs one or two lessons,
     a dream item (jetpack, fireplace, canopy bed) a few days of saving. A full day of missions earns roughly 400–800 🪙. */
  const WEAR_PRICE = { hair: 150, hairColor: 90, top: 160, bottom: 140, shoes: 130, head: 140, face: 100, neck: 120, back: 200, hand: 110, pattern: 90, emote: 160 };
  const FURN_PRICE = { sleep: 400, sit: 220, table: 200, light: 150, rug: 160, fun: 220, wall: 120, xmas: 220, hanukkah: 220 };
  const SPECIAL = {
    h_curly: 180, hc_ombre: 200, hc_rainbow: 260, t_varsity: 220, t_coat: 200, t_dress: 180, s_chunky: 180, s_skates: 300,
    hd_phones: 180, hd_catphones: 220, bk_skate: 260, bk_guitar: 280, bk_jetpack: 450, em_jump: 220, p_tiedye: 140, p_flames: 140, p_lightning: 130,
    f_canopy: 550, f_loft: 600, f_sofa: 320, f_gamechair: 300, f_eggchair: 380, f_vanity: 260, f_closet: 240, f_box: 90, f_lava: 200, f_moon: 200, f_ring: 180,
    f_rugfluffy: 220, f_mat: 120, f_plant: 100, f_cactus: 100, f_tv: 450, f_fish: 400, f_piano: 380, f_punch: 200, f_mirror: 140, f_neon: 200, f_fairy: 180, f_shelf: 140,
    // Christmas collection
    hd_santa: 220, hd_elf: 180, hd_antlers: 200, hd_earmuffs: 150, t_xsweater: 240, t_santa: 300, s_snowboots: 180, s_elf: 200, fc_rudolph: 150, fc_snow: 110,
    nk_xscarf: 160, nk_lights: 220, nk_bell: 120, bk_sack: 260, hn_candy: 120, hn_cocoa: 130, hn_gift: 140, hn_cookie: 120, p_snowflakes: 140, p_candy: 140, p_xtrees: 140,
    em_hoho: 200, em_shiver: 160, f_xtree: 500, f_fireplace: 550, f_snowman: 300, f_gifts: 220, f_wreath: 160, f_stockings: 180, f_xlights: 200,
    // Hanukkah collection
    hd_menorah: 220, t_hsweater: 240, nk_magen: 150, hn_dreidel: 120, hn_donut: 110, hn_candle: 110, hn_jug: 130, p_dreidels: 140, p_magen: 140, em_dreidel: 180,
    f_menorah: 400, f_bigdreidel: 260, f_donuts: 220, f_flags: 160, f_magen: 200
  };
  const DISCOUNT = 0.8;   // the whole shop at 80% of the list above (tuned down after the first try); rounded to tens
  function price(it) {
    if (!it || it.rare || it.start) return null;
    const p = SPECIAL[it.id] || (it.cat === 'furn' ? FURN_PRICE[it.group] || 200 : WEAR_PRICE[it.cat] || 140);
    return Math.round(p * DISCOUNT / 10) * 10;
  }
  /* out of season, seasonal things she doesn't have are not sold (and not shown) */
  const forSale = it => !it.rare && !it.start && !I.owns(it.id) && I.inSeason(it);
  const PACKS = [
    { id: 'small', icon: '📦', name: 'חבילת הפתעה', desc: 'בגד או אביזר אחד בהפתעה', price: 100, give: ['wear'] },
    { id: 'big', icon: '🎁', name: 'חבילת ענק', desc: '3 הפתעות: 2 בגדים ורהיט אחד', price: 300, give: ['wear', 'wear', 'furn'] },
    { id: 'home', icon: '🏠', name: 'חבילת בית', desc: '2 רהיטים בהפתעה לבית שלך', price: 360, give: ['furn', 'furn'] }
  ];
  const left = kind => (kind === 'furn' ? I.furn : I.wear).filter(it => forSale(it) && !it.season).length;   // what a surprise pack can still give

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
    const xmas = I.seasonOn.xmas(), hanu = I.seasonOn.hanukkah();
    tab = tab || (hanu ? 'hanukkah' : xmas ? 'xmas' : 'packs');
    if ((tab === 'xmas' && !xmas) || (tab === 'hanukkah' && !hanu)) tab = 'packs';
    const sh = BB.ui.sheet({ title: '🛍️ החנות', inset: true, onClose: () => BB.ui.hud() });
    const tabs = (hanu ? [['hanukkah', '🕎', 'חנוכה']] : []).concat(xmas ? [['xmas', '🎄', 'חג המולד']] : [], [['packs', '🎁', 'חבילות הפתעה'], ['wear', '👕', 'בגדים'], ['furn', '🛋️', 'לבית']]);
    sh.tabs.innerHTML = tabs.map(t => '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + ' ' + t[2] + '</button>').join('');
    U.$$('.tab', sh.tabs).forEach(t => t.addEventListener('click', () => { tab = t.dataset.t; U.$$('.tab', sh.tabs).forEach(x => x.classList.toggle('on', x === t)); BB.sfx.click(); draw(); }));
    const head = () => '<div class="wallet"><span class="emo">🪙</span><b>' + BB.coins.get() + '</b><span>מטבעות</span><small>מרוויחים מטבעות על כל תשובה נכונה ועל כל משימה</small></div>';
    const card = it => '<button class="it" data-id="' + it.id + '"><span class="emo">' + it.icon + '</span><span class="nm">' + U.esc(it.he) + '<i>' + U.esc(it.en) + '</i></span><span class="price' + (BB.coins.get() < price(it) ? ' no' : '') + '">🪙 ' + price(it) + '</span></button>';
    function draw() {
      let h = head();
      if (tab === 'xmas' || tab === 'hanukkah') {
        const X = tab === 'xmas';
        const cats = [['head', '👑 לראש'], ['top', '🧥 חולצות ומעילים'], ['neck', '🧣 לצוואר'], ['shoes', '👟 נעליים'], ['face', '🔴 לפנים'], ['hand', '✋ ביד'], ['back', '🛍️ על הגב'], ['pattern', '🌀 הדפסים'], ['emote', '💃 תנועות'], ['furn', '🏠 לבית']];
        h += X ? '<div class="xbanner">🎄 <b>מהדורת חג המולד</b> · נמכר רק עד 6 בינואר!<br><small>מה שקונים נשאר שלך לתמיד ✨</small></div>'
          : '<div class="xbanner hanu">🕎 <b>מהדורת חנוכה</b> · נמכר רק עד 6 בינואר!<br><small>מה שקונים נשאר שלך לתמיד ✨</small></div>';
        let any = false;
        cats.forEach(c => {
          const list = I.all.filter(i => i.season === tab && i.cat === c[0] && forSale(i)).sort((a, b) => price(a) - price(b));
          if (list.length) { any = true; h += '<div class="lbl">' + c[1] + '</div><div class="grid">' + list.map(card).join('') + '</div>'; }
        });
        if (!any) h += '<p style="text-align:center">יש לך את כל האוסף! ' + (X ? '🎄' : '🕎') + '👑</p>';
        const R = I.byId[X ? 'pet_reindeer' : 'hn_golddreidel'];
        if (R && !I.owns(R.id)) h += '<p class="muted" style="text-align:center;font-size:14px">' + R.icon + ' ' + U.esc(R.how) + '</p>';
      } else if (tab === 'packs') {
        h += PACKS.map(p => '<div class="pack"><span class="emo">' + p.icon + '</span><div class="tx"><b>' + p.name + '</b><span>' + p.desc + '</span></div><button class="btn ' + (BB.coins.get() >= p.price ? 'y' : 'l') + ' sm" data-p="' + p.id + '">🪙 ' + p.price + '</button></div>').join('') +
          '<p class="muted" style="font-size:14px;text-align:center">בחבילה מקבלים תמיד משהו שעוד אין לך ✨</p>';
      } else if (tab === 'wear') {
        h += '<p class="muted" style="margin:4px 0 8px;font-size:14px">לחצי על פריט כדי למדוד אותו בארון לפני שקונים 👀</p>';
        I.wearCats.filter(c => c[0] !== 'skin').forEach(c => {
          const list = I.wear.filter(i => i.cat === c[0] && forSale(i) && !i.season).sort((a, b) => price(a) - price(b));
          if (list.length) h += '<div class="lbl">' + c[1] + ' ' + c[2] + '</div><div class="grid">' + list.map(card).join('') + '</div>';
        });
        if (!I.wear.some(i => forSale(i) && !i.season)) h += '<p style="text-align:center">יש לך את כל הבגדים! 👑</p>';
      } else {
        const list = I.furn.filter(i => forSale(i) && !i.season).sort((a, b) => price(a) - price(b));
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
