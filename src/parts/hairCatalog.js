import * as THREE from 'three';
import { makeMat, createHairStrand } from './geometryHelpers.js';

function addStrand(group, pts, rStart, rEnd, mat) {
  const geo = createHairStrand(pts, rStart, rEnd, 7, 12);
  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);
  return mesh;
}

function addBaseCap(group, mat, scaleY = 1.0, offsetY = 0.178) {
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.174, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.48), mat);
  cap.position.set(0, offsetY, -0.015);
  cap.scale.set(1.02, scaleY * 1.06, 1.04);
  cap.rotation.x = -0.32;
  group.add(cap);
  return cap;
}

function addDefaultBangs(group, mat, matTip, style = 'split') {
  if (style === 'none') return;
  if (style === 'split') {
    const bangData = [
      [[0.01, 0.315, 0.065], [0.055, 0.27, 0.145], [0.095, 0.205, 0.148]],
      [[-0.01, 0.315, 0.065], [-0.055, 0.27, 0.145], [-0.095, 0.205, 0.148]],
      [[0.06, 0.295, 0.04], [0.125, 0.225, 0.10], [0.155, 0.105, 0.095]],
      [[-0.06, 0.295, 0.04], [-0.125, 0.225, 0.10], [-0.155, 0.105, 0.095]],
    ];
    bangData.forEach((pts, i) => addStrand(group, pts, 0.026, 0.004, i >= 2 ? matTip : mat));
  } else if (style === 'swept') {
    const bangData = [
      [[-0.04, 0.315, 0.065], [0.02, 0.275, 0.148], [0.10, 0.215, 0.138]],
      [[-0.07, 0.305, 0.06], [-0.01, 0.26, 0.15], [0.07, 0.202, 0.145]],
      [[-0.09, 0.285, 0.04], [-0.12, 0.205, 0.12], [-0.14, 0.095, 0.10]],
      [[0.08, 0.295, 0.04], [0.13, 0.215, 0.10], [0.15, 0.10, 0.085]],
    ];
    bangData.forEach((pts, i) => addStrand(group, pts, 0.028, 0.005, i === 1 ? matTip : mat));
  } else if (style === 'full') {
    for (let x = -0.09; x <= 0.091; x += 0.045) {
      addStrand(
        group,
        [[x * 0.6, 0.315, 0.06], [x * 0.9, 0.27, 0.145], [x * 1.05, 0.208, 0.145]],
        0.024,
        0.006,
        Math.abs(x) < 0.02 ? matTip : mat
      );
    }
  }
}

