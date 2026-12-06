'use strict';
/* Gliz engine core: utilities, sound, voice, save/load, spaced repetition. */
window.BB = window.BB || {};
(function (BB) {
  BB.worlds = [];
  BB.registerWorld = function (w) { BB.worlds.push(w); };
  BB.svgs = BB.svgs || {};

  /* ---------- utilities ---------- */
  const U = BB.util = {};
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.el = function (tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.pick = (a, r) => a[Math.floor((r ? r() : Math.random()) * a.length)];
  U.shuffle = function (a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r ? r() : Math.random()) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  U.sample = (a, n, r) => U.shuffle(a, r).slice(0, n);
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.hash = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  U.rng = function (seed) {
    let a = typeof seed === 'string' ? U.hash(seed) : (seed >>> 0);
    return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const pad = n => String(n).padStart(2, '0');
  U.dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  U.keyDate = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  U.daysBetween = (a, b) => Math.round((U.keyDate(b) - U.keyDate(a)) / 86400000);
  U.addDays = (k, n) => { const d = U.keyDate(k); d.setDate(d.getDate() + n); return U.dayKey(d); };
  U.dayNum = k => U.daysBetween('2026-01-01', k);
  U.isTouch = () => window.matchMedia && matchMedia('(pointer:coarse)').matches;
  U.wide = () => window.innerWidth >= 900;
  /* A picture: emoji text, or a registered SVG ("svg:name"). Content comes from world packs we ship. */
  U.pic = function (p, cls) {
    if (p == null) return '';
    p = String(p);
    if (p.startsWith('svg:')) return '<span class="pic ' + (cls || '') + '">' + (BB.svgs[p.slice(4)] || '❓') + '</span>';
    return '<span class="pic emo ' + (cls || '') + '">' + U.esc(p) + '</span>';
  };
  U.shade = function (hex, amt) {
    const c = parseInt(hex.slice(1), 16); let r = c >> 16, g = (c >> 8) & 255, b = c & 255;
    const f = v => Math.round(U.clamp(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt, 0, 255));
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  };
  U.lum = function (hex) { const c = parseInt(hex.slice(1), 16); return (0.299 * (c >> 16) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255)) / 255; };

  /* ---------- sound effects (WebAudio, no files) ---------- */
  const Sfx = BB.sfx = {
    ctx: null, on: true,
    ensure() {
      if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } }
      if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) { /* ignore */ } }
    },
    tone(freq, dur, type, vol, delay, slide) {
      if (!this.on || !this.ctx) return;
      try {
        const t = this.ctx.currentTime + (delay || 0);
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { /* ignore */ }
    },
    click() { this.tone(660, 0.07, 'triangle', 0.07); },
    good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.11, i * 0.07)); },
    bad() { this.tone(330, 0.18, 'sine', 0.11, 0, 220); this.tone(262, 0.25, 'sine', 0.09, 0.14, 196); },
    gift() { for (let i = 0; i < 9; i++) this.tone(800 + Math.random() * 1300, 0.13, 'sine', 0.06, i * 0.05); },
    jump() { this.tone(280, 0.16, 'square', 0.04, 0, 620); },
    coin() { this.tone(988, 0.08, 'square', 0.05); this.tone(1319, 0.22, 'square', 0.05, 0.08); },
    pop() { this.tone(480, 0.09, 'sine', 0.1, 0, 920); },
    fanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.1, i * 0.11)); }
  };

  /* ---------- voice (browser speech synthesis) ---------- */
  const Voice = BB.voice = {
    voices: [], on: true, slow: false,
    init() {
      if (!('speechSynthesis' in window)) return;
      const load = () => { try { this.voices = speechSynthesis.getVoices() || []; } catch (e) { this.voices = []; } };
      load();
      try { speechSynthesis.onvoiceschanged = load; } catch (e) { /* ignore */ }
    },
    pick(lang) {
      const base = lang.slice(0, 2).toLowerCase();
      const vs = this.voices.filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(base));
      if (!vs.length) return null;
      const prefs = base === 'en' ? ['Samantha', 'Google US English', 'Aria', 'Jenny', 'Ava', 'Allison', 'Karen', 'Serena', 'Daniel'] : base === 'he' ? ['Carmit', 'Google', 'Asaf'] : [];
      for (const p of prefs) { const v = vs.find(x => x.name.indexOf(p) >= 0); if (v) return v; }
      return vs.find(v => v.lang.replace('_', '-') === lang) || vs[0];
    },
    say(text, lang, rate) {
      if (!this.on || !text || !('speechSynthesis' in window)) return;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang || 'en-US';
        const v = this.pick(u.lang); if (v) u.voice = v;
        u.rate = rate || (this.slow ? 0.68 : 0.86); u.pitch = 1.05;
        speechSynthesis.speak(u);
      } catch (e) { /* ignore */ }
    },
    unlock() { try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { /* ignore */ } }
  };
  BB.say = (t, lang) => Voice.say(t, lang || (BB.app && BB.app.world ? BB.app.world.lang : 'en-US'));

  /* ---------- state ---------- */
  BB.newState = function () {
    return {
      v: 1, updatedAt: 0, created: false, name: '',
      outfit: BB.items.defaultOutfit(),
      owned: {}, fresh: {},
      house: { back: { color: '#ffd6e7', pattern: 'p_plain' }, left: { color: '#cdeeff', pattern: 'p_plain' }, floor: 'wood', placed: [{ uid: 's1', id: 'f_bed', i: 0, j: 0, rot: 0 }, { uid: 's2', id: 'f_rug', i: 4, j: 4, rot: 0 }, { uid: 's3', id: 'f_lamp', i: 2, j: 0, rot: 0 }] },
      stats: {}, worlds: {},
      streak: { count: 0, last: null, best: 0 },
      bonus: { hints: 2, shields: 1, lucky: 0, pending: null }, coins: 100,
      milestones: {},
      settings: { sfx: true, voice: true, slow: false },
      world: null, totalCorrect: 0, totalAnswered: 0, daysPlayed: {}
    };
  };
  BB.migrate = function (s) {
    const d = BB.newState();
    if (!s || typeof s !== 'object' || s.v !== 1) return d;
    for (const k in d) if (s[k] === undefined || s[k] === null && d[k] !== null) s[k] = d[k];
    s.outfit = Object.assign(BB.items.defaultOutfit(), s.outfit || {});
    s.house = Object.assign(d.house, s.house || {});
    if (!Array.isArray(s.house.placed)) s.house.placed = [];
    s.bonus = Object.assign(d.bonus, s.bonus || {});
    s.settings = Object.assign(d.settings, s.settings || {});
    s.streak = Object.assign(d.streak, s.streak || {});
    return s;
  };
  BB.mergeStates = function (newer, older) {
    const s = JSON.parse(JSON.stringify(newer));
    for (const k in (older.owned || {})) s.owned[k] = true;
    s.streak.best = Math.max(s.streak.best || 0, (older.streak && older.streak.best) || 0);
    for (const k in (older.stats || {})) {
      const x = s.stats[k], y = older.stats[k];
      if (!x || ((y.c || 0) + (y.w || 0)) > ((x.c || 0) + (x.w || 0))) s.stats[k] = y;
    }
    return s;
  };
  BB.S = () => BB.store.state;

  /* ---------- save: browser storage always, plus the claude.ai per-person store when the page runs there ---------- */
  BB.store = {
    KEY: 'gliz-save-v1', OLD_KEY: 'bokaboka-save-v1', state: null, ref: null, busy: false, dirty: false, timer: null, cloud: false,
    load() {
      let s = null;
      try { s = JSON.parse(localStorage.getItem(this.KEY) || localStorage.getItem(this.OLD_KEY) || 'null'); } catch (e) { s = null; }
      this.state = BB.migrate(s);
      return this.state;
    },
    save() {
      this.state.updatedAt = Date.now();
      try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) { /* private mode */ }
      if (this.ref) { this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2500); }
    },
    async flush() {
      if (!this.ref || this.busy || !this.dirty) return;
      this.busy = true; this.dirty = false;
      try { await this.ref.set({ json: JSON.stringify(this.state), updatedAt: this.state.updatedAt }); }
      catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) { this.ref = null; this.cloud = false; } }
      this.busy = false;
      if (this.dirty) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2500); }
    },
    async initCloud(onReplace) {
      try {
        if (!window.claude || typeof window.claude.use !== 'function') return;
        const db = await window.claude.use('db');
        const user = await window.claude.use('user');
        if (!db || !user) return;
        const id = await user.id();
        if (!id) return;
        const ref = db.doc('data/users/' + id + '/save');
        const snap = await ref.get();
        this.ref = ref; this.cloud = true;
        if (snap && snap.exists) {
          const d = snap.data();
          let remote = null;
          try { remote = d && d.json ? JSON.parse(d.json) : null; } catch (e) { remote = null; }
          if (remote && remote.v === 1 && (remote.updatedAt || 0) > (this.state.updatedAt || 0)) {
            this.state = BB.migrate(BB.mergeStates(remote, this.state));
            try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) { /* ignore */ }
            if (onReplace) onReplace();
            return;
          }
        }
        this.dirty = true; this.flush();
      } catch (e) { this.ref = null; this.cloud = false; }
    }
  };

  /* ---------- spaced repetition (Leitner boxes 0-4) ---------- */
  BB.learn = {
    record(key, ok, topicKey) {
      const S = BB.S(), st = S.stats;
      if (key) {
        const r = st[key] || (st[key] = { c: 0, w: 0, b: 0, t: 0 });
        if (ok) { r.c++; r.b = Math.min(4, r.b + 1); } else { r.w++; r.b = 0; }
        r.t = Date.now();
      }
      S.totalAnswered++; if (ok) S.totalCorrect++;
      if (topicKey) {
        const t = st['T:' + topicKey] || (st['T:' + topicKey] = { c: 0, w: 0, h: [] });
        if (ok) t.c++; else t.w++;
        t.h = (t.h || []).concat(ok ? 1 : 0).slice(-24);
      }
    },
    weight(key) { const r = BB.S().stats[key]; if (!r) return 4; return [7, 3.5, 1.6, 0.8, 0.4][r.b] || 0.4; },
    pick(items, n, keyOf, rng) {
      const out = []; let pool = items.slice(); rng = rng || Math.random;
      if (!items.length) return out;
      while (out.length < n) {
        if (!pool.length) pool = items.slice();
        let tot = 0; const ws = pool.map(it => { const w = BB.learn.weight(keyOf(it)); tot += w; return w; });
        let r = rng() * tot, i = 0;
        for (; i < pool.length - 1; i++) { r -= ws[i]; if (r <= 0) break; }
        out.push(pool[i]); pool.splice(i, 1);
      }
      return out;
    },
    acc(topicKey) { const t = BB.S().stats['T:' + topicKey]; if (!t || !t.h || !t.h.length) return null; return t.h.reduce((a, b) => a + b, 0) / t.h.length; },
    count(topicKey) { const t = BB.S().stats['T:' + topicKey]; return t ? (t.c + t.w) : 0; },
    weakKeys(prefix) { const st = BB.S().stats; return Object.keys(st).filter(k => k.indexOf(prefix) === 0 && st[k].w > 0 && st[k].b === 0).sort((a, b) => st[b].t - st[a].t); }
  };

  /* ---------- toast + confetti ---------- */
  BB.toast = function (html, ms) {
    const box = U.$('#toast'); const d = U.el('div', '', html); box.appendChild(d);
    setTimeout(() => { d.style.transition = 'opacity .3s'; d.style.opacity = '0'; setTimeout(() => d.remove(), 320); }, ms || 2200);
  };
  BB.confetti = function (n, x, y) {
    const fx = U.$('#fx'); const W = innerWidth, H = innerHeight; n = n || 60;
    const cols = ['#ff4f9a', '#ffd43b', '#14c4ad', '#7b5cff', '#38b6ff', '#ff8a3d', '#2fc766'];
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) n = Math.min(n, 12);
    for (let i = 0; i < n; i++) {
      const c = U.el('i', 'confetti'); c.style.background = U.pick(cols);
      const sx = x == null ? W / 2 : x, sy = y == null ? H * 0.35 : y;
      c.style.left = sx + 'px'; c.style.top = sy + 'px'; fx.appendChild(c);
      const ang = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 320;
      const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 220;
      const rot = Math.random() * 720 - 360;
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${dx}px,${dy + 520}px) rotate(${rot}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => c.remove();
    }
  };
})(window.BB);
