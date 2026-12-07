'use strict';
/* The player's 3D character (big head, chunky toy body) and pets. Faces +z, feet at y=0. */
BB.avatar = (function () {
  const K = BB.kit, G = K.G, U = BB.util;
  const DS = { side: 'double' };
  const LONG = ['b_jeans', 'b_joggers', 'b_cargo', 'b_leggings', 'b_wide'];
  const SLEEVE = { t_tee: 'short', t_tank: 'none', t_hoodie: 'long', t_jersey: 'short', t_varsity: 'long', t_denim: 'long', t_sweater: 'long', t_coat: 'long', t_dress: 'short', t_xsweater: 'long', t_santa: 'long', t_hsweater: 'long' };
  const COATS = ['t_coat', 't_santa'];
  const glow = (c, e) => K.mat(c, { emissive: e || c });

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
      case 'hd_santa': case 'hd_elf': {
        const elf = o.head === 'hd_elf', hm = elf ? m : K.mat('#e8323f'), trim = elf ? K.mat(U.shade(c, -0.25)) : w;
        const brim = K.mesh(G.torus(0.6, 0.11, 10, 30), trim, 0, 0.28, 0); brim.rotation.x = Math.PI / 2; head.add(brim);
        head.add(K.mesh(new THREE.SphereGeometry(0.62, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hm, 0, 0.05, 0));
        const h = elf ? 1.15 : 0.95, pv = new THREE.Group(); pv.position.set(0, 0.42, 0); pv.rotation.set(-0.35, 0, elf ? -0.75 : -0.55); head.add(pv);
        pv.add(K.mesh(G.cone(elf ? 0.42 : 0.5, h, 20), hm, 0, h / 2, 0));
        pv.add(K.mesh(G.sphere(elf ? 0.1 : 0.15, 12, 10), elf ? K.mat('#ffcc33', { emissive: '#7a5200' }) : w, 0, h, 0));
        break;
      }
      case 'hd_antlers': {
        const br = K.mat('#8a5a3a'), band = K.mat('#e8323f');
        head.add(K.mesh(G.torus(0.62, 0.04, 8, 28, Math.PI), band, 0, 0.06, 0));
        [1, -1].forEach(sd => {
          const a = new THREE.Group(); a.position.set(sd * 0.36, 0.5, 0); a.rotation.z = -sd * 0.45; head.add(a);
          a.add(K.mesh(G.cyl(0.04, 0.055, 0.6, 8), br, 0, 0.3, 0));
          [[0.18, 0.5], [0.36, -0.55], [0.5, 0.6]].forEach(t => { const tn = K.mesh(G.cyl(0.03, 0.04, 0.26, 8), br, sd * 0.07 * Math.sign(t[1]), t[0] + 0.08, 0); tn.rotation.z = -sd * t[1] * 1.6; a.add(tn); });
          const ear = K.mesh(G.sphere(0.12, 10, 8), K.mat('#a0673f'), sd * 0.6, 0.28, -0.05); ear.scale.set(0.5, 1, 0.35); ear.rotation.z = sd * 0.8; head.add(ear);
        });
        break;
      }
      case 'hd_menorah': {
        const gold = K.mat('#ffcc33', { emissive: '#7a5200' });
        const band = K.mesh(G.torus(0.6, 0.06, 8, 30), gold, 0, 0.3, 0); band.rotation.x = Math.PI / 2; head.add(band);
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.2, x = Math.sin(a) * 0.58, z = Math.cos(a) * 0.58, mid = i === 4, h = mid ? 0.3 : 0.2;
          head.add(K.mesh(G.cyl(0.035, 0.035, h, 8), K.mat(mid ? '#ffffff' : '#4d7dff'), x, 0.38 + h / 2, z));
          const fl = K.mesh(G.cone(0.035, 0.09, 8), K.mat('#ffb020', { emissive: '#ff7a00' }), x, 0.43 + h, z); head.add(fl);
        }
        break;
      }
      case 'hd_earmuffs': {
        head.add(K.mesh(G.torus(0.64, 0.04, 8, 28, Math.PI), K.mat(U.shade(c, -0.25)), 0, 0.02, 0));
        [1, -1].forEach(sd => { const f = K.mesh(G.sphere(0.2, 14, 12), m, sd * 0.62, 0, 0); f.scale.set(0.6, 1, 1); head.add(f); });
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
      case 'fc_rudolph': head.add(K.mesh(G.sphere(0.095, 14, 12), glow('#ff2a3a', '#b3001a'), 0, -0.06, 0.56)); break;
      case 'fc_snow': { const sg = K.extrude(K.starShape(0.07, 0.022, 6), 0.01); [[0.36, 0.06, 0.43], [0.31, -0.08, 0.47], [-0.36, 0.05, 0.43]].forEach(q => { const f = K.mesh(sg, glow('#e8f7ff', '#5aa8d8'), q[0], q[1], q[2]); f.lookAt(q[0] * 3, q[1] * 3, q[2] * 3); head.add(f); }); break; }
      case 'fc_stars': { const sg = K.extrude(K.starShape(0.06, 0.028), 0.01); [[0.36, 0.08, 0.43], [0.3, -0.06, 0.48], [-0.36, 0.06, 0.43]].forEach(p => { const s = K.mesh(sg, K.mat('#ffd43b', { emissive: '#664400' }), p[0], p[1], p[2]); s.lookAt(p[0] * 3, p[1] * 3, p[2] * 3); head.add(s); }); break; }
      default: break;
    }
  }

  function magenGeo(r, depth) {   // Star of David: two triangles
    const tri = (rot) => { const sh = new THREE.Shape(); for (let i = 0; i < 3; i++) { const a = rot + i / 3 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath(); return sh; };
    const w = r * 0.22, inner = (rot) => { const sh = new THREE.Shape(); for (let i = 0; i < 3; i++) { const a = rot + i / 3 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * (r - w * 1.7), y = Math.sin(a) * (r - w * 1.7); if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath(); return sh; };
    const a = tri(0), b = tri(Math.PI); a.holes.push(inner(0)); b.holes.push(inner(Math.PI));
    return [K.extrude(a, depth), K.extrude(b, depth)];
  }
  function addMagen(parent, r, mat, x, y, z) { magenGeo(r, 0.02).forEach(gm => parent.add(K.mesh(gm, mat, x, y, z))); }
  function dreidel(c, gold) {
    const g = new THREE.Group(), m = gold ? K.mat('#ffcc33', { emissive: '#7a5200' }) : K.mat(c);
    g.add(K.mesh(G.box(0.2, 0.2, 0.2), m, 0, 0.1, 0));
    const tip = K.mesh(G.cone(0.14, 0.16, 4), m, 0, -0.08, 0); tip.rotation.set(Math.PI, Math.PI / 4, 0); g.add(tip);
    g.add(K.mesh(G.cyl(0.025, 0.025, 0.14, 8), m, 0, 0.27, 0));
    g.add(K.mesh(G.box(0.08, 0.08, 0.01), K.mat('#ffffff'), 0, 0.1, 0.105));
    return g;
  }

  function addNeck(body, o) {
    const c = o.neckColor || '#ff4d5e';
    switch (o.neck) {
      case 'nk_scarf': case 'nk_xscarf': {
        const m = o.neck === 'nk_xscarf' ? K.clothMat('#ffffff', 'p_candy', c) : K.mat(c);
        const r = K.mesh(G.torus(0.2, 0.085, 10, 22), m, 0, 1.68, 0.01); r.rotation.x = Math.PI / 2 - 0.12; body.add(r);
        const t1 = K.mesh(G.box(0.16, 0.46, 0.07), m, 0.13, 1.42, 0.27); t1.rotation.z = 0.08; t1.rotation.x = -0.12; body.add(t1);
        const t2 = K.mesh(G.box(0.15, 0.34, 0.07), m, 0.0, 1.47, 0.3); t2.rotation.z = -0.18; t2.rotation.x = -0.12; body.add(t2);
        break;
      }
      case 'nk_lights': {
        const r = K.mesh(G.torus(0.24, 0.018, 6, 24), K.mat('#2e7d32'), 0, 1.62, 0.02); r.rotation.x = Math.PI / 2 - 0.35; body.add(r);
        const cs = ['#ff4d5e', '#ffd43b', '#38b6ff', '#2fc766', '#ff5fa2'];
        for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.1 + i / 8 * Math.PI * 1.2; body.add(K.mesh(G.sphere(0.04, 8, 6), glow(cs[i % cs.length]), Math.cos(a) * 0.25, 1.6 - Math.sin(a) * 0.08, Math.sin(a) * 0.25 + 0.03)); }
        break;
      }
      case 'nk_magen': {
        const r = K.mesh(G.torus(0.2, 0.015, 6, 22), K.mat('#ffcc33'), 0, 1.66, 0.01); r.rotation.x = Math.PI / 2 - 0.3; body.add(r);
        addMagen(body, 0.09, K.mat('#ffcc33', { emissive: '#7a5200' }), 0, 1.5, 0.27);
        break;
      }
      case 'nk_bell': {
        const r = K.mesh(G.torus(0.19, 0.03, 6, 22), K.mat(c), 0, 1.66, 0.01); r.rotation.x = Math.PI / 2 - 0.2; body.add(r);
        body.add(K.mesh(G.sphere(0.09, 14, 12), K.mat('#ffcc33', { emissive: '#7a5200' }), 0, 1.55, 0.24));
        body.add(K.mesh(G.box(0.1, 0.02, 0.02), K.mat('#5a3a22'), 0, 1.53, 0.33));
        break;
      }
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
      case 'bk_sack': {
        const sk = K.mesh(G.sphere(0.42, 16, 12), K.mat('#c0392b'), 0, -0.02, -0.22); sk.scale.set(1, 1.15, 0.8); g.add(sk);
        g.add(K.mesh(G.cyl(0.1, 0.16, 0.14, 12), K.mat('#c0392b'), 0, 0.46, -0.22));
        g.add(K.mesh(G.torus(0.1, 0.03, 6, 14), K.mat('#ffcc33'), 0, 0.45, -0.22)).rotation.x = Math.PI / 2;
        [['#2fc766', -0.1], ['#38b6ff', 0.09]].forEach(b => { const bx = K.mesh(G.box(0.15, 0.15, 0.15), K.mat(b[0]), b[1], 0.5, -0.34); bx.rotation.y = b[1] * 4; g.add(bx); });
        [1, -1].forEach(sd => body.add(K.mesh(G.box(0.07, 0.5, 0.05), K.mat('#8a5a3a'), sd * 0.19, 1.38, 0.27)));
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
      case 'hn_candy': {
        const cm = K.clothMat('#ffffff', 'p_candy', '#e8323f');
        g.add(K.mesh(G.cyl(0.035, 0.035, 0.5, 10), cm, 0, 0.12, 0));
        const hk = K.mesh(G.torus(0.09, 0.035, 8, 14, Math.PI), cm, -0.09, 0.37, 0); g.add(hk);
        break;
      }
      case 'hn_cocoa': {
        g.add(K.mesh(G.cyl(0.1, 0.09, 0.22, 16), K.mat('#e8323f'), 0, 0.06, 0));
        g.add(K.mesh(G.cyl(0.09, 0.09, 0.02, 16), K.mat('#6b3a1f'), 0, 0.17, 0));
        const hd = K.mesh(G.torus(0.06, 0.018, 6, 12), K.mat('#e8323f'), 0.11, 0.06, 0); hd.rotation.y = Math.PI / 2; g.add(hd);
        [[0.03, 0.02], [-0.03, -0.02], [0.0, 0.04]].forEach(q => g.add(K.mesh(G.box(0.04, 0.04, 0.04), K.mat('#ffffff'), q[0], 0.19, q[1])));
        break;
      }
      case 'hn_gift': {
        g.add(K.mesh(G.box(0.28, 0.24, 0.24), K.mat('#2fc766'), 0, 0.1, 0.05));
        g.add(K.mesh(G.box(0.29, 0.25, 0.05), K.mat('#ffd43b'), 0, 0.1, 0.05)); g.add(K.mesh(G.box(0.05, 0.25, 0.25), K.mat('#ffd43b'), 0, 0.1, 0.05));
        [1, -1].forEach(sd => { const b = K.mesh(G.torus(0.05, 0.018, 6, 12), K.mat('#ffd43b'), sd * 0.05, 0.25, 0.05); b.rotation.y = Math.PI / 2; b.rotation.z = sd * 0.6; g.add(b); });
        break;
      }
      case 'hn_cookie': {
        const cb = K.mat('#c4813d'), ic = K.mat('#ffffff');
        const ck = new THREE.Group(); ck.position.set(0, 0.12, 0.04); ck.scale.z = 0.35; g.add(ck);
        ck.add(K.mesh(G.sphere(0.08, 12, 10), cb, 0, 0.12, 0)); const bd = K.mesh(G.sphere(0.1, 12, 10), cb, 0, -0.02, 0); bd.scale.y = 1.2; ck.add(bd);
        [1, -1].forEach(sd => { const ar = K.mesh(G.cap(0.035, 0.08), cb, sd * 0.11, 0.02, 0); ar.rotation.z = sd * 1.1; ck.add(ar); const lg = K.mesh(G.cap(0.04, 0.08), cb, sd * 0.06, -0.15, 0); lg.rotation.z = sd * 0.35; ck.add(lg); });
        [0.03, -0.04].forEach(y => ck.add(K.mesh(G.sphere(0.015, 6, 6), ic, 0, y, 0.1)));
        break;
      }
      case 'hn_dreidel': case 'hn_golddreidel': {
        const d = dreidel('#38b6ff', o.hand === 'hn_golddreidel'); d.position.set(0, 0.12, 0.02); g.add(d);
        if (o.hand === 'hn_golddreidel') P.spin = d;
        break;
      }
      case 'hn_donut': {
        const dn = K.mesh(G.sphere(0.13, 14, 10), K.mat('#d99a4e'), 0, 0.1, 0.02); dn.scale.y = 0.7; g.add(dn);
        const pw = K.mesh(new THREE.SphereGeometry(0.132, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.32), K.mat('#ffffff'), 0, 0.1, 0.02); pw.scale.y = 0.7; g.add(pw);
        g.add(K.mesh(G.sphere(0.035, 8, 6), K.mat('#d6243a'), 0, 0.19, 0.02));
        break;
      }
      case 'hn_candle': {
        g.add(K.mesh(G.cyl(0.035, 0.035, 0.3, 10), K.mat('#4d7dff'), 0, 0.12, 0));
        g.add(K.mesh(G.cone(0.04, 0.1, 8), K.mat('#ffb020', { emissive: '#ff7a00' }), 0, 0.33, 0));
        break;
      }
      case 'hn_jug': {
        const jm = K.mat('#c9824a');
        const b = K.mesh(G.sphere(0.12, 14, 10), jm, 0, 0.08, 0.02); b.scale.y = 1.15; g.add(b);
        g.add(K.mesh(G.cyl(0.045, 0.06, 0.12, 10), jm, 0, 0.24, 0.02));
        const hd = K.mesh(G.torus(0.05, 0.015, 6, 12), jm, 0.09, 0.18, 0.02); g.add(hd);
        g.add(K.mesh(G.cone(0.03, 0.07, 8), K.mat('#ffb020', { emissive: '#ff7a00' }), 0, 0.33, 0.02));
        break;
      }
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
    g.add(K.mesh(G.box(0.3, soleH, 0.46), t === 's_boots' || t === 's_snowboots' ? K.mat('#3a2a22') : w, 0, -0.09 - (soleH - 0.05) / 2, 0.06));
    if (t === 's_hightops' || t === 's_skates') { g.add(K.mesh(G.cyl(0.15, 0.16, 0.24, 14), m, 0, 0.14, 0)); g.add(K.mesh(G.sphere(0.08, 10, 8), w, 0, 0.02, 0.25)); }
    if (t === 's_boots' || t === 's_snowboots') g.add(K.mesh(G.cyl(0.16, 0.17, 0.38, 14), m, 0, 0.2, 0));
    if (t === 's_snowboots') { const cf = K.mesh(G.torus(0.165, 0.06, 8, 16), w, 0, 0.38, 0); cf.rotation.x = Math.PI / 2; g.add(cf); }
    if (t === 's_elf') {
      const toe = K.mesh(G.cone(0.1, 0.32, 12), m, 0, 0.06, 0.34); toe.rotation.x = Math.PI / 2 - 0.7; g.add(toe);
      g.add(K.mesh(G.sphere(0.05, 8, 6), K.mat('#ffcc33', { emissive: '#7a5200' }), 0, 0.17, 0.44));
    }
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

    const torso = K.mesh(G.cap(0.33, 0.34), topMat, 0, 1.2, 0); torso.scale.set(COATS.includes(o.top) ? 1.12 : 1, 1, 0.82); body.add(torso);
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
    if (o.top === 't_xsweater') {
      const c = K.mesh(G.torus(0.14, 0.04, 6, 18), K.mat('#ffffff'), 0, 1.68, 0); c.rotation.x = Math.PI / 2; body.add(c);
      const tr = K.mesh(G.cone(0.15, 0.3, 3), K.mat('#2fc766'), 0, 1.28, 0.27); tr.scale.z = 0.25; body.add(tr);
      body.add(K.mesh(K.extrude(K.starShape(0.05, 0.022), 0.02), glow('#ffd43b', '#aa8800'), 0, 1.45, 0.27));
      [[-0.06, 1.24], [0.05, 1.3], [0.0, 1.2]].forEach((q, i) => body.add(K.mesh(G.sphere(0.022, 6, 6), glow(['#ff4d5e', '#38b6ff', '#ffd43b'][i]), q[0], q[1], 0.31)));
      const band = K.mesh(G.torus(0.335, 0.035, 6, 24), K.mat('#ffffff'), 0, 1.0, 0); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.82, 1); body.add(band);
    }
    if (o.top === 't_hsweater') {
      const c = K.mesh(G.torus(0.14, 0.04, 6, 18), K.mat('#ffffff'), 0, 1.68, 0); c.rotation.x = Math.PI / 2; body.add(c);
      addMagen(body, 0.13, K.mat('#ffffff'), 0, 1.3, 0.27);
      const band = K.mesh(G.torus(0.335, 0.035, 6, 24), K.mat('#ffffff'), 0, 1.0, 0); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.82, 1); body.add(band);
    }
    if (o.top === 't_santa') {
      const fur = K.mat('#ffffff');
      body.add(K.mesh(G.box(0.13, 0.78, 0.06), fur, 0, 1.25, 0.29));
      const belt = K.mesh(G.torus(0.37, 0.055, 8, 24), K.mat('#2b2220'), 0, 1.02, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1.08, 0.82, 1); body.add(belt);
      body.add(K.mesh(G.box(0.16, 0.13, 0.04), K.mat('#ffcc33', { emissive: '#7a5200' }), 0, 1.02, 0.33));
      const hem = K.mesh(G.torus(0.33, 0.075, 8, 24), fur, 0, 0.86, 0); hem.rotation.x = Math.PI / 2; hem.scale.set(1.1, 0.85, 1); body.add(hem);
      const col = K.mesh(G.torus(0.18, 0.08, 8, 18), fur, 0, 1.68, 0); col.rotation.x = Math.PI / 2; body.add(col);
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
      const r = COATS.includes(o.top) ? 0.125 : 0.1;
      pv.add(K.mesh(G.cap(r, 0.38), sleeve === 'long' ? slMat : skin, 0, -0.3, 0));
      if (o.top === 't_santa' || o.top === 't_xsweater' || o.top === 't_hsweater') { const cf = K.mesh(G.torus(0.12, 0.045, 6, 16), K.mat('#ffffff'), 0, -0.5, 0); cf.rotation.x = Math.PI / 2; pv.add(cf); }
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
    addNeck(body, o);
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
      body.rotation.set(0, 0, 0); body.position.x = 0;
      head.rotation.set(0, 0, Math.sin(t * 1.3) * 0.04 * (1 - sp));
      const blink = (t % 4) < 0.12 ? 0.15 : 1.2; P.eyes.forEach(e => { e.scale.y = blink; });
      if (st.air) { L[0].rotation.x = -0.6; L[1].rotation.x = 0.3; R[0].pv.rotation.z = 1.0; if (!P.holding) R[1].pv.rotation.z = -1.0; }
      if (P.pony) P.pony.rotation.x = P.ponyBase + Math.sin(t * 11) * 0.18 * sp + Math.sin(t * 2) * 0.04;
      if (P.flames) P.flames.forEach(f => { f.scale.y = 0.7 + Math.random() * 0.6; });
      if (P.spin) P.spin.rotation.y = t * 9;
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
          case 'em_hoho': R[0].pv.rotation.set(-0.75, 0, -0.55); R[1].pv.rotation.set(-0.75, 0, 0.55); body.position.y = P.baseY + Math.abs(Math.sin(k * 13)) * 0.06; head.rotation.x = -0.22 + Math.sin(k * 13) * 0.05; body.rotation.z = Math.sin(k * 6.5) * 0.05; break;
          case 'em_shiver': R[0].pv.rotation.set(-1.25, 0, -0.75); R[1].pv.rotation.set(-1.25, 0, 0.75); body.position.x = Math.sin(k * 70) * 0.025; head.rotation.z = Math.sin(k * 55) * 0.04; break;
          case 'em_dreidel': body.rotation.y = k * 14; body.position.y = P.baseY - 0.12 + Math.abs(Math.sin(k * 7)) * 0.08; R[0].pv.rotation.set(0, 0, 1.5); R[1].pv.rotation.set(0, 0, -1.5); L[0].rotation.x = -0.4; L[1].rotation.x = -0.4; break;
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
    const C = { pet_cat: ['#ffb35c', '#fff3e0'], pet_dog: ['#c98a5e', '#fff3e0'], pet_fox: ['#ff7a2e', '#ffffff'], pet_panda: ['#ffffff', '#ffffff'], pet_reindeer: ['#a0673f', '#f3e2c7'] }[type] || ['#ffb35c', '#fff'];
    const m = K.mat(C[0]), m2 = K.mat(C[1]), dark = K.mat('#2b2220');
    const bd = K.mesh(G.sphere(0.32, 16, 12), m, 0, 0.45, 0); bd.scale.set(1, 0.85, 1.3); body.add(bd);
    body.add(K.mesh(G.sphere(0.29, 18, 14), m, 0, 0.78, 0.36));
    const mz = K.mesh(G.sphere(0.12, 12, 10), m2, 0, 0.7, 0.6); mz.scale.set(1.25, 0.8, 0.8); body.add(mz);
    if (type === 'pet_reindeer') {
      body.add(K.mesh(G.sphere(0.07, 10, 8), K.mat('#ff2a3a', { emissive: '#b3001a' }), 0, 0.74, 0.71));
      const br = K.mat('#6b4226');
      [1, -1].forEach(sd => {
        const a = new THREE.Group(); a.position.set(sd * 0.12, 1.0, 0.3); a.rotation.z = -sd * 0.4; body.add(a);
        a.add(K.mesh(G.cyl(0.025, 0.035, 0.34, 6), br, 0, 0.17, 0));
        const t1 = K.mesh(G.cyl(0.02, 0.025, 0.16, 6), br, sd * 0.05, 0.22, 0); t1.rotation.z = -sd * 0.9; a.add(t1);
        const t2 = K.mesh(G.cyl(0.02, 0.025, 0.14, 6), br, -sd * 0.04, 0.3, 0); t2.rotation.z = sd * 0.8; a.add(t2);
      });
    } else body.add(K.mesh(G.sphere(0.04, 8, 6), dark, 0, 0.74, 0.7));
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