export const HAIR_CATALOG = [
  { id: 'none', name: 'Kel / Saçsız', icon: '🧑', tag: 'Temel', build: () => new THREE.Group() },
  {
    id: 'classic_male_short',
    name: 'Klasik Erkek Kısa',
    icon: '👦',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.62 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.6 });
      addBaseCap(g, m1, 0.96, 0.176);
      // Clean neat front hairline slightly above brows
      addStrand(g, [[-0.08, 0.30, 0.06], [-0.02, 0.285, 0.145], [0.07, 0.265, 0.145]], 0.032, 0.018, m1);
      addStrand(g, [[-0.06, 0.305, 0.04], [0.0, 0.30, 0.125], [0.08, 0.285, 0.12]], 0.03, 0.016, m2);
      // Neat sideburns
      [-1, 1].forEach((s) => {
        addStrand(g, [[0.145 * s, 0.20, 0.02], [0.155 * s, 0.15, 0.02], [0.148 * s, 0.105, 0.025]], 0.022, 0.008, m1);
      });
      // Smooth back taper
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.045;
        addStrand(g, [[x, 0.24, -0.10], [x * 1.05, 0.15, -0.15], [x * 0.95, 0.06, -0.13]], 0.036, 0.018, m1);
      }
      return g;
    },
  },
  {
    id: 'classic_male_sidepart',
    name: 'Yana Ayrık Erkek',
    icon: '🧑',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.55 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.52 });
      addBaseCap(g, m1, 0.98, 0.178);
      // Neat side-parted sweep
      addStrand(g, [[-0.09, 0.295, 0.07], [-0.01, 0.29, 0.148], [0.095, 0.235, 0.14]], 0.038, 0.014, m1);
      addStrand(g, [[-0.07, 0.31, 0.05], [0.02, 0.305, 0.135], [0.11, 0.255, 0.12]], 0.034, 0.014, m2);
      addStrand(g, [[-0.10, 0.285, 0.05], [-0.135, 0.245, 0.105], [-0.145, 0.18, 0.095]], 0.028, 0.01, m1);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.048;
        addStrand(g, [[x, 0.24, -0.09], [x * 1.08, 0.145, -0.155], [x, 0.045, -0.135]], 0.038, 0.018, m1);
      }
      return g;
    },
  },
  {
    id: 'classic_female_long',
    name: 'Klasik Uzun Düz',
    icon: '👩',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.48 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.48 });
      addBaseCap(g, m1, 1.02, 0.178);
      addDefaultBangs(g, m1, m2, 'split');
      // Smooth straight sheets down the back & shoulders
      for (let i = -4; i <= 4; i++) {
        const a = (i / 4) * 1.25;
        const x = Math.sin(a) * 0.165;
        const z = -Math.cos(a) * 0.15;
        addStrand(
          g,
          [[x * 0.85, 0.24, z * 0.85], [x * 1.05, 0.04, z * 1.08], [x * 1.02, -0.22, z * 1.05]],
          0.042,
          0.018,
          Math.abs(i) === 4 ? m2 : m1
        );
      }
      return g;
    },
  },
  {
    id: 'classic_female_shoulder',
    name: 'Omuz Boy Doğal',
    icon: '👧',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.5 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.48 });
      addBaseCap(g, m1, 1.01, 0.178);
      addDefaultBangs(g, m1, m2, 'swept');
      for (let i = -4; i <= 4; i++) {
        const a = (i / 4) * 1.3;
        const x = Math.sin(a) * 0.168;
        const z = -Math.cos(a) * 0.148;
        addStrand(
          g,
          [[x * 0.85, 0.235, z * 0.85], [x * 1.06, 0.08, z * 1.06], [x * 1.12, -0.055, z * 1.02]],
          0.04,
          0.016,
          m1
        );
      }
      return g;
    },
  },
  {
    id: 'classic_low_ponytail',
    name: 'Sade At Kuyruğu',
    icon: '👱',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.48 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.48 });
      const bandMat = makeMat(colors.accent, { roughness: 0.4 });
      addBaseCap(g, m1, 1.0, 0.178);
      addDefaultBangs(g, m1, m2, 'swept');

      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 8, 16), bandMat);
      tie.position.set(0, 0.11, -0.16);
      tie.rotation.x = 0.25;
      g.add(tie);

      addStrand(g, [[0, 0.11, -0.16], [0, 0.01, -0.21], [0, -0.17, -0.19]], 0.042, 0.012, m1);
      addStrand(g, [[0, 0.11, -0.16], [0.02, -0.02, -0.195], [0.015, -0.19, -0.17]], 0.028, 0.009, m2);
      return g;
    },
  },

  {
    id: 'anime_spiky',
    name: 'Anime Dikenli',
    icon: '⚡',
    tag: 'Anime',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.45 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.4 });
      addBaseCap(g, m1, 1.0);
      addDefaultBangs(g, m1, m2, 'split');
      const spikes = [
        [[0, 0.31, 0.02], [0.01, 0.40, 0.06], [0.02, 0.48, 0.11]],
        [[0.07, 0.29, 0.01], [0.14, 0.37, 0.03], [0.21, 0.42, 0.05]],
        [[-0.07, 0.29, 0.01], [-0.14, 0.37, 0.03], [-0.21, 0.42, 0.05]],
        [[0.06, 0.27, -0.07], [0.13, 0.34, -0.14], [0.19, 0.38, -0.21]],
        [[-0.06, 0.27, -0.07], [-0.13, 0.34, -0.14], [-0.19, 0.38, -0.21]],
        [[0, 0.28, -0.10], [0, 0.34, -0.19], [0, 0.36, -0.27]],
        [[0.11, 0.21, -0.06], [0.18, 0.22, -0.13], [0.23, 0.19, -0.19]],
        [[-0.11, 0.21, -0.06], [-0.18, 0.22, -0.13], [-0.23, 0.19, -0.19]],
      ];
      spikes.forEach((pts, i) => addStrand(g, pts, 0.042, 0.004, i % 3 === 0 ? m2 : m1));
      return g;
    },
  },
  {
    id: 'wolf_cut',
    name: 'Wolf Cut (Katlı)',
    icon: '🐺',
    tag: 'Trend',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.5 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.45 });
      addBaseCap(g, m1, 1.02);
      addDefaultBangs(g, m1, m2, 'split');
      // Layered mullet/wolf back strands
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.045;
        addStrand(
          g,
          [[x * 0.7, 0.25, -0.09], [x * 1.15, 0.12, -0.16], [x * 1.35, -0.05, -0.15]],
          0.036,
          0.006,
          Math.abs(i) === 2 ? m2 : m1
        );
      }
      // Side face-framing layers
      [-1, 1].forEach((s) => {
        addStrand(g, [[0.11 * s, 0.24, 0.02], [0.16 * s, 0.13, 0.06], [0.14 * s, -0.01, 0.08]], 0.03, 0.005, m2);
      });
      return g;
    },
  },
  {
    id: 'long_wavy',
    name: 'Uzun Dalgalı',
    icon: '🌊',
    tag: 'Detaylı',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.42 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.42 });
      addBaseCap(g, m1, 1.04);
      addDefaultBangs(g, m1, m2, 'swept');
      for (let i = -4; i <= 4; i++) {
        const a = (i / 4) * 1.15;
        const x = Math.sin(a) * 0.16;
        const z = -Math.cos(a) * 0.15;
        addStrand(
          g,
          [
            [x * 0.8, 0.24, z * 0.8],
            [x * 1.1, 0.08, z * 1.15],
            [x * 1.0, -0.12, z * 1.0],
            [x * 1.15, -0.30, z * 1.15],
          ],
          0.038,
          0.01,
          Math.abs(i) % 2 === 1 ? m2 : m1
        );
      }
      return g;
    },
  },
  {
    id: 'twin_tails',
    name: 'İkili At Kuyruğu',
    icon: '🎀',
    tag: 'Anime',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.45 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.4 });
      const bandMat = makeMat(colors.accent, { roughness: 0.35 });
      addBaseCap(g, m1, 1.0);
      addDefaultBangs(g, m1, m2, 'full');

      [-1, 1].forEach((s) => {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.012, 8, 16), bandMat);
        tie.position.set(0.165 * s, 0.24, -0.04);
        tie.rotation.y = 0.6 * s;
        g.add(tie);

        addStrand(
          g,
          [[0.16 * s, 0.24, -0.04], [0.27 * s, 0.19, -0.07], [0.32 * s, 0.02, -0.10], [0.29 * s, -0.22, -0.09]],
          0.048,
          0.008,
          m1
        );
        addStrand(
          g,
          [[0.16 * s, 0.24, -0.04], [0.24 * s, 0.15, -0.09], [0.26 * s, -0.05, -0.13], [0.22 * s, -0.24, -0.12]],
          0.032,
          0.006,
          m2
        );
      });
      return g;
    },
  },
  {
    id: 'high_ponytail',
    name: 'Yüksek At Kuyruğu',
    icon: '🐎',
    tag: 'Dinamik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.45 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.45 });
      const bandMat = makeMat(colors.accent, { roughness: 0.35 });
      addBaseCap(g, m1, 1.0);
      addDefaultBangs(g, m1, m2, 'swept');

      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.012, 8, 16), bandMat);
      tie.position.set(0, 0.26, -0.15);
      tie.rotation.x = 0.6;
      g.add(tie);

      addStrand(g, [[0, 0.26, -0.15], [0, 0.28, -0.26], [0.02, 0.14, -0.31], [0, -0.10, -0.26]], 0.052, 0.008, m1);
      addStrand(g, [[0, 0.26, -0.15], [-0.04, 0.22, -0.24], [-0.05, 0.06, -0.28], [-0.03, -0.14, -0.24]], 0.035, 0.006, m2);
      return g;
    },
  },
  {
    id: 'bob_cut',
    name: 'Küt Bob Kesim',
    icon: '💁',
    tag: 'Klasik',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.45 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.45 });
      addBaseCap(g, m1, 1.02);
      addDefaultBangs(g, m1, m2, 'full');
      for (let i = -4; i <= 4; i++) {
        const a = (i / 4) * 1.35;
        const x = Math.sin(a) * 0.175;
        const z = -Math.cos(a) * 0.155;
        addStrand(g, [[x * 0.85, 0.23, z * 0.85], [x * 1.05, 0.12, z * 1.05], [x * 0.92, 0.01, z * 0.95]], 0.04, 0.022, m1);
      }
      return g;
    },
  },
  {
    id: 'samurai_topknot',
    name: 'Samuray Topuzu',
    icon: '⚔️',
    tag: 'Savaşçı',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.5 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.45 });
      const bandMat = makeMat(colors.accent, { roughness: 0.35 });
      addBaseCap(g, m1, 0.96);

      // Top bun
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), m1);
      bun.position.set(0, 0.35, -0.07);
      bun.scale.set(0.9, 1.1, 0.9);
      g.add(bun);

      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 8, 16), bandMat);
      tie.position.set(0, 0.31, -0.06);
      tie.rotation.x = Math.PI / 2;
      g.add(tie);

      // Flowing tail from bun
      addStrand(g, [[0, 0.35, -0.08], [0, 0.32, -0.20], [0, 0.16, -0.24]], 0.036, 0.005, m2);
      // Stray front lock
      addStrand(g, [[0.03, 0.30, 0.08], [0.075, 0.255, 0.145], [0.10, 0.20, 0.145]], 0.018, 0.003, m1);
      return g;
    },
  },
  {
    id: 'messy_fluffy',
    name: 'Dağınık Kabarık',
    icon: '☁️',
    tag: 'Indie',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.65 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.6 });
      addBaseCap(g, m1, 1.08);
      addDefaultBangs(g, m1, m2, 'split');

      const puffs = [
        [0, 0.31, 0.03, 0.095], [0.09, 0.28, 0.02, 0.085], [-0.09, 0.28, 0.02, 0.085],
        [0.12, 0.22, -0.06, 0.09], [-0.12, 0.22, -0.06, 0.09], [0, 0.25, -0.11, 0.105],
        [0.07, 0.16, -0.12, 0.085], [-0.07, 0.16, -0.12, 0.085],
      ];
      puffs.forEach(([x, y, z, r], i) => {
        const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), i % 3 === 0 ? m2 : m1);
        s.position.set(x, y, z);
        g.add(s);
      });
      return g;
    },
  },
  {
    id: 'curly_afro',
    name: 'Kıvırcık Afro',
    icon: '🌀',
    tag: 'Hacimli',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.78 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.75 });
      const main = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), m1);
      main.position.set(0, 0.23, -0.035);
      main.scale.set(1.06, 0.98, 1.04);
      g.add(main);
      for (let i = 0; i < 14; i++) {
        const phi = (i / 14) * Math.PI * 2;
        const y = 0.15 + (i % 3) * 0.09;
        const r = 0.18;
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), i % 4 === 0 ? m2 : m1);
        curl.position.set(Math.cos(phi) * r, y, Math.sin(phi) * r - 0.02);
        g.add(curl);
      }
      return g;
    },
  },
  {
    id: 'twin_buns',
    name: 'İkili Topuz (Odango)',
    icon: '🍡',
    tag: 'Sevimli',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.48 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.48 });
      addBaseCap(g, m1, 1.0);
      addDefaultBangs(g, m1, m2, 'full');
      [-1, 1].forEach((s) => {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), m1);
        bun.position.set(0.16 * s, 0.31, -0.02);
        g.add(bun);
        addStrand(g, [[0.16 * s, 0.28, -0.03], [0.19 * s, 0.16, -0.04], [0.17 * s, 0.02, -0.02]], 0.024, 0.005, m2);
      });
      return g;
    },
  },
  {
    id: 'undercut',
    name: 'Undercut Pompadour',
    icon: '💈',
    tag: 'Modern',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.4 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.4 });
      // Shaved sides cap
      const sideMat = makeMat(colors.hair, { roughness: 0.8 });
      addBaseCap(g, sideMat, 0.94, 0.172);
      // Swept-back pompadour volume
      addStrand(g, [[0, 0.27, 0.14], [0, 0.35, 0.05], [0, 0.32, -0.10]], 0.068, 0.035, m1);
      addStrand(g, [[0.045, 0.26, 0.12], [0.055, 0.33, 0.03], [0.04, 0.29, -0.10]], 0.048, 0.025, m2);
      addStrand(g, [[-0.045, 0.26, 0.12], [-0.055, 0.33, 0.03], [-0.04, 0.29, -0.10]], 0.048, 0.025, m1);
      return g;
    },
  },
  {
    id: 'hime_cut',
    name: 'Hime Kesim',
    icon: '👘',
    tag: 'Anime',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.4 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.4 });
      addBaseCap(g, m1, 1.03);
      addDefaultBangs(g, m1, m2, 'full');
      // Sharp cheek-length hime side locks
      [-1, 1].forEach((s) => {
        addStrand(g, [[0.14 * s, 0.24, 0.05], [0.155 * s, 0.13, 0.08], [0.145 * s, 0.02, 0.07]], 0.032, 0.018, m2);
      });
      // Straight long back
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.052;
        addStrand(g, [[x * 0.85, 0.22, -0.12], [x, 0.02, -0.15], [x * 1.05, -0.25, -0.14]], 0.038, 0.02, m1);
      }
      return g;
    },
  },
  {
    id: 'short_textured',
    name: 'Kısa Doğal',
    icon: '✂️',
    tag: 'Günlük',
    build: (colors) => {
      const g = new THREE.Group();
      const m1 = makeMat(colors.hair, { roughness: 0.58 });
      const m2 = makeMat(colors.hairTip, { roughness: 0.55 });
      addBaseCap(g, m1, 0.99);
      addDefaultBangs(g, m1, m2, 'swept');
      for (let i = -2; i <= 2; i++) {
        addStrand(g, [[i * 0.05, 0.29, 0.0], [i * 0.06, 0.32, -0.07], [i * 0.07, 0.22, -0.15]], 0.036, 0.012, m1);
      }
      return g;
    },
  },
];
