'use strict';
/* 3D furniture for the player's room. Floor items: origin = footprint centre on the floor, front = +z.
   Wall items: origin = centre on the wall surface, front = +z (away from the wall). */
BB.furn = (function () {
  const K = BB.kit, G = K.G;
  const M = (c, o) => K.mat(c, o);
  const glow = (c, e) => K.mat(c, { emissive: e || c });
  function add(g, geo, mat, x, y, z) { const m = K.mesh(geo, typeof mat === 'string' ? M(mat) : mat, x, y, z); g.add(m); return m; }
  function legs4(g, w, d, h, c) { [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => add(g, G.box(0.08, h, 0.08), c, p[0] * (w / 2 - 0.08), h / 2, p[1] * (d / 2 - 0.08))); }
  function bedBase(g, blanket) {
    add(g, G.box(1.9, 0.4, 2.9), '#f3c89b', 0, 0.25, 0);
    add(g, G.box(1.84, 0.28, 2.8), '#ffffff', 0, 0.58, 0.02);
    add(g, G.box(1.9, 0.12, 1.9), blanket || '#ff8fc0', 0, 0.76, 0.48);
    const p = add(g, G.box(1.2, 0.2, 0.5), '#ffffff', 0, 0.8, -1.0); p.rotation.x = -0.15;
    add(g, G.box(1.9, 1.3, 0.14), '#e8a6c8', 0, 0.85, -1.42);
  }
  const B = {
    f_bed(g) { bedBase(g); },
    f_canopy(g) {
      bedBase(g, '#c9b8ff');
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => add(g, G.cyl(0.05, 0.05, 2.7, 8), '#ffffff', p[0] * 0.92, 1.35, p[1] * 1.4));
      add(g, G.box(2.0, 0.05, 3.0), M('#ffd1e6', { transparent: true, opacity: 0.75 }), 0, 2.7, 0);
      for (let i = 0; i < 10; i++) add(g, G.sphere(0.05, 6, 6), glow(i % 2 ? '#ffe680' : '#ffb0d8'), -0.9 + i * 0.2, 2.63, 1.42);
    },
    f_loft(g) {
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => add(g, G.box(0.12, 2.5, 0.12), '#7b5cff', p[0] * 0.92, 1.25, p[1] * 1.42));
      add(g, G.box(1.95, 0.2, 2.95), '#7b5cff', 0, 1.8, 0);
      add(g, G.box(1.84, 0.24, 2.8), '#ffffff', 0, 2.02, 0);
      add(g, G.box(1.84, 0.1, 1.8), '#38b6ff', 0, 2.17, 0.5);
      for (let i = 0; i < 5; i++) add(g, G.box(0.6, 0.05, 0.06), '#ffd43b', 0.55, 0.3 + i * 0.35, 1.5);
      add(g, G.box(1.4, 0.08, 0.8), '#f3c89b', -0.2, 0.8, -0.9); add(g, G.box(0.5, 0.3, 0.02), glow('#7fe0ff', '#1f6f99'), -0.2, 1.0, -1.05);
    },
    f_beanbag(g) { const b = add(g, G.sphere(0.48, 18, 14), '#a77bff', 0, 0.32, 0); b.scale.set(1, 0.68, 1); const t = add(g, G.sphere(0.3, 14, 10), '#b994ff', 0, 0.48, -0.18); t.scale.set(1.2, 0.8, 0.8); },
    f_sofa(g) {
      add(g, G.box(2.9, 0.42, 0.9), '#14c4ad', 0, 0.3, 0); add(g, G.box(2.9, 0.75, 0.25), '#10a893', 0, 0.75, -0.33);
      [1, -1].forEach(s => add(g, G.box(0.25, 0.62, 0.9), '#10a893', s * 1.33, 0.5, 0));
      [-0.62, 0.62].forEach(x => add(g, G.box(1.18, 0.14, 0.7), '#4fdcbc', x, 0.57, 0.05));
      const p = add(g, G.box(0.36, 0.36, 0.12), '#ffd43b', -0.9, 0.8, -0.15); p.rotation.z = 0.3;
      const p2 = add(g, G.box(0.36, 0.36, 0.12), '#ff5fa2', 0.9, 0.8, -0.15); p2.rotation.z = -0.3;
    },
    f_gamechair(g) {
      add(g, G.cyl(0.05, 0.05, 0.4, 8), '#2d2250', 0, 0.25, 0); add(g, G.box(0.7, 0.06, 0.12), '#2d2250', 0, 0.05, 0); add(g, G.box(0.12, 0.06, 0.7), '#2d2250', 0, 0.05, 0);
      add(g, G.box(0.7, 0.16, 0.7), '#2d2250', 0, 0.52, 0); const b = add(g, G.box(0.66, 1.1, 0.14), '#2d2250', 0, 1.15, -0.32); b.rotation.x = -0.12;
      add(g, G.box(0.18, 1.0, 0.15), '#ff4f9a', 0, 1.15, -0.31).rotation.x = -0.12;
      [1, -1].forEach(s => add(g, G.box(0.08, 0.06, 0.5), '#ff4f9a', s * 0.36, 0.78, 0));
    },
    f_eggchair(g) {
      add(g, G.cyl(0.3, 0.35, 0.06, 16), '#e9d3a8', 0, 0.03, 0); add(g, G.cyl(0.03, 0.03, 2.4, 8), '#cfd6e6', 0, 1.2, -0.35);
      const arc = add(g, G.torus(0.35, 0.03, 6, 16, Math.PI), '#cfd6e6', 0, 2.38, 0); arc.rotation.y = Math.PI / 2;
      add(g, G.cyl(0.015, 0.015, 0.5, 6), '#cfd6e6', 0, 2.2, 0.35);
      const egg = add(g, new THREE.SphereGeometry(0.55, 22, 16, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5), M('#e9d3a8', { side: 'double' }), 0, 1.3, 0.3); egg.scale.y = 1.2;
      add(g, G.sphere(0.36, 14, 10), '#ff9fc8', 0, 1.05, 0.32).scale.y = 0.5;
    },
    f_desk(g) {
      add(g, G.box(1.9, 0.08, 0.85), '#f3c89b', 0, 0.78, 0); legs4(g, 1.9, 0.85, 0.75, '#e0b07f');
      add(g, G.box(0.5, 0.4, 0.8), '#ffd43b', 0.62, 0.52, 0);
      add(g, G.box(0.55, 0.03, 0.38), '#cfd6e6', -0.3, 0.84, 0.05); const sc = add(g, G.box(0.55, 0.36, 0.03), '#cfd6e6', -0.3, 1.03, -0.15); sc.rotation.x = -0.2;
      add(g, G.box(0.48, 0.3, 0.01), glow('#7fe0ff', '#1f6f99'), -0.3, 1.03, -0.13).rotation.x = -0.2;
      ['#ff5fa2', '#38b6ff', '#2fc766'].forEach((c, i) => add(g, G.box(0.36, 0.06, 0.26), c, 0.55, 0.85 + i * 0.065, -0.1));
    },
    f_vanity(g) {
      add(g, G.box(1.6, 0.08, 0.6), '#ffffff', 0, 0.78, 0); legs4(g, 1.6, 0.6, 0.75, '#ffd1e6');
      add(g, G.box(0.08, 0.6, 0.08), '#ffd1e6', 0, 1.1, -0.2);
      const mr = add(g, G.cyl(0.42, 0.42, 0.04, 28), '#ffd1e6', 0, 1.6, -0.22); mr.rotation.x = Math.PI / 2;
      const gl = add(g, G.cyl(0.36, 0.36, 0.05, 28), glow('#d8f3ff', '#7aa6c2'), 0, 1.6, -0.2); gl.rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, G.sphere(0.04, 6, 6), glow('#ffe680'), Math.cos(a) * 0.42, 1.6 + Math.sin(a) * 0.42, -0.17); }
      add(g, G.cyl(0.05, 0.05, 0.14, 8), '#ff4f9a', 0.5, 0.89, 0.05); add(g, G.cyl(0.04, 0.04, 0.1, 8), '#7b5cff', 0.62, 0.87, 0.1);
    },
    f_books(g) {
      add(g, G.box(1.9, 2.2, 0.08), '#f3c89b', 0, 1.1, -0.26);
      [1, -1].forEach(s => add(g, G.box(0.08, 2.2, 0.6), '#e0b07f', s * 0.91, 1.1, 0));
      for (let k = 0; k < 5; k++) add(g, G.box(1.8, 0.06, 0.58), '#e0b07f', 0, 0.05 + k * 0.53, 0);
      const cs = ['#ff5fa2', '#38b6ff', '#ffd43b', '#2fc766', '#7b5cff', '#ff8a3d'];
      for (let k = 0; k < 4; k++) { let x = -0.8; let i = 0; while (x < 0.7) { const w = 0.1 + ((i * 7 + k * 3) % 4) * 0.03, h = 0.32 + ((i + k) % 3) * 0.05; add(g, G.box(w, h, 0.4), cs[(i + k) % 6], x + w / 2, 0.08 + k * 0.53 + h / 2, 0); x += w + 0.02; i++; } }
    },
    f_closet(g) {
      add(g, G.box(1.9, 2.6, 0.8), '#ffffff', 0, 1.3, 0); add(g, G.box(0.02, 2.4, 0.02), '#d9d0ff', 0, 1.3, 0.41);
      [1, -1].forEach(s => add(g, G.sphere(0.05, 8, 6), '#ffd43b', s * 0.12, 1.3, 0.43));
      add(g, G.box(1.9, 0.1, 0.84), '#ff9fc8', 0, 2.62, 0);
      add(g, G.box(0.5, 0.35, 0.4), '#ffd43b', -0.5, 2.85, 0); add(g, G.box(0.4, 0.28, 0.4), '#38b6ff', 0.4, 2.82, 0);
    },
    f_box(g) {
      add(g, G.box(0.8, 0.6, 0.8), '#ff8a3d', 0, 0.3, 0); add(g, G.box(0.82, 0.08, 0.82), '#ffd43b', 0, 0.6, 0).rotation.x = -0.35;
      add(g, G.sphere(0.14, 10, 8), '#38b6ff', 0.15, 0.68, 0.05); add(g, G.sphere(0.1, 10, 8), '#2fc766', -0.15, 0.66, 0.1);
    },
    f_lamp(g) {
      add(g, G.cyl(0.25, 0.3, 0.06, 16), '#2d2250', 0, 0.03, 0); add(g, G.cyl(0.03, 0.03, 1.5, 8), '#2d2250', 0, 0.8, 0);
      add(g, G.cyl(0.22, 0.38, 0.42, 18, true), M('#ffe680', { side: 'double', emissive: '#a88a00' }), 0, 1.6, 0);
    },
    f_lava(g) {
      add(g, G.cone(0.22, 0.3, 14), '#7b5cff', 0, 0.15, 0); add(g, G.cap(0.15, 0.4), M('#ff9fc8', { transparent: true, opacity: 0.55 }), 0, 0.62, 0);
      const bl = []; for (let i = 0; i < 3; i++) bl.push(add(g, G.sphere(0.07 + i * 0.015, 10, 8), glow('#ff5a9a', '#ff2a6a'), 0, 0.45 + i * 0.15, 0));
      add(g, G.cone(0.12, 0.16, 14), '#7b5cff', 0, 0.98, 0);
      g.userData.tick = t => bl.forEach((b, i) => { b.position.y = 0.55 + Math.sin(t * 0.8 + i * 2) * 0.17; });
    },
    f_moon(g) { add(g, G.cyl(0.18, 0.22, 0.12, 14), '#cfd6e6', 0, 0.06, 0); add(g, G.cyl(0.02, 0.02, 0.3, 6), '#cfd6e6', 0, 0.25, 0); add(g, G.sphere(0.36, 22, 16), glow('#fff3b0', '#c9b04a'), 0, 0.72, 0); },
    f_ring(g) {
      [0, 2.1, 4.2].forEach(a => { const l = add(g, G.cyl(0.02, 0.02, 1.1, 6), '#2d2250', Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2); l.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); });
      add(g, G.cyl(0.025, 0.025, 0.8, 6), '#2d2250', 0, 1.3, 0);
      add(g, G.torus(0.4, 0.05, 8, 28), glow('#ffffff', '#cccccc'), 0, 1.95, 0);
      add(g, G.box(0.12, 0.22, 0.02), '#2d2250', 0, 1.95, 0.02);
    },
    f_rug(g) { add(g, G.cyl(1.4, 1.4, 0.04, 40), '#ffd43b', 0, 0.02, 0).castShadow = false; add(g, G.cyl(0.9, 0.9, 0.045, 40), '#ff8a3d', 0, 0.025, 0).castShadow = false; add(g, G.cyl(0.45, 0.45, 0.05, 30), '#ffd43b', 0, 0.03, 0).castShadow = false; },
    f_rugfluffy(g) { add(g, G.cyl(1.35, 1.35, 0.05, 40), '#d9ccff', 0, 0.025, 0).castShadow = false; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; add(g, G.sphere(0.16, 8, 6), '#d9ccff', Math.cos(a) * 1.33, 0.04, Math.sin(a) * 1.33).scale.y = 0.4; } },
    f_rugcheck(g) { add(g, G.box(2.9, 0.04, 2.9), K.texMat(K.patternTex('p_checker', '#ffffff', '#2d2250', 3)), 0, 0.02, 0).castShadow = false; },
    f_mat(g) { add(g, G.box(1.8, 0.04, 0.9), K.texMat(K.patternTex('p_stripes', '#14c4ad', '#a8f0d8', 1)), 0, 0.02, 0).castShadow = false; },
    f_plant(g) {
      add(g, G.cyl(0.26, 0.2, 0.42, 14), '#e0884a', 0, 0.21, 0);
      [[0, 0.8, 0, 0.3], [0.2, 0.65, 0.1, 0.22], [-0.2, 0.68, -0.05, 0.24], [0.05, 1.0, -0.1, 0.2]].forEach(p => add(g, G.sphere(p[3], 12, 10), '#2fc766', p[0], p[1], p[2]));
    },
    f_cactus(g) {
      add(g, G.cyl(0.24, 0.2, 0.36, 14), '#ff9fc8', 0, 0.18, 0); add(g, G.cap(0.16, 0.5), '#3fae5a', 0, 0.72, 0);
      const a = add(g, G.cap(0.08, 0.2), '#3fae5a', 0.2, 0.8, 0); a.rotation.z = -0.5; const b = add(g, G.cap(0.08, 0.16), '#3fae5a', -0.2, 0.68, 0); b.rotation.z = 0.5;
      add(g, G.sphere(0.07, 8, 6), '#ff4f9a', 0, 1.12, 0);
    },
    f_tv(g) {
      add(g, G.box(1.9, 0.5, 0.6), '#ffffff', 0, 0.25, 0); add(g, G.box(1.7, 1.0, 0.08), '#1d1d2b', 0, 1.1, -0.12);
      const s = document.createElement('canvas'); s.width = 128; s.height = 72; const c = s.getContext('2d'); const gr = c.createLinearGradient(0, 0, 128, 72); gr.addColorStop(0, '#38b6ff'); gr.addColorStop(1, '#ff5fa2'); c.fillStyle = gr; c.fillRect(0, 0, 128, 72); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(40, 40, 12, 0, 7); c.fill(); c.fillStyle = '#2fc766'; c.fillRect(70, 30, 30, 24);
      const tex = new THREE.CanvasTexture(s); add(g, G.box(1.58, 0.88, 0.01), new THREE.MeshBasicMaterial({ map: tex }), 0, 1.1, -0.075);
      add(g, G.box(0.4, 0.08, 0.3), '#7b5cff', 0.5, 0.54, 0.05); add(g, G.box(0.2, 0.05, 0.12), '#2d2250', -0.4, 0.53, 0.15);
    },
    f_piano(g) {
      [1, -1].forEach(s => { const l = add(g, G.box(0.06, 0.85, 0.06), '#2d2250', s * 0.6, 0.42, 0); l.rotation.x = 0.4; const l2 = add(g, G.box(0.06, 0.85, 0.06), '#2d2250', s * 0.6, 0.42, 0); l2.rotation.x = -0.4; });
      add(g, G.box(1.8, 0.12, 0.45), '#2d2250', 0, 0.85, 0); add(g, G.box(1.66, 0.03, 0.2), '#ffffff', 0, 0.92, 0.1);
      for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) add(g, G.box(0.05, 0.03, 0.11), '#1d1d1d', -0.76 + i * 0.115, 0.945, 0.05);
    },
    f_hoop(g) {
      add(g, G.cyl(0.25, 0.3, 0.1, 14), '#2d2250', 0, 0.05, -0.3); add(g, G.cyl(0.05, 0.05, 2.7, 8), '#cfd6e6', 0, 1.35, -0.3);
      add(g, G.box(1.0, 0.7, 0.05), '#ffffff', 0, 2.5, -0.25); add(g, G.box(0.4, 0.3, 0.06), '#ff4d5e', 0, 2.42, -0.24);
      const r = add(g, G.torus(0.22, 0.025, 6, 20), '#ff8a3d', 0, 2.25, 0); r.rotation.x = Math.PI / 2;
      add(g, G.cyl(0.22, 0.14, 0.3, 12, true), M('#ffffff', { transparent: true, opacity: 0.6, side: 'double' }), 0, 2.08, 0);
      add(g, G.sphere(0.18, 14, 12), '#ff8a3d', 0.25, 0.18, 0.25);
    },
    f_fish(g) {
      add(g, G.box(1.8, 0.7, 0.6), '#ffffff', 0, 0.35, 0);
      add(g, G.box(1.8, 0.9, 0.6), M('#7fd8ff', { transparent: true, opacity: 0.45 }), 0, 1.15, 0);
      add(g, G.box(1.76, 0.1, 0.56), '#ffe3a3', 0, 0.75, 0);
      const fish = []; ['#ff8a3d', '#ffd43b', '#ff5fa2'].forEach((c, i) => { const f = new THREE.Group(); f.add(K.mesh(G.sphere(0.08, 10, 8), M(c))); const t = K.mesh(G.cone(0.06, 0.1, 6), M(c), -0.1, 0, 0); t.rotation.z = Math.PI / 2; f.add(t); f.position.set(0, 1.0 + i * 0.2, 0); g.add(f); fish.push(f); });
      [-0.6, 0.5].forEach(x => add(g, G.cap(0.05, 0.4), '#2fc766', x, 1.0, -0.1));
      g.userData.tick = t => fish.forEach((f, i) => { const a = t * (0.6 + i * 0.2) + i * 2; f.position.x = Math.sin(a) * 0.65; f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; });
    },
    f_punch(g) {
      add(g, G.cyl(0.3, 0.35, 0.1, 14), '#2d2250', 0, 0.05, -0.35); add(g, G.cyl(0.04, 0.04, 2.3, 8), '#2d2250', 0, 1.15, -0.35);
      add(g, G.box(0.06, 0.06, 0.45), '#2d2250', 0, 2.28, -0.13); add(g, G.cyl(0.015, 0.015, 0.4, 6), '#cfd6e6', 0, 2.05, 0.08);
      const bag = add(g, G.cap(0.24, 0.6), '#ff4d5e', 0, 1.4, 0.08);
      g.userData.tick = t => { bag.rotation.x = Math.sin(t * 1.7) * 0.05; };
    },
    f_disco(g) {
      add(g, G.cyl(0.01, 0.01, 1.0, 6), '#cfd6e6', 0, 4.9, 0);
      const ball = add(g, G.ico(0.45, 1), M('#e8ecf5', { flatShading: true, emissive: '#555a66' }), 0, 4.2, 0);
      g.userData.tick = t => { ball.rotation.y = t * 0.8; };
    },
    f_trophy(g) {
      add(g, G.box(0.7, 0.6, 0.7), '#7b5cff', 0, 0.3, 0); add(g, G.cyl(0.08, 0.12, 0.25, 12), '#ffcc33', 0, 0.72, 0);
      add(g, G.cyl(0.32, 0.12, 0.42, 18), M('#ffcc33', { emissive: '#7a5200' }), 0, 1.05, 0);
      [1, -1].forEach(s => { const h = add(g, G.torus(0.12, 0.03, 6, 14), '#ffcc33', s * 0.33, 1.08, 0); h.rotation.y = Math.PI / 2; });
      add(g, K.extrude(K.starShape(0.16, 0.07), 0.05), M('#ffcc33', { emissive: '#7a5200' }), 0, 1.45, -0.02);
    },
    /* Christmas collection */
    f_xtree(g) {
      add(g, G.cyl(0.55, 0.45, 0.4, 16), '#c0392b', 0, 0.2, 0); add(g, G.cyl(0.12, 0.14, 0.5, 8), '#8a5a3a', 0, 0.55, 0);
      [[0.95, 1.1, 1.0], [0.75, 1.0, 1.65], [0.52, 0.85, 2.25]].forEach(c => add(g, G.cone(c[0], c[1], 14), '#2e9e4f', 0, c[2], 0));
      const cs = ['#ff4d5e', '#ffd43b', '#38b6ff', '#ff5fa2', '#ffffff'], balls = [];
      for (let i = 0; i < 18; i++) { const y = 0.75 + (i / 18) * 1.85, rr = 0.95 - (y - 0.6) * 0.38, a = i * 2.4; balls.push(add(g, G.sphere(0.07, 8, 6), glow(cs[i % cs.length]), Math.cos(a) * rr * 0.92, y, Math.sin(a) * rr * 0.92)); }
      add(g, K.extrude(K.starShape(0.2, 0.09), 0.06), glow('#ffd43b', '#c09000'), 0, 2.78, -0.03);
      [['#ff5fa2', -0.6, 0.45], ['#38b6ff', 0.55, 0.5], ['#2fc766', 0.1, 0.7]].forEach(b => { add(g, G.box(0.36, 0.3, 0.36), b[0], b[1], 0.15, b[2]); add(g, G.box(0.38, 0.06, 0.38), '#ffd43b', b[1], 0.31, b[2]); });
      g.userData.tick = t => { balls.forEach((b, i) => { b.visible = ((t * 2 + i * 0.37) % 2) > 0.35; }); };
    },
    f_fireplace(g) {
      add(g, G.box(2.0, 1.5, 0.7), '#c96a4a', 0, 0.75, -0.1); add(g, G.box(2.2, 0.14, 0.85), '#f3e2c7', 0, 1.55, -0.05);
      add(g, G.box(1.1, 0.8, 0.2), '#2b2220', 0, 0.45, 0.17);
      const fl = [add(g, G.cone(0.2, 0.5, 10), glow('#ff8a3d', '#ff5a00'), -0.15, 0.35, 0.2), add(g, G.cone(0.16, 0.42, 10), glow('#ffd43b', '#ff9a00'), 0.17, 0.32, 0.2)];
      [-0.6, 0, 0.6].forEach((x, i) => { add(g, G.box(0.22, 0.32, 0.08), ['#ff4d5e', '#2fc766', '#38b6ff'][i], x, 1.3, 0.3); add(g, G.box(0.22, 0.08, 0.09), '#ffffff', x, 1.43, 0.3); add(g, G.box(0.14, 0.12, 0.08), ['#ff4d5e', '#2fc766', '#38b6ff'][i], x + 0.08, 1.12, 0.3); });
      g.userData.tick = t => { fl.forEach((f, i) => { f.scale.y = 0.8 + Math.abs(Math.sin(t * 7 + i * 2)) * 0.4; }); };
    },
    f_snowman(g) {
      const sn = M('#ffffff');
      add(g, G.sphere(0.48, 18, 14), sn, 0, 0.45, 0); add(g, G.sphere(0.36, 18, 14), sn, 0, 1.12, 0); add(g, G.sphere(0.26, 16, 12), sn, 0, 1.62, 0);
      const nose = add(g, G.cone(0.05, 0.25, 8), '#ff8a3d', 0, 1.6, 0.33); nose.rotation.x = Math.PI / 2;
      [1, -1].forEach(s => add(g, G.sphere(0.035, 8, 6), '#2b2220', s * 0.09, 1.7, 0.22));
      [1.22, 1.08, 0.94].forEach(y => add(g, G.sphere(0.04, 8, 6), '#2b2220', 0, y, 0.35));
      add(g, G.cyl(0.2, 0.2, 0.3, 14), '#2b2220', 0, 1.95, 0); add(g, G.cyl(0.3, 0.3, 0.04, 16), '#2b2220', 0, 1.8, 0);
      const sc = add(g, G.torus(0.24, 0.06, 8, 18), '#ff4d5e', 0, 1.4, 0); sc.rotation.x = Math.PI / 2;
      [1, -1].forEach(s => { const a = add(g, G.cyl(0.025, 0.03, 0.6, 6), '#8a5a3a', s * 0.55, 1.25, 0); a.rotation.z = s * 1.0; });
    },
    f_gifts(g) {
      [['#ff4d5e', 0, 0.25, 0, 0.6, 0.5], ['#2fc766', -0.18, 0.62, 0.05, 0.4, 0.3], ['#7b5cff', 0.2, 0.6, -0.1, 0.32, 0.26]].forEach(b => {
        const bx = add(g, G.box(b[4], b[5], b[4]), b[0], b[1], b[2], b[3]); bx.rotation.y = b[1] * 2;
        const r1 = add(g, G.box(b[4] + 0.02, b[5] + 0.02, 0.07), '#ffd43b', b[1], b[2], b[3]); r1.rotation.y = b[1] * 2;
        const r2 = add(g, G.box(0.07, b[5] + 0.02, b[4] + 0.02), '#ffd43b', b[1], b[2], b[3]); r2.rotation.y = b[1] * 2;
      });
      add(g, G.sphere(0.08, 10, 8), '#ffd43b', 0.2, 0.8, -0.1);
    },
    f_wreath(g) {
      add(g, G.torus(0.34, 0.12, 10, 28), '#2e9e4f', 0, 0, 0.1);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, G.sphere(0.05, 8, 6), '#ff4d5e', Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.2); }
      [1, -1].forEach(s => { const b = add(g, G.sphere(0.09, 10, 8), '#e8323f', s * 0.08, -0.36, 0.22); b.scale.set(1.3, 0.8, 0.5); });
    },
    f_stockings(g) {
      add(g, G.cyl(0.02, 0.02, 1.9, 6), '#8a5a3a', 0, 0.2, 0.05).rotation.z = Math.PI / 2;
      ['#ff4d5e', '#2fc766', '#38b6ff'].forEach((c, i) => { const x = -0.6 + i * 0.6; add(g, G.box(0.24, 0.42, 0.08), c, x, -0.08, 0.08); add(g, G.box(0.24, 0.1, 0.09), '#ffffff', x, 0.15, 0.08); add(g, G.box(0.16, 0.13, 0.08), c, x + 0.1, -0.24, 0.08); });
    },
    f_xlights(g) {
      const cs = ['#ff4d5e', '#ffd43b', '#2fc766', '#38b6ff'], bs = [];
      for (let i = 0; i <= 14; i++) { const x = -1.4 + i * 0.2, y = -Math.cos((x / 1.4) * Math.PI / 2) * 0.22 + 0.1; const b = add(g, G.sphere(0.06, 8, 6), glow(cs[i % 4]), x, y, 0.06); b.scale.y = 1.4; bs.push(b); }
      g.userData.tick = t => { const k = Math.floor(t * 2) % 2; bs.forEach((b, i) => { b.visible = (i % 2) === k || ((t * 2) % 1) < 0.5; }); };
    },
    /* Hanukkah collection */
    f_menorah(g) {
      add(g, G.box(1.8, 0.7, 0.8), '#f3c89b', 0, 0.35, 0);
      const gold = M('#ffcc33', { emissive: '#5a3c00' }), fl = [];
      add(g, G.cyl(0.25, 0.32, 0.12, 14), gold, 0, 0.76, 0); add(g, G.cyl(0.05, 0.05, 0.55, 8), gold, 0, 1.05, 0);
      add(g, G.box(1.5, 0.06, 0.08), gold, 0, 1.32, 0);
      const lit = BB.items.hanukkahNight();
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.18, mid = i === 4, y = mid ? 1.55 : 1.38;
        if (mid) add(g, G.cyl(0.03, 0.03, 0.22, 6), gold, 0, 1.44, 0);
        add(g, G.cyl(0.04, 0.035, 0.06, 8), gold, x, y, 0);
        add(g, G.cyl(0.022, 0.022, 0.18, 6), mid ? '#ffffff' : '#4d7dff', x, y + 0.12, 0);
        const k = i > 4 ? i - 1 : i, on = mid || k >= 8 - lit;   // the n candles on the viewer's right are lit
        if (on) fl.push(add(g, G.cone(0.03, 0.08, 8), glow('#ffb020', '#ff7a00'), x, y + 0.25, 0));
      }
      g.userData.tick = t => { fl.forEach((f, i) => { f.scale.y = 0.85 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.35; }); };
    },
    f_bigdreidel(g) {
      const p = new THREE.Group(); p.position.y = 0.45; g.add(p);
      const cs = ['#38b6ff', '#ffffff'];
      [0, 1, 2, 3].forEach(i => { const f = add(p, G.box(0.66, 0.66, 0.02), cs[i % 2], Math.sin(i * Math.PI / 2) * 0.33, 0.33, Math.cos(i * Math.PI / 2) * 0.33); f.rotation.y = i * Math.PI / 2; });
      add(p, G.box(0.64, 0.64, 0.64), '#4d7dff', 0, 0.33, 0);
      const tip = add(p, G.cone(0.46, 0.45, 4), '#4d7dff', 0, -0.22, 0); tip.rotation.set(Math.PI, Math.PI / 4, 0);
      add(p, G.cyl(0.07, 0.07, 0.4, 10), '#ffcc33', 0, 0.85, 0);
      g.userData.tick = t => { p.rotation.y = t * 0.8; p.rotation.z = Math.sin(t * 2) * 0.06; };
    },
    f_donuts(g) {
      add(g, G.cyl(0.4, 0.45, 0.7, 16), '#f3c89b', 0, 0.35, 0);
      add(g, G.cyl(0.5, 0.45, 0.05, 20), '#ffffff', 0, 0.73, 0);
      [[0, 0], [0.22, 0.12], [-0.22, 0.12], [0.12, -0.2], [-0.14, -0.18], [0, 0.02, 1]].forEach(q => {
        const y = q[2] ? 0.98 : 0.84, d = add(g, G.sphere(0.12, 12, 8), '#d99a4e', q[0], y, q[1]); d.scale.y = 0.7;
        const pw = add(g, new THREE.SphereGeometry(0.122, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.3), '#ffffff', q[0], y, q[1]); pw.scale.y = 0.7;
        add(g, G.sphere(0.03, 6, 6), '#d6243a', q[0], y + 0.08, q[1]);
      });
    },
    f_flags(g) {
      add(g, G.cyl(0.012, 0.012, 3.0, 4), '#8a8a99', 0, 0.2, 0.04).rotation.z = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const x = -1.38 + i * 0.25, f = add(g, G.cone(0.1, 0.26, 3), i % 2 ? '#ffffff' : '#2f6fdf', x, 0.05, 0.05); f.rotation.z = Math.PI; f.scale.z = 0.2; }
    },
    f_magen(g) {
      const m = glow('#7fc4ff', '#2a7fd4');
      const tri = rot => { const sh = new THREE.Shape(); for (let i = 0; i < 3; i++) { const a = rot + i / 3 * Math.PI * 2 + Math.PI / 2; if (i) sh.lineTo(Math.cos(a) * 0.42, Math.sin(a) * 0.42); else sh.moveTo(Math.cos(a) * 0.42, Math.sin(a) * 0.42); } sh.closePath(); const h = new THREE.Path(); for (let i = 0; i < 3; i++) { const a = rot + i / 3 * Math.PI * 2 + Math.PI / 2; if (i) h.lineTo(Math.cos(a) * 0.27, Math.sin(a) * 0.27); else h.moveTo(Math.cos(a) * 0.27, Math.sin(a) * 0.27); } sh.holes.push(h); return sh; };
      [0, Math.PI].forEach(r => add(g, K.extrude(tri(r), 0.05), m, 0, 0, 0.03));
    },
    /* wall items */
    f_poster(g) {
      const c = document.createElement('canvas'); c.width = 200; c.height = 140; const x = c.getContext('2d');
      const gr = x.createLinearGradient(0, 0, 200, 140); gr.addColorStop(0, '#ff5fa2'); gr.addColorStop(1, '#7b5cff'); x.fillStyle = gr; x.fillRect(0, 0, 200, 140);
      x.fillStyle = '#ffd43b'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 36, a = i / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(60 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill();
      x.fillStyle = '#fff'; x.font = '700 30px Fredoka, Arial'; x.fillText('SUPER', 104, 58); x.fillText('STAR', 110, 94);
      add(g, G.box(1.9, 1.32, 0.04), '#ffffff', 0, 0, 0.02);
      add(g, G.box(1.8, 1.22, 0.01), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }), 0, 0, 0.045);
    },
    f_clock(g) {
      const f = add(g, G.cyl(0.45, 0.45, 0.08, 32), '#ffffff', 0, 0, 0.05); f.rotation.x = Math.PI / 2;
      add(g, G.torus(0.45, 0.05, 8, 32), '#38b6ff', 0, 0, 0.06);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(g, G.box(0.04, 0.08, 0.01), '#2d2250', Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.1); }
      const hp = new THREE.Group(); hp.position.z = 0.11; g.add(hp); const h = add(hp, G.box(0.04, 0.22, 0.01), '#2d2250', 0, 0.1, 0);
      const mp = new THREE.Group(); mp.position.z = 0.12; g.add(mp); add(mp, G.box(0.03, 0.32, 0.01), '#ff4f9a', 0, 0.15, 0);
      g.userData.tick = () => { const d = new Date(); mp.rotation.z = -d.getMinutes() / 60 * Math.PI * 2; hp.rotation.z = -((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2; };
      void h;
    },
    f_mirror(g) {
      const fr = add(g, G.cyl(0.5, 0.5, 0.06, 32), '#ffcc33', 0, 0, 0.03); fr.rotation.x = Math.PI / 2; fr.scale.set(1, 1, 1.5);
      const gl = add(g, G.cyl(0.44, 0.44, 0.07, 32), glow('#d8f3ff', '#7aa6c2'), 0, 0, 0.04); gl.rotation.x = Math.PI / 2; gl.scale.set(1, 1, 1.5);
    },
    f_neon(g) { add(g, K.extrude(K.heartShape(0.4), 0.06), glow('#ff4f9a', '#ff2a7a'), 0, 0, 0.02); },
    f_fairy(g) {
      const cs = ['#ffe680', '#ff9fc8', '#7fe0ff', '#a8f0d8'];
      for (let i = 0; i <= 14; i++) { const x = -1.4 + i * 0.2, y = -Math.cos((x / 1.4) * Math.PI / 2) * 0.25 + 0.1; add(g, G.sphere(0.05, 6, 6), glow(cs[i % 4]), x, y, 0.06); }
    },
    f_shelf(g) {
      add(g, G.box(1.8, 0.08, 0.38), '#f3c89b', 0, -0.2, 0.19);
      [1, -1].forEach(s => add(g, G.box(0.05, 0.24, 0.05), '#e0b07f', s * 0.7, -0.32, 0.08));
      add(g, G.cyl(0.1, 0.08, 0.16, 10), '#e0884a', -0.6, -0.08, 0.19); add(g, G.sphere(0.13, 10, 8), '#2fc766', -0.6, 0.08, 0.19);
      ['#38b6ff', '#ff5fa2', '#ffd43b'].forEach((c, i) => add(g, G.box(0.1, 0.32, 0.26), c, -0.2 + i * 0.12, 0, 0.19));
      add(g, G.cyl(0.1, 0.05, 0.2, 10), '#ffcc33', 0.5, -0.06, 0.19);
    }
  };
  function build(id) {
    const g = new THREE.Group(); const f = B[id];
    if (f) f(g); else add(g, G.box(0.8, 0.8, 0.8), '#ff5fa2', 0, 0.4, 0);
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    g.userData.itemId = id;
    return g;
  }
  return { build };
})();
