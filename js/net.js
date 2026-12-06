'use strict';
/* Play together: friends who enter the same code see each other in the town, live.
   Transport: Firebase Realtime Database (settings in js/net-config.js). On localhost without settings, tabs of the same
   browser talk over a BroadcastChannel, for testing.
   What is shared: a nickname, the outfit, position, the last move and the last ready-made phrase (an index into a fixed
   list, never free text). The record is deleted when she leaves or disconnects. */
BB.net = (function () {
  const U = BB.util;
  const S = () => BB.S();
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const N = { room: null, uid: null, tr: null, mine: null, status: 'off', peers: {}, timer: null, beat: 0, sent: null, skew: 0, err: null };
  let on = { peer() {}, gone() {}, status() {} };

  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ABC[b % ABC.length]).join('');
  const cleanCode = s => String(s || '').toUpperCase().split('').filter(c => ABC.includes(c)).join('').slice(0, 6);
  const cleanNick = s => String(s || '').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  const isLocalHost = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const mode = () => (BB.netConfig && BB.netConfig.databaseURL) ? 'firebase' : isLocalHost() ? 'local' : null;
  const now = () => Date.now() + N.skew;

  /* Only plain strings from the outfit, so a strange record can't break anything. */
  function outfitOut(o) { const r = {}; Object.keys(o || {}).slice(0, 30).forEach(k => { if (typeof o[k] === 'string' && o[k].length <= 24 && /^\w{1,16}$/.test(k)) r[k] = o[k]; }); return r; }
  function where() {
    const v = BB.app.view;
    if (document.hidden) return 'away';
    if (BB.lesson && BB.lesson.active) return 'lesson';
    return v === 'town' ? '' : v;
  }
  function posRec() {
    const T = BB.town.T, P = T.player.position;
    return { x: +P.x.toFixed(2), z: +P.z.toFixed(2), r: +(T.player.rotation.y % (Math.PI * 2)).toFixed(2), m: T.moving ? 1 : 0, in: where() };
  }
  function fullRec() {
    return Object.assign({ n: cleanNick(N.nick) || 'Friend', w: BB.app.world.id, o: outfitOut(S().outfit), e: '', es: 0, p: -1, ps: 0, js: 0, t: now() }, posRec());
  }

  /* ---------- transports ---------- */
  function localTransport(room) {
    const uid = 'L' + Math.random().toString(36).slice(2, 10);
    const bc = new BroadcastChannel('gliz-room-' + room);
    let mine = null;
    bc.onmessage = e => {
      const m = e.data; if (!m || m.uid === uid) return;
      if (m.bye) { lost(m.uid); return; }
      if (m.d) got(m.uid, m.d);
      if (m.hello && mine) bc.postMessage({ uid, d: mine });
    };
    return {
      uid,
      start(rec) { mine = rec; bc.postMessage({ uid, d: rec, hello: true }); return Promise.resolve(); },
      put(d) { Object.assign(mine, d); bc.postMessage({ uid, d }); },
      leave() { bc.postMessage({ uid, bye: true }); bc.close(); }
    };
  }
  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('net')); document.head.appendChild(s); });
  }
  async function firebaseTransport(room) {
    if (!(window.firebase && firebase.database)) {
      await loadScript(FB + 'firebase-app-compat.js');
      await Promise.all([loadScript(FB + 'firebase-auth-compat.js'), loadScript(FB + 'firebase-database-compat.js')]);
    }
    if (!firebase.apps.length) firebase.initializeApp(BB.netConfig);
    const auth = firebase.auth();
    const user = auth.currentUser || (await auth.signInAnonymously()).user;
    const db = firebase.database(); db.goOnline();
    const list = db.ref('rooms/' + room + '/p'), me = list.child(user.uid), conn = db.ref('.info/connected'), off = db.ref('.info/serverTimeOffset');
    let mine = null;
    off.on('value', s => { N.skew = s.val() || 0; });
    const add = s => { if (s.key !== user.uid) got(s.key, s.val()); };
    return {
      uid: user.uid,
      async start(rec) {
        mine = rec;
        await me.set(Object.assign({}, rec, { t: firebase.database.ServerValue.TIMESTAMP }));
        // after a dropped connection the record is gone (onDisconnect): write it again
        conn.on('value', s => { if (s.val() === true && mine) { me.onDisconnect().remove(); me.set(Object.assign({}, mine, { t: firebase.database.ServerValue.TIMESTAMP })).catch(() => {}); } });
        list.on('child_added', add); list.on('child_changed', add);
        list.on('child_removed', s => lost(s.key));
      },
      put(d) { Object.assign(mine, d); if (d.t) d = Object.assign({}, d, { t: firebase.database.ServerValue.TIMESTAMP }); me.update(d).catch(e => { N.err = e && e.code; }); },
      leave() { list.off(); conn.off(); off.off(); me.onDisconnect().cancel(); me.remove().catch(() => {}); setTimeout(() => db.goOffline(), 400); }
    };
  }

  /* ---------- incoming ---------- */
  function lost(uid) { if (!N.peers[uid]) return; delete N.peers[uid]; on.gone(uid); }
  function got(uid, d) {
    if (!d || typeof d !== 'object') return;
    const prev = N.peers[uid], rec = Object.assign({}, prev || {}, d);
    if (!prev && (!rec.n || !rec.o || (rec.t && now() - rec.t > 180000))) return;   // half a record, or an old one left behind
    N.peers[uid] = rec;
    on.peer(uid, rec, prev || null);
  }

  /* ---------- outgoing ---------- */
  function pump() {
    if (N.status !== 'on' || !N.tr) return;
    const r = posRec(), s = N.sent || {};
    const moved = Math.abs(r.x - s.x) > 0.04 || Math.abs(r.z - s.z) > 0.04 || Math.abs(r.r - s.r) > 0.08 || r.m !== s.m || r.in !== s.in;
    const beat = performance.now() - N.beat > 20000;
    if (!moved && !beat) return;
    const d = moved ? r : {};
    if (beat) { d.t = now(); N.beat = performance.now(); }
    N.tr.put(d); N.sent = Object.assign({}, s, r);
  }
  function setStatus(s, err) { N.status = s; N.err = err || null; on.status(s, err); }

  async function join(code, nick) {
    code = cleanCode(code); if (code.length !== 6) throw new Error('code');
    const md = mode(); if (!md) throw new Error('off');
    if (N.tr) leave(true);
    N.nick = cleanNick(nick) || cleanNick(S().name) || 'Friend';
    N.room = code; N.peers = {}; setStatus('connecting');
    try {
      const tr = md === 'firebase' ? await firebaseTransport(code) : localTransport(code);
      N.tr = tr; N.uid = tr.uid;
      const rec = fullRec(); N.sent = Object.assign({}, rec); N.beat = performance.now();
      await Promise.race([tr.start(rec), new Promise((ok, no) => setTimeout(() => no(new Error('timeout')), 12000))]);
    } catch (e) {
      if (N.tr) { try { N.tr.leave(); } catch (er) { /* ignore */ } }
      N.tr = null; N.room = null; setStatus('off', (e && (e.code || e.message)) || 'error'); throw e;
    }
    const st = S().settings; st.net = { room: code, nick: N.nick }; BB.store.save();
    clearInterval(N.timer); N.timer = setInterval(pump, 200);
    setStatus('on');
    return code;
  }
  function leave(quiet) {
    clearInterval(N.timer); N.timer = null;
    if (N.tr) { try { N.tr.leave(); } catch (e) { /* ignore */ } }
    Object.keys(N.peers).forEach(uid => on.gone(uid, true));
    N.tr = null; N.peers = {}; N.room = null; N.sent = null;
    if (!quiet) { const st = S().settings; if (st.net) { delete st.net.room; BB.store.save(); } }
    setStatus('off');
  }
  const live = () => N.status === 'on' && !!N.tr;
  function event(kind, val) {
    if (!live()) return;
    const m = N.sent || {};
    if (kind === 'emote') { const es = (m.es || 0) + 1; N.sent.es = es; N.tr.put({ e: val, es }); }
    else if (kind === 'phrase') { const ps = (m.ps || 0) + 1; N.sent.ps = ps; N.tr.put({ p: val, ps }); }
    else if (kind === 'jump') { const js = (m.js || 0) + 1; N.sent.js = js; N.tr.put({ js }); }
    else if (kind === 'outfit') N.tr.put({ o: outfitOut(S().outfit) });
  }
  document.addEventListener('visibilitychange', () => { if (live()) pump(); });
  addEventListener('pagehide', () => { if (N.tr) try { N.tr.leave(); } catch (e) { /* ignore */ } });
  addEventListener('pageshow', e => { if (e.persisted && N.room) join(N.room, N.nick).catch(() => {}); });

  return {
    N, join, leave, live, event, newCode, cleanCode, cleanNick, mode,
    handlers(h) { on = Object.assign(on, h); },
    get peers() { return N.peers; }, get room() { return N.room; }, get status() { return N.status; }, get uid() { return N.uid; }
  };
})();
