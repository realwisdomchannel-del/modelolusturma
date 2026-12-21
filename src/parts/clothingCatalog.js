import * as THREE from 'three';
import { makeMat, createTaperedLimb, createSculptedTorso } from './geometryHelpers.js';

function addTorsoShell(sockets, mat, scale = 1.07, height = 0.45) {
  const geo = createSculptedTorso(height, scale, 0.72 * scale);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -0.22;
  sockets.topChest.add(mesh);
  return mesh;
}

function addSleeves(sockets, mat, lengthRatio = 0.95) {
  const geo = createTaperedLimb(0.058, 0.052, 0.047, 0.25 * lengthRatio, 12);
  const mL = new THREE.Mesh(geo, mat);
  const mR = new THREE.Mesh(geo, mat);
  sockets.topArmL.add(mL);
  sockets.topArmR.add(mR);
}

export const TOP_CATALOG = [
  {
    id: 'none',
    name: 'Üstsüz',
    icon: '👕',
    tag: 'Temel',
    attach: () => {},
  },
  {
    id: 'hoodie',
    name: 'Kapüşonlu Hoodie',
    icon: '🧥',
    tag: 'Sokak',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.75 });
      const m2 = makeMat(colors.topSecondary, { roughness: 0.65 });
      addTorsoShell(sockets, m1, 1.12, 0.47);
      addSleeves(sockets, m1, 1.0);

      // Front kangaroo pocket
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 0.03), m2);
      pocket.position.set(0, -0.10, 0.128);
      sockets.topChest.add(pocket);

      // Hood resting on back
      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 10, 18, Math.PI * 1.4), m1);
      hood.position.set(0, 0.21, -0.04);
      hood.rotation.x = Math.PI * 0.42;
      hood.rotation.z = -Math.PI * 0.2;
      sockets.topChest.add(hood);

      // Drawstrings
      [-1, 1].forEach((s) => {
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), m2);
        str.position.set(0.032 * s, 0.11, 0.135);
        sockets.topChest.add(str);
      });
    },
  },
  {
    id: 'tshirt',
    name: 'Detaylı Tişört',
    icon: '👕',
    tag: 'Günlük',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.7 });
      const m2 = makeMat(colors.topSecondary, { roughness: 0.6 });
      addTorsoShell(sockets, m1, 1.06, 0.45);
      addSleeves(sockets, m1, 0.48);

      // Collar ring
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.014, 8, 18), m2);
      collar.position.set(0, 0.21, 0.0);
      collar.rotation.x = Math.PI / 2;
      sockets.topChest.add(collar);

      // Chest emblem stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.015), m2);
      stripe.position.set(0, 0.05, 0.128);
      sockets.topChest.add(stripe);
    },
  },
  {
    id: 'leather_jacket',
    name: 'Deri Ceket',
    icon: '🏍️',
    tag: 'Havalı',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.35, metalness: 0.15 });
      const m2 = makeMat(colors.topSecondary, { roughness: 0.65 });
      const metal = makeMat(colors.metal, { roughness: 0.25, metalness: 0.85 });

      // Inner shirt
      addTorsoShell(sockets, m2, 1.04, 0.45);
      // Outer open jacket halves
      [-1, 1].forEach((s) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.25), m1);
        panel.position.set(0.095 * s, 0.0, 0.005);
        sockets.topChest.add(panel);

        // Lapel
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.02), m1);
        lapel.position.set(0.065 * s, 0.13, 0.132);
        lapel.rotation.z = -0.25 * s;
        sockets.topChest.add(lapel);

        // Zipper / stud
        const zip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6), metal);
        zip.position.set(0.032 * s, -0.02, 0.132);
        sockets.topChest.add(zip);
      });
      addSleeves(sockets, m1, 1.0);
    },
  },
  {
    id: 'armor_chest',
    name: 'Şövalye Zırhı',
    icon: '🛡️',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.metal, { roughness: 0.25, metalness: 0.85 });
      const m2 = makeMat(colors.topPrimary, { roughness: 0.6 });
      const gold = makeMat(colors.accent, { roughness: 0.25, metalness: 0.8 });

      addTorsoShell(sockets, m2, 1.05, 0.45);
      addSleeves(sockets, m2, 0.9);

      // Breastplate
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.30, 8), m1);
      plate.scale.set(1.05, 1, 0.78);
      plate.position.set(0, 0.05, 0.01);
      sockets.topChest.add(plate);

      // Center crest
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), gold);
      crest.position.set(0, 0.08, 0.15);
      crest.scale.set(0.8, 1.3, 0.5);
      sockets.topChest.add(crest);

      // Shoulder guards
      [-1, 1].forEach((s) => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), m1);
        pauldron.position.set(0.02 * s, 0.02, 0);
        pauldron.rotation.z = -0.35 * s;
        sockets[s > 0 ? 'topArmL' : 'topArmR'].add(pauldron);
      });
    },
  },
  {
    id: 'kimono_haori',
    name: 'Kimono / Haori',
    icon: '👘',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.6 });
      const m2 = makeMat(colors.topSecondary, { roughness: 0.55 });
      const obi = makeMat(colors.accent, { roughness: 0.5 });

      addTorsoShell(sockets, m1, 1.1, 0.46);
      // Wide kimono sleeves
      [-1, 1].forEach((s) => {
        const slv = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.18), m1);
        slv.position.set(0.01 * s, -0.14, -0.02);
        sockets[s > 0 ? 'topArmL' : 'topArmR'].add(slv);

        // V-collar
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.02), m2);
        col.position.set(0.045 * s, 0.11, 0.13);
        col.rotation.z = 0.35 * s;
        sockets.topChest.add(col);
      });

      // Obi sash
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.15, 0.10, 16), obi);
      sash.scale.set(1.06, 1, 0.78);
      sash.position.set(0, -0.16, 0);
      sockets.topChest.add(sash);
    },
  },
  {
    id: 'school_blazer',
    name: 'Anime Okul Ceketi',
    icon: '🎒',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.65 });
      const shirt = makeMat(0xf5f7fa, { roughness: 0.6 });
      const tieMat = makeMat(colors.accent, { roughness: 0.5 });

      addTorsoShell(sockets, m1, 1.09, 0.46);
      addSleeves(sockets, m1, 0.98);

      // White shirt V
      const vShirt = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 4), shirt);
      vShirt.position.set(0, 0.13, 0.125);
      vShirt.rotation.z = Math.PI;
      vShirt.scale.set(1, 1, 0.25);
      sockets.topChest.add(vShirt);

      // Ribbon / Tie
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.014), tieMat);
      tie.position.set(0, 0.08, 0.136);
      sockets.topChest.add(tie);
    },
  },
  {
    id: 'cyber_suit',
    name: 'Siber Zırhlı Üst',
    icon: '⚡',
    tag: 'Bilim Kurgu',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.topPrimary, { roughness: 0.35, metalness: 0.45 });
      const glow = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.5 });

      addTorsoShell(sockets, m1, 1.08, 0.46);
      addSleeves(sockets, m1, 1.0);

      // Glowing core & lines
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.018, 12), glow);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0.08, 0.135);
      core.userData.isGlow = true;
      sockets.topChest.add(core);

      [-1, 1].forEach((s) => {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.22, 0.012), glow);
        line.position.set(0.075 * s, 0.0, 0.132);
        line.userData.isGlow = true;
        sockets.topChest.add(line);
      });
    },
  },
];

