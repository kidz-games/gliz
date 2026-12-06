'use strict';
/* World pack: English, grade 4, mid-year test (20-24/12/2026).
   Covers: listening (picture-word), short/long vowels (magic e), sh/ch/th, days of the week, numbers 12-20,
   capital/small letters, reading (match sentence and picture, short stories), and the vocabulary list. */
(function () {
  const U = BB.util;

  /* ---------- small pictures that have no good emoji ---------- */
  Object.assign(BB.svgs, {
    desk: '<svg viewBox="0 0 64 64"><rect x="18" y="11" width="15" height="9" rx="1.5" fill="#38b6ff"/><rect x="6" y="20" width="52" height="8" rx="2" fill="#c98a5e"/><rect x="10" y="28" width="6" height="28" fill="#a8714a"/><rect x="48" y="28" width="6" height="28" fill="#a8714a"/><rect x="33" y="28" width="15" height="14" fill="#b5835a"/><rect x="37" y="33" width="7" height="2.5" rx="1" fill="#ffd43b"/></svg>',
    eraser: '<svg viewBox="0 0 64 64"><g transform="rotate(-25 32 32)"><rect x="8" y="21" width="48" height="22" rx="5" fill="#ff7ab8"/><rect x="34" y="21" width="22" height="22" rx="5" fill="#4d7dff"/><rect x="34" y="21" width="8" height="22" fill="#4d7dff"/><rect x="14" y="26" width="14" height="3" rx="1.5" fill="#ffd1e6"/></g></svg>',
    pencilcase: '<svg viewBox="0 0 64 64"><rect x="16" y="6" width="6" height="20" rx="1" fill="#ffd43b" transform="rotate(-14 19 16)"/><rect x="27" y="8" width="5" height="18" rx="1" fill="#ff4d5e"/><rect x="37" y="7" width="5" height="19" rx="1" fill="#2fc766" transform="rotate(12 39 16)"/><rect x="6" y="20" width="52" height="30" rx="13" fill="#7b5cff"/><rect x="11" y="23" width="42" height="4" rx="2" fill="#ffd43b"/><circle cx="49" cy="25" r="3.5" fill="#ff4f9a"/></svg>',
    skirt: '<svg viewBox="0 0 64 64"><rect x="20" y="10" width="24" height="8" rx="2" fill="#e8347e"/><path d="M20 18 L44 18 L57 52 Q32 59 7 52 Z" fill="#ff7ab8"/><path d="M27 18 L20 54 M32 18 L32 56 M37 18 L44 54" stroke="#e8347e" stroke-width="2.2" fill="none"/></svg>',
    mat: '<svg viewBox="0 0 64 64"><path d="M10 30 L54 30 L60 48 L4 48 Z" fill="#14c4ad"/><path d="M14 33 L50 33 L54 45 L10 45 Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/></svg>'
  });

  /* ---------- vocabulary (from the teacher's list) ---------- */
  const WORDS = [];
  const addWords = (cat, list) => list.forEach(a => WORDS.push({ en: a[0], he: a[1], pic: a[2], grp: a[3] || null, cat, k: 'w:' + a[0] }));
  addWords('school', [['book', 'ספר', '📖'], ['desk', 'שולחן כתיבה', 'svg:desk'], ['notebook', 'מחברת', '📓'], ['pen', 'עט', '🖊️'], ['pencil', 'עיפרון', '✏️'], ['bag', 'תיק', '🎒'],
    ['pencil case', 'קלמר', 'svg:pencilcase'], ['eraser', 'מחק', 'svg:eraser'], ['ruler', 'סרגל', '📏'], ['teacher', 'מורה', '🧑‍🏫']]);
  addWords('clothes', [['dress', 'שמלה', '👗'], ['shoes', 'נעליים', '👟'], ['shirt', 'חולצה', '👕'], ['pants', 'מכנסיים', '👖'], ['skirt', 'חצאית', 'svg:skirt'], ['socks', 'גרביים', '🧦'], ['coat', 'מעיל', '🧥'], ['hat', 'כובע', '👒']]);
  addWords('family', [['father', 'אבא', '👨'], ['mother', 'אמא', '👩'], ['brother', 'אח', '👦', 'b'], ['sister', 'אחות', '👧', 'g'], ['boy', 'ילד', '👦', 'b'], ['girl', 'ילדה', '👧', 'g'], ['grandpa', 'סבא', '👴'], ['grandma', 'סבתא', '👵']]);
  addWords('food', [['apple', 'תפוח', '🍎'], ['banana', 'בננה', '🍌'], ['chicken', 'עוף', '🍗'], ['cheese', 'גבינה', '🧀'], ['cookies', 'עוגיות', '🍪'], ['salad', 'סלט', '🥗'], ['cake', 'עוגה', '🎂'],
    ['juice', 'מיץ', '🧃'], ['water', 'מים', '💧'], ['carrot', 'גזר', '🥕'], ['sandwich', 'כריך', '🥪'], ['chocolate', 'שוקולד', '🍫'], ['meat', 'בשר', '🥩']]);
  addWords('others', [['thirsty', 'צמא / צמאה', '🥵💧'], ['home', 'בית', '🏠'], ['vet', 'וטרינר', '🐶🩺'], ['mat', 'שטיחון', 'svg:mat'], ['sun', 'שמש', '☀️'], ['umbrella', 'מטרייה', '☂️'],
    ['children', 'ילדים', '👧👦', 'kids'], ['bed', 'מיטה', '🛏️'], ['box', 'קופסה', '📦'], ['share', 'לחלוק / לשתף', null], ['shop', 'חנות', '🏪'], ['dinner', 'ארוחת ערב', '🍽️🌙'],
    ['wearing', 'לובש / לובשת', null], ['lunch', 'ארוחת צהריים', '🍱'], ['vegetables', 'ירקות', '🥦🥕'], ['wash', 'לשטוף / לרחוץ', '🧼'], ['boys', 'בנים', '👦👦', 'kids']]);
  const byEn = {}; WORDS.forEach(w => { byEn[w.en] = w; });
  const INFO = {}; WORDS.forEach(w => { INFO[w.k] = w; });

  const DAYS = [['Sunday', 'יום ראשון'], ['Monday', 'יום שני'], ['Tuesday', 'יום שלישי'], ['Wednesday', 'יום רביעי'], ['Thursday', 'יום חמישי'], ['Friday', 'יום שישי'], ['Saturday', 'שבת']];
  const TYPOS = {
    Sunday: ['Sundey', 'Sonday', 'Sunady'], Monday: ['Munday', 'Mondey', 'Monady'], Tuesday: ['Tusday', 'Teusday', 'Tuesdy'], Wednesday: ['Wedenesday', 'Wensday', 'Wednsday'],
    Thursday: ['Thrusday', 'Thursady', 'Tursday'], Friday: ['Firday', 'Fryday', 'Fridey'], Saturday: ['Satruday', 'Saterday', 'Saturdy']
  };
  DAYS.forEach(d => { INFO['w:' + d[0]] = { en: d[0], he: d[1], pic: '📅' }; });
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  for (let n = 1; n <= 20; n++) INFO['w:' + NUMW[n]] = { en: NUMW[n], he: String(n), pic: null, num: n };

  /* ---------- helpers ---------- */
  const en = t => '<span class="en">' + U.esc(t) + '</span>';
  const bEn = t => '<b class="en">' + U.esc(t) + '</b>';
  function opts(correct, wrongs, r) { return U.shuffle([Object.assign({ ok: true }, correct)].concat(wrongs.map(w => Object.assign({ ok: false }, w))), r); }
  function others(pool, n, avoid, r) { return U.sample(pool.filter(x => !avoid(x)), n, r); }
  const sameGroup = (a, b) => a.en === b.en || (a.grp && a.grp === b.grp);
  function wordExplain(w) { return 'התשובה: ' + (w.pic ? U.pic(w.pic) + ' ' : '') + bEn(w.en) + ' = ' + U.esc(w.he); }
  const letterTiles = (word, r, extra) => { const abc = 'abcdefghijklmnoprstuwy'; const ex = []; for (let i = 0; i < (extra || 2); i++) ex.push(U.pick(abc.split(''), r)); return ex; };

  /* ---------- vocabulary questions ---------- */
  function vocabQ(w, type, pool, r) {
    const picPool = pool.filter(x => x.pic);
    const d3 = (src) => { const out = []; U.shuffle(src, r).forEach(x => { if (out.length < 3 && !sameGroup(x, w) && !(x.pic && x.pic === w.pic) && !out.some(y => sameGroup(x, y) || (x.pic && x.pic === y.pic))) out.push(x); }); return out; };
    if (!w.pic && ['pic2word', 'word2pic', 'listen', 'pairs', 'spell'].includes(type)) type = r() < 0.5 ? 'meaning' : 'listenHe';
    if (type === 'spell' && (w.en.indexOf(' ') >= 0 || w.en.length > 9)) type = 'word2pic';
    const base = { key: w.k, answer: w.en, explain: wordExplain(w) };
    switch (type) {
      case 'pic2word': return Object.assign(base, { kind: 'choice', prompt: 'מה המילה באנגלית?', show: { type: 'pic', v: w.pic }, layout: 'words', options: opts({ text: w.en }, d3(pool).map(x => ({ text: x.en })), r) });
      case 'word2pic': return Object.assign(base, { kind: 'choice', prompt: 'קראי את המילה ובחרי תמונה', show: { type: 'word', v: w.en, say: w.en }, layout: 'pics', options: opts({ pic: w.pic }, d3(picPool).map(x => ({ pic: x.pic })), r) });
      case 'listen': return Object.assign(base, { kind: 'choice', prompt: 'הקשיבי ובחרי את התמונה 🎧', show: { type: 'listen', say: w.en }, layout: 'pics', options: opts({ pic: w.pic }, d3(picPool).map(x => ({ pic: x.pic })), r) });
      case 'meaning': return Object.assign(base, { kind: 'choice', prompt: 'מה הפירוש בעברית?', show: { type: 'word', v: w.en, say: w.en }, layout: 'he', options: opts({ he: w.he }, d3(pool).map(x => ({ he: x.he })), r) });
      case 'listenHe': return Object.assign(base, { kind: 'choice', prompt: 'הקשיבי — מה הפירוש? 🎧', show: { type: 'listen', say: w.en }, layout: 'he', options: opts({ he: w.he }, d3(pool).map(x => ({ he: x.he })), r) });
      case 'spell': return Object.assign(base, { kind: 'build', prompt: 'בני את המילה באנגלית', sub: U.esc(w.he), show: { type: 'pic', v: w.pic, say: w.en }, tokens: w.en.split(''), extra: letterTiles(w.en, r) });
      case 'pairs': {
        const four = [w].concat(others(picPool, 3, x => sameGroup(x, w), r)).filter((x, i, a) => a.findIndex(y => sameGroup(x, y)) === i).slice(0, 4);
        return Object.assign(base, { kind: 'pairs', prompt: 'התאימי כל תמונה למילה', pairs: four.map(x => ({ a: { pic: x.pic }, b: { text: x.en }, say: x.en })), explain: 'לא נורא! ' + four.map(x => U.pic(x.pic) + ' ' + bEn(x.en)).join(' · ') });
      }
      default: return null;
    }
  }
  function vocabTopic(cat, name, emoji) {
    const list = () => WORDS.filter(w => w.cat === cat);
    return {
      name, emoji,
      gen({ n, rng }) {
        const L = list(), pool = L.length >= 6 ? L : WORDS;
        const types = U.shuffle(['listen', 'pic2word', 'word2pic', 'meaning', 'spell', 'listen', 'pic2word', 'pairs', 'listenHe', 'word2pic'], rng).slice(0, n);
        const picks = BB.learn.pick(L, n, w => w.k, rng);
        return picks.map((w, i) => vocabQ(w, types[i], L.length >= 6 ? L : pool, rng));
      },
      learn: () => list().map(w => ({ pic: w.pic || '💬', en: w.en, he: w.he }))
    };
  }

  /* ---------- days of the week ---------- */
  const daysTopic = {
    name: 'ימי השבוע', emoji: '📅',
    gen({ n, rng }) {
      const r = rng, types = U.shuffle(['after', 'before', 'he2en', 'en2he', 'listen', 'spell', 'order', 'spelling', 'tomorrow', 'spelling'], r).slice(0, n);
      const picks = BB.learn.pick(DAYS, n, d => 'w:' + d[0], r);
      return picks.map((d, i) => {
        const k = DAYS.indexOf(d), key = 'w:' + d[0], ex = 'התשובה: ' + bEn(d[0]) + ' = ' + d[1];
        const wrongDays = (avoid) => U.sample(DAYS.filter(x => x[0] !== avoid), 3, r);
        switch (types[i]) {
          case 'after': { const a = DAYS[(k + 6) % 7]; return { kind: 'choice', key, prompt: 'איזה יום בא <b>אחרי</b>?', show: { type: 'sent', v: 'What day comes after ' + a[0] + '?', say: 'What day comes after ' + a[0] + '?' }, layout: 'words', options: opts({ text: d[0] }, wrongDays(d[0]).map(x => ({ text: x[0] })), r), answer: d[0], explain: ex + ' · אחרי ' + en(a[0]) + ' בא ' + en(d[0]) }; }
          case 'before': { const a = DAYS[(k + 1) % 7]; return { kind: 'choice', key, prompt: 'איזה יום בא <b>לפני</b>?', show: { type: 'sent', v: 'What day comes before ' + a[0] + '?', say: 'What day comes before ' + a[0] + '?' }, layout: 'words', options: opts({ text: d[0] }, wrongDays(d[0]).map(x => ({ text: x[0] })), r), answer: d[0], explain: ex + ' · לפני ' + en(a[0]) + ' בא ' + en(d[0]) }; }
          case 'he2en': return { kind: 'choice', key, prompt: 'איך אומרים באנגלית?', show: { type: 'heword', v: d[1] }, layout: 'words', options: opts({ text: d[0] }, wrongDays(d[0]).map(x => ({ text: x[0] })), r), answer: d[0], explain: ex };
          case 'en2he': return { kind: 'choice', key, prompt: 'איזה יום זה?', show: { type: 'word', v: d[0], say: d[0] }, layout: 'he', options: opts({ he: d[1] }, wrongDays(d[0]).map(x => ({ he: x[1] })), r), answer: d[0], explain: ex };
          case 'listen': return { kind: 'choice', key, prompt: 'הקשיבי — איזה יום שמעת? 🎧', show: { type: 'listen', say: d[0] }, layout: 'words', options: opts({ text: d[0] }, wrongDays(d[0]).map(x => ({ text: x[0] })), r), answer: d[0], explain: ex };
          case 'spell': return { kind: 'build', key, prompt: 'בני את היום באנגלית', sub: d[1] + ' · מתחילים באות גדולה!', show: { type: 'heword', v: '📅 ' + d[1], say: d[0] }, tokens: d[0].split(''), extra: letterTiles(d[0], r), answer: d[0], explain: ex };
          case 'order': { const st = U.ri(0, 6); const seq = [0, 1, 2, 3].map(j => DAYS[(st + j) % 7][0]); return { kind: 'build', key: 'w:' + seq[0], letters: false, prompt: 'סדרי את הימים לפי הסדר', sub: 'מתחילים מ-' + en(seq[0]), tokens: seq, answer: seq.join(', '), explain: 'הסדר: ' + seq.map(en).join(' ← ') }; }
          case 'spelling': return { kind: 'choice', key, prompt: 'איך כותבים נכון?', show: { type: 'heword', v: d[1], say: d[0] }, layout: 'words', options: opts({ text: d[0] }, TYPOS[d[0]].map(t => ({ text: t })), r), answer: d[0], explain: 'כותבים כך: ' + bEn(d[0]) };
          case 'tomorrow': { const a = DAYS[(k + 6) % 7]; const s = 'Today is ' + a[0] + '. Tomorrow is ___.'; return { kind: 'choice', key, prompt: 'השלימי את המשפט', show: { type: 'sent', v: s, say: 'Today is ' + a[0] + '. What day is tomorrow?' }, layout: 'words', options: opts({ text: d[0] }, wrongDays(d[0]).map(x => ({ text: x[0] })), r), answer: 'Tomorrow is ' + d[0], explain: 'היום ' + en(a[0]) + ', אז מחר ' + bEn(d[0]) + ' (' + d[1] + ')' }; }
          default: return null;
        }
      });
    },
    learn: () => DAYS.map((d, i) => ({ html: '<span class="pic emo">' + ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣'][i] + '</span>', en: d[0], he: d[1] }))
  };

  /* ---------- numbers (focus 12-20) ---------- */
  function frames(n) {
    const f = k => '<span class="frame">' + Array.from({ length: 10 }, (_, j) => '<i class="' + (j < k ? 'on' : '') + '"></i>').join('') + '</span>';
    return '<div class="frames">' + f(Math.min(10, n)) + (n > 10 ? f(n - 10) : '') + '</div>';
  }
  function numDistract(n, r) {
    const c = new Set();
    if (n >= 13 && n <= 19) c.add(n - 10);
    if (n >= 3 && n <= 9) c.add(n + 10);
    [n - 1, n + 1, n + 2, n - 2].forEach(x => { if (x >= 1 && x <= 20) c.add(x); });
    c.delete(n);
    const out = U.shuffle(Array.from(c), r).slice(0, 3);
    for (let t = 0; out.length < 3 && t < 40; t++) { const x = U.ri(10, 20); if (x !== n && out.indexOf(x) < 0) out.push(x); }
    return out;
  }
  const numsTopic = {
    name: 'מספרים 12-20', emoji: '🔢',
    gen({ n, rng }) {
      const r = rng, all = []; for (let k = 1; k <= 20; k++) all.push(k);
      const big = BB.learn.pick(all.filter(k => k >= 12), Math.ceil(n * 0.75), k => 'w:' + NUMW[k], r), small = BB.learn.pick(all.filter(k => k < 12), n - big.length, k => 'w:' + NUMW[k], r);
      const nums = U.shuffle(big.concat(small), r);
      const types = U.shuffle(['d2w', 'w2d', 'listen', 'frames', 'after', 'spell', 'pairs', 'd2w', 'listen', 'before'], r).slice(0, n);
      return nums.map((k, i) => {
        const w = NUMW[k], key = 'w:' + w, ex = 'התשובה: ' + bEn(w) + ' = ' + k, wr = numDistract(k, r);
        switch (types[i]) {
          case 'd2w': return { kind: 'choice', key, prompt: 'איך כותבים את המספר באנגלית?', show: { type: 'html', v: '<div class="word">' + k + '</div>' }, layout: 'words', options: opts({ text: w }, wr.map(x => ({ text: NUMW[x] })), r), answer: w, explain: ex };
          case 'w2d': return { kind: 'choice', key, prompt: 'איזה מספר זה?', show: { type: 'word', v: w, say: w }, layout: 'words', options: opts({ text: String(k) }, wr.map(x => ({ text: String(x) })), r), answer: w, explain: ex };
          case 'listen': return { kind: 'choice', key, prompt: 'הקשיבי — איזה מספר? 🎧', show: { type: 'listen', say: w }, layout: 'words', options: opts({ text: String(k) }, wr.map(x => ({ text: String(x) })), r), answer: w, explain: ex };
          case 'frames': return { kind: 'choice', key, prompt: 'כמה עיגולים ורודים יש?', show: { type: 'html', v: frames(k) }, layout: 'words', options: opts({ text: w }, wr.map(x => ({ text: NUMW[x] })), r), answer: w, explain: ex };
          case 'after': { const a = k - 1 >= 1 ? k - 1 : 1, t = a + 1; const tw = NUMW[t]; return { kind: 'choice', key: 'w:' + tw, prompt: 'איזה מספר בא <b>אחרי</b>?', show: { type: 'sent', v: 'What number comes after ' + NUMW[a] + '?', say: 'What number comes after ' + NUMW[a] + '?' }, layout: 'words', options: opts({ text: tw }, numDistract(t, r).map(x => ({ text: NUMW[x] })), r), answer: tw, explain: 'אחרי ' + en(NUMW[a]) + ' (' + a + ') בא ' + bEn(tw) + ' (' + t + ')' }; }
          case 'before': { const a = k + 1 <= 20 ? k + 1 : 20, t = a - 1; const tw = NUMW[t]; return { kind: 'choice', key: 'w:' + tw, prompt: 'איזה מספר בא <b>לפני</b>?', show: { type: 'sent', v: 'What number comes before ' + NUMW[a] + '?', say: 'What number comes before ' + NUMW[a] + '?' }, layout: 'words', options: opts({ text: tw }, numDistract(t, r).map(x => ({ text: NUMW[x] })), r), answer: tw, explain: 'לפני ' + en(NUMW[a]) + ' (' + a + ') בא ' + bEn(tw) + ' (' + t + ')' }; }
          case 'spell': return { kind: 'build', key, prompt: 'בני את המספר באנגלית', show: { type: 'html', v: '<div class="word">' + k + '</div>', say: w }, tokens: w.split(''), extra: letterTiles(w, r), answer: w, explain: ex };
          case 'pairs': { const four = [k].concat(U.sample(all.filter(x => x !== k && x >= 10), 3, r)); return { kind: 'pairs', key, prompt: 'התאימי כל מספר למילה', pairs: four.map(x => ({ a: { text: String(x) }, b: { text: NUMW[x] }, say: NUMW[x] })), answer: w, explain: four.map(x => x + ' = ' + bEn(NUMW[x])).join(' · ') }; }
          default: return null;
        }
      });
    },
    learn: () => { const o = []; for (let k = 11; k <= 20; k++) o.push({ html: '<span class="pic" style="font-size:40px;font-weight:700">' + k + '</span>', en: NUMW[k], he: '' }); return o; }
  };

  /* ---------- capital & small letters ---------- */
  const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const CONF = { b: 'dpq', d: 'bpq', p: 'qbd', q: 'pgd', m: 'nwu', n: 'muh', u: 'nvw', w: 'mvu', g: 'qjy', i: 'jlt', j: 'igy', l: 'ift', e: 'aco', a: 'eod', h: 'nbk', f: 't', t: 'fl', y: 'vgj', v: 'uwy', c: 'eo', o: 'ac', r: 'n', s: 'z', z: 's', k: 'h', x: 'k' };
  function confusers(ch, r) { const c = (CONF[ch] || '').split('').filter(x => x !== ch); const rest = U.shuffle(ABC.filter(x => x !== ch && c.indexOf(x) < 0), r); return c.concat(rest).slice(0, 3); }
  const CAP_SENT = [['My name is Dana.', 3], ['Today is Monday.', 2], ['I live in Israel.', 3], ['Tom has a dog.', 0], ['On Sunday I go to school.', 1], ['Noa is my sister.', 0], ['We go to the shop on Friday.', 6], ['Ben likes cake.', 0]];
  function capVariants(s, nameIdx) {
    const w = s.split(' '); const low = (arr, i) => arr.map((x, j) => j === i ? x.charAt(0).toLowerCase() + x.slice(1) : x);
    const v1 = low(w, 0).join(' ');
    const v2 = (nameIdx > 0 ? low(w, nameIdx) : low(w, w.length - 1).map((x, j) => j === 1 ? x.charAt(0).toUpperCase() + x.slice(1) : x)).join(' ');
    const v3 = low(nameIdx > 0 ? low(w, nameIdx) : w, 0).join(' ');
    return Array.from(new Set([v1, v2, v3].filter(x => x !== s)));
  }
  const lettersTopic = {
    name: 'אותיות גדולות וקטנות', emoji: '🔤',
    gen({ n, rng }) {
      const r = rng, types = U.shuffle(['cap2small', 'small2cap', 'cap2small', 'pairs', 'wordcase', 'capital', 'small2cap', 'cap2small', 'wordcase', 'capital'], r).slice(0, n);
      const letters = BB.learn.pick(ABC, n, c => 'L:' + c, r);
      return letters.map((c, i) => {
        const key = 'L:' + c, C = c.toUpperCase();
        switch (types[i]) {
          case 'cap2small': return { kind: 'choice', key, prompt: 'מצאי את האות הקטנה', show: { type: 'html', v: '<div class="word">' + C + '</div>', say: C }, layout: 'words', options: opts({ text: c }, confusers(c, r).map(x => ({ text: x })), r), answer: C, explain: 'האות הגדולה ' + bEn(C) + ' והקטנה ' + bEn(c) };
          case 'small2cap': return { kind: 'choice', key, prompt: 'מצאי את האות הגדולה', show: { type: 'html', v: '<div class="word">' + c + '</div>', say: C }, layout: 'words', options: opts({ text: C }, confusers(c, r).map(x => ({ text: x.toUpperCase() })), r), answer: C, explain: 'האות הקטנה ' + bEn(c) + ' והגדולה ' + bEn(C) };
          case 'pairs': { const four = [c].concat(confusers(c, r).slice(0, 3)); return { kind: 'pairs', key, prompt: 'התאימי אות גדולה לאות קטנה', pairs: four.map(x => ({ a: { text: x.toUpperCase() }, b: { text: x } })), explain: four.map(x => en(x.toUpperCase() + ' ' + x)).join(' · ') }; }
          case 'wordcase': {
            const w = U.pick(WORDS.filter(x => /^[a-z]{3,7}$/.test(x.en)), r), word = w.en;
            const fakes = new Set(); for (let t = 0; t < 30 && fakes.size < 3; t++) { const j = U.ri(0, word.length - 1, r); const cf = confusers(word[j], r)[0]; const f = word.slice(0, j) + cf + word.slice(j + 1); if (f !== word) fakes.add(f); }
            return { kind: 'choice', key: w.k, prompt: 'איזו מילה זהה — באותיות קטנות?', show: { type: 'html', v: '<div class="word">' + word.toUpperCase() + '</div>', say: word }, layout: 'words', options: opts({ text: word }, Array.from(fakes).map(x => ({ text: x })), r), answer: word, explain: bEn(word.toUpperCase()) + ' = ' + bEn(word) + ' (' + U.esc(w.he) + ')' };
          }
          case 'capital': {
            const cs = U.pick(CAP_SENT, r), v = capVariants(cs[0], cs[1]).slice(0, 3);
            return { kind: 'choice', key: 'L:sent', prompt: 'איזה משפט כתוב נכון?', sub: 'אות גדולה בתחילת משפט, בשמות ובימים', layout: 'list', options: opts({ text: cs[0] }, v.map(x => ({ text: x })), r), answer: cs[0], explain: 'נכון: ' + bEn(cs[0]) };
          }
          default: return null;
        }
      });
    },
    learn: null
  };

  /* ---------- sounds: sh / ch / th, and magic e ---------- */
  const DIG = [
    ['ship', 'sh', '🚢'], ['shell', 'sh', '🐚'], ['fish', 'sh', '🐟'], ['sheep', 'sh', '🐑'], ['shark', 'sh', '🦈'], ['shoe', 'sh', '👟'], ['brush', 'sh', '🪥'], ['shop', 'sh', '🏪'], ['shirt', 'sh', '👕'], ['wash', 'sh', '🧼'],
    ['chair', 'ch', '🪑'], ['cheese', 'ch', '🧀'], ['chicken', 'ch', '🐔'], ['cherry', 'ch', '🍒'], ['chick', 'ch', '🐥'], ['peach', 'ch', '🍑'], ['beach', 'ch', '🏖️'], ['watch', 'ch', '⌚'], ['chips', 'ch', '🍟'], ['lunch', 'ch', '🍱'],
    ['three', 'th', '3️⃣'], ['thumb', 'th', '👍'], ['bath', 'th', '🛁'], ['teeth', 'th', '🦷'], ['mouth', 'th', '👄'], ['think', 'th', '🤔'], ['thirsty', 'th', '🥵💧'], ['math', 'th', '🧮']
  ].map(a => ({ w: a[0], d: a[1], pic: a[2], k: 'S:' + a[0] }));
  const blank = (o) => o.w.replace(o.d, '__');
  const DH = { sh: 'sh', ch: 'ch', th: 'th' };
  function digraphQ(o, type, r) {
    const ex = U.pic(o.pic) + ' ' + bEn(o.w) + ' — הצליל ' + bEn(o.d);
    const three = U.shuffle(['sh', 'ch', 'th'], r).map(x => ({ text: x, ok: x === o.d }));
    switch (type) {
      case 'blank': return { kind: 'choice', key: o.k, prompt: 'איזה צליל חסר?', show: { type: 'html', v: U.pic(o.pic) + '<div class="word">' + blank(o) + '</div>', say: o.w }, layout: 'words', options: three, answer: o.w, explain: ex };
      case 'listen': return { kind: 'choice', key: o.k, prompt: 'הקשיבי — איזה צליל יש במילה? 🎧', show: { type: 'listen', say: o.w }, layout: 'words', options: three, answer: o.w, explain: ex };
      case 'which': {
        const wr = U.sample(DIG.filter(x => x.d !== o.d), 3, r);
        return { kind: 'choice', key: o.k, prompt: 'באיזו מילה יש את הצליל ' + bEn(o.d) + '?', show: { type: 'html', v: '<div class="word" style="color:var(--pur)">' + o.d + '</div>', say: DH[o.d] }, layout: 'words', options: opts({ text: o.w }, wr.map(x => ({ text: x.w })), r), answer: o.w, explain: ex };
      }
      case 'pic': {
        const wr = U.sample(DIG.filter(x => x.w !== o.w && x.d !== o.d), 3, r);
        return { kind: 'choice', key: o.k, prompt: 'איזו מילה מתאימה לתמונה?', show: { type: 'pic', v: o.pic }, layout: 'words', options: opts({ text: o.w }, wr.map(x => ({ text: x.w })), r), answer: o.w, explain: ex };
      }
      case 'pairs': {
        const four = [o].concat(U.sample(DIG.filter(x => x.w !== o.w && x.pic !== o.pic), 3, r));
        return { kind: 'pairs', key: o.k, prompt: 'התאימי כל תמונה למילה', pairs: four.map(x => ({ a: { pic: x.pic }, b: { text: x.w }, say: x.w })), answer: o.w, explain: four.map(x => U.pic(x.pic) + ' ' + bEn(x.w)).join(' · ') };
      }
      default: return null;
    }
  }
  const MAGIC = [
    ['cap', 'cape', '🧢', '🦸'], ['kit', 'kite', '🧰', '🪁'], ['pin', 'pine', '📌', '🌲'], ['can', 'cane', '🥫', '🦯'], ['cub', 'cube', '🐻', '🧊'],
    ['man', 'mane', '👨', '🦁'], ['tap', 'tape', '🚰', '📼'], ['not', 'note', null, '🎵'], ['plan', 'plane', null, '✈️'], ['hat', 'hate', '👒', null], ['mat', 'mate', 'svg:mat', null],
    ['rid', 'ride', null, null], ['slid', 'slide', null, '🛝'], ['hug', 'huge', '🤗', null]
  ];
  const LONG = [['cake', '🎂'], ['bike', '🚲'], ['rose', '🌹'], ['bone', '🦴'], ['nine', '9️⃣'], ['five', '5️⃣'], ['home', '🏠'], ['lake', '🏞️'], ['game', '🎮'], ['smile', '😃'], ['nose', '👃'], ['rope', '🪢']];
  const SHORT = [['cat', '🐱'], ['dog', '🐶'], ['pig', '🐷'], ['hen', '🐔'], ['bus', '🚌'], ['sun', '☀️'], ['bed', '🛏️'], ['box', '📦'], ['pen', '🖊️'], ['fox', '🦊'], ['bag', '🎒'], ['cup', '🥤']];
  const MW = [];
  MAGIC.forEach(m => { MW.push({ w: m[0], long: false, pic: m[2], pair: m[1] }); MW.push({ w: m[1], long: true, pic: m[3], pair: m[0] }); });
  LONG.forEach(m => MW.push({ w: m[0], long: true, pic: m[1] })); SHORT.forEach(m => MW.push({ w: m[0], long: false, pic: m[1] }));
  MW.forEach(m => { m.k = 'M:' + m.w; });
  const mwBy = {}; MW.forEach(m => { mwBy[m.w] = m; });
  const AMB = { cap: ['hat'], hat: ['cap'], bike: ['ride'], ride: ['bike'], cub: ['cube'], cube: ['cub'] };
  function magicQ(o, type, r) {
    const lex = o.long ? 'ב-' + bEn(o.w) + ' יש e קוסמת בסוף — היא לא נשמעת, אבל הופכת את התנועה לארוכה (אומרת את שמה)' : 'ב-' + bEn(o.w) + ' אין e בסוף — התנועה קצרה';
    const ex = (o.pic ? U.pic(o.pic) + ' ' : '') + lex;
    const amb = AMB[o.w] || [];
    const mix = (n) => { const wr = []; if (o.pair) wr.push(mwBy[o.pair]); U.shuffle(MW.filter(x => x.w !== o.w && x.w !== o.pair && amb.indexOf(x.w) < 0 && (!o.pic || x.pic !== o.pic)), r).forEach(x => { if (wr.length < n) wr.push(x); }); return wr; };
    if (type === 'pic' && !o.pic) type = 'shortlong';
    if (type === 'adde' && !(o.long && o.pair && o.pic)) type = o.pic ? 'pic' : 'listen';
    switch (type) {
      case 'pic': return { kind: 'choice', key: o.k, prompt: 'איזו מילה מתאימה לתמונה?', show: { type: 'pic', v: o.pic }, layout: 'words', options: opts({ text: o.w }, mix(3).map(x => ({ text: x.w })), r), answer: o.w, explain: ex };
      case 'shortlong': return { kind: 'choice', key: o.k, prompt: 'התנועה במילה — קצרה או ארוכה?', show: { type: 'word', v: o.w, say: o.w }, layout: 'tf', options: [{ html: '🐁 קצרה', ok: !o.long }, { html: '✨ ארוכה', ok: o.long }], answer: o.w, explain: ex };
      case 'adde': { const sh = mwBy[o.pair]; const wr = [sh].concat(U.sample(MW.filter(x => x.pic && x.pic !== o.pic && x.w !== o.w && x.w !== sh.w), 2, r)); return { kind: 'choice', key: o.k, prompt: 'מוסיפים e קוסמת — מה יוצא?', show: { type: 'html', v: '<div class="word">' + sh.w + ' + e = ?</div>', say: o.w }, layout: 'pics', options: opts({ pic: o.pic }, wr.filter(x => x.pic).map(x => ({ pic: x.pic })), r), answer: o.w, explain: bEn(sh.w) + ' + e = ' + bEn(o.w) + ' ' + U.pic(o.pic) }; }
      case 'listen': return { kind: 'choice', key: o.k, prompt: 'הקשיבי ובחרי את המילה 🎧', show: { type: 'listen', say: o.w }, layout: 'words', options: opts({ text: o.w }, mix(3).map(x => ({ text: x.w })), r), answer: o.w, explain: ex };
      default: return null;
    }
  }
  const soundsTopic = {
    name: 'צלילים', emoji: '🎧',
    gen({ n, mode, rng }) {
      const r = rng;
      if (mode === 'magic') {
        const types = U.shuffle(['pic', 'shortlong', 'adde', 'listen', 'pic', 'shortlong', 'adde', 'listen', 'pic', 'shortlong'], r).slice(0, n);
        return BB.learn.pick(MW, n, m => m.k, r).map((o, i) => magicQ(o, types[i], r));
      }
      const types = U.shuffle(['blank', 'listen', 'which', 'pic', 'blank', 'listen', 'pairs', 'which', 'blank', 'pic'], r).slice(0, n);
      return BB.learn.pick(DIG, n, d => d.k, r).map((o, i) => digraphQ(o, types[i], r));
    },
    learn: mode => mode === 'magic'
      ? MAGIC.filter(m => m[3]).slice(0, 8).map(m => ({ html: '<span class="pic emo">' + U.pic(m[3]) + '</span>', en: m[0] + ' → ' + m[1], he: 'קצר ← ארוך', say: m[0] + '. ' + m[1] }))
      : ['sh', 'ch', 'th'].map(d => DIG.filter(x => x.d === d).slice(0, 4)).flat().map(x => ({ pic: x.pic, en: x.w, he: 'צליל ' + x.d })),
    progressKeys: () => [['sounds:digraph', '🐚 sh · ch · th'], ['sounds:magic', '✨ e קוסמת']]
  };

  /* ---------- reading: sentence <-> picture, and short stories ---------- */
  const SUBJ = {
    boy: { pic: '👦', np: 'The boy', g: 'M' }, girl: { pic: '👧', np: 'The girl', g: 'F' }, grandma: { pic: '👵', np: 'Grandma', g: 'F' }, grandpa: { pic: '👴', np: 'Grandpa', g: 'M' },
    mother: { pic: '👩', np: 'Mother', g: 'F' }, father: { pic: '👨', np: 'Father', g: 'M' }, teacher: { pic: '🧑‍🏫', np: 'The teacher', g: 'N' },
    children: { pic: '👧👦', np: 'The children', g: 'P', pl: true }, cat: { pic: '🐱', np: 'The cat', g: 'A' }, dog: { pic: '🐶', np: 'The dog', g: 'A' }
  };
  const HUMANS = ['boy', 'girl', 'grandma', 'grandpa', 'mother', 'father', 'teacher'];
  const OBJ = {
    apple: ['an apple', '🍎'], banana: ['a banana', '🍌'], cake: ['cake', '🎂'], cookies: ['cookies', '🍪'], cheese: ['cheese', '🧀'], salad: ['salad', '🥗'], sandwich: ['a sandwich', '🥪'], carrot: ['a carrot', '🥕'],
    chocolate: ['chocolate', '🍫'], chicken: ['chicken', '🍗'], meat: ['meat', '🥩'], juice: ['juice', '🧃'], water: ['water', '💧'],
    book: ['a book', '📖'], pen: ['a pen', '🖊️'], pencil: ['a pencil', '✏️'], bag: ['a bag', '🎒'], ruler: ['a ruler', '📏'], notebook: ['a notebook', '📓'], umbrella: ['an umbrella', '☂️'], eraser: ['an eraser', 'svg:eraser'], box: ['a box', '📦'],
    hat: ['a hat', '👒'], dress: ['a dress', '👗'], coat: ['a coat', '🧥'], shoes: ['shoes', '👟'], socks: ['socks', '🧦'], skirt: ['a skirt', 'svg:skirt'], shirt: ['a shirt', '👕'],
    inbox: ['the box', '📦'], inbag: ['the bag', '🎒'], mat: ['the mat', 'svg:mat'], bed: ['the bed', '🛏️'],
    home: ['at home', '🏠'], shop: ['at the shop', '🏪'], school: ['at school', '🏫'], vet: ['at the vet', '🏥'], thirsty: ['thirsty', '💧']
  };
  const ACT = {
    eat: { subj: HUMANS.concat(['children', 'cat', 'dog']), obj: s => (s === 'cat' || s === 'dog') ? ['meat', 'chicken', 'cheese'] : ['apple', 'banana', 'cake', 'cookies', 'cheese', 'salad', 'sandwich', 'carrot', 'chocolate', 'chicken'] },
    drink: { subj: HUMANS.concat(['children', 'cat', 'dog']), obj: () => ['juice', 'water'] },
    have: { subj: HUMANS.concat(['children']), obj: () => ['book', 'pen', 'pencil', 'bag', 'ruler', 'notebook', 'umbrella', 'eraser', 'box'] },
    wear: { subj: HUMANS, obj: () => ['hat', 'dress', 'coat', 'shoes', 'socks', 'skirt', 'shirt'] },
    in: { subj: ['cat', 'dog'], obj: () => ['inbox', 'inbag'] },
    on: { subj: ['cat', 'dog', 'boy', 'girl'], obj: () => ['mat', 'bed'] },
    at: { subj: HUMANS.concat(['children', 'dog']), obj: s => s === 'dog' ? ['home', 'vet'] : ['home', 'shop', 'school'] },
    feel: { subj: HUMANS.concat(['children']), obj: () => ['thirsty'] }
  };
  const COUNT_OBJ = { apples: '🍎', bananas: '🍌', books: '📖', pens: '🖊️', pencils: '✏️', cookies: '🍪', carrots: '🥕', hats: '👒', bags: '🎒', boxes: '📦', cats: '🐱', dogs: '🐶' };
  const okSpec = sp => sp.kind === 'count' ? !!COUNT_OBJ[sp.o] : (ACT[sp.a] && ACT[sp.a].subj.indexOf(sp.s) >= 0 && ACT[sp.a].obj(sp.s).indexOf(sp.o) >= 0);
  const pron = s => ({ M: 'He', F: 'She', P: 'They', A: 'It' }[SUBJ[s].g] || null);
  function sentence(sp) {
    if (sp.kind === 'count') return 'There are ' + NUMW[sp.n] + ' ' + sp.o + '.';
    const S = SUBJ[sp.s], pl = S.pl, be = pl ? 'are' : 'is', subj = sp.pro ? pron(sp.s) : S.np, o = OBJ[sp.o][0];
    const vp = { eat: be + ' eating ' + o, drink: be + ' drinking ' + o, have: (pl ? 'have ' : 'has ') + o, wear: be + ' wearing ' + o, in: be + ' in ' + o, on: be + ' on ' + o, at: be + ' ' + o, feel: be + ' ' + o }[sp.a];
    return subj + ' ' + vp + '.';
  }
  function scene(sp) {
    const P = p => U.pic(p);
    if (sp.kind === 'count') return '<span class="scn cnt">' + Array.from({ length: sp.n }, () => P(COUNT_OBJ[sp.o])).join('') + '</span>';
    const s = P(SUBJ[sp.s].pic), o = OBJ[sp.o][1];
    switch (sp.a) {
      case 'wear': return sp.o === 'hat' ? '<span class="scn"><span class="w">' + s + '<span class="hat">' + P(o) + '</span></span></span>' : '<span class="scn"><span class="w">' + s + '</span><span class="fg">' + P(o) + '</span></span>';
      case 'in': return '<span class="scn"><span class="cont"><span class="peek">' + s + '</span><span style="position:relative;z-index:2">' + P(o) + '</span></span></span>';
      case 'on': return '<span class="scn col"><span class="w">' + s + '</span><span class="mat">' + P(o) + '</span></span>';
      case 'at': return '<span class="scn"><span class="bg">' + P(o) + '</span><span class="w at">' + s + '</span></span>';
      case 'feel': return '<span class="scn"><span class="w">' + s + '<span class="bub">' + P(o) + '</span></span></span>';
      default: return '<span class="scn"><span class="w">' + s + '</span><span class="o fg">' + P(o) + '</span></span>';
    }
  }
  function matches(sent, scn) {
    if (sent.kind === 'count' || scn.kind === 'count') return sent.kind === scn.kind && sent.o === scn.o && sent.n === scn.n;
    if (sent.a !== scn.a || sent.o !== scn.o) return false;
    return sent.pro ? SUBJ[sent.s].g === SUBJ[scn.s].g : sent.s === scn.s;
  }
  const specKey = sp => sp.kind === 'count' ? 'c' + sp.o + sp.n : sp.s + sp.a + sp.o;
  function randSpec(r) {
    if (r() < 0.12) return { kind: 'count', o: U.pick(Object.keys(COUNT_OBJ), r), n: U.ri(2, 6) };
    const a = U.pick(['eat', 'eat', 'drink', 'have', 'have', 'wear', 'wear', 'in', 'on', 'at', 'at', 'feel'], r);
    const s = U.pick(ACT[a].subj, r), o = U.pick(ACT[a].obj(s), r);
    const sp = { s, a, o };
    if (r() < 0.25 && pron(s)) sp.pro = true;
    return sp;
  }
  function variants(sp, n, r) {
    const out = [], seen = new Set([specKey(sp)]);
    for (let t = 0; t < 200 && out.length < n; t++) {
      let v;
      if (sp.kind === 'count') { v = r() < 0.6 ? { kind: 'count', o: sp.o, n: U.clamp(sp.n + U.pick([-2, -1, 1, 2], r), 2, 6) } : { kind: 'count', o: U.pick(Object.keys(COUNT_OBJ), r), n: sp.n }; }
      else {
        v = { s: sp.s, a: sp.a, o: sp.o }; const k = r();
        if (k < 0.4) v.o = U.pick(ACT[v.a].obj(v.s), r);
        else if (k < 0.75) v.s = U.pick(ACT[v.a].subj, r);
        else { v.a = U.pick(Object.keys(ACT).filter(a => ACT[a].subj.indexOf(v.s) >= 0), r); v.o = U.pick(ACT[v.a].obj(v.s), r); }
      }
      if (!okSpec(v) || seen.has(specKey(v)) || matches(sp, v)) continue;
      seen.add(specKey(v)); out.push(v);
    }
    return out;
  }
  const rKey = sp => 'R:' + (sp.kind === 'count' ? 'count' : sp.a);
  function readingQ(type, r) {
    const sp = randSpec(r), sent = sentence(sp), vs = variants(sp, 3, r);
    const ex = 'המשפט: ' + bEn(sent) + '<div style="margin-top:6px">' + scene(sp) + '</div>';
    switch (type) {
      case 's2p': return { kind: 'choice', key: rKey(sp), prompt: 'קראי את המשפט ובחרי את התמונה המתאימה', show: { type: 'sent', v: sent, say: sent }, layout: 'scenes', options: opts({ html: scene(sp) }, vs.map(v => ({ html: scene(v) })), r), answer: sent, explain: ex };
      case 'p2s': return { kind: 'choice', key: rKey(sp), prompt: 'איזה משפט מתאים לתמונה?', show: { type: 'html', v: scene(sp) }, layout: 'list', options: opts({ text: sent }, vs.map(v => ({ text: sentence(v) })), r), answer: sent, explain: ex };
      case 'tf': {
        const truth = !vs.length || r() < 0.5, shown = truth ? sent : sentence(vs[0]);
        return { kind: 'choice', key: rKey(sp), prompt: 'המשפט מתאים לתמונה?', show: { type: 'html', v: scene(sp) + '<div class="sent" style="width:100%">' + U.esc(shown) + '</div>', say: shown }, layout: 'tf', options: [{ html: '✅ נכון', ok: truth }, { html: '❌ לא נכון', ok: !truth }], answer: sent, explain: (truth ? 'המשפט נכון! ' : 'המשפט לא מתאים. ') + 'בתמונה: ' + bEn(sent) };
      }
      case 'build': {
        const words = sent.split(' ');
        return { kind: 'build', key: rKey(sp), letters: false, prompt: 'סדרי את המילים למשפט שמתאים לתמונה', show: { type: 'html', v: scene(sp), say: sent }, tokens: words, answer: sent, explain: ex };
      }
      default: return null;
    }
  }
  /* short stories */
  const NAMES = [['Dana', 'F'], ['Noa', 'F'], ['Maya', 'F'], ['Lia', 'F'], ['Tom', 'M'], ['Ben', 'M'], ['Dan', 'M'], ['Sam', 'M']];
  const LIKES = { cookies: '🍪', cake: '🎂', apples: '🍎', bananas: '🍌', cheese: '🧀', chocolate: '🍫', carrots: '🥕', sandwiches: '🥪', salad: '🥗' };
  const WEARS = { 'a dress': '👗', 'a coat': '🧥', 'a hat': '👒', 'shoes': '👟', 'socks': '🧦', 'a shirt': '👕' };
  const PLACES = { 'on the bed': '🛏️', 'in the box': '📦', 'on the mat': 'svg:mat', 'in the bag': '🎒' };
  function story(r) {
    const nm = U.pick(NAMES, r), name = nm[0], He = nm[1] === 'F' ? 'She' : 'He', his = nm[1] === 'F' ? 'Her' : 'His';
    const age = U.ri(8, 12), pet = U.pick(['cat', 'dog'], r), place = U.pick(Object.keys(PLACES), r), like = U.pick(Object.keys(LIKES), r);
    let wear = U.pick(Object.keys(WEARS), r); if (nm[1] === 'M' && wear === 'a dress') wear = 'a coat';
    const day = U.pick(DAYS, r)[0], drink = U.pick(['juice', 'water'], r), sib = U.pick(['brother', 'sister'], r);
    const F = { name, He, his, age, pet, place, like, wear, day, drink, sib };
    // a short story: the intro, the pet, and 3 more facts (5-6 sentences for grade 4)
    const extra = U.sample(['age', 'wear', 'like', 'day', 'drink'], 3, r);
    const S = { age: name + ' is ' + NUMW[age] + '.', wear: 'Today ' + name + ' is wearing ' + wear + '.', like: He + ' likes ' + like + '.', day: 'On ' + day + ' ' + name + ' goes to the shop with Grandma.', drink: He + ' is thirsty, so ' + He.toLowerCase() + ' drinks ' + drink + '.' };
    const order = ['age', 'wear', 'like', 'day', 'drink'].filter(k => extra.indexOf(k) >= 0);
    const text = ['This is ' + name + '.', He + ' has a ' + pet + ' and a ' + sib + '.', his + ' ' + pet + ' is ' + place + '.'].concat(order.map(k => S[k]));
    F.kinds = ['pet', 'place', 'tf'].concat(order);
    F.text = text.join(' ');
    return F;
  }
  function storyQ(F, type, r) {
    const show = q => ({ type: 'story', v: U.esc(F.text), q, say: F.text });
    const base = { key: 'R:story', prompt: 'קראי את הסיפור וענִי על השאלה 📖', answer: null };
    switch (type) {
      case 'like': { const wr = U.sample(Object.keys(LIKES).filter(x => x !== F.like), 3, r); return Object.assign(base, { kind: 'choice', show: show('What does ' + F.name + ' like?'), layout: 'pics', options: opts({ pic: LIKES[F.like] }, wr.map(x => ({ pic: LIKES[x] })), r), answer: F.He + ' likes ' + F.like + '.', explain: 'כתוב: ' + bEn(F.He + ' likes ' + F.like + '.') }); }
      case 'wear': { const wr = U.sample(Object.keys(WEARS).filter(x => x !== F.wear), 3, r); return Object.assign(base, { kind: 'choice', show: show('What is ' + F.name + ' wearing today?'), layout: 'pics', options: opts({ pic: WEARS[F.wear] }, wr.map(x => ({ pic: WEARS[x] })), r), answer: F.name + ' is wearing ' + F.wear + '.', explain: 'כתוב: ' + bEn('Today ' + F.name + ' is wearing ' + F.wear + '.') }); }
      case 'place': { const wr = Object.keys(PLACES).filter(x => x !== F.place); const cap = s => s.charAt(0).toUpperCase() + s.slice(1) + '.'; return Object.assign(base, { kind: 'choice', show: show('Where is the ' + F.pet + '?'), layout: 'list', options: opts({ text: cap(F.place) }, U.sample(wr, 3, r).map(x => ({ text: cap(x) })), r), answer: 'The ' + F.pet + ' is ' + F.place + '.', explain: 'כתוב: ' + bEn(F.his + ' ' + F.pet + ' is ' + F.place + '.') }); }
      case 'day': { const wr = U.sample(DAYS.filter(d => d[0] !== F.day), 3, r); return Object.assign(base, { kind: 'choice', show: show('When does ' + F.name + ' go to the shop?'), layout: 'words', options: opts({ text: 'On ' + F.day }, wr.map(d => ({ text: 'On ' + d[0] })), r), answer: 'On ' + F.day + '.', explain: 'כתוב: ' + bEn('On ' + F.day + ' ' + F.name + ' goes to the shop.') }); }
      case 'age': { const wr = numDistract(F.age, r); return Object.assign(base, { kind: 'choice', show: show('How old is ' + F.name + '?'), layout: 'words', options: opts({ text: String(F.age) }, wr.map(x => ({ text: String(x) })), r), answer: F.name + ' is ' + NUMW[F.age] + '.', explain: 'כתוב: ' + bEn(F.name + ' is ' + NUMW[F.age] + '.') + ' = ' + F.age }); }
      case 'pet': { const wr = U.shuffle(['🐱', '🐶', '🐟', '🐰'].filter(x => x !== (F.pet === 'cat' ? '🐱' : '🐶')), r).slice(0, 3); return Object.assign(base, { kind: 'choice', show: show('What pet does ' + F.name + ' have?'), layout: 'pics', options: opts({ pic: F.pet === 'cat' ? '🐱' : '🐶' }, wr.map(x => ({ pic: x })), r), answer: F.He + ' has a ' + F.pet + '.', explain: 'כתוב: ' + bEn(F.He + ' has a ' + F.pet + '.') }); }
      case 'drink': return Object.assign(base, { kind: 'choice', show: show('What does ' + F.name + ' drink?'), layout: 'pics', options: opts({ pic: F.drink === 'juice' ? '🧃' : '💧' }, [{ pic: F.drink === 'juice' ? '💧' : '🧃' }, { pic: '🥛' }, { pic: '☕' }], r), answer: F.He + ' drinks ' + F.drink + '.', explain: 'כתוב: ' + bEn(F.He + ' drinks ' + F.drink + '.') });
      case 'tf': {
        const has = k => F.kinds.indexOf(k) >= 0;
        const facts = [[F.He + ' has a ' + F.pet + '.', true], [F.He + ' has a ' + (F.pet === 'cat' ? 'dog' : 'cat') + '.', false],
          [F.name + ' has a ' + F.sib + '.', true], [F.name + ' has a ' + (F.sib === 'brother' ? 'sister' : 'brother') + '.', false]];
        if (has('like')) facts.push([F.name + ' likes ' + F.like + '.', true], [F.name + ' likes ' + U.pick(Object.keys(LIKES).filter(x => x !== F.like), r) + '.', false]);
        if (has('age')) facts.push([F.name + ' is ' + NUMW[F.age] + '.', true], [F.name + ' is ' + NUMW[F.age === 12 ? 9 : F.age + 1] + '.', false]);
        if (has('day')) facts.push([F.name + ' goes to the shop on ' + U.pick(DAYS.filter(d => d[0] !== F.day), r)[0] + '.', false]);
        const f = U.pick(facts, r);
        return Object.assign(base, { kind: 'choice', show: { type: 'story', v: U.esc(F.text), q: f[0], say: F.text }, prompt: 'קראי את הסיפור: המשפט הכחול נכון או לא נכון?', layout: 'tf', options: [{ html: '✅ נכון', ok: f[1] }, { html: '❌ לא נכון', ok: !f[1] }], answer: f[0], explain: f[1] ? 'זה נכון — כתוב בסיפור.' : 'זה לא נכון — קראי שוב את הסיפור 🙂' });
      }
      default: return null;
    }
  }
  const readingTopic = {
    name: 'הבנת הנקרא', emoji: '🎬',
    gen({ n, mode, rng }) {
      const r = rng;
      if (mode === 'stories') {
        const out = [];
        while (out.length < n) { const F = story(r); U.sample(F.kinds, Math.min(3, n - out.length), r).forEach(k => out.push(storyQ(F, k, r))); }
        return out;
      }
      const types = U.shuffle(['s2p', 's2p', 's2p', 'p2s', 'p2s', 'tf', 'tf', 'build', 's2p', 'p2s'], r).slice(0, n);
      return types.map(t => readingQ(t, r));
    },
    learn: mode => mode === 'stories' ? null : [
      { html: scene({ s: 'girl', a: 'eat', o: 'apple' }), en: 'is eating', he: 'אוכל / אוכלת', say: 'The girl is eating an apple.' },
      { html: scene({ s: 'boy', a: 'drink', o: 'juice' }), en: 'is drinking', he: 'שותה', say: 'The boy is drinking juice.' },
      { html: scene({ s: 'grandpa', a: 'wear', o: 'hat' }), en: 'is wearing', he: 'לובש / לובשת', say: 'Grandpa is wearing a hat.' },
      { html: scene({ s: 'teacher', a: 'have', o: 'book' }), en: 'has', he: 'יש לו / לה', say: 'The teacher has a book.' },
      { html: scene({ s: 'cat', a: 'in', o: 'inbox' }), en: 'in', he: 'בתוך', say: 'The cat is in the box.' },
      { html: scene({ s: 'dog', a: 'on', o: 'mat' }), en: 'on', he: 'על', say: 'The dog is on the mat.' },
      { html: scene({ s: 'grandma', a: 'at', o: 'shop' }), en: 'at the shop', he: 'בחנות', say: 'Grandma is at the shop.' },
      { html: scene({ s: 'children', a: 'feel', o: 'thirsty' }), en: 'thirsty', he: 'צמאים', say: 'The children are thirsty.' },
      { html: '<span class="pic emo">👨 👩</span>', en: 'He · She', he: 'הוא · היא', say: 'He. She.' },
      { html: '<span class="pic emo">👧👦</span>', en: 'They', he: 'הם', say: 'They.' }
    ],
    progressKeys: () => [['reading:sentences', '🖼️ משפט ותמונה'], ['reading:stories', '📖 סיפורים קצרים'], ['reading:quests', '🍳 מתכונים ומכתבים']]
  };

  /* ---------- quests: restaurant (read the recipe and cook) ---------- */
  const ING = {
    apple: { en: 'apple', pl: 'apples', icon: '🍎', he: 'תפוח', hpl: 'תפוחים' },
    banana: { en: 'banana', pl: 'bananas', icon: '🍌', he: 'בננה', hpl: 'בננות', f: true },
    carrot: { en: 'carrot', pl: 'carrots', icon: '🥕', he: 'גזר', hpl: 'גזרים' },
    tomato: { en: 'tomato', pl: 'tomatoes', icon: '🍅', he: 'עגבנייה', hpl: 'עגבניות', f: true },
    egg: { en: 'egg', pl: 'eggs', icon: '🥚', he: 'ביצה', hpl: 'ביצים', f: true },
    milk: { en: 'milk', icon: '🥛', he: 'חלב' },
    cheese: { en: 'cheese', icon: '🧀', he: 'גבינה' },
    bread: { en: 'bread', icon: '🍞', he: 'לחם' },
    chicken: { en: 'chicken', icon: '🍗', he: 'עוף' },
    chocolate: { en: 'chocolate', icon: '🍫', he: 'שוקולד' }
  };
  const HE_M = ['', 'אחד', 'שני', 'שלושה', 'ארבעה', 'חמישה'], HE_F = ['', 'אחת', 'שתי', 'שלוש', 'ארבע', 'חמש'];
  const cnt = (n, id) => n === 1 ? 'one ' + ING[id].en : NUMW[n] + ' ' + ING[id].pl;
  const the = (n, id) => 'the ' + (n === 1 ? ING[id].en : ING[id].pl);
  const heCnt = (n, id) => { const g = ING[id]; return n === 1 ? g.he + ' ' + (g.f ? HE_F[1] : HE_M[1]) : (g.f ? HE_F : HE_M)[n] + ' ' + g.hpl; };
  const heThe = (n, id) => 'ה' + (n === 1 ? ING[id].he : ING[id].hpl);
  const CUSTOMERS = [
    { label: 'Grandma', who: 'Grandma', he: 'סבתא', to: 'לסבתא', icon: '👵', look: 'oldF', f: true },
    { label: 'Grandpa', who: 'Grandpa', he: 'סבא', to: 'לסבא', icon: '👴', look: 'oldM', f: false },
    { label: 'Boy', who: 'the boy', he: 'הילד', to: 'לילד', icon: '👦', look: 'boy', f: false },
    { label: 'Girl', who: 'the girl', he: 'הילדה', to: 'לילדה', icon: '👧', look: 'girl', f: true },
    { label: 'Teacher', who: 'the teacher', he: 'המורה', to: 'למורה', icon: '🧑‍🏫', look: 'teacher', f: true }
  ];
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const give = (thing, heThing, c) => ({ en: 'Give the ' + thing + ' to ' + c.who + '.', he: 'תני את ה' + heThing + ' ' + c.to + '.', from: thing === 'cup' ? 'cup' : 'plate', at: 'cust' });
  const wash = (n, id) => ({ en: 'Wash ' + cnt(n, id) + '.', he: 'שטפי ' + heCnt(n, id) + '.', take: id, n, at: 'sink', hold: true });
  const putHand = (n, id, where, heWhere, make) => ({ en: 'Put ' + the(n, id) + ' ' + where + '.', he: 'שימי את ' + heThe(n, id) + ' ' + heWhere + '.', hand: true, at: where.indexOf('bowl') >= 0 ? 'bowl' : 'plate', make });
  const put = (n, id, where, heWhere, at, make) => ({ en: 'Put ' + (ING[id].pl ? cnt(n, id) : 'the ' + ING[id].en) + ' ' + where + '.', he: 'שימי ' + (ING[id].pl ? heCnt(n, id) : 'את ה' + ING[id].he) + ' ' + heWhere + '.', take: id, n, at, make });
  const MIX = make => ({ en: 'Mix it!', he: 'ערבבי!', act: 'mix', at: 'bowl', make });
  const RECIPES = [
    { id: 'fruit', title: 'Fruit Salad', icon: '🥗', order: c => ({ en: 'Hello! I want a fruit salad, please.', he: 'שלום! אני ' + (c.f ? 'רוצה' : 'רוצה') + ' סלט פירות, בבקשה.' }),
      steps: (r, c) => { const a = ri(r, 2, 4), b = ri(r, 1, 3); return [wash(a, 'apple'), putHand(a, 'apple', 'in the bowl', 'בקערה'), put(b, 'banana', 'in the bowl', 'בקערה', 'bowl'), MIX('🥗'),
        { en: 'Put the salad on the plate.', he: 'שימי את הסלט על הצלחת.', from: 'bowl', at: 'plate' }, give('plate', 'צלחת', c)]; } },
    { id: 'carrot', title: 'Carrot Salad', icon: '🥗', order: c => ({ en: 'Hi! I like carrots. Can I have a carrot salad, please?', he: 'היי! אני ' + (c.f ? 'אוהבת' : 'אוהב') + ' גזר. אפשר סלט גזר, בבקשה?' }),
      steps: (r, c) => { const a = ri(r, 2, 4); return [wash(a, 'carrot'), putHand(a, 'carrot', 'in the bowl', 'בקערה'), put(1, 'cheese', 'in the bowl', 'בקערה', 'bowl'), MIX('🥗'),
        { en: 'Put the salad on the plate.', he: 'שימי את הסלט על הצלחת.', from: 'bowl', at: 'plate' }, give('plate', 'צלחת', c)]; } },
    { id: 'sandwich', title: 'Cheese Sandwich', icon: '🥪', order: c => ({ en: 'I am hungry. I want a cheese sandwich, please.', he: 'אני ' + (c.f ? 'רעבה' : 'רעב') + '. אני רוצה כריך גבינה, בבקשה.' }),
      steps: (r, c) => { const a = ri(r, 1, 3); return [put(1, 'bread', 'on the plate', 'על הצלחת', 'plate'), put(1, 'cheese', 'on the bread', 'על הלחם', 'plate'), wash(a, 'tomato'),
        Object.assign(putHand(a, 'tomato', 'on the cheese', 'על הגבינה', '🥪'), { at: 'plate' }), give('sandwich', 'כריך', c)]; } },
    { id: 'cake', title: 'Chocolate Cake', icon: '🎂', order: () => ({ en: 'It is my birthday today! Can I have a chocolate cake, please?', he: 'היום יום ההולדת שלי! אפשר עוגת שוקולד, בבקשה?' }),
      steps: (r, c) => { const a = ri(r, 2, 4); return [put(a, 'egg', 'in the bowl', 'בקערה', 'bowl'), put(1, 'milk', 'in the bowl', 'בקערה', 'bowl'), put(1, 'chocolate', 'in the bowl', 'בקערה', 'bowl'), MIX('🥣'),
        { en: 'Put the bowl in the oven.', he: 'שימי את הקערה בתנור.', from: 'bowl', at: 'oven', make: '🎂' }, { en: 'Put the cake on the plate.', he: 'שימי את העוגה על הצלחת.', from: 'oven', at: 'plate' }, give('cake', 'עוגה', c)]; } },
    { id: 'juice', title: 'Apple Juice', icon: '🧃', order: c => ({ en: 'I am thirsty. Can I have apple juice, please?', he: 'אני ' + (c.f ? 'צמאה' : 'צמא') + '. אפשר מיץ תפוחים, בבקשה?' }),
      steps: (r, c) => { const a = ri(r, 3, 5); return [wash(a, 'apple'), putHand(a, 'apple', 'in the bowl', 'בקערה'), MIX('🧃'),
        { en: 'Put the juice in the cup.', he: 'שימי את המיץ בכוס.', from: 'bowl', at: 'cup' }, give('cup', 'כוס', c)]; } },
    { id: 'dinner', title: 'Chicken Dinner', icon: '🍗', order: c => ({ en: 'It is dinner time! I want chicken and carrots, please.', he: 'זה זמן ארוחת ערב! אני ' + (c.f ? 'רוצה' : 'רוצה') + ' עוף וגזר, בבקשה.' }),
      steps: (r, c) => { const a = ri(r, 2, 4); return [put(1, 'chicken', 'in the oven', 'בתנור', 'oven', '🍗'), wash(a, 'carrot'), putHand(a, 'carrot', 'on the plate', 'על הצלחת'),
        { en: 'Put the chicken on the plate.', he: 'שימי את העוף על הצלחת.', from: 'oven', at: 'plate' }, give('plate', 'צלחת', c)]; } },
    { id: 'cookies', title: 'Chocolate Cookies', icon: '🍪', order: c => ({ en: 'Can I have chocolate cookies, please? I love cookies!', he: 'אפשר עוגיות שוקולד, בבקשה? אני ' + (c.f ? 'מתה' : 'מת') + ' על עוגיות!' }),
      steps: (r, c) => { const a = ri(r, 1, 3); return [put(a, 'egg', 'in the bowl', 'בקערה', 'bowl'), put(1, 'chocolate', 'in the bowl', 'בקערה', 'bowl'), MIX('🥣'),
        { en: 'Put the bowl in the oven.', he: 'שימי את הקערה בתנור.', from: 'bowl', at: 'oven', make: '🍪' }, { en: 'Put the cookies on the plate.', he: 'שימי את העוגיות על הצלחת.', from: 'oven', at: 'plate' }, give('cookies', 'עוגיות', c)]; } }
  ];
  const kitchen = {
    ing: ING, shelf: ['apple', 'banana', 'carrot', 'tomato', 'egg', 'milk', 'cheese', 'bread', 'chicken', 'chocolate'], customers: CUSTOMERS,
    titles: RECIPES.map(x => x.title), numWord: n => NUMW[n] || String(n),
    recipe(r, c, seen) { const pool = RECIPES.filter(x => !(seen || []).includes(x.id)); const R = U.pick(pool.length ? pool : RECIPES, r); return { id: R.id, title: R.title, icon: R.icon, order: R.order(c), steps: R.steps(r, c) }; },
    thanks: r => U.pick([{ en: 'Yummy! Thank you!', he: 'טעים! תודה!' }, { en: 'Wow! It is so good! Thank you!', he: 'וואו! זה כל כך טוב! תודה!' }, { en: 'Thank you very much! You are a great cook!', he: 'תודה רבה! את טבחית מעולה!' }], r)
  };

  /* ---------- quests: post office errands (read a letter, find the thing, bring it to the right person) ---------- */
  const TOWN_PLACES = { school: ['the School', 'בית הספר'], cafe: ['the Restaurant', 'המסעדה'], park: ['the Fun Park', 'הלונה פארק'], cinema: ['the Cinema', 'הקולנוע'], boutique: ['the Boutique', 'חנות הבגדים'], fountain: ['the fountain', 'המזרקה'] };
  const PEOPLE = [
    { id: 'grandma', label: 'Grandma', who: 'Grandma', he: 'סבתא', icon: '👵', look: 'oldF', f: true, pair: 'grandpa' },
    { id: 'grandpa', label: 'Grandpa', who: 'Grandpa', he: 'סבא', icon: '👴', look: 'oldM', f: false, pair: 'grandma' },
    { id: 'boy', label: 'Boy', who: 'the boy', he: 'הילד', icon: '👦', look: 'boy', f: false, pair: 'girl' },
    { id: 'girl', label: 'Girl', who: 'the girl', he: 'הילדה', icon: '👧', look: 'girl', f: true, pair: 'boy' },
    { id: 'teacher', label: 'Teacher', who: 'the teacher', he: 'המורה', icon: '🧑‍🏫', look: 'teacher', f: true, pair: 'grandma' }
  ];
  const LOST = [['umbrella', '☂️', 'המטרייה'], ['bag', '🎒', 'התיק'], ['hat', '👒', 'הכובע'], ['coat', '🧥', 'המעיל'], ['book', '📖', 'הספר'], ['shoes', '👟', 'הנעליים', 1], ['socks', '🧦', 'הגרביים', 1], ['ruler', '📏', 'הסרגל'], ['notebook', '📓', 'המחברת'], ['box', '📦', 'הקופסה']]
    .map(a => ({ id: a[0], en: a[0], icon: a[1], he: a[2], pl: !!a[3] }));
  const FOOD = [['water', '💧', 'המים', 1], ['juice', '🧃', 'המיץ', 1], ['cake', '🎂', 'העוגה'], ['cookies', '🍪', 'העוגיות'], ['sandwich', '🥪', 'הכריך'], ['chocolate', '🍫', 'השוקולד'], ['apple', '🍎', 'התפוח'], ['banana', '🍌', 'הבננה']]
    .map(a => ({ id: a[0], en: a[0], icon: a[1], he: a[2], thirsty: !!a[3], pl: a[0] === 'cookies' }));
  const MANY = [['pencil', 'pencils', '✏️', 'עפרונות'], ['book', 'books', '📖', 'ספרים'], ['apple', 'apples', '🍎', 'תפוחים'], ['cookies', 'cookies', '🍪', 'עוגיות'], ['pen', 'pens', '🖊️', 'עטים'], ['carrot', 'carrots', '🥕', 'גזרים']]
    .map(a => ({ id: a[0], en: a[1], pl: a[1], icon: a[2], he: a[3], label: a[1][0].toUpperCase() + a[1].slice(1) }));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pr = p => p.f ? 'her' : 'his';
  const isAre = it => it.pl ? 'are' : 'is';
  const errands = {
    numWord: n => NUMW[n] || String(n),
    gen(r, k, prev) {
      const usedT = prev.map(x => x.type), usedP = prev.map(x => x.giver.id), usedI = prev.map(x => x.item.id);
      const type = U.pick(['lost', 'deliver', 'count'].filter(t => !usedT.includes(t)), r) || 'lost';
      const giver = U.pick(PEOPLE.filter(p => !usedP.includes(p.id)), r);
      const pl = U.shuffle(Object.keys(TOWN_PLACES), r);
      const decoyP = PEOPLE.find(p => p.id === giver.pair);
      const sp = { type, giver, giverAt: pl[0], itemAt: pl[1], decoyNpcs: [Object.assign({ at: pl[2] }, decoyP)], decoyItems: [] };
      if (type === 'lost') {
        const L = U.shuffle(LOST.filter(i => !usedI.includes(i.id)), r); sp.item = L[0];
        sp.decoyItems = [Object.assign({ at: pl[3] }, L[1]), Object.assign({ at: pl[4] }, L[2])];
      } else if (type === 'deliver') {
        const F = U.shuffle(FOOD.filter(i => !usedI.includes(i.id)), r); sp.item = F[0];
        const twin = F.find(x => x !== F[0] && x.thirsty === F[0].thirsty) || F[1];
        sp.decoyItems = [Object.assign({ at: pl[3] }, twin)];
      } else { sp.item = U.pick(MANY.filter(i => !usedI.includes(i.id)), r); sp.n = ri(r, 12, 20); }
      return sp;
    },
    short(sp) {
      const g = sp.giver, it = sp.item;
      if (sp.type === 'lost') return 'Find ' + g.who + '\'s ' + it.en;
      if (sp.type === 'deliver') return 'Take the ' + it.en + ' to ' + g.who;
      return 'Bring ' + NUMW[sp.n] + ' ' + it.pl + ' to ' + g.who;
    },
    line(sp, kind, ctx) {
      const g = sp.giver, it = sp.item, A = TOWN_PLACES[sp.itemAt], B = TOWN_PLACES[sp.giverAt], f = g.f, Who = cap(g.who);
      const hungry = it.thirsty ? (f ? 'צמאה' : 'צמא') : (f ? 'רעבה' : 'רעב');
      switch (kind) {
        case 'letter':
          if (sp.type === 'lost') return { en: Who + ' lost ' + pr(g) + ' ' + it.en + '. The ' + it.en + ' ' + isAre(it) + ' next to ' + A[0] + '. ' + Who + ' is at ' + B[0] + '.', he: g.he + ' ' + (f ? 'איבדה' : 'איבד') + ' את ' + it.he + ' ' + (f ? 'שלה' : 'שלו') + '. ' + it.he + ' ליד ' + A[1] + '. ' + g.he + ' מחכה ליד ' + B[1] + '.' };
          if (sp.type === 'deliver') return { en: Who + ' is ' + (it.thirsty ? 'thirsty' : 'hungry') + '. Take the ' + it.en + ' from ' + A[0] + ' to ' + g.who + '. ' + Who + ' is at ' + B[0] + '.', he: g.he + ' ' + hungry + '. קחי את ' + it.he + ' מ' + A[1] + ' אל ' + g.he + '. ' + g.he + ' מחכה ליד ' + B[1] + '.' };
          return { en: Who + ' needs ' + NUMW[sp.n] + ' ' + it.pl + '. The ' + it.pl + ' are next to ' + A[0] + '. ' + Who + ' is at ' + B[0] + '.', he: g.he + ' ' + (f ? 'צריכה' : 'צריך') + ' ' + sp.n + ' ' + it.he + '. ה' + it.he + ' ליד ' + A[1] + '. ' + g.he + ' מחכה ליד ' + B[1] + '.' };
        case 'need':
          if (sp.type === 'lost') return { en: 'Hello! I lost my ' + it.en + '. ' + (it.pl ? 'They are' : 'It is') + ' next to ' + A[0] + '.', he: 'שלום! איבדתי את ' + it.he + ' שלי. ' + it.he + ' ליד ' + A[1] + '.' };
          if (sp.type === 'deliver') return { en: 'I am so ' + (it.thirsty ? 'thirsty' : 'hungry') + '! Please bring me the ' + it.en + ' from ' + A[0] + '.', he: 'אני כל כך ' + hungry + '! בבקשה תביאי לי את ' + it.he + ' מ' + A[1] + '.' };
          return { en: 'Hi! I need ' + NUMW[sp.n] + ' ' + it.pl + ', please. They are next to ' + A[0] + '.', he: 'היי! אני ' + (f ? 'צריכה' : 'צריך') + ' ' + sp.n + ' ' + it.he + ', בבקשה. הם ליד ' + A[1] + '.' };
        case 'wrong': return { en: 'Oh, the ' + ctx.have.en + '! But I need ' + (sp.type === 'lost' ? 'my ' : 'the ') + it.en + '.', he: 'אוי, זה לא מה שביקשתי! אני ' + (f ? 'צריכה' : 'צריך') + ' את ' + it.he + '.' };
        case 'count': return { en: 'Thank you, but I need ' + NUMW[sp.n] + ' ' + it.pl + '. You have ' + (NUMW[ctx.have] || ctx.have) + '!', he: 'תודה, אבל אני ' + (f ? 'צריכה' : 'צריך') + ' ' + sp.n + '. יש לך ' + ctx.have + '!' };
        case 'notMe': return { en: 'Hello! I am ' + ctx.who.who + '. It is not for me. Thank you!', he: 'שלום! אני ' + ctx.who.he + '. זה לא בשבילי. תודה!' };
        case 'hello': return { en: 'Hello! I am ' + ctx.who.who + '. It is a nice day!', he: 'שלום! אני ' + ctx.who.he + '. איזה יום יפה!' };
        case 'pile': return { en: 'There are a lot of ' + it.pl + ' here. How many ' + it.pl + ' do you take?', he: 'יש פה הרבה ' + it.he + '. כמה ' + it.he + ' לוקחים?' };
        case 'thanks':
          if (sp.type === 'lost') return { en: 'My ' + it.en + '! Thank you very much!', he: it.he + ' שלי! תודה רבה!' };
          if (sp.type === 'deliver') return { en: it.thirsty ? 'Thank you! Now I am not thirsty!' : 'Yummy! Thank you very much!', he: it.thirsty ? 'תודה! עכשיו אני ' + (f ? 'לא צמאה' : 'לא צמא') + '!' : 'טעים! תודה רבה!' };
          return { en: cap(NUMW[sp.n]) + ' ' + it.pl + '! Thank you, you are a big help!', he: sp.n + ' ' + it.he + '! תודה, עזרת לי מאוד!' };
        default: return { en: '', he: '' };
      }
    }
  };

  /* ---------- adventures: quest-givers in the town (engine: js/adventure.js) ---------- */
  const SPOTS = ['school', 'cafe', 'park', 'cinema', 'boutique', 'clock', 'numbers', 'letters', 'sounds', 'family', 'post', 'tower', 'home'];
  const PLACE = {
    school: ['the School', 'בית הספר', 'the place where children learn', 'המקום שבו ילדים לומדים'],
    cafe: ['the Restaurant', 'המסעדה', 'the place where we cook and eat', 'המקום שבו מבשלים ואוכלים'],
    cinema: ['the Cinema', 'הקולנוע', 'the place where we watch movies', 'המקום שבו רואים סרטים'],
    boutique: ['the Boutique', 'חנות הבגדים', 'the shop where we buy clothes', 'החנות שבה קונים בגדים'],
    clock: ['the Clock Tower', 'מגדל השעון', 'the tower with the big clock', 'המגדל עם השעון הגדול'],
    post: ['the Post Office', 'הדואר', 'the place where we send letters', 'המקום שממנו שולחים מכתבים'],
    letters: ['the ABC Library', 'ספריית האותיות', 'the place with letters and books', 'המקום עם האותיות והספרים'],
    family: ['the Family House', 'בית המשפחה', 'the green house of the family', 'הבית הירוק של המשפחה'],
    home: ['your house', 'הבית שלך', 'your pink house', 'הבית הוורוד שלך']
  };
  const aan = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const andList = (a, last) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (last || 'and') + ' ' + a[a.length - 1];
  const heAnd = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + a[a.length - 1];
  const SCH = [['pencil', '✏️', 'עיפרון'], ['pen', '🖊️', 'עט'], ['book', '📖', 'ספר'], ['notebook', '📓', 'מחברת'], ['ruler', '📏', 'סרגל'], ['bag', '🎒', 'תיק']];
  const OTH = [['apple', '🍎', 'תפוח'], ['sock', '🧦', 'גרב'], ['hat', '👒', 'כובע'], ['banana', '🍌', 'בננה'], ['umbrella', '☂️', 'מטרייה'], ['cake', '🎂', 'עוגה']];

  const adventures = [
    { id: 'supplies', at: 'school', emoji: '✏️', title: 'הרשימה של המורה', giver: { name: 'Ms. Lee', icon: '👩‍🏫' },
      outfit: () => BB.quest.looks('teacher'),
      hello: { en: 'Hello! I am Ms. Lee, the teacher. My class needs some things for school. Can you help me?', he: 'שלום! אני גברת לי, המורה. הכיתה שלי צריכה כמה דברים לבית הספר. תוכלי לעזור לי?' },
      doneLine: 'הבאת למורה את כל הדברים מהרשימה!',
      make(r) {
        const sch = U.shuffle(SCH, r), oth = U.shuffle(OTH, r);
        const lines = (thanks) => ({
          extra: { en: 'Thank you, but the {x} is not on my list. I put it back.', he: 'תודה, אבל ה{x} לא ברשימה שלי. החזרתי למקום.' },
          missing: { en: 'Good! But I still need the {x}.', he: 'יופי! אבל אני עדיין צריכה גם {x}.' }, thanks
        });
        const stage = (need, dec, first) => {
          const spots = U.shuffle(SPOTS.filter(s => s !== 'school'), r); let k = 0;
          const it = (a, role) => ({ kind: 'item', id: a[0], en: a[0], he: a[2], icon: a[1], role, at: spots[k++], side: k % 2 ? 1 : -1 });
          const objs = U.shuffle(need.map(a => it(a, 'target')).concat(dec.map(a => it(a, 'decoy'))), r);
          return {
            goal: 'collect', need: need.map(a => a[0]), objs, learn: 'w:' + need[0][0],
            intro: { en: (first ? 'Please bring me ' : 'Now I need ') + andList(need.map(a => aan(a[0]))) + '. They are in the town!', he: (first ? 'בבקשה תביאי לי ' : 'עכשיו אני צריכה ') + heAnd(need.map(a => a[2])) + '. הם נמצאים בעיר!' },
            short: 'Bring: ' + need.map(a => a[0]).join(', '),
            lines: lines(first ? { en: 'Thank you! That is just what I need!', he: 'תודה! זה בדיוק מה שאני צריכה!' } : { en: 'Thank you very much! Now my class is ready!', he: 'תודה רבה! עכשיו הכיתה שלי מוכנה!' })
          };
        };
        return [stage([sch[0], sch[1]], [sch[2], oth[0]], true), stage([sch[2], sch[3], sch[4]], [sch[5], oth[1], oth[2]], false)];
      } },

    { id: 'days', at: 'clock', emoji: '🕰️', title: 'השעון המבולבל', giver: { name: 'Mr. Tick', icon: '👴' },
      outfit: () => Object.assign(BB.quest.looks('oldM'), { face: 'fc_round' }),
      hello: { en: 'Oh no! My big clock is broken, and the days are all mixed up! Can you help me find the right days?', he: 'אוי לא! השעון הגדול שלי התקלקל, וכל הימים התבלבלו! תעזרי לי למצוא את הימים הנכונים?' },
      doneLine: 'סידרת את ימי השבוע של מר טיק!',
      make(r) {
        const spots = U.shuffle(SPOTS.filter(s => s !== 'clock' && s !== 'home'), r).slice(0, 7);
        const used = [], out = [];
        for (let k = 0; k < 3; k++) {
          let after, ref, ans;
          for (let t = 0; t < 30; t++) { after = r() < 0.5; ref = after ? ri(r, 0, 5) : ri(r, 1, 6); ans = after ? ref + 1 : ref - 1; if (!used.includes(ans)) break; }
          used.push(ans);
          const objs = DAYS.map((d, i) => ({ kind: 'sign', icon: '📅', label: d[0], color: '#4d7dff', at: spots[i], side: 1, role: i === ans ? 'target' : 'decoy',
            say: i === ans ? { en: 'Yes! ' + d[0] + ' is the day ' + (after ? 'after ' : 'before ') + DAYS[ref][0] + '! Ding dong!', he: 'נכון! ' + d[1] + ' הוא היום ש' + (after ? 'אחרי ' : 'לפני ') + DAYS[ref][1] + '! דינג דונג!' }
              : { en: 'This is ' + d[0] + '. Read the clue again!', he: 'זה ' + d[1] + '. קראי שוב את הרמז!' } }));
          const clue = 'the day ' + (after ? 'after ' : 'before ') + DAYS[ref][0];
          out.push({ goal: 'touch', objs, learn: null,
            intro: { en: (k ? 'Good! Now go to ' : 'Go to ') + clue + '. Find the sign in the town!', he: (k ? 'יופי! עכשיו לכי ' : 'לכי ') + 'ליום ש' + (after ? 'אחרי ' : 'לפני ') + DAYS[ref][1] + '. מצאי את השלט בעיר!' },
            short: 'Go to ' + clue });
        }
        return out;
      } },

    { id: 'family', at: 'family', emoji: '👵', title: 'המשפחה של טום', giver: { name: 'Tom', icon: '👦' },
      outfit: () => BB.quest.looks('boy'),
      hello: { en: 'Help! I am Tom. My family is lost in the town! Can you find them?', he: 'הצילו! אני טום. המשפחה שלי הלכה לאיבוד בעיר! תוכלי למצוא אותם?' },
      doneLine: 'מצאת את כל המשפחה של טום!',
      make(r) {
        const WHO = [{ en: 'grandma', he: 'סבתא שלי', the: 'הסבתא', look: 'oldF', f: 1, lab: 'Grandma' }, { en: 'grandpa', he: 'סבא שלי', the: 'הסבא', look: 'oldM', f: 0, lab: 'Grandpa' },
          { en: 'sister', he: 'אחותי', the: 'האחות', look: 'girl', f: 1, lab: 'Sister' }, { en: 'brother', he: 'אחי', the: 'האח', look: 'boy', f: 0, lab: 'Brother' }];
        const FEAT = [['a hat', 'hat', 'כובע', o => { o.head = 'hd_sunhat'; o.headColor = '#ffd43b'; }], ['glasses', 'glasses', 'משקפיים', o => { o.face = 'fc_round'; }], ['a bag', 'bag', 'תיק', o => { o.back = 'bk_bag'; o.backColor = '#7b5cff'; }]];
        const has = m => FEAT.filter((x, i) => m & (1 << i)), no = m => FEAT.filter((x, i) => !(m & (1 << i)));
        const desc = (m, P, heP) => {
          const y = has(m), n = no(m);
          const en = (y.length ? P + ' ' + (P === 'I' ? 'have ' : 'has ') + andList(y.map(x => x[0])) + '. ' : '') + (n.length ? P + ' ' + (P === 'I' ? 'have ' : 'has ') + andList(n.map(x => 'no ' + x[1])) + '.' : '');
          const he = (y.length ? 'יש ' + heP + ' ' + heAnd(y.map(x => x[2])) + '. ' : '') + (n.length ? 'אין ' + heP + ' ' + n.map(x => x[2]).join(' וגם לא ') + '.' : '');
          return { en: en.trim(), he: he.trim() };
        };
        const who = U.shuffle(WHO, r).slice(0, 3);
        return who.map((w, k) => {
          const masks = U.shuffle([1, 2, 4, 3, 5, 6], r), tm = masks[0];
          const others = U.shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter(m => m !== tm), r).slice(0, 2);
          const spots = U.shuffle(SPOTS.filter(s => s !== 'family'), r);
          const P = w.f ? 'She' : 'He', heP = w.f ? 'לה' : 'לו';
          const objs = [tm].concat(others).map((m, i) => {
            const o = BB.quest.looks(w.look); o.head = 'hd_none'; o.face = 'fc_none'; o.back = 'bk_none'; has(m).forEach(x => x[3](o));
            const me = desc(m, 'I', 'לי');
            return { kind: 'npc', label: w.lab, outfit: o, at: spots[i], side: i % 2 ? -1 : 1, role: i === 0 ? 'target' : 'decoy', icon: w.f ? '👩' : '👨',
              say: i === 0 ? { en: 'Yes! I am Tom\'s ' + w.en + '! Thank you!', he: 'כן! אני ' + w.the + ' של טום! תודה!' }
                : { en: 'Hello! ' + me.en + ' I am not Tom\'s ' + w.en + '!', he: 'שלום! ' + me.he + ' אני לא ' + w.the + ' של טום!' } };
          });
          const d = desc(tm, P, heP);
          return { goal: 'touch', objs: U.shuffle(objs, r), learn: 'w:' + w.en,
            intro: { en: (k ? 'Thank you! Now find my ' : 'Please find my ') + w.en + '. ' + d.en, he: (k ? 'תודה! עכשיו מצאי את ' : 'בבקשה מצאי את ') + w.he + '. ' + d.he },
            short: 'Find Tom\'s ' + w.en };
        });
      } },

    { id: 'treasure', at: 'park', emoji: '🗺️', title: 'מפת האוצר', giver: { name: 'Captain Max', icon: '🏴‍☠️' },
      outfit: () => Object.assign(BB.quest.looks('oldM'), { head: 'hd_bandana', headColor: '#e8344e' }),
      hello: { en: 'Ahoy! I am Captain Max. I hid my treasure in the town, but I forgot where! Read my clues and find it!', he: 'אהוי! אני קפטן מקס. החבאתי את האוצר שלי בעיר, אבל שכחתי איפה! קראי את הרמזים שלי ומצאי אותו!' },
      doneLine: 'מצאת את האוצר של קפטן מקס!',
      make(r) {
        const pl = U.shuffle(Object.keys(PLACE), r), a = pl[0], b = pl[1], c = pl[2];
        const paper = (at, side) => ({ kind: 'sign', icon: '📜', at, side, role: 'decoy', color: '#c98a5e', say: { en: 'This is just an old paper. It is not a clue! Read again.', he: 'זה סתם נייר ישן, לא רמז! קראי שוב.' } });
        return [
          { goal: 'touch', learn: null, short: 'Clue 1: next to ' + PLACE[a][0],
            intro: { en: 'The first clue is next to ' + PLACE[a][0] + '. Go and find it!', he: 'הרמז הראשון נמצא ליד ' + PLACE[a][1] + '. לכי למצוא אותו!' },
            objs: [{ kind: 'sign', icon: '📜', label: 'Clue 1', at: a, side: 1, role: 'target', color: '#ff8a3d', say: { en: 'You found clue 1! It says: "Go to ' + PLACE[b][2] + '."', he: 'מצאת את רמז 1! כתוב בו: "לכי אל ' + PLACE[b][3] + '."' } }, paper(pl[3], -1), paper(pl[4], 1)] },
          { goal: 'touch', learn: null, short: 'Clue 2: ' + PLACE[b][2],
            intro: { en: 'Clue 2: Go to ' + PLACE[b][2] + '.', he: 'רמז 2: לכי אל ' + PLACE[b][3] + '.' },
            objs: [{ kind: 'sign', icon: '📜', label: 'Clue 2', at: b, side: -1, role: 'target', color: '#ff8a3d', say: { en: 'You found clue 2! It says: "The treasure is next to ' + PLACE[c][2] + '."', he: 'מצאת את רמז 2! כתוב בו: "האוצר נמצא ליד ' + PLACE[c][3] + '."' } }, paper(pl[5], 1), paper(pl[6], -1)] },
          { goal: 'touch', learn: null, reward: 30, short: 'Treasure: ' + PLACE[c][2],
            intro: { en: 'Last clue: The treasure is next to ' + PLACE[c][2] + '.', he: 'רמז אחרון: האוצר נמצא ליד ' + PLACE[c][3] + '.' },
            objs: [{ kind: 'sign', icon: '💰', label: 'Treasure', at: c, side: 1, role: 'target', color: '#ffd43b', say: { en: 'The treasure! Gold coins for you! Thank you!', he: 'האוצר! מטבעות זהב בשבילך! תודה!' } },
              { kind: 'sign', icon: '📦', at: pl[7], side: -1, role: 'decoy', color: '#c98a5e', say: { en: 'This box is empty! The treasure is not here. Read the clue again.', he: 'הקופסה הזאת ריקה! האוצר לא כאן. קראי שוב את הרמז.' } }] }
        ];
      } }
  ];

  /* ---------- townspeople you can talk to (short English conversations) ---------- */
  const townfolk = [{ name: 'Maya', f: 1, look: 'girl' }, { name: 'Ben', f: 0, look: 'boy' }, { name: 'Lily', f: 1, look: 'girl' }, { name: 'Sam', f: 0, look: 'boy' }, { name: 'Emma', f: 1, look: 'girl' }, { name: 'Dan', f: 0, look: 'boy' }];
  const ok = (en, re) => ({ en, ok: true, re }), no = (en, re) => ({ en, ok: false, re });
  const CHATS = [
    c => ({ q: { en: 'Hi! I am ' + c.npc.name + '. What is your name?', he: 'היי! אני ' + c.npc.name + '. איך קוראים לך?' }, opts: [
      ok('My name is ' + c.me + '.', { en: 'Nice to meet you, ' + c.me + '!', he: 'נעים להכיר, ' + c.me + '!' }),
      no('It is Monday.', { en: 'Ha ha! But what is your name?', he: 'חה חה! אבל איך קוראים לך?' }),
      no('I am a book.', { en: 'A book? Ha ha! You are funny!', he: 'ספר? חה חה! את מצחיקה!' })] }),
    c => { const t = c.today, a = (t + 2) % 7, b = (t + 4) % 7;
      return { q: { en: 'What day is it today?', he: 'איזה יום היום?' }, opts: [
        ok('It is ' + DAYS[t][0] + '.', { en: 'Yes! Today is ' + DAYS[t][0] + '!', he: 'נכון! היום ' + DAYS[t][1] + '!' }),
        no('It is ' + DAYS[a][0] + '.', { en: 'No, today is not ' + DAYS[a][0] + '. Think again!', he: 'לא, היום זה לא ' + DAYS[a][1] + '. תחשבי שוב!' }),
        no('It is ' + DAYS[b][0] + '.', { en: 'No, today is not ' + DAYS[b][0] + '. Think again!', he: 'לא, היום זה לא ' + DAYS[b][1] + '. תחשבי שוב!' })] }; },
    c => { const f = U.pick([['a sandwich', 'כריך'], ['an apple', 'תפוח'], ['a banana', 'בננה']], c.r);
      return { q: { en: 'I am so hungry!', he: c.npc.f ? 'אני כל כך רעבה!' : 'אני כל כך רעב!' }, opts: [
        ok('Here is ' + f[0] + '.', { en: 'Yummy! Thank you!', he: 'טעים! תודה!' }),
        no('Here is a ruler.', { en: 'A ruler? I can\'t eat a ruler!', he: 'סרגל? אי אפשר לאכול סרגל!' }),
        no('Here is a sock.', { en: 'A sock? Yuck! I can\'t eat a sock!', he: 'גרב? איכס! אי אפשר לאכול גרב!' })] }; },
    c => ({ q: { en: 'I am thirsty!', he: c.npc.f ? 'אני צמאה!' : 'אני צמא!' }, opts: [
      ok(U.pick(['Here is some water.', 'Here is some juice.'], c.r), { en: 'Thank you! Now I am not thirsty.', he: c.npc.f ? 'תודה! עכשיו אני לא צמאה.' : 'תודה! עכשיו אני לא צמא.' }),
      no('Here is a coat.', { en: 'A coat? I want to drink!', he: 'מעיל? אני רוצה לשתות!' }),
      no('Here is a book.', { en: 'A book? I can\'t drink a book!', he: 'ספר? אי אפשר לשתות ספר!' })] }),
    c => ({ q: { en: 'Brrr! It is cold today!', he: 'ברררר! קר היום!' }, opts: [
      ok('Put on your coat.', { en: 'Good idea! Now I am warm.', he: 'רעיון טוב! עכשיו חם לי.' }),
      no('Eat a banana.', { en: 'A banana? I am still cold!', he: 'בננה? עדיין קר לי!' }),
      no('Take your ruler.', { en: 'A ruler can\'t make me warm!', he: 'סרגל לא יחמם אותי!' })] }),
    c => ({ q: { en: 'Oh no! It is raining!', he: 'אוי לא! יורד גשם!' }, opts: [
      ok('Take your umbrella.', { en: 'Thank you! Now I am not wet.', he: c.npc.f ? 'תודה! עכשיו אני לא רטובה.' : 'תודה! עכשיו אני לא רטוב.' }),
      no('Take your pencil.', { en: 'A pencil? I am wet!', he: 'עיפרון? אני ' + (c.npc.f ? 'רטובה' : 'רטוב') + '!' }),
      no('Eat your lunch.', { en: 'Lunch? But it is raining on me!', he: 'ארוחת צהריים? אבל יורד עליי גשם!' })] }),
    c => { const n = ri(c.r, 12, 20), it = U.pick([['apples', '🍎', 'תפוחים'], ['pencils', '✏️', 'עפרונות'], ['cookies', '🍪', 'עוגיות']], c.r), w = n === 20 ? n - 2 : n + 1, v = n === 12 ? n + 2 : n - 1;
      return { q: { en: 'How many ' + it[0] + ' do I have?', he: 'כמה ' + it[2] + ' יש לי?', pic: it[1], n }, opts: [
        ok(NUMW[n][0].toUpperCase() + NUMW[n].slice(1) + '.', { en: 'Yes! I have ' + NUMW[n] + ' ' + it[0] + '!', he: 'נכון! יש לי ' + n + ' ' + it[2] + '!' }),
        no(NUMW[w][0].toUpperCase() + NUMW[w].slice(1) + '.', { en: 'No, count again!', he: 'לא, ספרי שוב!' }),
        no(NUMW[v][0].toUpperCase() + NUMW[v].slice(1) + '.', { en: 'No, count again!', he: 'לא, ספרי שוב!' })] }; },
    c => { const d = ri(c.r, 1, 5);
      return { q: { en: 'My party is on the day after ' + DAYS[d][0] + '. When is my party?', he: 'המסיבה שלי ביום שאחרי ' + DAYS[d][1] + '. מתי המסיבה?' }, opts: [
        ok('On ' + DAYS[d + 1][0] + '.', { en: 'Yes! Come to my party!', he: 'נכון! תבואי למסיבה שלי!' }),
        no('On ' + DAYS[d - 1][0] + '.', { en: 'No, that is the day before!', he: 'לא, זה היום שלפני!' }),
        no('On ' + DAYS[d][0] + '.', { en: 'No, it is the day after ' + DAYS[d][0] + '!', he: 'לא, זה ביום שאחרי ' + DAYS[d][1] + '!' })] }; },
    c => ({ q: { en: 'My mother has a mother. Who is she?', he: 'לאמא שלי יש אמא. מי היא?' }, opts: [
      ok('She is your grandma.', { en: 'Yes! I love my grandma!', he: 'נכון! אני ' + (c.npc.f ? 'אוהבת' : 'אוהב') + ' את סבתא שלי!' }),
      no('She is your sister.', { en: 'No! My sister is a little girl!', he: 'לא! אחותי ילדה קטנה!' }),
      no('He is your brother.', { en: 'No! She is not a boy!', he: 'לא! היא לא בן!' })] }),
    c => ({ q: { en: 'I want to write. What do I need?', he: 'אני ' + (c.npc.f ? 'רוצה' : 'רוצה') + ' לכתוב. מה אני ' + (c.npc.f ? 'צריכה' : 'צריך') + '?' }, opts: [
      ok(U.pick(['A pencil.', 'A pen.'], c.r), { en: 'Yes! Thank you!', he: 'כן! תודה!' }),
      no('A hat.', { en: 'I can\'t write with a hat!', he: 'אי אפשר לכתוב עם כובע!' }),
      no('A cake.', { en: 'Yummy, but I can\'t write with a cake!', he: 'טעים, אבל אי אפשר לכתוב עם עוגה!' })] }),
    c => ({ q: { en: 'I am going to a party. What do I wear?', he: 'אני ' + (c.npc.f ? 'הולכת' : 'הולך') + ' למסיבה. מה ללבוש?' }, opts: [
      ok(c.npc.f ? 'A nice dress.' : 'A new shirt.', { en: 'Good idea! Thank you!', he: 'רעיון טוב! תודה!' }),
      no('A pencil case.', { en: 'Ha ha! I can\'t wear a pencil case!', he: 'חה חה! אי אפשר ללבוש קלמר!' }),
      no('A sandwich.', { en: 'A sandwich? That is for lunch!', he: 'כריך? זה לארוחת צהריים!' })] }),
    c => ({ q: { en: 'Where do you learn English?', he: 'איפה את לומדת אנגלית?' }, opts: [
      ok('At school.', { en: 'Me too! I like my teacher.', he: 'גם אני! אני ' + (c.npc.f ? 'אוהבת' : 'אוהב') + ' את המורה שלי.' }),
      no('At the vet.', { en: 'At the vet? Ha ha! The vet is for animals!', he: 'אצל הווטרינר? חה חה! הווטרינר זה לחיות!' }),
      no('In the oven.', { en: 'In the oven? Ha ha! You are so funny!', he: 'בתנור? חה חה! את כל כך מצחיקה!' })] }),
    c => ({ q: { en: 'I like cookies. Do you like cookies?', he: 'אני ' + (c.npc.f ? 'אוהבת' : 'אוהב') + ' עוגיות. את אוהבת עוגיות?' }, opts: [
      ok('Yes, I do!', { en: 'Me too! Cookies are yummy!', he: 'גם אני! עוגיות טעימות!' }),
      ok('No, I don\'t.', { en: 'Okay! More cookies for me! Ha ha!', he: 'בסדר! יותר עוגיות בשבילי! חה חה!' })] })
  ];
  const chats = {
    make(r, npc, me) {
      const c = { r, npc, me: me || 'Gliz', today: new Date().getDay() };
      const ch = U.pick(CHATS, r)(c); ch.opts = U.shuffle(ch.opts, r); return ch;
    },
    bye: [{ en: 'See you later!', he: 'נתראה אחר כך!' }, { en: 'Have a nice day!', he: 'שיהיה לך יום נעים!' }, { en: 'Bye bye!', he: 'ביי ביי!' }]
  };

  /* ---------- the town ---------- */
  const buildings = [
    { id: 'tower', shape: 'castle', color: '#ece8ff', roof: '#7b5cff', prop: 'star', emoji: '🏆', name: { en: 'Test Castle', he: 'טירת המבחן' }, mock: true, desc: 'מבחן ניסיון: 10 שאלות מכל הנושאים, בדיוק כמו במבחן האמיתי. כאן רואים מה כבר יודעים ומה צריך לתרגל.' },
    { id: 'clock', shape: 'tower', color: '#cdeeff', roof: '#4d7dff', emoji: '🕰️', name: { en: 'Clock Tower', he: 'מגדל השעון' }, topic: 'days', desc: 'ימי השבוע: מה בא לפני ואחרי, איך כותבים נכון, ואיך שומעים.' },
    { id: 'numbers', shape: 'dome', color: '#e3d8ff', roof: '#7b5cff', prop: 'blocks', blocks: ['12', '15', '20'], emoji: '🔢', name: { en: 'Number Lab', he: 'מעבדת המספרים' }, topic: 'numbers', desc: 'מספרים, בעיקר 12 עד 20: לקרוא, לשמוע, לספור ולכתוב.' },
    { id: 'letters', shape: 'library', color: '#fff4e0', roof: '#ff5fa2', prop: 'blocks', blocks: ['A', 'b', 'C'], emoji: '🔤', name: { en: 'ABC Library', he: 'ספריית האותיות' }, topic: 'letters', desc: 'אותיות גדולות וקטנות — ומתי כותבים אות גדולה.' },
    { id: 'sounds', shape: 'studio', color: '#ffe6f3', roof: '#c56bff', prop: 'note', emoji: '🎧', name: { en: 'Sound Studio', he: 'אולפן הצלילים' }, topic: 'sounds', desc: 'שומעים וקוראים צלילים. בחרי חדר:',
      modes: [{ id: 'digraph', name: 'צלילים מיוחדים: sh · ch · th', emoji: '🐚', sub: 'ship · chair · three', desc: 'שתי אותיות שיוצרות צליל אחד: sh כמו ב-ship, ch כמו ב-chair, th כמו ב-three.' },
        { id: 'magic', name: 'e קוסמת: צליל קצר או ארוך', emoji: '✨', sub: 'kit → kite', desc: 'כשיש e בסוף המילה היא לא נשמעת, אבל התנועה נהיית ארוכה: kit → kite, cap → cape.' }] },
    { id: 'cinema', shape: 'cinema', color: '#ffd1da', roof: '#e8344e', prop: 'reel', emoji: '🎬', name: { en: 'Reading Cinema', he: 'קולנוע הקריאה' }, topic: 'reading', desc: 'הבנת הנקרא — הכי חשוב! בחרי אולם:',
      modes: [{ id: 'sentences', name: 'משפט ותמונה', emoji: '🖼️', sub: 'קוראים משפט ומוצאים תמונה', desc: 'קוראים משפט באנגלית ומתאימים לו תמונה — בדיוק כמו בעמוד 90 בספר.' },
        { id: 'stories', name: 'סיפורים קצרים', emoji: '📖', sub: 'קוראים סיפור ועונים', desc: 'קוראים סיפור קצר ועונים על שאלות. אפשר ללחוץ 🔊 כדי לשמוע.' }] },
    { id: 'home', shape: 'house', color: '#ffd6e7', roof: '#ff4f9a', prop: 'home', emoji: '🏠', name: { en: 'My House', he: 'הבית שלי' }, special: 'home' },
    { id: 'cafe', shape: 'shop', color: '#fff1c9', roof: '#ff8a3d', prop: 'cupcake', emoji: '🍳', name: { en: 'Restaurant', he: 'המסעדה' }, topic: 'food', desc: 'המסעדה של גליז! מבשלים ללקוחות לפי מתכון באנגלית, או מתרגלים מילים של אוכל. בחרי:',
      modes: [{ id: 'cook', quest: 'kitchen', name: 'מבשלים במטבח', emoji: '🍳', sub: 'קוראים מתכון באנגלית ומבשלים ללקוחות' },
        { id: 'words', name: 'מילים של אוכל', emoji: '🧁', sub: 'apple · juice · sandwich', desc: 'אוכל ושתייה: apple, juice, sandwich ועוד.' }] },
    { id: 'boutique', shape: 'shop', color: '#ffe0f0', roof: '#ff4f9a', prop: 'dress', emoji: '👗', name: { en: 'Boutique', he: 'חנות הבגדים' }, topic: 'clothes', desc: 'בגדים: dress, shoes, socks, coat ועוד.' },
    { id: 'family', shape: 'house', color: '#c9f5df', roof: '#14c4ad', prop: 'heart', emoji: '👨‍👩‍👧‍👦', name: { en: 'Family House', he: 'בית המשפחה' }, topic: 'family', desc: 'המשפחה: father, mother, brother, sister, grandma ועוד.' },
    { id: 'school', shape: 'school', color: '#ffe8a3', roof: '#ff6b6b', emoji: '🏫', name: { en: 'School', he: 'בית הספר' }, topic: 'school', desc: 'ציוד לבית הספר: book, pencil case, eraser, ruler ועוד.' },
    { id: 'park', shape: 'tent', color: '#ff9f43', roof: '#7b5cff', prop: 'ferris', emoji: '🎡', name: { en: 'Fun Park', he: 'לונה פארק' }, topic: 'others', desc: 'מילים נוספות מהרשימה: home, umbrella, thirsty, lunch, dinner ועוד.' },
    { id: 'post', shape: 'house', color: '#d6ecff', roof: '#38b6ff', prop: 'mail', emoji: '📮', name: { en: 'Post Office', he: 'הדואר' }, quest: 'errands', desc: 'אנשים בעיר שלחו מכתבים באנגלית 💌 קראי כל מכתב, מצאי בעיר את מה שצריך, והביאי אותו לאדם הנכון. 3 מכתבים = משימה.' }
  ];

  const topics = {
    school: vocabTopic('school', 'ציוד לבית הספר', '🏫'), clothes: vocabTopic('clothes', 'בגדים', '👗'), food: vocabTopic('food', 'אוכל ושתייה', '🧁'),
    family: vocabTopic('family', 'משפחה', '👨‍👩‍👧'), others: vocabTopic('others', 'מילים נוספות', '🎡'),
    days: daysTopic, numbers: numsTopic, letters: lettersTopic, sounds: soundsTopic, reading: readingTopic
  };

  function dailyPlan(day) {
    const d = U.dayNum(day);
    const vocab = ['school', 'boutique', 'cafe', 'family', 'park'];
    const skills = [{ b: 'clock', t: 'days' }, { b: 'numbers', t: 'numbers' }, { b: 'letters', t: 'letters' }, { b: 'sounds', mode: 'digraph', t: 'sounds:digraph' }, { b: 'sounds', mode: 'magic', t: 'sounds:magic' }];
    const rot = skills[((d % 5) + 5) % 5];
    const weak = skills.slice().sort((a, b) => { const x = BB.learn.acc(a.t), y = BB.learn.acc(b.t); return (x == null ? 0.55 : x) - (y == null ? 0.55 : y); }).find(s => s !== rot);
    const v1 = vocab[((d % 5) + 5) % 5], v2 = vocab[(((d + 2) % 5) + 5) % 5];
    const voc = v => v === 'cafe' ? { b: 'cafe', mode: 'words' } : { b: v };
    const skill = d % 2 ? rot : weak;
    void v2;
    // 7 missions: reading first (hardest), two in-world quests (restaurant + post office), vocabulary, one skill, and the mock test
    return [{ b: 'cinema', mode: 'sentences' }, { b: 'cafe', mode: 'cook' }, voc(v1), { b: skill.b, mode: skill.mode }, { b: 'post' }, { b: 'cinema', mode: 'stories' }, { b: 'tower' }];
  }
  function mockTest(n) {
    const r = Math.random, one = (t, mode) => { const q = topics[t].gen({ n: 1, mode, rng: r })[0]; if (q) q.topic = t + (mode ? ':' + mode : ''); return q; };
    const vocabCats = U.shuffle(['school', 'clothes', 'food', 'family', 'others'], r);
    const out = [one('reading', 'sentences'), one('reading', 'sentences'), one('reading', 'stories'), one(vocabCats[0]), one(vocabCats[1]), one('sounds', 'magic'), one('sounds', 'digraph'), one('days'), one('numbers'), one('letters')];
    return U.shuffle(out.filter(Boolean), r).slice(0, n);
  }
  function weakList(n) {
    const st = BB.S().stats;
    return Object.keys(st).filter(k => INFO[k] && st[k].w > 0 && st[k].b <= 1).sort((a, b) => (st[b].w - st[b].c) - (st[a].w - st[a].c) || st[b].t - st[a].t).slice(0, n)
      .map(k => { const x = INFO[k]; return { pic: x.pic || (x.num ? String(x.num) : '💬'), en: x.en, he: x.he }; });
  }

  /* ---------- ready-made phrases for playing with friends (no free chat): [English, Hebrew, group] ----------
     Friends send each other the index, so only ADD new phrases at the end: never reorder or delete. */
  const phrases = [
    ['Hi!', 'היי!', 'hi'], ['Hello! How are you?', 'שלום! מה שלומך?', 'hi'], ['I am fine, thank you!', 'אני בסדר, תודה!', 'hi'], ['Good morning!', 'בוקר טוב!', 'hi'],
    ["Let's play!", 'בואי נשחק!', 'go'], ["Let's go to the shop!", 'בואי נלך לחנות!', 'go'], ["Let's go to the park!", 'בואי נלך לפארק!', 'go'], ["Let's go to the restaurant!", 'בואי נלך למסעדה!', 'go'],
    ['Come to my house!', 'בואי לבית שלי!', 'go'], ['Follow me!', 'בואי אחריי!', 'go'], ["Let's dance!", 'בואי נרקוד!', 'go'], ['Wait for me!', 'חכי לי!', 'go'],
    ['Nice dress!', 'שמלה יפה!', 'nice'], ['I like your hat!', 'אני אוהבת את הכובע שלך!', 'nice'], ['You are funny!', 'את מצחיקה!', 'nice'], ['Good job!', 'כל הכבוד!', 'nice'], ['You are my friend!', 'את החברה שלי!', 'nice'],
    ['Where are you?', 'איפה את?', 'ask'], ['Do you want to play?', 'את רוצה לשחק?', 'ask'], ['What is your favorite color?', 'מה הצבע האהוב עלייך?', 'ask'], ['Are you hungry?', 'את רעבה?', 'ask'],
    ['Yes!', 'כן!', 'ans'], ['No, thank you.', 'לא, תודה.', 'ans'], ['OK!', 'אוקיי!', 'ans'], ['My favorite color is pink.', 'הצבע האהוב עליי הוא ורוד.', 'ans'], ['I am hungry!', 'אני רעבה!', 'ans'],
    ['Bye bye!', 'ביי ביי!', 'bye'], ['See you tomorrow!', 'נתראה מחר!', 'bye'], ['Good night!', 'לילה טוב!', 'bye']
  ];
  const phraseGroups = [['hi', '👋', 'שלום'], ['go', '🏃‍♀️', 'בואי'], ['nice', '💖', 'מחמאות'], ['ask', '❓', 'שאלות'], ['ans', '💬', 'תשובות'], ['bye', '🌙', 'להתראות']];

  BB.registerWorld({
    id: 'english-g4', name: 'גליז — אנגלית', sub: 'מבחן מחצית שכבה ד׳ · 20-24/12', emoji: '🇬🇧', lang: 'en-US', testDate: '2026-12-20',
    theme: { sky: ['#6ec8ff', '#d9f2ff'], water: '#4cc3f5', sand: '#ffe2a1', grass: '#8ddf78', grass2: '#7bd067', path: '#f7d9a8', trees: ['#5fd36a', '#4cc35d', '#7be07f', '#ffb3d1', '#ffd1e6', '#ffb347'] },
    ringRadius: 24, buildings, topics, dailyPlan, mockTest, weakList, kitchen, errands, adventures, townfolk, chats, phrases, phraseGroups,
    npcLines: [
      ['Hi! I like cookies!', 'היי! אני אוהבת עוגיות!'], ['It is a sunny day!', 'זה יום שמשי!'], ['Where is my umbrella?', 'איפה המטרייה שלי?'], ['I am thirsty. I want water!', 'אני צמא. אני רוצה מים!'],
      ['My brother has a big bag.', 'לאח שלי יש תיק גדול.'], ['Let\'s go to the shop!', 'בואי נלך לחנות!'], ['I am wearing a new hat!', 'אני לובשת כובע חדש!'], ['We eat lunch at home.', 'אנחנו אוכלים ארוחת צהריים בבית.'],
      ['Can you share your cake?', 'תחלקי איתי את העוגה שלך?'], ['Wash your hands before dinner!', 'לשטוף ידיים לפני ארוחת הערב!'], ['My dog is at the vet.', 'הכלב שלי אצל הווטרינר.'], ['Thursday is my best day!', 'יום חמישי הוא היום הכי טוב שלי!'],
      ['I have fifteen pencils!', 'יש לי חמישה-עשר עפרונות!'], ['The children are at school.', 'הילדים בבית הספר.']
    ],
    huntWords: ['book', 'desk', 'pen', 'bag', 'dress', 'shoes', 'shirt', 'skirt', 'socks', 'coat', 'hat', 'apple', 'cake', 'juice', 'water', 'cheese', 'salad', 'meat', 'sun', 'bed', 'box', 'shop', 'home', 'mat', 'vet', 'wash', 'lunch', 'girl', 'boy', 'ruler'],
    wordInfo: k => INFO[k] || null,
    _test: { WORDS, sentence, scene, matches, variants, randSpec, story, storyQ, readingQ, vocabQ, magicQ, digraphQ, MW, DIG }
  });
})();
