'use strict';
/* Visit a friend's house: she sends a link (…/#visit=<code>) that carries her house and her character.
   The friend walks around inside it while the host waves. Nothing is saved: her own house stays exactly as it was.
   No server: the whole house is packed into the link, like the device-transfer link. */
BB.visit = (function () {
  const U = BB.util, I = BB.items;
  const S = () => BB.S();
  const base = () => location.origin + location.pathname;
  let saved = null;

  const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? U.clamp(v, a, b) : null;
  const color = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null;
  function cleanWall(w, d) { w = w || {}; return { color: color(w.color) || d.color, pattern: I.wallPatterns.includes(w.pattern) ? w.pattern : 'p_plain' }; }
  /* A house from someone else: only real furniture, numbers in range, known colors and floors. */
  function cleanHouse(h) {
    const d = BB.newState().house; h = h && typeof h === 'object' ? h : {};
    const placed = (Array.isArray(h.placed) ? h.placed : []).slice(0, 160).map((p, k) => {
      if (!p || !I.byId[p.id] || I.byId[p.id].cat !== 'furn') return null;
      const r = { uid: 'v' + k, id: p.id, rot: Math.round(num(p.rot, 0, 3) || 0) };
      if (p.wall === 'back' || p.wall === 'left') { r.wall = p.wall; r.u = num(p.u, -6, 6); r.v = num(p.v, 0, 7); if (r.u == null || r.v == null) return null; }
      else { r.i = num(p.i, 0, 10); r.j = num(p.j, 0, 10); if (r.i == null || r.j == null) return null; }
      return r;
    }).filter(Boolean);
    return { back: cleanWall(h.back, d.back), left: cleanWall(h.left, d.left), floor: I.floors.some(f => f[0] === h.floor) ? h.floor : d.floor, placed };
  }

  async function link() {
    const s = S(), net = s.settings.net || {};
    const h = s.house;
    const snap = { k: 'visit', v: 1, n: BB.net.cleanNick(net.nick || s.name) || 'Friend', o: s.outfit, h: { back: h.back, left: h.left, floor: h.floor, placed: h.placed } };
    return base() + '#visit=' + await BB.transfer.encode(snap);
  }
  async function share() {
    let url; try { url = await link(); } catch (e) { BB.toast('אופס, לא הצלחנו להכין קישור 😕', 2000); return; }
    BB.friends.share('🏠 בואי לבקר בבית שלי בגליז!', url);
  }

  function open(snap) {
    if (saved) close(true);
    const name = BB.net.cleanNick(snap.n) || 'חברה';
    if (BB.app.view === 'house') BB.house.close();
    const st = S(), real = st.house, save0 = BB.store.save;
    saved = { house: real, save: save0 };
    st.house = cleanHouse(snap.h);
    // anything that saves during the visit saves her own house, never the friend's
    BB.store.save = function () { const cur = this.state.house; this.state.house = real; try { save0.call(this); } finally { this.state.house = cur; } };
    BB.house.H.visit = { name, outfit: BB.friends.safeOutfit(snap.o) };
    BB.app.setView('house'); BB.house.open();
    BB.sfx.gift(); BB.say('Welcome to my house!');
    BB.toast('🏠 באת לבקר אצל <b>' + U.esc(name) + '</b>! <span class="en">Welcome!</span>', 2600);
  }
  function close(quiet) {
    if (!saved) return;
    BB.house.close(); BB.house.H.visit = null;
    S().house = saved.house; BB.store.save = saved.save; saved = null;
    if (quiet) return;
    BB.app.setView('town'); BB.town.placeAtDoor('home'); BB.ui.hud();
    if (!S().created) BB.ui.onboarding();
  }

  /* Called once the game has booted. */
  async function checkIncoming() {
    const m = location.hash.match(/#visit=([A-Za-z0-9_-]+)/); if (!m) return false;
    try { history.replaceState(null, '', base()); } catch (e) { /* ignore */ }
    let snap;
    try { snap = await BB.transfer.unpack(m[1]); if (snap.k !== 'visit' || snap.v !== 1) throw new Error('bad'); }
    catch (e) { BB.toast(e.message === 'old' ? '😕 הדפדפן כאן ישן מדי בשביל הקישור' : '😕 קישור הביקור לא שלם — בקשי מהחברה לשלוח אותו שוב', 3500); return false; }
    open(snap);
    return true;
  }

  return { link, share, open, close, checkIncoming, cleanHouse, get active() { return !!saved; } };
})();