export const BOTTOM_CATALOG = [
  {
    id: 'none',
    name: 'Şort / Temel',
    icon: '🩳',
    tag: 'Temel',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.7 });
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.14, 16), m);
      p.scale.set(1.04, 1, 0.78);
      sockets.bottomPelvis.add(p);
    },
  },
  {
    id: 'jeans',
    name: 'Kot Pantolon',
    icon: '👖',
    tag: 'Günlük',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.78 });
      const belt = makeMat(0x2a1f1a, { roughness: 0.5 });
      const buckle = makeMat(colors.metal, { roughness: 0.25, metalness: 0.8 });

      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.155, 0.14, 16), m);
      p.scale.set(1.05, 1, 0.78);
      sockets.bottomPelvis.add(p);

      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.156, 0.032, 16), belt);
      b.scale.set(1.05, 1, 0.78);
      b.position.y = 0.055;
      sockets.bottomPelvis.add(b);

      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.015), buckle);
      bk.position.set(0, 0.055, 0.125);
      sockets.bottomPelvis.add(bk);

      const legGeo = createTaperedLimb(0.084, 0.072, 0.058, 0.41, 14);
      sockets.bottomLegL.add(new THREE.Mesh(legGeo, m));
      sockets.bottomLegR.add(new THREE.Mesh(legGeo, m));

      // Lower leg cuffs (attached to knees? No, leg socket is hip; we add full-length pant legs!)
      const shinGeo = createTaperedLimb(0.064, 0.058, 0.052, 0.36, 14);
      const sL = new THREE.Mesh(shinGeo, m);
      sL.position.y = -0.39;
      const sR = new THREE.Mesh(shinGeo, m);
      sR.position.y = -0.39;
      sockets.bottomLegL.add(sL);
      sockets.bottomLegR.add(sR);
    },
  },
  {
    id: 'cargo_pants',
    name: 'Kargo Pantolon',
    icon: '🪖',
    tag: 'Sokak',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.75 });
      const m2 = makeMat(colors.topSecondary, { roughness: 0.7 });
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.15, 16), m);
      p.scale.set(1.06, 1, 0.80);
      sockets.bottomPelvis.add(p);

      const legGeo = createTaperedLimb(0.092, 0.085, 0.068, 0.75, 14);
      [-1, 1].forEach((s) => {
        const sock = s > 0 ? sockets.bottomLegL : sockets.bottomLegR;
        sock.add(new THREE.Mesh(legGeo, m));
        // Side cargo pocket
        const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.11, 0.09), m2);
        pkt.position.set(0.082 * s, -0.24, 0);
        sock.add(pkt);
      });
    },
  },
  {
    id: 'pleated_skirt',
    name: 'Pileli Etek (Anime)',
    icon: '👗',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.6, side: THREE.DoubleSide });
      const trim = makeMat(colors.accent, { roughness: 0.5 });

      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.05, 18), m);
      waist.scale.set(1.04, 1, 0.78);
      waist.position.y = 0.04;
      sockets.bottomPelvis.add(waist);

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.25, 0.26, 20, 1, true), m);
      skirt.scale.set(1.04, 1, 0.82);
      skirt.position.y = -0.10;
      sockets.bottomPelvis.add(skirt);

      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.252, 0.024, 20, 1, true), trim);
      stripe.scale.set(1.04, 1, 0.82);
      stripe.position.y = -0.215;
      sockets.bottomPelvis.add(stripe);
    },
  },
  {
    id: 'shorts',
    name: 'Spor Şort',
    icon: '🩳',
    tag: 'Spor',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.65 });
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.158, 0.14, 16), m);
      p.scale.set(1.05, 1, 0.78);
      sockets.bottomPelvis.add(p);

      const legGeo = createTaperedLimb(0.088, 0.082, 0.075, 0.24, 12);
      sockets.bottomLegL.add(new THREE.Mesh(legGeo, m));
      sockets.bottomLegR.add(new THREE.Mesh(legGeo, m));
    },
  },
  {
    id: 'hakama',
    name: 'Samuray Hakama',
    icon: '⛩️',
    tag: 'Savaşçı',
    attach: (sockets, colors) => {
      const m = makeMat(colors.bottom, { roughness: 0.7 });
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.17, 0.16, 16), m);
      p.scale.set(1.06, 1, 0.80);
      sockets.bottomPelvis.add(p);

      const legGeo = createTaperedLimb(0.095, 0.125, 0.115, 0.74, 10);
      sockets.bottomLegL.add(new THREE.Mesh(legGeo, m));
      sockets.bottomLegR.add(new THREE.Mesh(legGeo, m));
    },
  },
];

