'use strict';
/* My house: a room to decorate. Inventory of all furniture (owned + locked), place/move/rotate/store items, paint walls and floor. */
BB.house = (function () {
  const K = BB.kit, G = K.G, U = BB.util, I = BB.items;
  const V3 = THREE.Vector3;
  const WIN = { x0: 1.5, x1: 3.7, y0: 2.1, y1: 4.3 };
  const H = {
    scene: null, camera: null, groups: {}, mode: 'view', sel: null, rec: null, isNew: false, orig: null, player: null, av: null, pet: null,
    target: null, t: 0, ui: null, drag: null, fp: null, walls: {}, floor: null, sheet: null, built: false
  };
  const ray = new THREE.Raycaster();
  const PL = { floor: new THREE.Plane(new V3(0, 1, 0), 0), back: new THREE.Plane(new V3(0, 0, 1), 5), left: new THREE.Plane(new V3(1, 0, 0), 5) };
  const S = () => BB.S();
  const placed = () => S().house.placed;

  /* ---------- textures ---------- */
  const floorCache = {};
  function floorCanvas(type) {
    if (floorCache[type]) return floorCache[type];
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const r = U.rng('floor' + type);
    const carpet = { pink: '#ffc4dd', mint: '#bff0dc', lilac: '#d9cbff', sky: '#c4e6ff' };
    if (type === 'wood' || type === 'wooddark') {
      const base = type === 'wood' ? '#eab98a' : '#9a6240', line = type === 'wood' ? '#cf9a69' : '#74462b';
      for (let k = 0; k < 4; k++) { g.fillStyle = U.shade(base, (r() - 0.5) * 0.12); g.fillRect(0, k * N / 4, N, N / 4); }
      g.fillStyle = line; for (let k = 0; k < 4; k++) { g.fillRect(0, k * N / 4, N, 3); g.fillRect(((k * 97) % 200) + 20, k * N / 4, 3, N / 4); }
      g.globalAlpha = 0.18; for (let k = 0; k < 30; k++) { g.fillRect(r() * N, r() * N, 30 + r() * 60, 1.5); } g.globalAlpha = 1;
    } else if (type === 'tiles') {
      g.fillStyle = '#c9c6dc'; g.fillRect(0, 0, N, N);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : '#ecebf6'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    } else if (type === 'marble') {
      g.fillStyle = '#f7f6fb'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(150,140,180,.35)'; g.lineWidth = 2;
      for (let k = 0; k < 7; k++) { g.beginPath(); let x = r() * N, y = 0; g.moveTo(x, y); while (y < N) { x += (r() - 0.5) * 40; y += 20 + r() * 20; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = '#e2def0'; g.lineWidth = 3; g.strokeRect(0, 0, N, N);
    } else {
      const b = carpet[type] || '#ffc4dd'; g.fillStyle = b; g.fillRect(0, 0, N, N);
      for (let k = 0; k < 900; k++) { g.fillStyle = U.shade(b, (r() - 0.5) * 0.16); g.fillRect(r() * N, r() * N, 2, 2); }
    }
    floorCache[type] = c; return c;
  }
  function floorMat(type) {
    const t = new THREE.CanvasTexture(floorCanvas(type)); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const rep = type === 'tiles' ? 2.5 : type === 'marble' ? 2.5 : type.startsWith('wood') ? 2.5 : 3; t.repeat.set(rep, rep);
    return K.texMat(t);
  }
  function wallMat(spec) {
    if (!spec.pattern || spec.pattern === 'p_plain') return new THREE.MeshToonMaterial({ color: new THREE.Color(spec.color), gradientMap: K.grad });
    const acc = U.lum(spec.color) > 0.55 ? U.shade(spec.color, -0.13) : U.shade(spec.color, 0.22);
    const t = K.patternTex(spec.pattern, spec.color, acc, 1).clone(); t.needsUpdate = true; t.repeat.set(5, 3);
    return K.texMat(t);
  }
  function swapMat(mesh, m) { const old = mesh.material; mesh.material = m; if (old && !old.userData.cached) { if (old.map) old.map.dispose(); old.dispose(); } }

  /* ---------- room ---------- */
  function init() {
    const sc = H.scene = new THREE.Scene();
    sc.background = K.gradientTex('#ffe3f1', '#cfeeff');
    H.camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 200);
    sc.add(new THREE.HemisphereLight('#ffffff', '#e6ccf5', 0.45)); sc.add(new THREE.AmbientLight('#ffffff', 0.14));
    const d = new THREE.DirectionalLight('#fff4e6', 0.6); d.position.set(7, 13, 9); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.near = 1; c.far = 40; d.shadow.bias = -0.0006; sc.add(d);
    // floor
    H.floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), K.mat('#eab98a')); H.floor.rotation.x = -Math.PI / 2; H.floor.receiveShadow = true; sc.add(H.floor);
    const slab = K.mesh(G.box(10.5, 0.6, 10.5), '#f3e6ff', -0.25, -0.32, -0.25); slab.castShadow = false; slab.receiveShadow = true; sc.add(slab);
    // walls
    H.walls.back = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), K.mat('#ffd6e7')); H.walls.back.position.set(0, 3, -5); H.walls.back.receiveShadow = true; sc.add(H.walls.back);
    H.walls.left = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), K.mat('#cdeeff')); H.walls.left.position.set(-5, 3, 0); H.walls.left.rotation.y = Math.PI / 2; H.walls.left.receiveShadow = true; sc.add(H.walls.left);
    const shell = '#ffffff';
    sc.add(K.mesh(G.box(10.5, 6, 0.3), shell, -0.25, 3, -5.16)); sc.add(K.mesh(G.box(0.3, 6, 10.5), shell, -5.16, 3, -0.25));
    sc.add(K.mesh(G.box(10.6, 0.22, 0.42), '#ff7ab8', -0.25, 6.1, -5.12)); sc.add(K.mesh(G.box(0.42, 0.22, 10.6), '#ff7ab8', -5.12, 6.1, -0.25));
    sc.add(K.mesh(G.box(10, 0.26, 0.08), '#ffffff', 0, 0.13, -4.95)); sc.add(K.mesh(G.box(0.08, 0.26, 10), '#ffffff', -4.95, 0.13, 0));
    // window on the back wall
    const w = new THREE.Group(); w.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, -4.98); sc.add(w);
    const ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: K.gradientTex('#7fd0ff', '#d8f3ff') })); w.add(sky);
    const cloud = K.mesh(G.sphere(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.3, 0.4, 0.01); cloud.scale.set(1.6, 0.7, 0.1); w.add(cloud);
    [[0, wh / 2, ww + 0.2, 0.14], [0, -wh / 2, ww + 0.4, 0.2], [0, 0, ww, 0.08]].forEach(a => w.add(K.mesh(G.box(a[2], a[3], 0.16), '#ffffff', a[0], a[1], 0.06)));
    [-ww / 2, ww / 2, 0].forEach(x => w.add(K.mesh(G.box(x ? 0.14 : 0.08, wh, 0.16), '#ffffff', x, 0, 0.06)));
    w.add(K.mesh(G.box(ww + 0.5, 0.12, 0.4), '#ffffff', 0, -wh / 2 - 0.08, 0.2));
    [-1, 1].forEach(s => { const cu = K.mesh(G.box(0.5, wh + 0.5, 0.08), K.clothMat('#ff9ccf', 'p_dots', '#ffffff'), s * (ww / 2 + 0.3), 0.05, 0.12); w.add(cu); });
    const rod = K.mesh(G.cyl(0.04, 0.04, ww + 1.6, 8), '#c98a5e', 0, wh / 2 + 0.3, 0.16); rod.rotation.z = Math.PI / 2; w.add(rod);
    H.fp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#2fc766', transparent: true, opacity: 0.45, depthWrite: false }));
    H.fp.visible = false; H.fp.renderOrder = 2; sc.add(H.fp);
    H.itemsRoot = new THREE.Group(); sc.add(H.itemsRoot);
    H.player = new THREE.Group(); sc.add(H.player);
    H.built = true;
  }
  function applyPaint() {
    const h = S().house;
    swapMat(H.walls.back, wallMat(h.back)); swapMat(H.walls.left, wallMat(h.left)); swapMat(H.floor, floorMat(h.floor || 'wood'));
  }

  /* ---------- items ---------- */
  const def = rec => I.byId[rec.id];
  function fpOf(rec) { const d = def(rec); return (rec.rot || 0) % 2 ? { w: d.d, d: d.w } : { w: d.w, d: d.d }; }
  function position(g, rec) {
    const d = def(rec);
    if (d.place === 'wall') {
      if (rec.wall === 'left') { g.position.set(-5, rec.v, rec.u); g.rotation.y = Math.PI / 2; } else { g.position.set(rec.u, rec.v, -5); g.rotation.y = 0; }
    } else {
      const f = fpOf(rec); g.position.set(-5 + rec.i + f.w / 2, 0, -5 + rec.j + f.d / 2); g.rotation.y = (rec.rot || 0) * Math.PI / 2;
    }
  }
  function addObj(rec) {
    const g = BB.furn.build(rec.id); g.userData.uid = rec.uid; g.traverse(o => { o.userData.uid = rec.uid; });
    position(g, rec); H.itemsRoot.add(g); H.groups[rec.uid] = g; return g;
  }
  function removeObj(uid) { const g = H.groups[uid]; if (!g) return; H.itemsRoot.remove(g); K.disposeTree(g); delete H.groups[uid]; }
  function rebuildItems() {
    Object.keys(H.groups).forEach(removeObj);
    placed().forEach(rec => { if (def(rec)) addObj(rec); });
  }
  function validFloor(rec) {
    const d = def(rec), f = fpOf(rec);
    if (rec.i < 0 || rec.j < 0 || rec.i + f.w > 10 || rec.j + f.d > 10) return false;
    const rug = d.place === 'rug';
    for (const o of placed()) {
      if (o.uid === rec.uid || o.wall) continue; const od = def(o); if (!od || (od.place === 'rug') !== rug) continue;
      const of = fpOf(o); if (rec.i < o.i + of.w && o.i < rec.i + f.w && rec.j < o.j + of.d && o.j < rec.j + f.d) return false;
    }
    return true;
  }
  function validWall(rec) {
    const d = def(rec), hw = d.w / 2, hh = d.d / 2;
    if (rec.u - hw < -4.7 || rec.u + hw > 4.95 || rec.v - hh < 0.45 || rec.v + hh > 5.9) return false;
    if (rec.wall === 'back' && rec.u + hw > WIN.x0 - 0.35 && rec.u - hw < WIN.x1 + 0.35 && rec.v + hh > WIN.y0 - 0.2 && rec.v - hh < WIN.y1 + 0.5) return false;
    for (const o of placed()) {
      if (o.uid === rec.uid || o.wall !== rec.wall) continue; const od = def(o);
      if (Math.abs(o.u - rec.u) < (od.w + d.w) / 2 && Math.abs(o.v - rec.v) < (od.d + d.d) / 2) return false;
    }
    return true;
  }
  const valid = rec => def(rec).place === 'wall' ? validWall(rec) : validFloor(rec);
  function findSpot(rec) {
    if (def(rec).place === 'wall') {
      for (const wall of ['back', 'left']) for (const v of [3.4, 3.9, 2.9, 4.4, 2.4, 1.9]) for (let k = 0; k <= 18; k++) {
        const u = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5 + (wall === 'back' ? -1 : 0);
        Object.assign(rec, { wall, u, v }); if (validWall(rec)) return true;
      }
      Object.assign(rec, { wall: 'back', u: -1, v: 3.4 }); return false;
    }
    const cells = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) cells.push([i, j, Math.hypot(i - 4, j - 4)]);
    cells.sort((a, b) => a[2] - b[2]);
    for (const rot of [0, 1]) for (const c of cells) { Object.assign(rec, { i: c[0], j: c[1], rot }); if (validFloor(rec)) return true; }
    Object.assign(rec, { i: 4, j: 4, rot: 0 }); clampFloor(rec); return false;
  }
  function clampFloor(rec) { const f = fpOf(rec); rec.i = U.clamp(rec.i, 0, 10 - f.w); rec.j = U.clamp(rec.j, 0, 10 - f.d); }

  /* ---------- footprint overlay ---------- */
  function showFp(rec, color) {
    const d = def(rec), m = H.fp;
    if (!rec) { m.visible = false; return; }
    m.visible = true; m.material.color.set(color);
    if (d.place === 'wall') {
      m.scale.set(d.w + 0.2, d.d + 0.2, 1);
      if (rec.wall === 'left') { m.position.set(-4.97, rec.v, rec.u); m.rotation.set(0, Math.PI / 2, 0); } else { m.position.set(rec.u, rec.v, -4.97); m.rotation.set(0, 0, 0); }
    } else {
      const f = fpOf(rec); m.scale.set(f.w, f.d, 1); m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(-5 + rec.i + f.w / 2, d.place === 'rug' ? 0.05 : 0.03, -5 + rec.j + f.d / 2);
    }
  }
  function refreshFp() {
    if (H.mode === 'place' && H.rec) showFp(H.rec, valid(H.rec) ? '#2fc766' : '#ff4d5e');
    else if (H.mode === 'sel' && H.sel) showFp(H.sel, '#ffd43b');
    else H.fp.visible = false;
  }

  /* ---------- modes ---------- */
  function startPlace(id) {
    const d = I.byId[id]; if (!d) return;
    const rec = { uid: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), id };
    if (d.place !== 'wall') rec.rot = 0;
    findSpot(rec);
    H.rec = rec; H.isNew = true; H.orig = null; H.sel = null; H.mode = 'place';
    addObj(rec); refreshFp(); renderUI();
    BB.sfx.pop();
  }
  function startMove(rec) {
    H.rec = rec; H.isNew = false; H.orig = JSON.parse(JSON.stringify(rec)); H.sel = null; H.mode = 'place';
    refreshFp(); renderUI();
  }
  function confirmPlace() {
    const rec = H.rec; if (!rec) return;
    if (!valid(rec)) { BB.sfx.bad(); BB.toast('אין כאן מקום 🙈 גררי למקום אחר', 1800); return; }
    if (H.isNew) { placed().push(rec); delete S().fresh[rec.id]; }
    const g = H.groups[rec.uid]; if (g) position(g, rec);
    BB.store.save(); BB.sfx.coin(); collide(H.player.position);
    H.mode = 'view'; H.rec = null; refreshFp(); renderUI();
  }
  function cancelPlace() {
    const rec = H.rec; if (!rec) return;
    if (H.isNew) removeObj(rec.uid);
    else { Object.assign(rec, H.orig); const g = H.groups[rec.uid]; if (g) position(g, rec); }
    H.mode = 'view'; H.rec = null; refreshFp(); renderUI();
  }
  function rotate(rec) {
    if (def(rec).place === 'wall') return;
    const before = { i: rec.i, j: rec.j, rot: rec.rot };
    rec.rot = ((rec.rot || 0) + 1) % 4; clampFloor(rec);
    if (H.mode === 'sel' && !valid(rec)) { Object.assign(rec, before); BB.sfx.bad(); BB.toast('אין מקום לסובב כאן', 1500); return; }
    const g = H.groups[rec.uid]; if (g) position(g, rec);
    if (H.mode === 'sel') BB.store.save();
    BB.sfx.click(); refreshFp();
  }
  function store(rec) {
    const L = placed(), k = L.indexOf(rec); if (k >= 0) L.splice(k, 1);
    removeObj(rec.uid); BB.store.save(); BB.sfx.pop();
    H.mode = 'view'; H.sel = null; refreshFp(); renderUI();
    BB.toast('📦 ' + U.esc(def(rec).he) + ' חזר לארגז', 1500);
  }
  function select(rec) { H.sel = rec; H.mode = rec ? 'sel' : 'view'; refreshFp(); renderUI(); if (rec) BB.sfx.click(); }

  /* ---------- pointer ---------- */
  function rayFrom(cx, cy) { ray.setFromCamera(new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), H.camera); return ray; }
  function moveGhost(cx, cy) {
    const rec = H.rec; if (!rec) return; const d = def(rec); const r = rayFrom(cx, cy); const p = new V3();
    if (d.place === 'wall') {
      const hits = [];
      if (r.ray.intersectPlane(PL.back, p) && p.x > -5.5 && p.x < 5.5 && p.y > -0.5 && p.y < 7) hits.push({ wall: 'back', u: p.x, v: p.y, dist: p.distanceTo(r.ray.origin) });
      if (r.ray.intersectPlane(PL.left, p) && p.z > -5.5 && p.z < 5.5 && p.y > -0.5 && p.y < 7) hits.push({ wall: 'left', u: p.z, v: p.y, dist: p.distanceTo(r.ray.origin) });
      if (!hits.length) return;
      hits.sort((a, b) => a.dist - b.dist); const h = hits[0];
      const hw = d.w / 2, hh = d.d / 2;
      rec.wall = h.wall; rec.u = U.clamp(Math.round(h.u * 2) / 2, -4.7 + hw, 4.95 - hw); rec.v = U.clamp(Math.round(h.v * 2) / 2, 0.45 + hh, 5.9 - hh);
    } else {
      if (!r.ray.intersectPlane(PL.floor, p)) return;
      const f = fpOf(rec); rec.i = Math.round(p.x + 5 - f.w / 2); rec.j = Math.round(p.z + 5 - f.d / 2); clampFloor(rec);
    }
    const g = H.groups[rec.uid]; if (g) position(g, rec); refreshFp();
  }
  function hitItem(cx, cy) {
    const r = rayFrom(cx, cy); const hits = r.intersectObjects(H.itemsRoot.children, true);
    for (const h of hits) { const uid = h.object.userData.uid; if (uid) { const rec = placed().find(x => x.uid === uid); if (rec) return rec; } }
    return null;
  }
  function pointer(type, cx, cy) {
    if (type === 'down') {
      H.drag = { x: cx, y: cy, moved: false };
      if (H.mode === 'place') moveGhost(cx, cy);
      return;
    }
    if (!H.drag) return;
    if (type === 'move') {
      if (Math.hypot(cx - H.drag.x, cy - H.drag.y) > 8) H.drag.moved = true;
      if (H.mode === 'place') moveGhost(cx, cy);
      return;
    }
    if (type === 'up') {
      const tap = !H.drag.moved; H.drag = null;
      if (!tap || H.mode === 'place' || BB.ui.blocking()) return;
      const rec = H.visit ? null : hitItem(cx, cy);
      if (rec) { select(rec); return; }
      if (H.mode === 'sel') { select(null); return; }
      const p = new V3(); if (rayFrom(cx, cy).ray.intersectPlane(PL.floor, p)) H.target = { x: U.clamp(p.x, -4.4, 4.4), z: U.clamp(p.z, -4.4, 4.4) };
    }
  }

  /* ---------- avatar ---------- */
  function setAvatar(outfit) {
    if (H.av) { H.player.remove(H.av.root); K.disposeTree(H.av.root); }
    H.av = BB.avatar.build(outfit); H.player.add(H.av.root);
    if (H.pet) { H.scene.remove(H.pet); K.disposeTree(H.pet); H.pet = null; }
    if (outfit.pet && outfit.pet !== 'pet_none') { H.pet = BB.avatar.buildPet(outfit.pet); H.pet.position.set(2.4, 0, 3); H.scene.add(H.pet); }
  }
  function collide(p) {
    p.x = U.clamp(p.x, -4.5, 4.6); p.z = U.clamp(p.z, -4.5, 4.6);
    for (const o of placed()) {
      const d = def(o); if (!d || o.wall || d.place === 'rug' || o.id === 'f_disco') continue;
      const f = fpOf(o), x0 = -5 + o.i - 0.35, x1 = -5 + o.i + f.w + 0.35, z0 = -5 + o.j - 0.35, z1 = -5 + o.j + f.d + 0.35;
      if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
        const m = [[p.x - x0, 'x', x0], [x1 - p.x, 'x', x1], [p.z - z0, 'z', z0], [z1 - p.z, 'z', z1]].sort((a, b) => a[0] - b[0])[0];
        p[m[1]] = m[2];
      }
    }
  }

  /* ---------- lifecycle ---------- */
  function open() {
    if (!H.built) init();
    applyPaint(); rebuildItems(); setAvatar(S().outfit);
    H.player.position.set(2.5, 0, 2.5); H.player.rotation.y = 0.4; H.target = null;
    dropHost();
    if (H.visit) {   // visiting a friend: she stands in her house and waves hello
      const av = BB.avatar.build(H.visit.outfit), g = new THREE.Group(); g.add(av.root);
      const tag = K.labelSprite([{ t: H.visit.name, s: 0.75 }], { bg: '#ffffff', border: '#ff5fa2', scale: 0.72 }); tag.position.y = 3.15; g.add(tag);
      g.position.set(-1.2, 0, 1.6); g.rotation.y = 0.75; H.scene.add(g); H.host = { g, av, t: 0 };
    }
    H.mode = 'view'; H.sel = null; H.rec = null; refreshFp();
    fit();
    if (!H.ui) { H.ui = U.el('div'); H.ui.id = 'hview'; H.ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5'; document.body.appendChild(H.ui); }
    H.ui.style.display = ''; renderUI();
  }
  function dropHost() { if (H.host) { H.scene.remove(H.host.g); K.disposeTree(H.host.g); H.host = null; } }
  function close() {
    dropHost();
    if (H.mode === 'place') cancelPlace();
    if (H.sheet) H.sheet.close();
    if (H.ui) H.ui.style.display = 'none';
  }
  function update(dt) {
    H.t += dt; const P = H.player.position; let sp = 0;
    if (H.target) {
      const dx = H.target.x - P.x, dz = H.target.z - P.z, d = Math.hypot(dx, dz);
      if (d < 0.15) H.target = null;
      else {
        const bx = P.x, bz = P.z; P.x += dx / d * Math.min(d, 4.2 * dt); P.z += dz / d * Math.min(d, 4.2 * dt); collide(P);
        if (Math.hypot(P.x - bx, P.z - bz) < 0.002) H.target = null;
        H.player.rotation.y = Math.atan2(dx, dz); sp = 0.7;
      }
    }
    if (H.av) H.av.update(dt, { speed: sp });
    if (H.host) { const h = H.host; h.t += dt; const k = h.t % 5; h.av.update(dt, { emote: k < 2.4 ? 'em_wave' : null, emoteT: k }); }
    if (H.pet) {
      const goal = new V3(P.x + 1.1, 0, P.z + 0.8); goal.x = U.clamp(goal.x, -4.4, 4.5); goal.z = U.clamp(goal.z, -4.4, 4.5);
      const d = H.pet.position.distanceTo(goal); H.pet.position.lerp(goal, 1 - Math.exp(-dt * 3));
      if (d > 0.1) H.pet.rotation.y = Math.atan2(goal.x - H.pet.position.x, goal.z - H.pet.position.z);
      H.pet.userData.update(dt, d > 0.3 ? Math.min(1, d / 2) : 0);
    }
    for (const uid in H.groups) {
      const g = H.groups[uid]; if (g.userData.tick) g.userData.tick(H.t);
      const rec = (H.mode === 'place' && H.rec && H.rec.uid === uid) ? H.rec : (H.mode === 'sel' && H.sel && H.sel.uid === uid) ? H.sel : null;
      if (rec) {
        position(g, rec); const b = Math.abs(Math.sin(H.t * 5));
        if (def(rec).place === 'wall') { if (rec.wall === 'left') g.position.x += 0.06 + b * 0.06; else g.position.z += 0.06 + b * 0.06; }
        else g.position.y = 0.12 + b * 0.12;
        g.userData.lifted = true;
      } else if (g.userData.lifted) { g.userData.lifted = false; const r = placed().find(x => x.uid === uid); if (r) position(g, r); }
    }
  }
  function fit() {
    if (!H.camera) return;
    const a = innerWidth / innerHeight;
    const ins = (BB.app && BB.app.inset) || { bottom: 0 };
    const k = (a < 1 ? U.clamp(1.25 / a, 1.15, 2.45) : (a < 1.3 ? 1.1 : 1)) * (1 + ins.bottom / innerHeight * 1.1);
    const tgt = new V3(-0.4, 1.5, -0.4), off = new V3(9.6, 8.6, 11.2).multiplyScalar(k);
    H.camera.position.copy(tgt).add(off); H.camera.lookAt(tgt);
  }
  function resize(w, h) { if (!H.camera) return; H.camera.aspect = w / h; H.camera.updateProjectionMatrix(); fit(); }

  /* ---------- HUD + sheets ---------- */
  function renderUI() {
    if (!H.ui) return;
    const name = S().name ? U.esc(S().name) : 'שלי';
    let bar = '', hint = '';
    if (H.visit) {
      H.ui.innerHTML = '<div class="htitle">🏠 הבית של ' + U.esc(H.visit.name) + '<div style="font-size:13px;font-weight:500;color:var(--ink2);text-align:center">באת לביקור! 👋 לחצי על הרצפה כדי ללכת</div></div><div class="hbar"><button class="btn w" data-a="visitExit">🚪 חזרה לעיר שלי</button></div>';
      U.$$('[data-a]', H.ui).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); BB.sfx.click(); BB.visit.close(); }));
      return;
    }
    if (H.mode === 'view') {
      bar = '<button class="btn y" data-a="inv">📦 הדברים שלי</button><button class="btn p" data-a="paint">🎨 צבעים</button><button class="btn s" data-a="invite">💌 להזמין</button><button class="btn w" data-a="exit">🚪 לעיר</button>';
      hint = BB.util.isTouch() ? 'לחצי על רהיט כדי להזיז אותו' : 'לחצי על רהיט כדי להזיז אותו · לחצי על הרצפה כדי ללכת';
    } else if (H.mode === 'sel') {
      const wall = def(H.sel).place === 'wall';
      bar = '<button class="btn s" data-a="move">✋ להזיז</button>' + (wall ? '' : '<button class="btn p" data-a="rot">↻ לסובב</button>') +
        '<button class="btn o" data-a="store">📦 לארגז</button><button class="btn g" data-a="done">✔️ סיום</button>';
      hint = U.esc(def(H.sel).he) + ' · <span class="en">' + U.esc(def(H.sel).en) + '</span>';
    } else {
      const wall = def(H.rec).place === 'wall';
      bar = (wall ? '' : '<button class="btn p" data-a="rot">↻ לסובב</button>') + '<button class="btn g" data-a="ok">✅ לשים כאן</button><button class="btn w" data-a="cancel">✖ ביטול</button>';
      hint = wall ? 'גררי את הפריט על הקיר' : 'גררי את הפריט למקום שאת רוצה';
    }
    H.ui.innerHTML = '<div class="htitle">🏠 הבית ' + (S().name ? 'של ' + name : 'שלי') + '<div style="font-size:13px;font-weight:500;color:var(--ink2);text-align:center">' + hint + '</div></div><div class="hbar">' + bar + '</div>';
    U.$$('[data-a]', H.ui).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); BB.sfx.click(); act(b.dataset.a); }));
  }
  function act(a) {
    if (a === 'inv') inventory();
    else if (a === 'paint') paint();
    else if (a === 'exit') BB.app.closeHouse();
    else if (a === 'invite') BB.visit.share();
    else if (a === 'move') startMove(H.sel);
    else if (a === 'rot') rotate(H.mode === 'place' ? H.rec : H.sel);
    else if (a === 'store') store(H.sel);
    else if (a === 'done') select(null);
    else if (a === 'ok') confirmPlace();
    else if (a === 'cancel') cancelPlace();
  }
  function inventory() {
    let grp = 'all';
    const sh = BB.ui.sheet({ title: '📦 הדברים שלי', inset: true, onClose: () => { H.sheet = null; I.furn.forEach(f => { delete S().fresh[f.id]; }); BB.store.save(); if (H.ui) H.ui.style.display = ''; } });
    H.sheet = sh; if (H.ui) H.ui.style.display = 'none';
    sh.tabs.innerHTML = I.furnGroups.filter(g => !['xmas', 'hanukkah'].includes(g[0]) || I.furn.some(f => f.group === g[0] && I.shown(f))).map(g => '<button class="tab' + (g[0] === grp ? ' on' : '') + '" data-g="' + g[0] + '">' + g[1] + ' ' + g[2] + '</button>').join('');
    U.$$('.tab', sh.tabs).forEach(t => t.addEventListener('click', () => { grp = t.dataset.g; U.$$('.tab', sh.tabs).forEach(x => x.classList.toggle('on', x === t)); BB.sfx.click(); draw(); }));
    function draw() {
      const list = I.furn.filter(f => (grp === 'all' || f.group === grp) && I.shown(f));
      const own = list.filter(f => I.owns(f.id)), lock = list.filter(f => !I.owns(f.id));
      const c = I.counts();
      let h = '<div class="row" style="margin:2px 0 10px"><div style="flex:1"><b>יש לי ' + c.furn + ' מתוך ' + c.furnAll + '</b><div class="bar" style="margin-top:4px"><i style="width:' + Math.round(c.furn / c.furnAll * 100) + '%"></i></div></div></div>';
      const item = (f, locked) => {
        const inRoom = placed().some(p => p.id === f.id);
        const p = locked ? BB.shop.price(f) : null;
        return '<button class="it' + (locked ? (p == null ? ' lock' : ' buy') : '') + '" data-id="' + f.id + '"><span class="emo">' + f.icon + '</span><span class="nm">' + U.esc(f.he) + '<i>' + U.esc(f.en) + '</i></span>' +
          (inRoom ? '<span class="placed">בחדר ✓</span>' : (S().fresh[f.id] ? '<span class="new">חדש!</span>' : '')) + (locked ? '<span class="price' + (p != null && BB.coins.get() < p ? ' no' : '') + '">' + (p == null ? '🏆' : '🪙 ' + p) + '</span>' : '') + '</button>';
      };
      h += '<div class="lbl">✨ יש לי (' + own.length + ') · 🪙 ' + BB.coins.get() + '</div><div class="grid">' + (own.map(f => item(f, false)).join('') || '<div class="muted">עוד אין פה כלום — אפשר לקנות במטבעות!</div>') + '</div>';
      if (lock.length) h += '<div class="lbl" style="margin-top:16px">🛍️ אפשר לקנות (' + lock.length + ')</div><div class="grid">' + lock.map(f => item(f, true)).join('') + '</div>';
      sh.sbody.innerHTML = h;
      U.$$('.it', sh.sbody).forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.id, f = I.byId[id];
        if (!I.owns(id)) { if (f.rare) { BB.sfx.bad(); BB.toast(f.how ? '🏆 ' + U.esc(f.how) : '🏆 פרס מיוחד על ימים ברצף!', 2600); return; } BB.shop.confirmBuy(f, () => { sh.close(); startPlace(id); }); return; }
        const rec = placed().find(p => p.id === id);
        sh.close();
        if (rec) select(rec); else startPlace(id);
      }));
    }
    draw();
    sh.sfoot.innerHTML = '<button class="btn w" data-x>סגירה</button>'; U.$('[data-x]', sh.sfoot).addEventListener('click', () => sh.close());
  }
  function paint() {
    let target = 'back';
    const sh = BB.ui.sheet({ title: '🎨 צבעים לחדר', inset: true, onClose: () => { H.sheet = null; BB.store.save(); if (H.ui) H.ui.style.display = ''; } });
    H.sheet = sh; if (H.ui) H.ui.style.display = 'none';
    const T = [['back', 'קיר אחורי'], ['left', 'קיר צד'], ['both', 'שני הקירות'], ['floor', 'רצפה']];
    sh.tabs.innerHTML = T.map(t => '<button class="tab' + (t[0] === target ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('');
    U.$$('.tab', sh.tabs).forEach(t => t.addEventListener('click', () => { target = t.dataset.t; U.$$('.tab', sh.tabs).forEach(x => x.classList.toggle('on', x === t)); BB.sfx.click(); draw(); }));
    function draw() {
      const h = S().house;
      if (target === 'floor') {
        sh.sbody.innerHTML = '<div class="lbl">סוג רצפה</div><div class="grid">' + I.floors.map(f => '<button class="it' + (h.floor === f[0] ? ' on' : '') + '" data-f="' + f[0] + '"><img alt="" src="' + floorCanvas(f[0]).toDataURL() + '" style="width:54px;height:54px;border-radius:12px"><span class="nm">' + f[1] + '</span></button>').join('') + '</div>';
        U.$$('[data-f]', sh.sbody).forEach(b => b.addEventListener('click', () => { h.floor = b.dataset.f; applyPaint(); BB.sfx.pop(); BB.store.save(); draw(); }));
        return;
      }
      const cur = h[target === 'both' ? 'back' : target];
      sh.sbody.innerHTML = '<div class="lbl">צבע לקיר</div><div class="sw">' + I.wallColors.map(c => '<button aria-label="צבע" class="' + (cur.color === c ? 'on' : '') + '" data-c="' + c + '" style="background:' + c + '"></button>').join('') + '</div>' +
        '<div class="lbl">טפט</div><div class="grid">' + I.wallPatterns.map(p => { const it = I.byId[p]; return '<button class="it' + (cur.pattern === p ? ' on' : '') + '" data-p="' + p + '"><span class="emo">' + (p === 'p_plain' ? '⬜' : it.icon) + '</span><span class="nm">' + (p === 'p_plain' ? 'חלק' : U.esc(it.he)) + '</span></button>'; }).join('') + '</div>';
      const set = (k, v) => { (target === 'both' ? ['back', 'left'] : [target]).forEach(w => { h[w][k] = v; }); applyPaint(); BB.sfx.pop(); BB.store.save(); draw(); };
      U.$$('[data-c]', sh.sbody).forEach(b => b.addEventListener('click', () => set('color', b.dataset.c)));
      U.$$('[data-p]', sh.sbody).forEach(b => b.addEventListener('click', () => set('pattern', b.dataset.p)));
    }
    draw();
    sh.sfoot.innerHTML = '<button class="btn g" data-x>✔️ סיום</button>'; U.$('[data-x]', sh.sfoot).addEventListener('click', () => sh.close());
  }

  return {
    H, open, close, update, resize, pointer, setAvatar, startPlace,
    get scene() { return H.scene; }, get camera() { return H.camera; }
  };
})();
