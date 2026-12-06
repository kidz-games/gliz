'use strict';
/* Move the game between devices (computer ↔ phone) without accounts:
   the whole save is packed into a link  …/#move=<code>. Open the link on the other device and the game moves there.
   Packing: deflate (CompressionStream) + base64url when the browser has it ('z…'), otherwise plain base64url JSON ('j…'). */
BB.transfer = (function () {
  const U = BB.util;
  const S = () => BB.S();
  const MAX = 600000;

  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

  async function encode(state) {
    const bytes = new TextEncoder().encode(JSON.stringify(state));
    if (typeof CompressionStream === 'function') { try { return 'z' + b64(await pipe(bytes, new CompressionStream('deflate'))); } catch (e) { /* fall back */ } }
    return 'j' + b64(bytes);
  }
  /* Unpack any packed object (also used for house visits). */
  async function unpack(code) {
    code = String(code || '').trim();
    if (!code || code.length > MAX || !/^[zj][A-Za-z0-9_-]+$/.test(code)) throw new Error('bad');
    let bytes = unb64(code.slice(1));
    if (code[0] === 'z') {
      if (typeof DecompressionStream !== 'function') throw new Error('old');
      bytes = await pipe(bytes, new DecompressionStream('deflate'));
    }
    const s = JSON.parse(new TextDecoder().decode(bytes));
    if (!s || typeof s !== 'object') throw new Error('bad');
    return s;
  }
  async function decode(code) {
    code = String(code || '').trim();
    const m = code.match(/#move=([A-Za-z0-9_-]+)/); if (m) code = m[1];
    const s = await unpack(code);
    if (s.v !== 1 || !s.created) throw new Error('bad');
    return s;
  }
  const base = () => location.origin + location.pathname;
  async function link() { return base() + '#move=' + await encode(S()); }

  const summary = s => {
    const owned = Object.keys(s.owned || {}).length;
    const when = s.updatedAt ? new Date(s.updatedAt).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
    return '<div class="xfer-card"><b>' + U.esc(s.name || 'בלי שם') + '</b><span>🪙 ' + (s.coins || 0) + ' · 🔥 ' + ((s.streak && s.streak.count) || 0) + ' · 👕🛋️ ' + owned + '</span><small>עודכן: ' + when + '</small></div>';
  };

  /* ---------- send: from this device ---------- */
  async function sendOpen() {
    BB.store.save();
    let url;
    try { url = await link(); } catch (e) { BB.toast('אופס, לא הצלחנו להכין קישור 😕', 2000); return; }
    const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const m = BB.ui.modal({
      title: '📲 להעביר את המשחק למכשיר אחר',
      body: '<ol class="xfer-steps"><li>שולחים את הקישור למכשיר השני — למשל בוואטסאפ (אפשר לעצמך) או במייל.</li><li>פותחים את הקישור במכשיר השני.</li><li>מאשרים — וכל הבגדים, הבית, המטבעות וההתקדמות שם! ✨</li></ol>' +
        (local ? '<p class="muted" style="font-size:13px">⚠️ המשחק פתוח עכשיו מהמחשב בלבד — הקישור יעבוד בטלפון רק אחרי שהמשחק יעלה לאינטרנט.</p>' : '') +
        '<div class="row center" style="margin-top:12px">' + (navigator.share ? '<button class="btn g" data-share>📤 לשלוח</button>' : '') + '<button class="btn ' + (navigator.share ? 'l' : 'g') + '" data-copy>📋 להעתיק קישור</button></div>' +
        '<p class="muted" style="font-size:13px;margin-top:12px">💡 אחרי המעבר כדאי לשחק רק במכשיר אחד. כדי לחזור — שולחים קישור חדש מהמכשיר שבו שיחקת אחרון.</p>'
    });
    const sh = U.$('[data-share]', m.bd);
    if (sh) sh.addEventListener('click', async () => {
      try { await navigator.share({ title: 'גליז — המשחק שלי', text: '📲 לפתוח במכשיר השני כדי להמשיך לשחק בגליז:', url }); m.close(); }
      catch (e) { if (e && e.name !== 'AbortError') copy(url); }
    });
    U.$('[data-copy]', m.bd).addEventListener('click', () => copy(url));
  }
  async function copy(url) {
    try { await navigator.clipboard.writeText(url); BB.sfx.pop(); BB.toast('📋 הקישור הועתק! עכשיו מדביקים אותו בהודעה למכשיר השני', 2600); }
    catch (e) {
      const m = BB.ui.modal({ title: '📋 להעתיק', body: '<p>לחצי על התיבה, סמני הכל והעתיקי:</p><textarea class="field" style="height:110px;font-size:12px;direction:ltr" readonly></textarea>' });
      const t = U.$('textarea', m.bd); t.value = url; t.focus(); t.select();
    }
  }

  /* ---------- receive: paste a link here (e.g. when the link opened in another app's browser) ---------- */
  function receiveOpen() {
    const m = BB.ui.modal({
      title: '📥 לקבל משחק ממכשיר אחר',
      body: '<p style="line-height:1.5">במכשיר השני: ⚙️ הגדרות ← <b>📲 להעביר למכשיר אחר</b>.<br>פותחים כאן את הקישור שנשלח — או מדביקים אותו בתיבה:</p>' +
        '<textarea class="field" style="height:90px;font-size:13px;direction:ltr" placeholder="https://…#move=…" data-in></textarea>' +
        '<div class="row center" style="margin-top:12px"><button class="btn g" data-go>📥 להעביר לכאן</button></div>'
    });
    U.$('[data-go]', m.bd).addEventListener('click', async () => {
      const v = U.$('[data-in]', m.bd).value;
      let s; try { s = await decode(v); } catch (e) { BB.sfx.bad(); BB.toast(e.message === 'old' ? 'הדפדפן כאן ישן מדי — נסי לעדכן אותו 🙏' : 'הקישור לא תקין 🤔 נסי להעתיק אותו שוב', 2400); return; }
      m.close(); askReplace(s);
    });
  }

  function apply(s) {
    BB.store.state = BB.migrate(s);
    BB.store.save();
    try { history.replaceState(null, '', base()); } catch (e) { /* ignore */ }
    location.reload();
  }
  function askReplace(s) {
    const cur = S();
    if (!cur.created) { apply(s); return; }
    const newer = (cur.updatedAt || 0) > (s.updatedAt || 0);
    const m = BB.ui.modal({
      title: '📲 משחק הגיע ממכשיר אחר',
      body: '<div class="lbl">המשחק שהגיע</div>' + summary(s) + '<div class="lbl">המשחק שכבר במכשיר הזה</div>' + summary(cur) +
        (newer ? '<p style="color:var(--red);font-weight:600">⚠️ המשחק במכשיר הזה חדש יותר מזה שהגיע.</p>' : '') +
        '<p>להחליף את המשחק במכשיר הזה במשחק שהגיע?</p><div class="row center"><button class="btn g" data-y>✅ כן, להחליף</button><button class="btn l" data-n>לא, להשאיר</button></div>'
    });
    U.$('[data-y]', m.bd).addEventListener('click', () => { m.close(); apply(s); });
    U.$('[data-n]', m.bd).addEventListener('click', () => { m.close(); clearHash(); });
  }
  function clearHash() { try { history.replaceState(null, '', base()); } catch (e) { /* ignore */ } }

  /* Called once the game has booted. */
  async function checkIncoming() {
    if (!/#move=/.test(location.hash)) return false;
    let s;
    try { s = await decode(location.hash); }
    catch (e) { clearHash(); BB.toast(e.message === 'old' ? '😕 הדפדפן כאן ישן מדי בשביל קישור המעבר — נסי דפדפן אחר' : '😕 קישור המעבר לא שלם — נסי לשלוח אותו שוב', 3500); return false; }
    askReplace(s);
    return true;
  }

  return { encode, decode, unpack, link, sendOpen, receiveOpen, checkIncoming };
})();