export const SHOE_CATALOG = [
  { id: 'none', name: 'Yalınayak', icon: '🦶', tag: 'Temel', attach: () => {} },
  {
    id: 'sneakers',
    name: 'Spor Ayakkabı',
    icon: '👟',
    tag: 'Günlük',
    attach: (sockets, colors) => {
      const m = makeMat(colors.shoes, { roughness: 0.55 });
      const sole = makeMat(0xf4f4f6, { roughness: 0.7 });
      const accent = makeMat(colors.accent, { roughness: 0.4 });
      [sockets.shoeL, sockets.shoeR].forEach((sock) => {
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.075, 0.18), m);
        upper.position.set(0, -0.02, 0.035);
        sock.add(upper);

        const s = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.024, 0.19), sole);
        s.position.set(0, -0.062, 0.035);
        sock.add(s);

        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 0.06), accent);
        tongue.position.set(0, 0.015, 0.045);
        sock.add(tongue);
      });
    },
  },
  {
    id: 'combat_boots',
    name: 'Asker / Combat Bot',
    icon: '🥾',
    tag: 'Aksiyon',
    attach: (sockets, colors) => {
      const m = makeMat(colors.shoes, { roughness: 0.45, metalness: 0.1 });
      const sole = makeMat(0x16181f, { roughness: 0.8 });
      [sockets.shoeL, sockets.shoeR].forEach((sock) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.17, 12), m);
        shaft.position.set(0, 0.04, 0);
        sock.add(shaft);

        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.07, 0.19), m);
        foot.position.set(0, -0.025, 0.038);
        sock.add(foot);

        const s = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.028, 0.20), sole);
        s.position.set(0, -0.065, 0.038);
        sock.add(s);
      });
    },
  },
  {
    id: 'armor_greaves',
    name: 'Zırhlı Çizme',
    icon: '🛡️',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m = makeMat(colors.metal, { roughness: 0.25, metalness: 0.85 });
      [sockets.shoeL, sockets.shoeR].forEach((sock) => {
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.24, 10), m);
        shin.position.set(0, 0.08, 0);
        sock.add(shin);

        const sabaton = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.20), m);
        sabaton.position.set(0, -0.03, 0.04);
        sock.add(sabaton);
      });
    },
  },
  {
    id: 'geta_sandals',
    name: 'Samuray Geta Sandalet',
    icon: '🩴',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const wood = makeMat(0x8c5a32, { roughness: 0.7 });
      const strap = makeMat(colors.shoes, { roughness: 0.6 });
      [sockets.shoeL, sockets.shoeR].forEach((sock) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.022, 0.19), wood);
        base.position.set(0, -0.04, 0.035);
        sock.add(base);

        [-0.04, 0.06].forEach((z) => {
          const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.028, 0.022), wood);
          tooth.position.set(0, -0.065, z);
          sock.add(tooth);
        });

        const st = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), strap);
        st.position.set(0, -0.028, 0.05);
        st.rotation.y = Math.PI / 2;
        sock.add(st);
      });
    },
  },
];
