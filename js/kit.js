'use strict';
/* Three.js helpers: cartoon materials, geometry shortcuts, canvas pattern textures, label sprites. */
BB.kit = (function () {
  const U = BB.util;
  const grad = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const cache = {};

  function mat(color, opts) {
    const key = color + (opts ? JSON.stringify(opts) : '');
    if (cache[key]) return cache[key];
    const o = Object.assign({ color: new THREE.Color(color), gradientMap: grad }, opts || {});
    if (o.side === 'double') o.side = THREE.DoubleSide;
    if (o.emissive) o.emissive = new THREE.Color(o.emissive);
    const m = new THREE.MeshToonMaterial(o); m.userData.cached = true; cache[key] = m; return m;
  }
  function texMat(tex, opts) { const m = new THREE.MeshToonMaterial(Object.assign({ map: tex, gradientMap: grad }, opts || {})); return m; }
  function mesh(geo, material, x, y, z) {
    const m = new THREE.Mesh(geo, typeof material === 'string' ? mat(material) : material);
    m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = false; return m;
  }
  const G = {
    sphere: (r, w, h) => new THREE.SphereGeometry(r, w || 20, h || 14),
    box: (x, y, z) => new THREE.BoxGeometry(x, y, z),
    cyl: (rt, rb, h, s, open) => new THREE.CylinderGeometry(rt, rb, h, s || 20, 1, !!open),
    cap: (r, l, s) => new THREE.CapsuleGeometry(r, l, 6, s || 14),
    cone: (r, h, s) => new THREE.ConeGeometry(r, h, s || 18),
    torus: (r, t, rs, ts, arc) => new THREE.TorusGeometry(r, t, rs || 8, ts || 24, arc || Math.PI * 2),
    ico: (r, d) => new THREE.IcosahedronGeometry(r, d || 0)
  };
  function starShape(r1, r2, n) {
    const s = new THREE.Shape(); n = n || 5;
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = i / (n * 2) * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
    s.closePath(); return s;
  }
  function heartShape(sz) {
    const s = new THREE.Shape(), k = sz || 1;
    s.moveTo(0, -0.9 * k);
    s.bezierCurveTo(-0.2 * k, -0.6 * k, -1 * k, -0.2 * k, -1 * k, 0.3 * k);
    s.bezierCurveTo(-1 * k, 0.85 * k, -0.35 * k, 1.05 * k, 0, 0.55 * k);
    s.bezierCurveTo(0.35 * k, 1.05 * k, 1 * k, 0.85 * k, 1 * k, 0.3 * k);
    s.bezierCurveTo(1 * k, -0.2 * k, 0.2 * k, -0.6 * k, 0, -0.9 * k);
    return s;
  }
  const extrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth: depth || 0.1, bevelEnabled: false, curveSegments: 10 });

  /* ---------- canvas patterns ---------- */
  const texCache = {};
  function drawStar(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  function drawHeart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.3, y, x - r * 0.7, y - r * 1.1, x, y - r * 0.35); g.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.3, y, x, y + r * 0.9); g.fill(); }
  function drawPaw(g, x, y, r) { g.beginPath(); g.ellipse(x, y + r * 0.3, r * 0.6, r * 0.5, 0, 0, 7); g.fill(); [[-0.6, -0.4], [-0.2, -0.75], [0.2, -0.75], [0.6, -0.4]].forEach(p => { g.beginPath(); g.arc(x + p[0] * r, y + p[1] * r, r * 0.22, 0, 7); g.fill(); }); }
  function drawFlake(g, x, y, r) { g.lineWidth = Math.max(1.5, r / 4); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6; [0.6, -0.6].forEach(b => { g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a + b) * r * 0.35, my + Math.sin(a + b) * r * 0.35); g.stroke(); }); } }
  function drawTree(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y + r * 0.7); g.lineTo(x - r * 0.8, y + r * 0.7); g.closePath(); g.fill(); g.fillRect(x - r * 0.15, y + r * 0.7, r * 0.3, r * 0.3); }
  function drawMagen(g, x, y, r) { g.lineWidth = Math.max(1.5, r / 4); g.lineJoin = 'round'; [0, Math.PI].forEach(rot => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = rot + i / 3 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); }); }
  function drawDreidel(g, x, y, r) { g.fillRect(x - r * 0.6, y - r * 0.5, r * 1.2, r * 1.0); g.beginPath(); g.moveTo(x - r * 0.6, y + r * 0.5); g.lineTo(x + r * 0.6, y + r * 0.5); g.lineTo(x, y + r * 1.2); g.closePath(); g.fill(); g.fillRect(x - r * 0.12, y - r * 0.95, r * 0.24, r * 0.5); }
  function paint(g, pattern, base, acc, S) {
    g.fillStyle = base; g.fillRect(0, 0, S, S); g.fillStyle = acc; g.strokeStyle = acc;
    const r = U.rng(pattern + base);
    switch (pattern) {
      case 'p_stripes': for (let y = 0; y < S; y += S / 4) g.fillRect(0, y, S, S / 9); break;
      case 'p_dots': for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i * S / 4 + (j % 2 ? S / 8 : 0) + S / 16, j * S / 4 + S / 8, S / 22, 0, 7); g.fill(); } break;
      case 'p_stars': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawStar(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 14); break;
      case 'p_hearts': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawHeart(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 14); break;
      case 'p_checker': for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) g.fillRect(i * S / 4, j * S / 4, S / 4, S / 4); break;
      case 'p_camo': { const cs = [U.shade(base, -0.25), U.shade(base, 0.25), U.shade(base, -0.45)]; for (let k = 0; k < 26; k++) { g.fillStyle = cs[k % 3]; g.beginPath(); g.ellipse(r() * S, r() * S, S * (0.06 + r() * 0.08), S * (0.04 + r() * 0.06), r() * 3, 0, 7); g.fill(); } break; }
      case 'p_tiedye': { const cs = ['#ff5fa2', '#ffd43b', '#38b6ff', '#7b5cff', '#14c4ad']; for (let k = 9; k > 0; k--) { g.fillStyle = cs[k % 5]; g.globalAlpha = 0.85; g.beginPath(); g.arc(S / 2, S / 2, k * S / 13, 0, 7); g.fill(); } g.globalAlpha = 1; break; }
      case 'p_leopard': { g.fillStyle = U.shade(base, -0.5); for (let k = 0; k < 14; k++) { const x = r() * S, y = r() * S; g.lineWidth = S / 40; g.strokeStyle = '#3b2a1a'; g.beginPath(); g.arc(x, y, S / 22, 0.3, 5.2); g.stroke(); g.fillStyle = U.shade(base, -0.2); g.beginPath(); g.arc(x, y, S / 40, 0, 7); g.fill(); } break; }
      case 'p_zebra': g.fillStyle = '#222'; for (let k = 0; k < 6; k++) { g.beginPath(); const y = k * S / 6; g.moveTo(0, y); for (let x = 0; x <= S; x += S / 8) g.lineTo(x, y + Math.sin(x / S * 6.28 + k) * S / 30); for (let x = S; x >= 0; x -= S / 8) g.lineTo(x, y + S / 16 + Math.sin(x / S * 6.28 + k + 1) * S / 30); g.fill(); } break;
      case 'p_lightning': for (let k = 0; k < 4; k++) { const x = (k % 2) * S / 2 + S / 6, y = Math.floor(k / 2) * S / 2 + S / 12; g.beginPath(); g.moveTo(x + S / 10, y); g.lineTo(x, y + S / 5); g.lineTo(x + S / 14, y + S / 5); g.lineTo(x - S / 30, y + S / 2.6); g.lineTo(x + S / 7, y + S / 6.5); g.lineTo(x + S / 14, y + S / 6.5); g.lineTo(x + S / 6, y); g.fill(); } break;
      case 'p_flames': for (let k = 0; k < 5; k++) { const x = k * S / 5 + S / 10; g.fillStyle = k % 2 ? '#ff8a3d' : '#ffd43b'; g.beginPath(); g.moveTo(x - S / 10, S); g.quadraticCurveTo(x - S / 9, S * 0.55, x, S * 0.3); g.quadraticCurveTo(x + S / 9, S * 0.55, x + S / 10, S); g.fill(); } break;
      case 'p_paws': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawPaw(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 14); break;
      case 'p_galaxy': { const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, '#2a1a6e'); gr.addColorStop(0.5, '#7b2fbf'); gr.addColorStop(1, '#1d3a8a'); g.fillStyle = gr; g.fillRect(0, 0, S, S); g.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * S, r() * S, r() * S / 90 + 0.5, 0, 7); g.fill(); } g.globalAlpha = 1; drawStar(g, S * 0.7, S * 0.3, S / 16); break; }
      case 'p_snowflakes': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawFlake(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 13); break;
      case 'p_candy': { const w = S / 10; for (let c = -S; c < 2 * S; c += S / 4) { g.beginPath(); g.moveTo(c, 0); g.lineTo(c + w, 0); g.lineTo(c + w - S, S); g.lineTo(c - S, S); g.closePath(); g.fill(); } break; }
      case 'p_xtrees': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, y = j * S / 3 + S / 6; g.fillStyle = acc; drawTree(g, x, y, S / 12); g.fillStyle = '#ffd43b'; drawStar(g, x, y - S / 12, S / 40); } break;
      case 'p_magen': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawMagen(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 13); break;
      case 'p_dreidels': for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) drawDreidel(g, i * S / 3 + (j % 2 ? S / 6 : 0) + S / 8, j * S / 3 + S / 6, S / 15); break;
      case 'jersey': { g.fillRect(0, S * 0.42, S, S * 0.06); g.font = `700 ${S * 0.34}px Fredoka, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', S * 0.25, S * 0.7); break; }
      default: break;
    }
  }
  function patternTex(pattern, base, acc, rep) {
    const key = [pattern, base, acc, rep].join('|');
    if (texCache[key]) return texCache[key];
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
    paint(c.getContext('2d'), pattern, base, acc, S);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep || 2, rep || 2);
    texCache[key] = t; return t;
  }
  function clothMat(color, pattern, accent, special) {
    if ((!pattern || pattern === 'p_plain') && !special) return mat(color);
    const key = 'cloth|' + color + pattern + accent + special;
    if (cache[key]) return cache[key];
    const acc = accent && accent !== color ? accent : (U.lum(color) > 0.6 ? '#2d2250' : '#ffffff');
    const m = texMat(patternTex(special || pattern, color, acc, special ? 1 : 2)); m.userData.cached = true; cache[key] = m; return m;
  }
  function gradientTex(top, bottom) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    return new THREE.CanvasTexture(c);
  }

  /* ---------- sprites (signs, bubbles, letters) ---------- */
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function labelSprite(lines, o) {
    o = o || {};
    const fs = o.size || 44, pad = 22;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const fonts = lines.map((l, i) => `${l.w || 700} ${Math.round(fs * (l.s || 1))}px Fredoka, 'Apple Color Emoji', 'Segoe UI Emoji', Arial`);
    let w = 0; lines.forEach((l, i) => { g.font = fonts[i]; w = Math.max(w, g.measureText(l.t).width); });
    const lh = lines.map(l => fs * (l.s || 1) * 1.22);
    const W = Math.ceil(w + pad * 2), Hh = Math.ceil(lh.reduce((a, b) => a + b, 0) + pad * 1.4 + (o.tail ? 22 : 0));
    c.width = W; c.height = Hh;
    g.fillStyle = o.bg || '#ffffff'; roundRect(g, 4, 4, W - 8, Hh - 8 - (o.tail ? 22 : 0), Math.min(36, (Hh - 8) / 2)); g.fill();
    if (o.border) { g.lineWidth = 7; g.strokeStyle = o.border; g.stroke(); }
    if (o.tail) { g.beginPath(); g.moveTo(W / 2 - 18, Hh - 30); g.lineTo(W / 2, Hh - 4); g.lineTo(W / 2 + 18, Hh - 30); g.fillStyle = o.bg || '#fff'; g.fill(); }
    let y = pad * 0.7;
    lines.forEach((l, i) => { g.font = fonts[i]; g.fillStyle = l.c || '#2d2250'; g.textAlign = 'center'; g.textBaseline = 'top'; g.direction = l.rtl ? 'rtl' : 'ltr'; g.fillText(l.t, W / 2, y + 2); y += lh[i]; });
    const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const k = (o.scale || 1) / 100; sp.scale.set(W * k, Hh * k, 1);
    sp.userData.disposable = true;
    return sp;
  }
  function disposeTree(obj) {
    obj.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      ms.forEach(m => { if (!m.userData.cached) { if (m.map && !Object.values(texCache).includes(m.map)) m.map.dispose(); m.dispose(); } });
    });
  }
  return { mat, texMat, mesh, G, starShape, heartShape, extrude, patternTex, clothMat, gradientTex, labelSprite, disposeTree, grad };
})();
