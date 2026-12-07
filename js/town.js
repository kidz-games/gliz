'use strict';
/* The 3D town: island, buildings from the world pack, player movement, NPCs, letter hunt. */
BB.town = (function () {
  const K = BB.kit, G = K.G, U = BB.util;
  const V3 = THREE.Vector3;
  const T = {
    scene: null, camera: null, world: null, R: 24, buildings: [], colliders: [], anims: [], npcs: [], letters: [],
    player: null, av: null, pet: null, petAv: null, keys: {}, joy: { x: 0, y: 0, on: false }, target: null, autoEnter: null,
    vy: 0, grounded: true, emote: null, emoteT: 0, near: null, t: 0, stuck: 0, lastPos: new V3(), bGroup: null, npcGroup: null, hearts: [],
    yaw: 0, zoom: 1, camOff: false, lights: null, night: 0, nightK: 0, stars: null, party: 0, duck: null, duckCool: false, clockTaps: []
  };
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new V3(0, 1, 0), 0);

  function init() {
    T.scene = new THREE.Scene();
    T.camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.5, 400);
    T.player = new THREE.Group(); T.scene.add(T.player);
  }

  /* ---------- environment ---------- */
  function vStripes(a, b, n) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 8; const g = c.getContext('2d');
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n + 1, 8); }
    return new THREE.CanvasTexture(c);
  }
  function grassTex(a, b) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 128, 128);
    const r = U.rng('grass'); g.fillStyle = b;
    for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(r() * 128, r() * 128, 2 + r() * 4, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t;
  }
  function blockTex(ch, bg) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 10; g.strokeRect(6, 6, 116, 116);
    g.fillStyle = '#fff'; g.font = '700 84px Fredoka, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
    return new THREE.CanvasTexture(c);
  }
  function env(theme) {
    const sc = T.scene;
    sc.background = K.gradientTex(theme.sky[0], theme.sky[1]);
    sc.fog = new THREE.Fog(theme.sky[1], 60, 140);
    const hemi = new THREE.HemisphereLight('#ffffff', '#7fb86f', 0.42); sc.add(hemi);
    const amb = new THREE.AmbientLight('#ffffff', 0.1); sc.add(amb);
    const sun = new THREE.DirectionalLight('#fff3df', 0.62); sun.position.set(22, 40, 18); sun.castShadow = true;
    const sz = U.isTouch() ? 1024 : 2048; sun.shadow.mapSize.set(sz, sz);
    const sh = sun.shadow.camera; sh.left = -42; sh.right = 42; sh.top = 42; sh.bottom = -42; sh.near = 1; sh.far = 120; sun.shadow.bias = -0.0008;
    sc.add(sun);
    T.lights = { hemi, amb, sun, bgDay: sc.background, bgNight: K.gradientTex('#0b1640', '#34457f'), fogDay: new THREE.Color(theme.sky[1]), fogNight: new THREE.Color('#1d2a5c') };
    const water = new THREE.Mesh(new THREE.CircleGeometry(220, 48), K.mat(theme.water)); water.rotation.x = -Math.PI / 2; water.position.y = -0.7; sc.add(water);
    const sand = K.mesh(G.cyl(38.6, 39.8, 1.0, 72), theme.sand, 0, -0.62, 0); sand.receiveShadow = true; sand.castShadow = false; sc.add(sand);
    const isl = K.mesh(G.cyl(36, 37.6, 1.2, 72), K.texMat(grassTex(theme.grass, theme.grass2)), 0, -0.6, 0); isl.receiveShadow = true; isl.castShadow = false; sc.add(isl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(9.6, 12.2, 72), K.mat(theme.path)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; ring.receiveShadow = true; sc.add(ring);
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(7.2, 48), K.texMat(K.patternTex('p_checker', theme.path, U.shade(theme.path, -0.06), 6))); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.015; plaza.receiveShadow = true; sc.add(plaza);
    // waves around the island
    for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.RingGeometry(40 + i * 3, 40.4 + i * 3, 72), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 })); w.rotation.x = -Math.PI / 2; w.position.y = -0.66; sc.add(w); T.anims.push(t => { const s = 1 + ((t * 0.04 + i / 3) % 1) * 0.12; w.scale.set(s, s, 1); w.material.opacity = 0.5 * (1 - ((t * 0.04 + i / 3) % 1)); }); }
    fountain(sc);
  }
  function fountain(sc) {
    const g = new THREE.Group(); sc.add(g);
    g.add(K.mesh(G.cyl(2.5, 2.7, 0.7, 32), '#f1e6ff', 0, 0.35, 0));
    const wt = K.mesh(G.cyl(2.2, 2.2, 0.08, 32), K.mat('#6fd3ff', { emissive: '#1d6f99' }), 0, 0.68, 0); wt.castShadow = false; g.add(wt);
    g.add(K.mesh(G.cyl(0.35, 0.5, 1.8, 16), '#f1e6ff', 0, 1.3, 0));
    g.add(K.mesh(G.cyl(1.1, 0.6, 0.35, 24), '#f1e6ff', 0, 2.2, 0));
    const top = K.mesh(G.sphere(0.45, 16, 12), K.mat('#8fe0ff', { emissive: '#2a8cb8', transparent: true, opacity: 0.9 }), 0, 2.7, 0); g.add(top);
    const drops = [];
    for (let i = 0; i < 10; i++) { const d = K.mesh(G.sphere(0.12, 8, 6), K.mat('#8fe0ff', { emissive: '#2a8cb8' })); d.castShadow = false; g.add(d); drops.push(d); }
    T.anims.push(t => {
      top.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
      drops.forEach((d, i) => { const a = i / drops.length * Math.PI * 2, p = (t * 0.7 + i * 0.1) % 1; d.position.set(Math.cos(a) * (0.5 + p * 1.4), 2.6 + Math.sin(p * Math.PI) * 0.9 - p * 1.6, Math.sin(a) * (0.5 + p * 1.4)); });
    });
    T.colliders.push({ type: 'c', x: 0, z: 0, r: 2.8 });
  }

  /* ---------- buildings ---------- */
  function walls(g, w, h, d, col) {
    const b = K.mesh(G.box(w, h, d), col, 0, h / 2, 0); b.receiveShadow = true; g.add(b);
    g.add(K.mesh(G.box(w + 0.3, 0.4, d + 0.3), U.shade(col, -0.18), 0, 0.2, 0));
  }
  function door(g, z, col) {
    g.add(K.mesh(G.box(1.5, 2.2, 0.16), col, 0, 1.1, z + 0.02));
    const a = K.mesh(G.cyl(0.75, 0.75, 0.16, 24), col, 0, 2.2, z + 0.02); a.rotation.x = Math.PI / 2; g.add(a);
    g.add(K.mesh(G.sphere(0.08, 8, 6), '#ffd43b', 0.45, 1.1, z + 0.14));
    const st = K.mesh(G.box(2.1, 0.14, 1.0), '#fff4e0', 0, 0.07, z + 0.5); st.castShadow = false; st.receiveShadow = true; g.add(st);
  }
  function win(g, x, y, z, ry, s) {
    const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.y = ry || 0; s = s || 1;
    w.add(K.mesh(G.box(1.1 * s, 1.1 * s, 0.12), '#ffffff'));
    w.add(K.mesh(G.box(0.86 * s, 0.86 * s, 0.14), K.mat('#a8e4ff', { emissive: '#2a6a8a' })));
    w.add(K.mesh(G.box(0.07, 0.86 * s, 0.16), '#ffffff')); w.add(K.mesh(G.box(0.86 * s, 0.07, 0.16), '#ffffff'));
    g.add(w);
  }
  function wins(g, w, h, d, n) {
    [1, -1].forEach(s => { win(g, s * (w / 2 - 1.35), h * 0.58, d / 2 + 0.02); win(g, s * (w / 2 + 0.02), h * 0.58, 0, s * Math.PI / 2); });
    if (n) win(g, 0, h * 0.58 + 1.6, d / 2 + 0.02, 0, 0.8);
  }
  function gable(g, w, d, h, col, rh) {
    const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.5, 0); s.lineTo(w / 2 + 0.5, 0); s.lineTo(0, rh); s.closePath();
    g.add(K.mesh(new THREE.ExtrudeGeometry(s, { depth: d + 0.8, bevelEnabled: false }), col, 0, h, -d / 2 - 0.4));
  }
  function flat(g, w, h, d, col) { g.add(K.mesh(G.box(w + 0.4, 0.45, d + 0.4), col, 0, h + 0.2, 0)); }
  function pyramid(g, r, rh, y, col) { const c = K.mesh(G.cone(r, rh, 4), col, 0, y + rh / 2, 0); c.rotation.y = Math.PI / 4; g.add(c); }

  const SHAPES = {
    house(g, b) { const w = 7, h = 4.2, d = 6; walls(g, w, h, d, b.color); gable(g, w, d, h, b.roof, 2.6); door(g, d / 2, b.roof); wins(g, w, h, d, true); g.add(K.mesh(G.box(0.8, 1.6, 0.8), U.shade(b.roof, -0.2), 2.0, h + 1.8, -1.2)); return { w, d, h, top: h + 2.8 }; },
    school(g, b) {
      const w = 8, h = 5, d = 6; walls(g, w, h, d, b.color); gable(g, w, d, h, b.roof, 2.4); door(g, d / 2, b.roof); wins(g, w, h, d);
      const t = new THREE.Group(); t.position.set(0, h + 2.2, 0); t.add(K.mesh(G.box(1.3, 1.5, 1.3), '#ffffff')); pyramid(t, 1.1, 1.1, 0.75, b.roof);
      t.add(K.mesh(G.sphere(0.32, 12, 10), '#ffcc33', 0, 0, 0.66)); g.add(t);
      return { w, d, h, top: h + 4.2 };
    },
    shop(g, b) {
      const w = 7, h = 4.4, d = 6; walls(g, w, h, d, b.color); flat(g, w, h, d, b.roof); door(g, d / 2, b.roof);
      [1, -1].forEach(s => { g.add(K.mesh(G.box(1.9, 2.0, 0.12), '#ffffff', s * 2.2, 1.7, d / 2 + 0.02)); g.add(K.mesh(G.box(1.7, 1.8, 0.14), K.mat('#c8f0ff', { emissive: '#3a7a9a' }), s * 2.2, 1.7, d / 2 + 0.03)); });
      const aw = K.mesh(new THREE.CylinderGeometry(0.75, 0.75, w - 0.4, 18, 1, false, 0, Math.PI), K.clothMat(b.roof, 'p_stripes', '#ffffff'), 0, h - 0.55, d / 2 + 0.25);
      aw.material = aw.material.clone(); aw.material.side = THREE.DoubleSide; aw.rotation.z = Math.PI / 2; g.add(aw);
      [1, -1].forEach(s => win(g, s * (w / 2 + 0.02), h * 0.55, 0, s * Math.PI / 2));
      return { w, d, h, top: h + 0.5 };
    },
    tower(g, b) {
      const w = 4.6, h = 9.5, d = 4.6; walls(g, w, h, d, b.color); pyramid(g, 3.6, 3.2, h, b.roof); door(g, d / 2, b.roof);
      win(g, 0, 4.0, d / 2 + 0.02, 0, 0.8); [1, -1].forEach(s => win(g, s * (w / 2 + 0.02), 4.0, 0, s * Math.PI / 2, 0.8));
      const cf = new THREE.Group(); cf.position.set(0, h - 1.9, d / 2 + 0.05); g.add(cf);
      const face = K.mesh(G.cyl(1.25, 1.25, 0.12, 32), '#ffffff'); face.rotation.x = Math.PI / 2; cf.add(face);
      cf.add(K.mesh(G.torus(1.25, 0.12, 8, 32), '#ffcc33', 0, 0, 0.04));
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cf.add(K.mesh(G.box(0.08, 0.2, 0.05), '#2d2250', Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.08)); }
      const hh = new THREE.Group(); hh.position.z = 0.1; cf.add(hh); hh.add(K.mesh(G.box(0.1, 0.6, 0.05), '#2d2250', 0, 0.28, 0));
      const mm = new THREE.Group(); mm.position.z = 0.13; cf.add(mm); mm.add(K.mesh(G.box(0.07, 0.9, 0.05), '#ff4f9a', 0, 0.42, 0));
      T.anims.push(() => { const dd = new Date(); mm.rotation.z = -dd.getMinutes() / 60 * Math.PI * 2; hh.rotation.z = -((dd.getHours() % 12) + dd.getMinutes() / 60) / 12 * Math.PI * 2; });
      return { w, d, h, top: h + 3.4 };
    },
    dome(g, b) {
      const r = 3.4, h = 4.2;
      const base = K.mesh(G.cyl(r, r + 0.1, h, 32), b.color, 0, h / 2, 0); base.receiveShadow = true; g.add(base);
      g.add(K.mesh(G.cyl(r + 0.25, r + 0.3, 0.4, 32), U.shade(b.color, -0.18), 0, 0.2, 0));
      g.add(K.mesh(new THREE.SphereGeometry(r + 0.15, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), b.roof, 0, h, 0));
      g.add(K.mesh(G.sphere(0.35, 12, 10), '#ffd43b', 0, h + r + 0.4, 0));
      door(g, r - 0.05, b.roof);
      [-0.9, 0.9].forEach(a => win(g, Math.sin(a) * (r + 0.02), h * 0.6, Math.cos(a) * (r + 0.02), a, 0.9));
      return { w: r * 2, d: r * 2, h, top: h + r + 0.8 };
    },
    tent(g, b) {
      const r = 3.3, h = 2.6;
      const st = vStripes(b.color, '#ffffff', 16); st.wrapS = THREE.RepeatWrapping;
      const base = K.mesh(G.cyl(r, r, h, 32), K.texMat(st), 0, h / 2, 0); base.receiveShadow = true; g.add(base);
      g.add(K.mesh(G.cone(r + 0.6, 3.6, 32), K.texMat(vStripes(b.roof, '#ffffff', 16)), 0, h + 1.8, 0));
      g.add(K.mesh(G.cyl(0.04, 0.04, 1.2, 6), '#2d2250', 0, h + 4.0, 0));
      const fl = K.mesh(G.box(0.7, 0.4, 0.04), '#ffd43b', 0.36, h + 4.4, 0); g.add(fl); T.anims.push(t => { fl.rotation.y = Math.sin(t * 3) * 0.3; });
      door(g, r - 0.05, b.roof);
      return { w: r * 2, d: r * 2, h, top: h + 4.8 };
    },
    library(g, b) {
      const w = 8, h = 4.6, d = 6; walls(g, w, h, d, b.color); flat(g, w, h, d, '#ffffff'); door(g, d / 2, b.roof); wins(g, w, h, d);
      [-3.3, -1.6, 1.6, 3.3].forEach(x => g.add(K.mesh(G.cyl(0.28, 0.32, h, 14), '#ffffff', x, h / 2, d / 2 + 0.7)));
      g.add(K.mesh(G.box(w + 0.4, 0.3, 1.6), '#ffffff', 0, h + 0.1, d / 2 + 0.5));
      const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.2, 0); s.lineTo(w / 2 + 0.2, 0); s.lineTo(0, 1.5); s.closePath();
      g.add(K.mesh(new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false }), b.roof, 0, h + 0.25, d / 2 - 0.2));
      return { w, d, h, top: h + 2.0 };
    },
    castle(g, b) {
      const r = 2.5, h = 7;
      const m = K.mesh(G.cyl(r, r + 0.15, h, 24), b.color, 0, h / 2, 0); m.receiveShadow = true; g.add(m);
      g.add(K.mesh(G.cone(r + 0.6, 3.4, 24), b.roof, 0, h + 1.7, 0));
      [1, -1].forEach(s => {
        g.add(K.mesh(G.cyl(1.1, 1.2, 5, 16), U.shade(b.color, -0.06), s * 3.0, 2.5, -0.3));
        g.add(K.mesh(G.cone(1.5, 2.4, 16), b.roof, s * 3.0, 6.2, -0.3));
        const f = K.mesh(G.box(0.5, 0.3, 0.04), '#ffd43b', s * 3.0 + 0.27, 7.9, -0.3); g.add(f); g.add(K.mesh(G.cyl(0.03, 0.03, 0.9, 6), '#2d2250', s * 3.0, 7.7, -0.3));
      });
      door(g, r - 0.05, b.roof); win(g, 0, 4.5, r + 0.02, 0, 0.9);
      return { w: 8.2, d: r * 2, h, top: h + 3.8 };
    },
    studio(g, b) {
      const w = 7, h = 4.4, d = 6; walls(g, w, h, d, b.color); flat(g, w, h, d, b.roof); door(g, d / 2, b.roof);
      [1, -1].forEach(s => { const c = K.mesh(G.cyl(0.75, 0.75, 0.14, 24), '#ffffff', s * 2.2, 2.6, d / 2 + 0.03); c.rotation.x = Math.PI / 2; g.add(c); const gl = K.mesh(G.cyl(0.6, 0.6, 0.16, 24), K.mat('#d6c8ff', { emissive: '#4a3a8a' }), s * 2.2, 2.6, d / 2 + 0.04); gl.rotation.x = Math.PI / 2; g.add(gl); });
      [1, -1].forEach(s => { g.add(K.mesh(G.box(0.8, 1.3, 0.7), '#2d2250', s * 1.4, 0.65, d / 2 + 0.7)); const sp = K.mesh(G.cyl(0.25, 0.25, 0.05, 16), '#8a8a99', s * 1.4, 0.75, d / 2 + 1.06); sp.rotation.x = Math.PI / 2; g.add(sp); });
      [1, -1].forEach(s => win(g, s * (w / 2 + 0.02), h * 0.55, 0, s * Math.PI / 2));
      return { w, d, h, top: h + 0.5 };
    },
    cinema(g, b) {
      const w = 8, h = 5, d = 6; walls(g, w, h, d, b.color); flat(g, w, h, d, b.roof); door(g, d / 2, '#2d2250');
      g.add(K.mesh(G.box(4.6, 1.0, 0.5), '#ffd43b', 0, 3.3, d / 2 + 0.3));
      for (let i = 0; i < 12; i++) g.add(K.mesh(G.sphere(0.08, 8, 6), K.mat('#fff6b0', { emissive: '#ffcc33' }), -2.1 + i * 0.382, 3.82, d / 2 + 0.58));
      const cp = new THREE.Mesh(new THREE.PlaneGeometry(2, 3.2), K.mat('#e8344e')); cp.rotation.x = -Math.PI / 2; cp.position.set(0, 0.03, d / 2 + 1.7); cp.receiveShadow = true; g.add(cp);
      [1, -1].forEach(s => win(g, s * (w / 2 + 0.02), h * 0.55, 0, s * Math.PI / 2));
      return { w, d, h, top: h + 0.5 };
    }
  };
  const PROPS = {
    bell() { /* part of school */ },
    dress(g, top) { const p = new THREE.Group(); p.position.y = top + 0.3; p.add(K.mesh(G.cone(0.9, 1.6, 18), '#ff5fa2', 0, 0.8, 0)); p.add(K.mesh(G.cyl(0.35, 0.3, 0.6, 14), '#ff5fa2', 0, 1.8, 0)); p.add(K.mesh(G.torus(0.25, 0.04, 6, 16, Math.PI), '#cfd6e6', 0, 2.25, 0)); g.add(p); T.anims.push(t => { p.rotation.y = t * 0.6; }); return 2.6; },
    cupcake(g, top) {
      const p = new THREE.Group(); p.position.y = top; g.add(p);
      const vs = vStripes('#ffd1e6', '#ff9fc8', 18); p.add(K.mesh(G.cyl(1.1, 0.8, 1.0, 24), K.texMat(vs), 0, 0.5, 0));
      [[1.15, 1.25], [0.9, 1.75], [0.6, 2.15]].forEach(a => { const s = K.mesh(G.sphere(a[0], 20, 14), '#ff7ab8', 0, a[1], 0); s.scale.y = 0.55; p.add(s); });
      p.add(K.mesh(G.sphere(0.25, 12, 10), '#e8344e', 0, 2.55, 0));
      return 2.9;
    },
    heart(g, top) { const h = K.mesh(K.extrude(K.heartShape(0.9), 0.3), K.mat('#ff4d5e', { emissive: '#661020' }), 0, top + 1.2, -0.15); g.add(h); T.anims.push(t => { h.rotation.y = Math.sin(t) * 0.5; }); return 2.3; },
    note(g, top) {
      const p = new THREE.Group(); p.position.y = top + 0.4; g.add(p);
      const hd = K.mesh(G.sphere(0.5, 16, 12), '#7b5cff', 0, 0, 0); hd.scale.set(1.2, 0.85, 0.7); hd.rotation.z = 0.4; p.add(hd);
      p.add(K.mesh(G.box(0.14, 2.0, 0.14), '#7b5cff', 0.48, 1.0, 0)); const fl = K.mesh(G.box(0.8, 0.28, 0.14), '#7b5cff', 0.82, 1.85, 0); fl.rotation.z = -0.5; p.add(fl);
      T.anims.push(t => { p.rotation.y = t * 0.7; p.position.y = top + 0.4 + Math.sin(t * 2) * 0.15; }); return 2.6;
    },
    reel(g, top) {
      const p = new THREE.Group(); p.position.y = top + 1.2; g.add(p);
      [-0.15, 0.15].forEach(z => { const d = K.mesh(G.cyl(1.0, 1.0, 0.12, 28), '#2d2250', 0, 0, z); d.rotation.x = Math.PI / 2; p.add(d); });
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const hl = K.mesh(G.cyl(0.2, 0.2, 0.44, 12), '#cfd6e6', Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0); hl.rotation.x = Math.PI / 2; p.add(hl); }
      T.anims.push(t => { p.rotation.z = t * 0.8; }); return 2.4;
    },
    blocks(g, top, b) {
      const chars = b.blocks || ['1', '2', '3'], cols = ['#ff5fa2', '#38b6ff', '#2fc766'];
      chars.forEach((c, i) => { const m = K.texMat(blockTex(c, cols[i % 3])); const bx = K.mesh(G.box(1.1, 1.1, 1.1), m, (i - 1) * 1.3, top + 0.55 + (i === 1 ? 0.35 : 0), 0); bx.rotation.y = (i - 1) * 0.25; g.add(bx); });
      return 1.8;
    },
    mail(g, top) {
      const p = new THREE.Group(); p.position.set(0, top + 1.1, -0.15); g.add(p);
      p.add(K.mesh(G.box(1.8, 1.2, 0.16), '#ffffff', 0, 0, 0));
      [-1, 1].forEach(s => { const f = K.mesh(G.box(1.05, 0.1, 0.05), '#38b6ff', s * 0.42, 0.28, 0.1); f.rotation.z = s * 0.58; p.add(f); });
      p.add(K.mesh(G.box(0.34, 0.4, 0.05), '#ff4d5e', 0.6, 0.32, 0.1));
      T.anims.push(t => { p.rotation.z = Math.sin(t * 1.6) * 0.12; p.position.y = top + 1.1 + Math.sin(t * 2) * 0.12; });
      return 2.4;
    },
    star(g, top) { const s = K.mesh(K.extrude(K.starShape(0.9, 0.42), 0.3), K.mat('#ffd43b', { emissive: '#8a6a00' }), 0, top + 0.9, -0.15); g.add(s); T.anims.push(t => { s.rotation.y = t; }); return 2.0; },
    ferris(g, top, b) {
      const p = new THREE.Group(); p.position.set(4.6, 0, -1.5); g.add(p);
      [1, -1].forEach(s => { const l = K.mesh(G.box(0.2, 5.4, 0.2), '#ffffff', s * 1.2, 2.6, 0.5); l.rotation.z = s * 0.22; p.add(l); });
      const wh = new THREE.Group(); wh.position.set(0, 5.0, 0.5); p.add(wh);
      wh.add(K.mesh(G.torus(2.4, 0.09, 8, 40), b.roof)); const cols = ['#ff5fa2', '#ffd43b', '#38b6ff', '#2fc766', '#7b5cff', '#ff8a3d'];
      const cabs = [];
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = K.mesh(G.box(0.07, 2.4, 0.07), '#ffffff', Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0); sp.rotation.z = a + Math.PI / 2; wh.add(sp); const c = K.mesh(G.box(0.6, 0.55, 0.6), cols[i], Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0); wh.add(c); cabs.push(c); }
      T.anims.push(t => { wh.rotation.z = t * 0.25; cabs.forEach(c => { c.rotation.z = -wh.rotation.z; }); });
      return 0;
    },
    home(g, top, b) {
      for (let i = -5; i <= 5; i++) { if (Math.abs(i) < 2) continue; g.add(K.mesh(G.box(0.18, 0.9, 0.18), '#ffffff', i * 0.85, 0.45, 4.6)); }
      [-1, 1].forEach(s => g.add(K.mesh(G.box(3.5, 0.12, 0.1), '#ffffff', s * 2.85, 0.7, 4.6)));
      const mb = new THREE.Group(); mb.position.set(2.6, 0, 4.2); g.add(mb); mb.add(K.mesh(G.box(0.1, 1.1, 0.1), '#2d2250', 0, 0.55, 0)); const box = K.mesh(G.cap(0.22, 0.4), '#ff4f9a', 0, 1.2, 0); box.rotation.z = Math.PI / 2; mb.add(box);
      const st = K.mesh(K.extrude(K.starShape(0.45, 0.2), 0.15), K.mat('#ffd43b', { emissive: '#6a5000' }), 0, 3.3, 3.05); g.add(st);
      return 0;
    }
  };

  function makeBuilding(b, i, n) {
    const a = i / n * Math.PI * 2;
    const R = b.ring || T.R;
    const g = new THREE.Group(); g.position.set(Math.sin(a) * R, 0, -Math.cos(a) * R); g.rotation.y = -a;
    const info = (SHAPES[b.shape] || SHAPES.house)(g, b);
    let top = info.top;
    if (b.prop && PROPS[b.prop]) top += PROPS[b.prop](g, info.h + (b.shape === 'house' || b.shape === 'school' ? 2.4 : 0.45), b) || 0;
    const sign = K.labelSprite([{ t: b.emoji + ' ' + b.name.en, s: 1 }, { t: b.name.he, s: 0.72, rtl: true, c: '#6b6390', w: 600 }], { border: U.shade(b.color, -0.1), scale: 1.2 });
    sign.position.set(0, top + 1.3, 0); g.add(sign);
    const mk = K.labelSprite([{ t: '⭐', s: 1.1 }], { bg: '#ffd43b', border: '#ff8a3d', scale: 1.4 }); mk.position.set(0, top + 3.0, 0); g.add(mk);
    const ok = K.labelSprite([{ t: '✅', s: 1.0 }], { bg: '#ffffff', border: '#2fc766', scale: 1.1 }); ok.position.set(0, top + 2.8, 0); g.add(ok);
    mk.visible = ok.visible = false;
    const baseY = top + 3.0;
    T.anims.push(t => { mk.position.y = baseY + Math.sin(t * 3 + i) * 0.3; });
    g.traverse(o => { o.userData.bid = b.id; });
    T.bGroup.add(g);
    const dir = new V3(Math.sin(-a), 0, Math.cos(-a));
    const doorP = g.position.clone().add(dir.clone().multiplyScalar(info.d / 2 + 1.5));
    T.colliders.push({ type: 'r', x: g.position.x, z: g.position.z, hw: info.w / 2 + 0.2, hd: info.d / 2 + 0.2, rot: -a });
    const spokeLen = R - info.d / 2 - 12.0;
    if (spokeLen > 0) {
      const pv = new THREE.Group(); pv.rotation.y = Math.PI - a; T.scene.add(pv);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, spokeLen + 0.6), K.mat(T.world.theme.path)); pl.rotation.x = -Math.PI / 2; pl.position.set(0, 0.021, 12 + spokeLen / 2 - 0.3); pl.receiveShadow = true; pv.add(pl);
    }
    return { b, g, door: doorP, mk, ok, angle: a, R, rad: Math.max(info.w, info.d) / 2 + 0.8, ghost: false };
  }

  /* ---------- nature ---------- */
  function nearPath(x, z) {
    const r = Math.hypot(x, z);
    if (r < 13.5) return true;
    for (const B of T.buildings) {
      const dx = x - B.g.position.x, dz = z - B.g.position.z;
      if (Math.hypot(dx, dz) < 7.2) return true;
      const ux = Math.sin(B.angle), uz = -Math.cos(B.angle);
      const along = x * ux + z * uz, perp = Math.abs(x * uz - z * ux);
      if (along > 0 && along < B.R && perp < 2.4) return true;
    }
    return false;
  }
  function nature() {
    const r = U.rng('trees' + T.world.id); const trees = [];
    const greens = T.world.theme.trees || ['#5fd36a', '#4cc35d', '#7be07f', '#ffb3d1', '#ffd1e6', '#ffb347'];
    for (let k = 0; k < 600 && trees.length < 46; k++) {
      const ang = r() * Math.PI * 2, rad = 13 + r() * 21, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
      if (nearPath(x, z) || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.6)) continue;
      trees.push([x, z]);
      const g = new THREE.Group(); g.position.set(x, 0, z); const s = 0.8 + r() * 0.6; g.scale.setScalar(s);
      const kind = r();
      g.add(K.mesh(G.cyl(0.18, 0.26, 1.4, 8), '#a8714a', 0, 0.7, 0));
      if (kind < 0.35) { [[0, 2.6, 0, 1.0, 1.7], [0, 3.6, 0, 0.75, 1.4], [0, 4.4, 0, 0.5, 1.1]].forEach(c => g.add(K.mesh(G.cone(c[3] * 1.4, c[4], 9), '#3fae5a', c[0], c[1], c[2]))); }
      else { const col = U.pick(greens, r); g.add(K.mesh(G.sphere(1.15, 14, 10), col, 0, 2.3, 0)); g.add(K.mesh(G.sphere(0.8, 12, 9), U.shade(col, 0.12), 0.5, 2.9, 0.3)); g.add(K.mesh(G.sphere(0.7, 12, 9), U.shade(col, -0.06), -0.6, 2.6, -0.2)); }
      T.scene.add(g); T.colliders.push({ type: 'c', x, z, r: 0.6 * s });
    }
    // flowers (instanced)
    const n = 320, geo = G.sphere(0.14, 8, 6), fm = new THREE.MeshToonMaterial({ gradientMap: K.grad });
    const im = new THREE.InstancedMesh(geo, fm, n); const m4 = new THREE.Matrix4(); const fc = ['#ff5fa2', '#ffd43b', '#ffffff', '#7b5cff', '#ff8a3d', '#38b6ff'];
    let c = 0;
    for (let k = 0; k < 3000 && c < n; k++) {
      const ang = r() * Math.PI * 2, rad = 7.6 + r() * 27, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
      if ((rad > 9.4 && rad < 12.4) || (rad > 12.4 && nearPath(x, z) && Math.hypot(x, z) > 13.5) || rad > 34.5) continue;
      if (rad > 12.4) { let bad = false; for (const B of T.buildings) { if (Math.hypot(x - B.g.position.x, z - B.g.position.z) < 5.2) { bad = true; break; } } if (bad) continue; }
      m4.makeTranslation(x, 0.14, z); im.setMatrixAt(c, m4); im.setColorAt(c, new THREE.Color(fc[c % fc.length])); c++;
    }
    im.count = c; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; T.scene.add(im);
    // benches + lamps
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4, g = new THREE.Group(); g.position.set(Math.sin(a) * 8.4, 0, Math.cos(a) * 8.4); g.rotation.y = a + Math.PI;
      g.add(K.mesh(G.box(2.0, 0.14, 0.6), '#ff8a3d', 0, 0.55, 0)); g.add(K.mesh(G.box(2.0, 0.5, 0.1), '#ff8a3d', 0, 0.95, -0.28));
      [1, -1].forEach(s => g.add(K.mesh(G.box(0.12, 0.55, 0.5), '#2d2250', s * 0.85, 0.27, 0)));
      T.scene.add(g); T.colliders.push({ type: 'c', x: g.position.x, z: g.position.z, r: 1.0 });
    }
    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) / 10 * Math.PI * 2, x = Math.sin(a) * 12.9, z = Math.cos(a) * 12.9;
      if (T.buildings.some(B => { const ux = Math.sin(B.angle), uz = -Math.cos(B.angle); return Math.abs(x * uz - z * ux) < 2.2 && x * ux + z * uz > 0; })) continue;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.add(K.mesh(G.cyl(0.08, 0.12, 3.2, 8), '#2d2250', 0, 1.6, 0)); g.add(K.mesh(G.sphere(0.32, 12, 10), K.mat('#fff6b0', { emissive: '#ccb040' }), 0, 3.35, 0));
      T.scene.add(g); T.colliders.push({ type: 'c', x, z, r: 0.35 });
    }
    // clouds + balloon
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(); const a = r() * Math.PI * 2, d = 20 + r() * 40; g.position.set(Math.cos(a) * d, 18 + r() * 10, Math.sin(a) * d);
      for (let k = 0; k < 5; k++) { const s = K.mesh(G.sphere(1.4 + r() * 1.2, 12, 10), '#ffffff', (k - 2) * 1.6, r() * 0.8, r() * 1.2); s.castShadow = false; g.add(s); }
      T.scene.add(g); const sp = 0.4 + r() * 0.5; T.anims.push((t, dt) => { g.position.x += sp * dt; if (g.position.x > 70) g.position.x = -70; });
    }
    const bl = new THREE.Group(); T.scene.add(bl);
    bl.add(K.mesh(G.sphere(2.2, 20, 16), K.texMat(vStripes('#ff5fa2', '#ffd43b', 12)), 0, 3.2, 0));
    bl.add(K.mesh(G.box(1.1, 0.8, 1.1), '#a8714a', 0, 0, 0));
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => bl.add(K.mesh(G.cyl(0.02, 0.02, 1.6, 4), '#2d2250', p[0] * 0.45, 0.9, p[1] * 0.45)));
    T.anims.push(t => { const a = t * 0.05; bl.position.set(Math.cos(a) * 30, 15 + Math.sin(t * 0.5), Math.sin(a) * 30); });
  }

  /* ---------- player, pet, npcs ---------- */
  function setAvatar(outfit) {
    if (T.av) { T.player.remove(T.av.root); K.disposeTree(T.av.root); }
    T.av = BB.avatar.build(outfit); T.player.add(T.av.root);
    if (T.pet) { T.scene.remove(T.pet); K.disposeTree(T.pet); T.pet = null; }
    if (outfit.pet && outfit.pet !== 'pet_none') { T.pet = BB.avatar.buildPet(outfit.pet); T.pet.position.copy(T.player.position).add(new V3(1.2, 0, 1)); T.scene.add(T.pet); }
  }
  function randomOutfit(r) {
    const I = BB.items, pick = (cat, extra) => U.pick(I.wear.filter(i => i.cat === cat && !i.rare && I.inSeason(i) && (extra || i.id.indexOf('none') < 0)), r).id;
    return Object.assign(I.defaultOutfit(), {
      skin: U.pick(I.skins, r), hair: pick('hair'), hairColor: pick('hairColor'), top: pick('top'), topColor: U.pick(I.colors, r), topPattern: r() < 0.4 ? pick('pattern') : 'p_plain',
      bottom: pick('bottom'), bottomColor: U.pick(I.colors, r), shoes: pick('shoes'), shoesColor: U.pick(I.colors, r), head: r() < 0.5 ? pick('head') : 'hd_none', headColor: U.pick(I.colors, r),
      face: r() < 0.3 ? pick('face') : 'fc_none', back: r() < 0.3 ? pick('back') : 'bk_none', backColor: U.pick(I.colors, r)
    });
  }
  function freeSpot(r, rmin, rmax) {
    for (let k = 0; k < 60; k++) {
      const a = r() * Math.PI * 2, d = rmin + r() * (rmax - rmin), p = { x: Math.cos(a) * d, z: Math.sin(a) * d }, q = { x: p.x, z: p.z };
      collide(q, 0.8); if (Math.hypot(q.x - p.x, q.z - p.z) < 0.01) return p;
    }
    return { x: 0, z: 6 };
  }
  function makeNPCs() {
    const lines = T.world.npcLines || [], folk = T.world.townfolk || [];
    const r = U.rng('npc' + U.dayKey());
    const people = U.shuffle(folk, r).slice(0, 5), n = people.length || 4;
    for (let i = 0; i < n; i++) {
      const p = people[i] || null;
      const av = BB.avatar.build(p && BB.quest ? BB.quest.looks(p.look) : randomOutfit(r)); const g = new THREE.Group(); g.add(av.root); T.npcGroup.add(g);
      const sp = freeSpot(r, 8, 20); g.position.set(sp.x, 0, sp.z);
      const line = lines.length ? lines[(i + U.dayNum(U.dayKey())) % lines.length] : null;
      let bub = null, tag = null, mk = null;
      if (line) { bub = K.labelSprite([{ t: line[0], s: 0.85, w: 600 }], { tail: true, scale: 0.85, border: '#d6ccff' }); bub.position.y = 4.0; bub.visible = false; g.add(bub); }
      if (p) {
        tag = K.labelSprite([{ t: p.name, s: 0.75 }], { bg: '#ffffff', border: '#d6ccff', scale: 0.72 }); tag.position.y = 3.15; g.add(tag);
        mk = K.labelSprite([{ t: '💬', s: 0.9 }], { bg: '#ffffff', border: '#7b5cff', scale: 0.72 }); mk.position.y = 3.95; g.add(mk);
      }
      g.traverse(o => { o.userData.npc = i; });
      T.npcs.push({ g, av, line, bub, tag, mk, p, target: null, wait: r() * 3, party: 0 });
    }
    refreshChatMarks();
  }
  function chatState() {
    const w = BB.S().worlds[T.world.id] = BB.S().worlds[T.world.id] || {}, d = U.dayKey();
    if (!w.chats || w.chats.date !== d) w.chats = { date: d, done: [] };
    return w.chats;
  }
  const chatDone = n => !n.p || !T.world.chats || chatState().done.includes(n.p.name);
  function refreshChatMarks() { T.npcs.forEach(n => { if (n.mk) n.mk.visible = !chatDone(n); }); }
  function updateNPCs(dt) {
    T.npcs.forEach(n => {
      let sp = 0;
      if (n.party > 0) { n.party -= dt; n.av.update(dt, { emote: 'em_dance', emoteT: (7 - n.party) % 2.2 }); }
      else if (n.talk > 0) { n.talk -= dt; n.av.update(dt, { emote: 'em_wave', emoteT: 2 - n.talk }); }
      else {
        if (n.wait > 0) n.wait -= dt;
        else if (!n.target) n.target = freeSpot(Math.random, 7.5, 21);
        else {
          const dx = n.target.x - n.g.position.x, dz = n.target.z - n.g.position.z, d = Math.hypot(dx, dz);
          if (d < 0.3) { n.target = null; n.wait = 2 + Math.random() * 4; }
          else { const p = n.g.position; const s = 2.4 * dt; p.x += dx / d * s; p.z += dz / d * s; const before = { x: p.x, z: p.z }; collide(p, 0.45); if (Math.hypot(before.x - p.x, before.z - p.z) > 0.001) { n.target = null; n.wait = 1; } n.g.rotation.y = Math.atan2(dx, dz); sp = 0.6; }
        }
        n.av.update(dt, { speed: sp });
      }
      const near = n.g.position.distanceTo(T.player.position);
      if (n.bub) n.bub.visible = near < 8 && chatDone(n);
      if (n.mk) n.mk.position.y = 3.95 + Math.sin(T.t * 3 + n.g.position.x) * 0.12;
    });
  }
  function talk(i) {
    const n = T.npcs[i]; if (!n) return;
    n.talk = 2; n.target = null; n.wait = 3; n.g.rotation.y = Math.atan2(T.player.position.x - n.g.position.x, T.player.position.z - n.g.position.z);
    if (!chatDone(n) && BB.quest) { chat(n); return; }
    if (!n.line) return;
    BB.say(n.line[0]);
    BB.toast((n.p ? '<b>' + U.esc(n.p.name) + ':</b> ' : '') + '<span class="en">' + U.esc(n.line[0]) + '</span><br><span style="opacity:.8">' + U.esc(n.line[1]) + '</span>', 3200);
  }
  /* A short conversation: she reads what the person says and picks the right answer in English. */
  function chat(n) {
    const ch = T.world.chats.make(Math.random, n.p, BB.S().name);
    let miss = 0;
    const icon = n.p.f ? '👧' : '👦';
    const pic = ch.q.pic ? '<div class="qcount">' + Array.from({ length: Math.ceil(ch.q.n / 5) }, (x, k) => '<span class="emo">' + ch.q.pic.repeat(Math.min(5, ch.q.n - k * 5)) + '</span>').join('') + '</div>' : '';
    BB.quest.dialog({
      icon, name: n.p.name, en: ch.q.en, he: ch.q.he,
      extra: pic + '<div class="qopts">' + ch.opts.map((o, k) => '<button class="qopt en" data-o="' + k + '">' + U.esc(o.en) + '</button>').join('') + '</div><p class="qre" style="visibility:hidden">💬 <span class="en">…</span><br><small>…</small></p>',
      buttons: [{ t: 'ביי 👋', cls: 'w' }],
      onOpen(api) {
        U.$$('.qopt', api.el).forEach(b => b.addEventListener('click', () => {
          const o = ch.opts[+b.dataset.o];
          if (!o.ok) {
            miss++; BB.sfx.bad(); b.classList.add('bad'); b.disabled = true;
            const re = U.$('.qre', api.el); re.style.visibility = ""; re.innerHTML = '💬 <span class="en">' + U.esc(o.re.en) + '</span><br><small>' + U.esc(o.re.he) + '</small>'; BB.say(o.re.en);
            return;
          }
          const st = chatState(); if (!st.done.includes(n.p.name)) st.done.push(n.p.name);
          const coins = miss ? 2 : 5; BB.coins.add(coins); BB.learn.record(null, miss === 0, 'reading:quests'); BB.store.save();
          refreshChatMarks(); n.talk = 2.5; BB.sfx.good();
          api.close(); BB.say(o.re.en);
          BB.quest.dialog({ icon, name: n.p.name, en: o.re.en, he: o.re.he, extra: '<p class="qgift">🪙 +' + coins + ' מטבעות!</p>', buttons: [{ t: '👋 ביי', cls: 'g' }] });
        }));
      }
    });
  }

  /* ---------- secrets (3 easter eggs) ---------- */
  function eggs() { const s = BB.S(); return s.eggs = s.eggs || {}; }
  function eggFound(id, coins, en, he) {
    const E = eggs(); if (E[id]) return false;
    E[id] = Date.now(); BB.coins.add(coins); BB.store.save();
    BB.sfx.fanfare(); BB.confetti(140);
    const n = ['duck', 'party', 'night'].filter(k => E[k]).length;
    BB.quest.dialog({ icon: '🥚', name: 'Secret ' + n + '/3', en, he, extra: '<p class="qgift">🥚 מצאת סוד ' + n + ' מתוך 3! 🪙 +' + coins + '</p>', buttons: [{ t: 'וואו! 🤩', cls: 'g' }] });
    BB.say(en);
    return true;
  }
  function spawnDuck() {
    const r = U.rng('duck' + U.dayKey()), p = freeSpot(r, 27, 33), g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    const gold = K.mat('#ffd43b', { emissive: '#8a6a00' });
    const body = K.mesh(G.sphere(0.5, 16, 12), gold, 0, 0.45, 0); body.scale.set(1, 0.8, 1.3); g.add(body);
    g.add(K.mesh(G.sphere(0.3, 14, 10), gold, 0, 0.95, 0.42));
    const beak = K.mesh(G.cone(0.12, 0.3, 8), '#ff8a3d', 0, 0.92, 0.78); beak.rotation.x = Math.PI / 2; g.add(beak);
    [1, -1].forEach(k => g.add(K.mesh(G.sphere(0.05, 6, 5), '#2d2250', k * 0.13, 1.02, 0.66)));
    g.rotation.y = r() * Math.PI * 2; T.scene.add(g); T.duck = g;
  }
  function duckTouch() {
    const E = eggs(), d = U.dayKey();
    BB.sfx.tone(520, 0.12, 'square', 0.06); BB.sfx.tone(440, 0.16, 'square', 0.06, 0.13);
    if (eggFound('duck', 50, 'Quack! Quack! You found the golden duck! It hides in a new place every day.', 'קוואק! קוואק! מצאת את הברווז הזהוב! הוא מתחבא כל יום במקום אחר.')) { E.duckDay = d; BB.store.save(); return; }
    if (E.duckDay !== d) { E.duckDay = d; BB.coins.add(15); BB.store.save(); BB.toast('🦆 Quack! מצאת את הברווז של היום!', 2200); return; }
    BB.toast('🦆 Quack!', 1000);
  }
  function party() {
    if (T.party > 0) return;
    T.party = 7; T.npcs.forEach(n => { if (n.g.position.distanceTo(T.player.position) < 16) { n.party = 7; n.target = null; } });
    [523, 659, 784, 659, 523, 784, 1047].forEach((f, i) => BB.sfx.tone(f, 0.16, 'square', 0.05, i * 0.18));
    BB.confetti(80);
    if (!eggFound('party', 30, 'Dance party! Everybody is dancing with you!', 'מסיבת ריקודים! כולם רוקדים איתך!')) BB.toast('🪩 Dance party!', 1600);
  }
  function clockTap() {
    const now = performance.now(); T.clockTaps = T.clockTaps.filter(t => now - t < 3000); T.clockTaps.push(now);
    BB.sfx.tone(880 - T.clockTaps.length * 90, 0.1, 'triangle', 0.06);
    if (T.clockTaps.length < 5 || T.night > 0) return;
    T.clockTaps = []; T.night = 25;
    [196, 196, 196].forEach((f, i) => BB.sfx.tone(f, 0.6, 'sine', 0.12, i * 0.7));
    if (!eggFound('night', 30, 'Bong! Bong! Bong! You made the night come! Look at the stars!', 'בונג! בונג! בונג! הבאת את הלילה! תסתכלי על הכוכבים!')) { BB.say('Good night!'); BB.toast('🌙 Good night!', 1800); }
  }
  function makeStars() {
    const n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.3, R0 = 160; pos[i * 3] = Math.cos(a) * Math.cos(e) * R0; pos[i * 3 + 1] = Math.sin(e) * R0; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R0; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    T.stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    T.stars.visible = false; T.scene.add(T.stars);
  }
  function updateSecrets(dt, t, P) {
    if (T.duck) {
      T.duck.position.y = Math.abs(Math.sin(t * 2)) * 0.12; T.duck.rotation.y += dt * 0.4;
      const d = Math.hypot(P.x - T.duck.position.x, P.z - T.duck.position.z);
      if (d > 3) T.duckCool = false;
      if (d < 1.5 && !T.duckCool && !BB.ui.blocking()) { T.duckCool = true; duckTouch(); }
    }
    if (T.party > 0) {
      T.party -= dt; T.lights.hemi.color.setHSL((t * 0.6) % 1, 0.9, 0.72);
      if (T.party <= 0) T.lights.hemi.color.set('#ffffff');
    }
    if (T.night > 0) T.night -= dt;
    const want = T.night > 0 ? 1 : 0;
    if (Math.abs(T.nightK - want) > 0.001) {
      T.nightK += (want - T.nightK) * Math.min(1, dt * 1.6); if (Math.abs(T.nightK - want) < 0.002) T.nightK = want;
      const k = T.nightK, L = T.lights;
      L.sun.intensity = 0.62 * (1 - 0.8 * k); L.hemi.intensity = 0.42 * (1 - 0.4 * k); L.amb.intensity = 0.1 * (1 - 0.5 * k);
      T.scene.background = k > 0.5 ? L.bgNight : L.bgDay;
      T.scene.fog.color.copy(L.fogDay).lerp(L.fogNight, k);
      if (!T.stars) makeStars();
      T.stars.visible = k > 0.02; T.stars.material.opacity = k;
    }
  }

  /* ---------- letter hunt ---------- */
  function clearHunt() { T.letters.forEach(l => { T.scene.remove(l.s); K.disposeTree(l.s); }); T.letters = []; }
  function spawnHunt() {
    clearHunt();
    const H = BB.app.hunt(); if (!H || H.done) return;
    const r = U.rng('hunt' + H.date + H.word);
    H.word.split('').forEach((ch, idx) => {
      const p = freeSpot(r, 9, 31);
      if (H.got.indexOf(idx) >= 0) return;
      const s = K.labelSprite([{ t: ch.toUpperCase(), s: 1.5 }], { bg: '#ffd43b', border: '#ff8a3d', scale: 1.0 }); s.position.set(p.x, 1.5, p.z); T.scene.add(s);
      T.letters.push({ s, idx, ch, x: p.x, z: p.z });
    });
  }
  function updateHunt(t) {
    for (let i = T.letters.length - 1; i >= 0; i--) {
      const l = T.letters[i]; l.s.position.y = 1.5 + Math.sin(t * 2.5 + i) * 0.25;
      if (Math.hypot(T.player.position.x - l.x, T.player.position.z - l.z) < 1.5) { T.scene.remove(l.s); K.disposeTree(l.s); T.letters.splice(i, 1); BB.app.huntGot(l.idx, l.ch); }
    }
  }

  /* ---------- collisions + movement ---------- */
  function collide(p, r) {
    for (const c of T.colliders) {
      if (c.type === 'c') {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
        if (d < m) { if (d > 1e-4) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } else p.x = c.x + m; }
      } else {
        const cs = Math.cos(c.rot), sn = Math.sin(c.rot), dx = p.x - c.x, dz = p.z - c.z;
        let lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; const hw = c.hw + r, hd = c.hd + r;
        if (Math.abs(lx) < hw && Math.abs(lz) < hd) {
          if (hw - Math.abs(lx) < hd - Math.abs(lz)) lx = (lx < 0 ? -1 : 1) * hw; else lz = (lz < 0 ? -1 : 1) * hd;
          p.x = c.x + lx * cs + lz * sn; p.z = c.z - lx * sn + lz * cs;
        }
      }
    }
    const d = Math.hypot(p.x, p.z); if (d > 34) { p.x *= 34 / d; p.z *= 34 / d; }
  }
  function walkTo(x, z, b) { T.target = { x, z }; T.autoEnter = b || null; T.stuck = 0; }
  function update(dt) {
    T.t += dt; const t = T.t;
    const P = T.player.position;
    let mx = 0, mz = 0; const k = T.keys;
    if (!BB.ui.blocking()) {
      if (k.up) mz -= 1; if (k.down) mz += 1; if (k.left) mx -= 1; if (k.right) mx += 1;
      if (T.joy.on) { mx += T.joy.x; mz += T.joy.y; }
    }
    if (T.yaw) { const c = Math.cos(T.yaw), sn = Math.sin(T.yaw), x0 = mx; mx = c * x0 + sn * mz; mz = -sn * x0 + c * mz; }
    const manual = Math.hypot(mx, mz) > 0.12;
    if (manual) { T.target = null; T.autoEnter = null; }
    else if (T.target) {
      const dx = T.target.x - P.x, dz = T.target.z - P.z, d = Math.hypot(dx, dz);
      if (d < 0.4) { T.target = null; if (T.autoEnter) { const b = T.autoEnter; T.autoEnter = null; BB.app.enterBuilding(b); } }
      else { mx = dx / d; mz = dz / d; }
    }
    let mag = Math.min(1, Math.hypot(mx, mz));
    if (mag > 0.05) {
      const l = Math.hypot(mx, mz), nx = mx / l, nz = mz / l, sp = 6.4 * mag;
      P.x += nx * sp * dt; P.z += nz * sp * dt;
      const want = Math.atan2(nx, nz); let df = want - T.player.rotation.y; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2;
      T.player.rotation.y += df * Math.min(1, dt * 12);
      T.emote = null;
    } else mag = 0;
    T.moving = mag > 0;
    collide(P, 0.45);
    if (T.target) { const moved = Math.hypot(P.x - T.lastPos.x, P.z - T.lastPos.z); T.stuck = moved < 0.01 ? T.stuck + dt : 0; if (T.stuck > 0.5) { T.target = null; if (T.autoEnter && Math.hypot(P.x - T.autoEnter.door.x, P.z - T.autoEnter.door.z) < 3) BB.app.enterBuilding(T.autoEnter); T.autoEnter = null; } }
    T.lastPos.copy(P);
    T.vy -= 26 * dt; P.y += T.vy * dt; if (P.y <= 0) { P.y = 0; T.vy = 0; T.grounded = true; }
    if (T.emote) { T.emoteT += dt; if (T.emoteT > (T.emote === 'em_jump' ? 1.0 : 2.4)) T.emote = null; }
    if (T.av) T.av.update(dt, { speed: mag, air: !T.grounded, emote: T.emote, emoteT: T.emoteT });
    if (T.pet) {
      const fw = new V3(Math.sin(T.player.rotation.y), 0, Math.cos(T.player.rotation.y)), side = new V3(fw.z, 0, -fw.x);
      const goal = P.clone().sub(fw.multiplyScalar(1.5)).add(side.multiplyScalar(0.9)); goal.y = 0;
      const d = T.pet.position.distanceTo(goal); const spd = d > 0.3 ? Math.min(1, d / 2) : 0;
      T.pet.position.lerp(goal, 1 - Math.exp(-dt * 4)); if (d > 0.05) T.pet.rotation.y = Math.atan2(goal.x - T.pet.position.x, goal.z - T.pet.position.z) || T.pet.rotation.y;
      T.pet.userData.update(dt, spd);
    }
    // doors
    let near = null;
    for (const B of T.buildings) if (Math.hypot(P.x - B.door.x, P.z - B.door.z) < 2.4) { near = B; break; }
    if (near !== T.near) { T.near = near; BB.ui.prompt(near ? near.b : null); }
    if (near && T.autoEnter === near) { T.autoEnter = null; T.target = null; BB.app.enterBuilding(near); }
    updateNPCs(dt); updateHunt(t); updateSecrets(dt, t, P);
    if (BB.quest) BB.quest.tick(dt, P);
    if (BB.adv) BB.adv.tick(dt, P);
    if (BB.friends) BB.friends.tick(dt);
    if (BB.xmas) BB.xmas.tick(dt, P);
    if (BB.hanuka) BB.hanuka.tick(dt, P);
    const off = Math.abs(T.yaw) > 0.05 || Math.abs(T.zoom - 1) > 0.05;
    if (off !== T.camOff) { T.camOff = off; document.body.classList.toggle('camoff', off); }
    T.hearts = T.hearts.filter(h => { h.userData.life -= dt; h.position.y += dt * 1.6; h.material.opacity = Math.max(0, h.userData.life); if (h.userData.life <= 0) { T.scene.remove(h); return false; } return true; });
    T.anims.forEach(f => f(t, dt));
    camUpdate(dt);
    occlusion();
  }
  /* Buildings between the camera and the player turn see-through, so she never disappears behind a house. */
  const ghostMats = new Map();
  function ghostOf(m) {
    let g = ghostMats.get(m);
    if (!g) { g = m.clone(); g.transparent = true; g.opacity = 0.28; g.depthWrite = false; ghostMats.set(m, g); }
    return g;
  }
  function setGhost(B, on) {
    if (B.ghost === on) return; B.ghost = on;
    B.g.traverse(o => {
      if (!o.isMesh) return;
      if (on) { o.userData.mat0 = o.material; o.material = ghostOf(o.material); o.castShadow = false; }
      else if (o.userData.mat0) { o.material = o.userData.mat0; o.castShadow = true; }
    });
  }
  function occlusion() {
    const c = T.camera.position, p = T.player.position;
    const sx = p.x - c.x, sz = p.z - c.z, L2 = sx * sx + sz * sz || 1;
    for (const B of T.buildings) {
      const bx = B.g.position.x - c.x, bz = B.g.position.z - c.z;
      const k = U.clamp((bx * sx + bz * sz) / L2, 0, 1);
      const d = Math.hypot(bx - sx * k, bz - sz * k);
      setGhost(B, k < 0.97 && d < B.rad);
    }
  }
  /* The camera orbits the player: yaw = turn around her, zoom = closer / farther. */
  function camUpdate(dt, snap) {
    const portrait = innerWidth / innerHeight < 0.8;
    const h = (portrait ? 21 : 15.5) * T.zoom, dist = (portrait ? 21 : 16.5) * T.zoom, look = portrait ? 2 : 4;
    const c = Math.cos(T.yaw), sn = Math.sin(T.yaw);
    const P = T.player.position, tgt = new V3(P.x + sn * dist, h, P.z + c * dist);
    if (snap) T.camera.position.copy(tgt); else T.camera.position.lerp(tgt, 1 - Math.exp(-dt * 7));
    T.camera.lookAt(P.x - sn * look, 1 + P.y * 0.3, P.z - c * look);
  }
  function rotate(d) { let y = T.yaw + d; while (y > Math.PI) y -= Math.PI * 2; while (y < -Math.PI) y += Math.PI * 2; T.yaw = y; }
  function zoomBy(f) { T.zoom = U.clamp(T.zoom * f, 0.45, 1.45); }
  function resetView() { T.yaw = 0; T.zoom = 1; saveCam(); }
  function saveCam() { const st = BB.S().settings; st.cam = { yaw: +T.yaw.toFixed(3), zoom: +T.zoom.toFixed(3) }; BB.store.save(); }
  function emote(id) {
    if (!id) return; T.emote = id; T.emoteT = 0;
    if (BB.net) BB.net.event('emote', id);
    if (['em_dance', 'em_spin', 'em_cheer', 'em_clap'].includes(id) && T.npcs.some(n => n.g.position.distanceTo(T.player.position) < 6)) party();
    if (id === 'em_hearts') for (let i = 0; i < 6; i++) { const h = K.labelSprite([{ t: '💖', s: 1 }], { bg: 'rgba(0,0,0,0)', scale: 0.8 }); h.material.transparent = true; h.position.copy(T.player.position).add(new V3(U.rand(-1, 1), 3 + i * 0.3, U.rand(-1, 1))); h.userData.life = 1.6 + i * 0.1; T.scene.add(h); T.hearts.push(h); }
    BB.sfx.pop();
  }
  function jump() { if (T.grounded && !BB.ui.blocking()) { T.vy = 9; T.grounded = false; BB.sfx.jump(); if (BB.net) BB.net.event('jump'); } }

  /* ---------- taps ---------- */
  function tap(cx, cy) {
    const ndc = new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, T.camera);
    const hits = ray.intersectObjects([T.npcGroup, T.bGroup].concat(BB.adv && BB.adv._A.gGroup ? [BB.adv._A.gGroup] : [], BB.friends && BB.friends.group ? [BB.friends.group] : [], BB.xmas && BB.xmas.group ? [BB.xmas.group] : [], BB.hanuka && BB.hanuka.group ? [BB.hanuka.group] : []), true);
    for (const h of hits) {
      let o = h.object;
      if (o.userData.bid) { const Bg = T.buildings.find(x => x.b.id === o.userData.bid); if (Bg && Bg.ghost) continue; }   // see-through buildings let taps pass
      if (o.userData.friend) { BB.friends.card(o.userData.friend); return; }
      if (o.userData.xmas && BB.xmas) { BB.xmas.tapped(o.userData.xmas); return; }
      if (o.userData.hanuka && BB.hanuka) { BB.hanuka.tapped(o.userData.hanuka); return; }
      if (o.userData.npc != null) { talk(o.userData.npc); return; }
      if (o.userData.adv && BB.adv) { BB.adv.walkToGiver(o.userData.adv); BB.sfx.click(); return; }
      if (o.userData.bid === 'clock') clockTap();
      if (o.userData.bid) { const B = T.buildings.find(x => x.b.id === o.userData.bid); if (B) { walkTo(B.door.x, B.door.z, B); marker(B.door.x, B.door.z); BB.sfx.click(); return; } }
    }
    const p = new V3(); if (ray.ray.intersectPlane(ground, p)) { walkTo(p.x, p.z, null); marker(p.x, p.z); }
  }
  let mkMesh = null;
  function marker(x, z) {
    if (!mkMesh) { mkMesh = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); mkMesh.rotation.x = -Math.PI / 2; T.scene.add(mkMesh); T.anims.push((t, dt) => { if (mkMesh.material.opacity > 0) { mkMesh.material.opacity -= dt * 1.2; mkMesh.scale.addScalar(dt * 0.8); } }); }
    mkMesh.position.set(x, 0.06, z); mkMesh.material.opacity = 1; mkMesh.scale.setScalar(1);
  }

  /* ---------- world load ---------- */
  function load(world) {
    init();
    T.world = world; T.buildings = []; T.colliders = []; T.anims = []; T.npcs = []; T.letters = []; T.near = null; T.hearts = [];
    T.stars = null; T.night = 0; T.nightK = 0; T.party = 0; T.duck = null;
    T.bGroup = new THREE.Group(); T.scene.add(T.bGroup); T.npcGroup = new THREE.Group(); T.scene.add(T.npcGroup);
    env(world.theme);
    T.R = world.ringRadius || 24;
    world.buildings.forEach((b, i) => T.buildings.push(makeBuilding(b, i, world.buildings.length)));
    nature(); if (BB.xmas) { try { BB.xmas.spawn(); } catch (e) { console.error('xmas', e); } }
    if (BB.hanuka) { try { BB.hanuka.spawn(); } catch (e) { console.error('hanukkah', e); } } makeNPCs(); spawnDuck();
    const cam = BB.S().settings.cam; if (cam) { T.yaw = cam.yaw || 0; T.zoom = cam.zoom || 1; }
    T.player.position.set(0, 0, 6); T.player.rotation.y = Math.PI;
    setAvatar(BB.S().outfit);
    camUpdate(0, true);
    spawnHunt(); refreshMarkers();
    if (BB.quest) BB.quest.spawn();
    if (BB.adv) { BB.adv.spawnGivers(); BB.adv.spawn(); }
  }
  function refreshMarkers() {
    const st = BB.app.missionState();
    T.buildings.forEach(B => { const s = st[B.b.id]; B.mk.visible = s === 'todo'; B.ok.visible = s === 'done'; });
  }
  /* A free spot next to a building door (side -1 / +1) or by the fountain, for quest people and things. */
  function placePos(at, side) {
    let x, z;
    if (at === 'fountain') { const a = side > 0 ? 0.95 : -0.95; x = Math.sin(a) * 4.6; z = Math.cos(a) * 4.6; }
    else {
      const B = T.buildings.find(b => b.b.id === at); if (!B) return { x: 0, z: 5 };
      const rl = Math.hypot(B.door.x, B.door.z), rx = B.door.x / rl, rz = B.door.z / rl;
      x = B.door.x - rz * side * 3.3 - rx * 0.6; z = B.door.z + rx * side * 3.3 - rz * 0.6;
    }
    const q = { x, z }; for (let k = 0; k < 4; k++) collide(q, 0.8);
    return q;
  }
  function resize(w, h) { if (T.camera) { T.camera.aspect = w / h; T.camera.fov = w / h < 0.8 ? 55 : 50; T.camera.updateProjectionMatrix(); } }
  function placeAtDoor(bid) { const B = T.buildings.find(x => x.b.id === bid); if (!B) return; const dir = B.door.clone().normalize(); T.player.position.set(B.door.x - dir.x * 1.6, 0, B.door.z - dir.z * 1.6); T.player.rotation.y = Math.atan2(-dir.x, -dir.z); camUpdate(0, true); }

  return {
    T, load, update, resize, setAvatar, freeSpot, refreshMarkers, spawnHunt, tap, emote, jump, walkTo, placeAtDoor, placePos, randomOutfit, rotate, zoomBy, resetView, saveCam, refreshChatMarks,
    get scene() { return T.scene; }, get camera() { return T.camera; }
  };
})();
