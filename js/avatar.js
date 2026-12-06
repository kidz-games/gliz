'use strict';
/* The player's 3D character (big head, chunky toy body) and pets. Faces +z, feet at y=0. */
BB.avatar = (function () {
  const K = BB.kit, G = K.G, U = BB.util;
  const DS = { side: 'double' };
  const LONG = ['b_jeans', 'b_joggers', 'b_cargo', 'b_leggings', 'b_wide'];
  const SLEEVE = { t_tee: 'short', t_tank: 'none', t_hoodie: 'long', t_jersey: 'short', t_varsity: 'long', t_denim: 'long', t_sweater: 'long', t_coat: 'long', t_dress: 'short' };

  function hairMats(o) {
    const cols = BB.items.hairHex[o.hairColor] || ['#6b4226'];
    let i = 0;
    return function (lower) {
      if (cols.length === 1) return K.mat(cols[0], DS);
      if (o.hairColor === 'hc_ombre') return K.mat(lower ? cols[1] : cols[0], DS);
      return K.mat(cols[(i++) % cols.length], DS);
    };
  }

  function addHair(head, style, hm, P) {
    const cap = th => head.add(K.mesh(new THREE.SphereGeometry(0.6, 28, 16, 0, Math.PI * 2, 0, Math.PI * (th || 0.4)), hm(false)));
    const back = (th, r) => head.add(K.mesh(new THREE.SphereGeometry(r || 0.61, 28, 16, Math.PI, Math.PI, 0, Math.PI * (th || 0.7)), hm(true)));
    const bangs = () => { for (let i = -2; i <= 2; i++) { const b = K.mesh(G.sphere(0.16, 12, 10), hm(false), i * 0.15, 0.25 - Math.abs(i) * 0.02, 0.48 - Math.abs(i) * 0.05); b.scale.set(1.1, 0.7, 0.6); head.add(b); } };
    const tie = (x, y, z, r) => head.add(K.mesh(G.sphere(r || 0.08, 12, 10), K.mat('#ff4f9a'), x, y, z));
    switch (style) {
      case 'h_long': {
        cap(); back(0.78); bangs();
        const p = K.mesh(G.cap(0.4, 0.6), hm(true), 0, -0.62, -0.3); p.scale.set(1.3, 1, 0.45); head.add(p);
        [1, -1].forEach(s => head.add(K.mesh(G.cap(0.12, 0.55), hm(true), s * 0.48, -0.42, 0.12)));
        break;
      }
      case 'h_short': {
        cap(0.42); back(0.6);
        const t = K.mesh(G.sphere(0.22, 14, 10), hm(false), 0.3, 0.33, 0.38); t.scale.set(1.3, 0.6, 0.8); head.add(t);
        break;
      }
      case 'h_highpony': {
        cap(); back(0.68); bangs(); tie(0, 0.55, -0.32, 0.09);
        const pv = new THREE.Group(); pv.position.set(0, 0.55, -0.36); head.add(pv);
        const t = K.mesh(G.cap(0.15, 0.6), hm(true), 0, -0.4, -0.16); t.rotation.x = 0.35; pv.add(t);
        pv.rotation.x = 0.4; P.pony = pv; P.ponyBase = 0.4;
        break;
      }
      case 'h_buns': {
        cap(); back(0.68); bangs();
        [1, -1].forEach(s => { head.add(K.mesh(G.sphere(0.22, 16, 12), hm(false), s * 0.34, 0.5, -0.08)); const r = K.mesh(G.torus(0.16, 0.035, 6, 16), K.mat('#ff4f9a'), s * 0.3, 0.42, -0.07); r.rotation.x = Math.PI / 2; r.rotation.z = s * 0.6; head.add(r); });
        break;
      }
      case 'h_braids': {
        cap(); back(0.72); bangs();
        [1, -1].forEach(s => { for (let i = 0; i < 6; i++) head.add(K.mesh(G.sphere(0.11 - i * 0.007, 10, 8), hm(true), s * 0.42, -0.25 - i * 0.16, -0.04 + i * 0.03)); tie(s * 0.42, -1.18, 0.14, 0.06); });
        break;
      }
      case 'h_bob': {
        cap(); back(0.62, 0.62); bangs();
        const sh = K.mesh(new THREE.CylinderGeometry(0.63, 0.68, 0.5, 28, 1, true, Math.PI * 0.32, Math.PI * 1.36), hm(true), 0, -0.1, 0); head.add(sh);
        break;
      }
      case 'h_curly': {
        back(0.75, 0.6);
        const n = 90;
        for (let i = 0; i < n; i++) {
          const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996;
          const d = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
          const face = d.z > 0.25 && d.y < 0.38;
          if (face) continue;
          if (!(d.y > 0.12 || (d.z < -0.05 && d.y > -0.55))) continue;
          head.add(K.mesh(G.sphere(0.17 + (i % 3) * 0.015, 10, 8), hm(d.y < 0), d.x * 0.6, d.y * 0.6, d.z * 0.6));
        }
        break;
      }
      case 'h_pigtails': {
        cap(); back(0.68); bangs();
        [1, -1].forEach(s => { const t = K.mesh(G.cap(0.13, 0.42), hm(true), s * 0.66, -0.1, -0.12); t.rotation.z = s * 0.9; head.add(t); tie(s * 0.52, 0.05, -0.12, 0.07); });
        break;
      }
      default: { // h_pony
        cap(); back(0.66); bangs(); tie(0, 0.25, -0.58, 0.09);
        const pv = new THREE.Group(); pv.position.set(0, 0.22, -0.6); head.add(pv);
        const t = K.mesh(G.cap(0.15, 0.55), hm(true), 0, -0.38, -0.08); pv.add(t);
        pv.rotation.x = 0.3; P.pony = pv; P.ponyBase = 0.3;
      }
    }
  }

  function addHeadwear(head, o) {
    const c = o.headColor || '#ffd43b', m = K.mat(c), w = K.mat('#ffffff');
    switch (o.head) {
      case 'hd_cap': case 'hd_backcap': {
        const cr = K.mesh(new THREE.SphereGeometry(0.64, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), m, 0, 0.06, 0); cr.scale.y = 0.8; head.add(cr);
        const z = o.head === 'hd_cap' ? 0.62 : -0.62;
        const br = K.mesh(G.cyl(0.42, 0.42, 0.045, 24), m, 0, 0.12, z); br.scale.z = 0.8; head.add(br);
        head.add(K.mesh(G.sphere(0.06, 10, 8), w, 0, 0.58, 0));
        break;
      }
      case 'hd_beanie': {
        const cr = K.mesh(new THREE.SphereGeometry(0.65, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m, 0, 0.02, 0); cr.scale.y = 1.08; head.add(cr);
        const cuff = K.mesh(G.torus(0.62, 0.08, 8, 28), K.mat(U.shade(c, -0.15)), 0, 0.06, 0); cuff.rotation.x = Math.PI / 2; head.add(cuff);
        head.add(K.mesh(G.sphere(0.15, 12, 10), w, 0, 0.74, 0));
        break;
      }
      case 'hd_bucket': {
        head.add(K.mesh(G.cyl(0.5, 0.6, 0.38, 24), m, 0, 0.42, 0));
        const b = K.mesh(G.cyl(0.88, 0.88, 0.035, 28), m, 0, 0.26, 0); b.rotation.x = 0.08; head.add(b);
        break;
      }
      case 'hd_sunhat': {
        head.add(K.mesh(G.cyl(0.48, 0.56, 0.34, 24), m, 0, 0.45, 0));
        head.add(K.mesh(G.cyl(1.1, 1.1, 0.03, 32), m, 0, 0.29, 0));
        head.add(K.mesh(G.cyl(0.575, 0.575, 0.09, 24), K.mat('#ff4f9a'), 0, 0.33, 0));
        break;
      }
      case 'hd_phones': case 'hd_catphones': case 'hd_goldphones': {
        const pm = o.head === 'hd_goldphones' ? K.mat('#ffcc33', { emissive: '#7a5200' }) : m;
        head.add(K.mesh(G.torus(0.66, 0.045, 8, 28, Math.PI), pm, 0, 0.02, 0));
        [1, -1].forEach(s => { const cup = K.mesh(G.cyl(0.19, 0.19, 0.14, 20), pm, s * 0.64, 0, 0); cup.rotation.z = Math.PI / 2; head.add(cup); });
        if (o.head === 'hd_catphones') [1, -1].forEach(s => { const e = K.mesh(G.cone(0.13, 0.22, 4), pm, s * 0.38, 0.6, 0); e.rotation.z = -s * 0.45; head.add(e); const ie = K.mesh(G.cone(0.07, 0.12, 4), K.mat('#ff9fc8'), s * 0.37, 0.6, 0.05); ie.rotation.z = -s * 0.45; head.add(ie); });
        break;
      }
      case 'hd_band': { const b = K.mesh(G.torus(0.6, 0.075, 8, 28), m, 0, 0.2, 0); b.rotation.x = Math.PI / 2 + 0.08; head.add(b); break; }
      case 'hd_bandana': {
        head.add(K.mesh(new THREE.SphereGeometry(0.63, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), K.clothMat(c, 'p_dots', '#ffffff'), 0, 0.02, 0));
        head.add(K.mesh(G.sphere(0.09, 10, 8), m, 0, 0.22, -0.6));
        [1, -1].forEach(s => { const t = K.mesh(G.box(0.1, 0.26, 0.04), m, s * 0.08, 0.06, -0.64); t.rotation.z = s * 0.4; head.add(t); });
        break;
      }
      case 'hd_clips': {
        const sg = K.extrude(K.starShape(0.09, 0.04), 0.03);
        [[0.42, 0.34, 0.3], [0.5, 0.18, 0.24], [0.3, 0.46, 0.3]].forEach(p => { const s = K.mesh(sg, K.mat('#ffd43b'), p[0], p[1], p[2]); s.rotation.y = 0.7; head.add(s); });
        break;
      }
      default: break;
    }
  }

  function addFace(head, o) {
    const bridge = c => head.add(K.mesh(G.box(0.12, 0.03, 0.03), K.mat(c), 0, 0.06, 0.585));
    switch (o.face) {
      case 'fc_sun': [1, -1].forEach(s => { const l = K.mesh(G.cyl(0.14, 0.14, 0.03, 20), K.mat('#1d1d2b'), s * 0.2, 0.03, 0.575); l.rotation.x = Math.PI / 2; head.add(l); }); bridge('#1d1d2b'); break;
      case 'fc_heart': { const hg = K.extrude(K.heartShape(0.13), 0.03); [1, -1].forEach(s => head.add(K.mesh(hg, K.mat('#ff4f9a'), s * 0.2, 0.03, 0.56))); bridge('#ff4f9a'); break; }
      case 'fc_round': [1, -1].forEach(s => head.add(K.mesh(G.torus(0.12, 0.018, 8, 20), K.mat('#e0a92a'), s * 0.2, 0.03, 0.565))); bridge('#e0a92a'); break;
      case 'fc_sport': head.add(K.mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.15, 24, 1, true, -Math.PI * 0.32, Math.PI * 0.64), K.mat('#7b5cff', { side: 'double', emissive: '#2a1a6e' }), 0, 0.04, 0)); break;
      case 'fc_freckles': [[-0.3, -0.06], [-0.25, -0.1], [-0.33, -0.12], [0.3, -0.06], [0.25, -0.1], [0.33, -0.12]].forEach(p => head.add(K.mesh(G.sphere(0.018, 6, 6), K.mat('#a0613a'), p[0], p[1], 0.49))); break;
      case 'fc_stars': { const sg = K.extrude(K.starShape(0.06, 0.028), 0.01); [[0.36, 0.08, 0.43], [0.3, -0.06, 0.48], [-0.36, 0.06, 0.43]].forEach(p => { const s = K.mesh(sg, K.mat('#ffd43b', { emissive: '#664400' }), p[0], p[1], p[2]); s.lookAt(p[0] * 3, p[1] * 3, p[2] * 3); head.add(s); }); break; }
      default: break;
    }
  }

  function addBack(body, o, P) {
    const c = o.backColor || '#7b5cff', m = K.mat(c);
    const g = new THREE.Group(); g.position.set(0, 1.22, -0.33); body.add(g);
    switch (o.back) {
      case 'bk_bag': case 'bk_mini': {
        const k = o.back === 'bk_mini' ? 0.7 : 1;
        g.add(K.mesh(G.box(0.52 * k, 0.58 * k, 0.24), m, 0, 0, -0.12));
        g.add(K.mesh(G.box(0.36 * k, 0.22 * k, 0.08), K.mat(U.shade(c, 0.3)), 0, -0.12 * k, -0.27));
        [1, -1].forEach(s => body.add(K.mesh(G.box(0.07, 0.5, 0.05), K.mat(U.shade(c, -0.2)), s * 0.19, 1.38, 0.27)));
        break;
      }
      case 'bk_skate': {
        const d = K.mesh(G.box(0.32, 1.05, 0.05), K.clothMat(c, 'p_flames', '#ffd43b'), 0, 0, -0.1); d.rotation.z = 0.35; g.add(d);
        [[-0.1, 0.4], [0.1, 0.4], [-0.1, -0.4], [0.1, -0.4]].forEach(p => { const wv = K.mesh(G.cyl(0.05, 0.05, 0.05, 10), K.mat('#ffffff'), p[0] + p[1] * 0.34, p[1] * 0.94, -0.16); wv.rotation.x = Math.PI / 2; g.add(wv); });
        break;
      }
      case 'bk_guitar': {
        const wood = K.mat('#e0884a');
        const a = K.mesh(G.sphere(0.24, 16, 12), wood, 0.12, -0.2, -0.1); a.scale.z = 0.35; g.add(a);
        const b = K.mesh(G.sphere(0.18, 16, 12), wood, 0.02, 0.08, -0.1); b.scale.z = 0.35; g.add(b);
        const n = K.mesh(G.box(0.07, 0.62, 0.04), K.mat('#5a3a22'), -0.12, 0.45, -0.1); n.rotation.z = 0.35; g.add(n);
        const st = K.mesh(G.box(0.05, 0.9, 0.04), m, 0, 0.1, 0.62); st.rotation.z = -0.6; g.add(st);
        break;
      }
      case 'bk_jetpack': {
        const sil = K.mat('#cfd6e6');
        g.add(K.mesh(G.box(0.4, 0.4, 0.12), m, 0, 0, -0.06));
        P.flames = [];
        [1, -1].forEach(s => { g.add(K.mesh(G.cyl(0.13, 0.13, 0.55, 16), sil, s * 0.16, 0, -0.18)); g.add(K.mesh(G.cone(0.13, 0.15, 16), m, s * 0.16, 0.35, -0.18)); const f = K.mesh(G.cone(0.09, 0.3, 12), K.mat('#ff8a3d', { emissive: '#ff5a00' }), s * 0.16, -0.42, -0.18); f.rotation.x = Math.PI; g.add(f); P.flames.push(f); });
        break;
      }
      case 'bk_wings': {
        const wm = K.mat('#7af0ff', { emissive: '#2a8cff', transparent: true, opacity: 0.82, side: 'double' });
        P.wings = [];
        [1, -1].forEach(s => { const pv = new THREE.Group(); pv.position.set(s * 0.1, 0.15, -0.12); g.add(pv); const wg = K.mesh(G.sphere(0.5, 16, 10), wm, s * 0.45, 0.1, 0); wg.scale.set(1, 0.6, 0.06); wg.rotation.z = s * 0.45; pv.add(wg); const w2 = K.mesh(G.sphere(0.32, 14, 8), wm, s * 0.35, -0.35, 0); w2.scale.set(1, 0.6, 0.06); w2.rotation.z = -s * 0.3; pv.add(w2); P.wings.push(pv); });
        break;
      }
      default: break;
    }
  }

  function addHand(hand, o, P) {
    const g = new THREE.Group(); g.position.set(0, -0.05, 0.12); hand.add(g);
    switch (o.hand) {
      case 'hn_phone': { g.add(K.mesh(G.box(0.14, 0.24, 0.03), K.mat('#2d2250'), 0, 0.05, 0)); g.add(K.mesh(G.box(0.11, 0.19, 0.01), K.mat('#7fe0ff', { emissive: '#1f6f99' }), 0, 0.05, 0.02)); break; }
      case 'hn_boba': {
        g.add(K.mesh(G.cyl(0.1, 0.08, 0.26, 16), K.mat('#ffe2c4', { transparent: true, opacity: 0.92 }), 0, 0.08, 0));
        g.add(K.mesh(G.cyl(0.105, 0.105, 0.03, 16), K.mat('#ff9fc8'), 0, 0.22, 0));
        g.add(K.mesh(G.cyl(0.018, 0.018, 0.22, 8), K.mat('#ff4f9a'), 0.03, 0.32, 0));
        [[0.03, -0.02], [-0.04, 0.0], [0.0, 0.04]].forEach(p => g.add(K.mesh(G.sphere(0.03, 8, 6), K.mat('#3b2418'), p[0], -0.02, p[1])));
        break;
      }
      case 'hn_ball': { g.add(K.mesh(G.sphere(0.2, 18, 14), K.mat('#ff8a3d'), 0, 0.05, 0.08)); const l = K.mesh(G.torus(0.2, 0.01, 4, 24), K.mat('#3b2418'), 0, 0.05, 0.08); g.add(l); break; }
      case 'hn_mic': { g.add(K.mesh(G.cyl(0.035, 0.03, 0.24, 10), K.mat('#2d2250'), 0, 0.06, 0)); g.add(K.mesh(G.sphere(0.075, 12, 10), K.mat('#cfd6e6'), 0, 0.2, 0)); break; }
      case 'hn_icecream': { const c = K.mesh(G.cone(0.08, 0.24, 12), K.mat('#e8b06a'), 0, 0.02, 0); c.rotation.x = Math.PI; g.add(c); g.add(K.mesh(G.sphere(0.09, 12, 10), K.mat('#ff9fc8'), 0, 0.18, 0)); g.add(K.mesh(G.sphere(0.075, 12, 10), K.mat('#a8f0d8'), 0, 0.29, 0)); break; }
      case 'hn_umbrella': { g.add(K.mesh(G.cyl(0.018, 0.018, 2.0, 8), K.mat('#2d2250'), 0, 1.0, 0)); g.add(K.mesh(G.cone(0.8, 0.34, 8), K.clothMat('#38b6ff', 'p_stripes', '#ffd43b'), 0, 2.05, 0)); break; }
      case 'hn_juice': { g.add(K.mesh(G.box(0.13, 0.2, 0.09), K.mat('#ffd43b'), 0, 0.06, 0)); g.add(K.mesh(G.box(0.131, 0.07, 0.091), K.mat('#ff8a3d'), 0, 0.06, 0)); g.add(K.mesh(G.cyl(0.012, 0.012, 0.12, 6), K.mat('#ffffff'), 0.03, 0.2, 0)); break; }
      default: break;
    }
  }

  function addShoes(pivot, o) {
    const g = new THREE.Group(); g.position.set(0, -0.72, 0.03); pivot.add(g);
    const m = K.mat(o.shoesColor || '#ffffff'), w = K.mat('#ffffff'), t = o.shoes;
    if (t === 's_socks') {
      g.add(K.mesh(G.cyl(0.14, 0.14, 0.34, 14), w, 0, 0.2, 0));
      g.add(K.mesh(G.cyl(0.145, 0.145, 0.05, 14), m, 0, 0.3, 0));
      g.add(K.mesh(G.cyl(0.145, 0.145, 0.05, 14), m, 0, 0.2, 0));
      const f = K.mesh(G.sphere(0.14, 12, 10), w, 0, 0.0, 0.07); f.scale.set(1, 0.7, 1.35); g.add(f);
      g.add(K.mesh(G.box(0.3, 0.05, 0.42), K.mat(U.shade(o.shoesColor || '#ff5fa2', -0.2)), 0, -0.085, 0.06));
      g.add(K.mesh(G.box(0.31, 0.07, 0.12), m, 0, -0.02, 0.08));
      return;
    }
    const sh = K.mesh(G.sphere(0.16, 14, 10), m, 0, 0, 0.06); sh.scale.set(1, 0.72, 1.45); g.add(sh);
    const soleH = t === 's_chunky' ? 0.13 : 0.05;
    g.add(K.mesh(G.box(0.3, soleH, 0.46), t === 's_boots' ? K.mat('#3a2a22') : w, 0, -0.09 - (soleH - 0.05) / 2, 0.06));
    if (t === 's_hightops' || t === 's_skates') { g.add(K.mesh(G.cyl(0.15, 0.16, 0.24, 14), m, 0, 0.14, 0)); g.add(K.mesh(G.sphere(0.08, 10, 8), w, 0, 0.02, 0.25)); }
    if (t === 's_boots') g.add(K.mesh(G.cyl(0.16, 0.17, 0.38, 14), m, 0, 0.2, 0));
    if (t === 's_skates') {
      g.add(K.mesh(G.box(0.22, 0.03, 0.44), K.mat('#8a8a99'), 0, -0.14, 0.06));
      [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.22], [0.1, 0.22]].forEach(p => { const wh = K.mesh(G.cyl(0.065, 0.065, 0.05, 12), K.mat('#ffd43b'), p[0], -0.2, p[1]); wh.rotation.z = Math.PI / 2; g.add(wh); });
    }
  }

  function build(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const P = { root, body, arms: [], legs: [], baseY: 0, holding: o.hand && o.hand !== 'hn_none' };
    P.baseY = o.shoes === 's_skates' ? 0.14 : o.shoes === 's_chunky' ? 0.06 : 0;
    body.position.y = P.baseY;
    const skin = K.mat(o.skin);
    const dress = o.top === 't_dress';
    const topMat = K.clothMat(o.topColor, o.topPattern, o.topAccent, o.top === 't_jersey' && o.topPattern === 'p_plain' ? 'jersey' : null);
    const botMat = K.clothMat(o.bottomColor, o.bottomPattern, o.bottomAccent);
    const longPants = LONG.includes(o.bottom) && (!dress || o.bottom === 'b_leggings');

    [1, -1].forEach(sx => {
      const pv = new THREE.Group(); pv.position.set(0.16 * sx, 0.8, 0); body.add(pv);
      const leg = K.mesh(G.cap(0.13, 0.42), longPants ? botMat : skin, 0, -0.36, 0); pv.add(leg);
      if (longPants && o.bottom === 'b_wide') pv.add(K.mesh(G.cyl(0.15, 0.22, 0.42, 16), botMat, 0, -0.48, 0));
      if (longPants && o.bottom === 'b_joggers') pv.add(K.mesh(G.cyl(0.14, 0.14, 0.07, 14), K.mat(U.shade(o.bottomColor, -0.25)), 0, -0.64, 0));
      if (longPants && o.bottom === 'b_cargo') pv.add(K.mesh(G.box(0.08, 0.16, 0.15), botMat, 0.12 * sx, -0.32, 0));
      if (!dress && o.bottom === 'b_shorts') pv.add(K.mesh(G.cyl(0.155, 0.165, 0.28, 16), botMat, 0, -0.1, 0));
      addShoes(pv, o);
      P.legs.push(pv);
    });
    body.add(K.mesh(G.cyl(0.3, 0.31, 0.24, 20), dress ? topMat : botMat, 0, 0.84, 0));
    if (!dress && o.bottom === 'b_skirt') body.add(K.mesh(G.cyl(0.31, 0.52, 0.44, 14), K.clothMat(o.bottomColor, o.bottomPattern, o.bottomAccent), 0, 0.7, 0));
    if (dress) body.add(K.mesh(G.cyl(0.33, 0.62, 0.62, 22), topMat, 0, 0.72, 0));

    const torso = K.mesh(G.cap(0.33, 0.34), topMat, 0, 1.2, 0); torso.scale.set(o.top === 't_coat' ? 1.12 : 1, 1, 0.82); body.add(torso);
    body.add(K.mesh(G.cyl(0.12, 0.12, 0.16, 12), skin, 0, 1.72, 0));
    const acc = K.mat(o.topAccent || '#ffffff');
    if (o.top === 't_hoodie') {
      const hood = K.mesh(G.sphere(0.3, 16, 10), topMat, 0, 1.66, -0.2); hood.scale.set(1.15, 0.6, 0.8); body.add(hood);
      body.add(K.mesh(G.box(0.42, 0.17, 0.05), K.mat(U.shade(o.topColor, -0.12)), 0, 1.0, 0.27));
      [1, -1].forEach(s => body.add(K.mesh(G.cyl(0.012, 0.012, 0.22, 6), acc, s * 0.07, 1.47, 0.27)));
    }
    if (o.top === 't_varsity' || o.top === 't_denim') {
      for (let i = 0; i < 4; i++) body.add(K.mesh(G.sphere(0.025, 8, 6), o.top === 't_denim' ? K.mat('#e0a92a') : acc, 0, 1.5 - i * 0.16, 0.275));
      const col = K.mesh(G.torus(0.17, 0.045, 6, 18), o.top === 't_denim' ? topMat : acc, 0, 1.66, 0.02); col.rotation.x = Math.PI / 2; body.add(col);
    }
    if (o.top === 't_sweater') { const c = K.mesh(G.torus(0.14, 0.04, 6, 18), K.mat(U.shade(o.topColor, -0.15)), 0, 1.68, 0); c.rotation.x = Math.PI / 2; body.add(c); }
    if (o.top === 't_coat') {
      [0.98, 1.22, 1.46].forEach(y => { const r = K.mesh(G.torus(0.36, 0.055, 8, 24), topMat, 0, y, 0); r.rotation.x = Math.PI / 2; r.scale.set(1.08, 0.82, 1); body.add(r); });
      const col = K.mesh(G.torus(0.18, 0.07, 8, 18), topMat, 0, 1.68, 0); col.rotation.x = Math.PI / 2; body.add(col);
    }

    const sleeve = SLEEVE[o.top] || 'short';
    const slMat = o.top === 't_varsity' ? acc : topMat;
    [1, -1].forEach(sx => {
      const pv = new THREE.Group(); pv.position.set(0.4 * sx, 1.46, 0); body.add(pv);
      const r = o.top === 't_coat' ? 0.125 : 0.1;
      pv.add(K.mesh(G.cap(r, 0.38), sleeve === 'long' ? slMat : skin, 0, -0.3, 0));
      if (sleeve === 'short') pv.add(K.mesh(G.cap(0.125, 0.1), slMat, 0, -0.06, 0));
      const hand = K.mesh(G.sphere(0.12, 12, 10), skin, 0, -0.62, 0); pv.add(hand);
      pv.rotation.z = 0.12 * sx;
      P.arms.push({ pv, hand });
    });

    const head = new THREE.Group(); head.position.set(0, 2.2, 0); body.add(head); P.head = head;
    head.add(K.mesh(G.sphere(0.56, 28, 20), skin));
    [1, -1].forEach(s => head.add(K.mesh(G.sphere(0.1, 10, 8), skin, s * 0.55, -0.02, 0)));
    const em = K.mat(o.eyes || '#3a2a22'), wm = K.mat('#ffffff');
    P.eyes = [];
    [1, -1].forEach(s => {
      const e = K.mesh(G.sphere(0.085, 14, 12), em, s * 0.2, 0.02, 0.5); e.scale.set(0.9, 1.2, 0.6); head.add(e); P.eyes.push(e);
      head.add(K.mesh(G.sphere(0.028, 8, 6), wm, s * 0.2 + 0.03, 0.07, 0.55));
      const b = K.mesh(G.sphere(0.08, 12, 8), K.mat('#ff8fb0', { transparent: true, opacity: 0.55 }), s * 0.34, -0.12, 0.42); b.scale.set(1, 0.6, 0.4); b.castShadow = false; head.add(b);
    });
    const mouth = K.mesh(G.torus(0.075, 0.018, 6, 16, Math.PI), K.mat('#6b2b3a'), 0, -0.17, 0.52); mouth.rotation.z = Math.PI; head.add(mouth);
    head.add(K.mesh(G.sphere(0.04, 8, 6), K.mat(U.shade(o.skin, -0.08)), 0, -0.06, 0.555));
    addHair(head, o.hair, hairMats(o), P);
    addHeadwear(head, o);
    addFace(head, o);
    addBack(body, o, P);
    addHand(P.arms[1].hand, o, P);
    root.traverse(m => { if (m.isMesh) m.castShadow = true; });

    const A = { t: Math.random() * 10 };
    P.update = function (dt, st) {
      st = st || {};
      A.t += dt; const t = A.t, sp = st.speed || 0;
      const L = P.legs, R = P.arms;
      const sw = Math.sin(t * 11) * 0.75 * sp;
      L[0].rotation.set(sw, 0, 0); L[1].rotation.set(-sw, 0, 0);
      R[0].pv.rotation.set(-sw * 0.8, 0, 0.12); R[1].pv.rotation.set(P.holding ? (o.hand === 'hn_umbrella' ? -0.25 : -0.6) + sw * 0.1 : sw * 0.8, 0, -0.12);
      body.position.y = P.baseY + Math.abs(Math.sin(t * 11)) * 0.07 * sp + (sp < 0.05 ? Math.sin(t * 2.2) * 0.012 : 0);
      body.rotation.set(0, 0, 0);
      head.rotation.set(0, 0, Math.sin(t * 1.3) * 0.04 * (1 - sp));
      const blink = (t % 4) < 0.12 ? 0.15 : 1.2; P.eyes.forEach(e => { e.scale.y = blink; });
      if (st.air) { L[0].rotation.x = -0.6; L[1].rotation.x = 0.3; R[0].pv.rotation.z = 1.0; if (!P.holding) R[1].pv.rotation.z = -1.0; }
      if (P.pony) P.pony.rotation.x = P.ponyBase + Math.sin(t * 11) * 0.18 * sp + Math.sin(t * 2) * 0.04;
      if (P.flames) P.flames.forEach(f => { f.scale.y = 0.7 + Math.random() * 0.6; });
      if (P.wings) P.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.25 + Math.sin(t * 5) * 0.25); });
      if (st.emote) {
        const k = st.emoteT || 0;
        switch (st.emote) {
          case 'em_wave': R[1].pv.rotation.set(0, 0, -2.7 + Math.sin(k * 14) * 0.35); break;
          case 'em_dance': body.rotation.z = Math.sin(k * 8) * 0.15; R[0].pv.rotation.set(0, 0, 2.3 + Math.sin(k * 8) * 0.4); R[1].pv.rotation.set(0, 0, -2.3 + Math.sin(k * 8 + 1) * 0.4); L[0].rotation.x = Math.sin(k * 8) * 0.4; L[1].rotation.x = -Math.sin(k * 8) * 0.4; body.position.y = P.baseY + Math.abs(Math.sin(k * 8)) * 0.14; break;
          case 'em_spin': body.rotation.y = k * 11; R[0].pv.rotation.set(0, 0, 1.4); R[1].pv.rotation.set(0, 0, -1.4); break;
          case 'em_jump': { const p = Math.min(1, k / 1.0); body.position.y = P.baseY + Math.sin(p * Math.PI) * 1.8; body.rotation.y = p * Math.PI * 2; R[0].pv.rotation.set(0, 0, 2.6); R[1].pv.rotation.set(0, 0, -2.6); break; }
          case 'em_clap': { const c = Math.abs(Math.sin(k * 12)); R[0].pv.rotation.set(-1.35, 0, -0.1 - c * 0.35); R[1].pv.rotation.set(-1.35, 0, 0.1 + c * 0.35); break; }
          case 'em_hearts': R[0].pv.rotation.set(-0.3, 0, 2.5); R[1].pv.rotation.set(-0.3, 0, -2.5); head.rotation.z = Math.sin(k * 4) * 0.15; break;
          case 'em_cheer': R[0].pv.rotation.set(0, 0, 2.75); R[1].pv.rotation.set(0, 0, -2.75); body.position.y = P.baseY + Math.abs(Math.sin(k * 9)) * 0.35; break;
          default: break;
        }
      }
    };
    return P;
  }

  /* ---------- pets ---------- */
  function buildPet(type) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const C = { pet_cat: ['#ffb35c', '#fff3e0'], pet_dog: ['#c98a5e', '#fff3e0'], pet_fox: ['#ff7a2e', '#ffffff'], pet_panda: ['#ffffff', '#ffffff'] }[type] || ['#ffb35c', '#fff'];
    const m = K.mat(C[0]), m2 = K.mat(C[1]), dark = K.mat('#2b2220');
    const bd = K.mesh(G.sphere(0.32, 16, 12), m, 0, 0.45, 0); bd.scale.set(1, 0.85, 1.3); body.add(bd);
    body.add(K.mesh(G.sphere(0.29, 18, 14), m, 0, 0.78, 0.36));
    const mz = K.mesh(G.sphere(0.12, 12, 10), m2, 0, 0.7, 0.6); mz.scale.set(1.25, 0.8, 0.8); body.add(mz);
    body.add(K.mesh(G.sphere(0.04, 8, 6), dark, 0, 0.74, 0.7));
    [1, -1].forEach(s => {
      if (type === 'pet_panda') { const p = K.mesh(G.sphere(0.08, 10, 8), dark, s * 0.11, 0.82, 0.55); p.scale.set(1, 1.3, 0.6); body.add(p); }
      body.add(K.mesh(G.sphere(0.042, 10, 8), type === 'pet_panda' ? K.mat('#ffffff') : dark, s * 0.11, 0.83, 0.6));
      if (type === 'pet_dog') { const e = K.mesh(G.cap(0.07, 0.16), K.mat('#8a5a3a'), s * 0.26, 0.76, 0.32); e.rotation.z = s * 0.35; body.add(e); }
      else if (type === 'pet_panda') body.add(K.mesh(G.sphere(0.085, 10, 8), dark, s * 0.18, 1.02, 0.33));
      else { const e = K.mesh(G.cone(0.1, 0.2, 4), m, s * 0.16, 1.05, 0.33); e.rotation.z = -s * 0.2; body.add(e); }
    });
    const legs = [];
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => { const l = K.mesh(G.cyl(0.07, 0.07, 0.26, 10), type === 'pet_panda' ? dark : m, p[0] * 0.17, 0.13, p[1] * 0.2); body.add(l); legs.push(l); });
    let tail;
    if (type === 'pet_fox') { tail = K.mesh(G.cap(0.13, 0.32), m, 0, 0.55, -0.5); tail.rotation.x = -0.9; tail.add(K.mesh(G.sphere(0.12, 10, 8), m2, 0, 0.26, 0)); }
    else if (type === 'pet_panda') tail = K.mesh(G.sphere(0.08, 8, 6), K.mat('#ffffff'), 0, 0.5, -0.42);
    else { tail = K.mesh(G.cap(0.05, type === 'pet_cat' ? 0.4 : 0.2), m, 0, 0.62, -0.45); tail.rotation.x = -0.7; }
    body.add(tail);
    g.scale.setScalar(0.85);
    const A = { t: Math.random() * 5 };
    g.userData.update = function (dt, sp) {
      A.t += dt;
      legs.forEach((l, i) => { l.rotation.x = Math.sin(A.t * 13 + (i % 2) * Math.PI) * 0.6 * sp; });
      body.position.y = Math.abs(Math.sin(A.t * 13)) * 0.08 * sp;
      tail.rotation.z = Math.sin(A.t * 6) * 0.4;
    };
    return g;
  }

  return { build, buildPet };
})();
