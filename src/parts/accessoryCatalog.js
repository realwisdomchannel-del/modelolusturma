import * as THREE from 'three';
import { makeMat } from './geometryHelpers.js';

export const HAT_CATALOG = [
  { id: 'none', name: 'Şapka Yok', icon: '🚫', tag: 'Temel', attach: () => {} },
  {
    id: 'cap',
    name: 'Beyzbol Şapkası',
    icon: '🧢',
    tag: 'Sokak',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accessory, { roughness: 0.65 });
      const m2 = makeMat(colors.accent, { roughness: 0.5 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.178, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), m);
      dome.position.set(0, 0.185, 0);
      sockets.hat.add(dome);

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.014, 18, 1, false, -Math.PI * 0.4, Math.PI * 0.8), m2);
      brim.position.set(0, 0.21, 0.11);
      brim.rotation.x = 0.12;
      sockets.hat.add(brim);
    },
  },
  {
    id: 'beanie',
    name: 'Örgü Bere',
    icon: '🧶',
    tag: 'Kış',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accessory, { roughness: 0.85 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), m);
      dome.position.set(0, 0.19, -0.01);
      dome.scale.set(1.0, 1.15, 1.02);
      sockets.hat.add(dome);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.028, 10, 22), m);
      cuff.position.set(0, 0.20, -0.005);
      cuff.rotation.x = Math.PI / 2 - 0.12;
      sockets.hat.add(cuff);
    },
  },
  {
    id: 'witch_hat',
    name: 'Büyücü Şapkası',
    icon: '🧙',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accessory, { roughness: 0.7 });
      const band = makeMat(colors.accent, { roughness: 0.4 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.018, 24), m);
      brim.position.set(0, 0.27, -0.01);
      brim.rotation.x = -0.1;
      sockets.hat.add(brim);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 18), m);
      cone.position.set(0, 0.44, -0.04);
      cone.rotation.x = -0.22;
      sockets.hat.add(cone);

      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.178, 0.04, 18), band);
      b.position.set(0, 0.295, -0.015);
      b.rotation.x = -0.1;
      sockets.hat.add(b);
    },
  },
  {
    id: 'cat_ears',
    name: 'Kedi Kulakları',
    icon: '🐱',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const m = makeMat(colors.hair, { roughness: 0.55 });
      const inner = makeMat(0xff9eb5, { roughness: 0.6 });
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), m);
        ear.position.set(0.115 * s, 0.32, 0.02);
        ear.rotation.z = -0.32 * s;
        ear.rotation.y = 0.2 * s;
        sockets.hat.add(ear);

        const inEar = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 4), inner);
        inEar.position.set(0.112 * s, 0.315, 0.034);
        inEar.rotation.z = -0.32 * s;
        sockets.hat.add(inEar);
      });
    },
  },
  {
    id: 'oni_horns',
    name: 'Oni / Şeytan Boynuzu',
    icon: '😈',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accent, { roughness: 0.35, metalness: 0.1 });
      [-1, 1].forEach((s) => {
        const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 10), m);
        h1.position.set(0.095 * s, 0.32, 0.06);
        h1.rotation.z = -0.45 * s;
        h1.rotation.x = 0.25;
        sockets.hat.add(h1);
      });
    },
  },
  {
    id: 'headphones',
    name: 'Oyuncu Kulaklığı',
    icon: '🎧',
    tag: 'Modern',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accessory, { roughness: 0.35, metalness: 0.3 });
      const glow = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.5 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.016, 8, 24, Math.PI), m);
      band.position.set(0, 0.15, 0);
      sockets.hat.add(band);

      [-1, 1].forEach((s) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), m);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(0.18 * s, 0.13, 0);
        sockets.hat.add(cup);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 6, 16), glow);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0.202 * s, 0.13, 0);
        ring.userData.isGlow = true;
        sockets.hat.add(ring);
      });
    },
  },
  {
    id: 'halo',
    name: 'Melek Halesi',
    icon: '😇',
    tag: 'Fantastik',
    attach: (sockets) => {
      const glow = makeMat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 1.6 });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 10, 28), glow);
      halo.position.set(0, 0.41, -0.02);
      halo.rotation.x = Math.PI / 2 - 0.15;
      halo.userData.isGlow = true;
      sockets.hat.add(halo);
    },
  },
  {
    id: 'crown',
    name: 'Kraliyet Tacı',
    icon: '👑',
    tag: 'Asil',
    attach: (sockets, colors) => {
      const gold = makeMat(0xfbbf24, { roughness: 0.2, metalness: 0.85 });
      const gem = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 0.7 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.05, 12), gold);
      base.position.set(0, 0.34, 0);
      sockets.hat.add(base);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 4), gold);
        spike.position.set(Math.sin(a) * 0.105, 0.39, Math.cos(a) * 0.105);
        sockets.hat.add(spike);
      }
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), gem);
      g.position.set(0, 0.345, 0.112);
      sockets.hat.add(g);
    },
  },
  {
    id: 'straw_hat',
    name: 'Hasır Şapka',
    icon: '👒',
    tag: 'Macera',
    attach: (sockets, colors) => {
      const straw = makeMat(0xe6c875, { roughness: 0.85 });
      const ribbon = makeMat(colors.accent, { roughness: 0.6 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.31, 0.016, 24), straw);
      brim.position.set(0, 0.27, -0.01);
      sockets.hat.add(brim);

      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 0.11, 20), straw);
      top.position.set(0, 0.32, -0.01);
      sockets.hat.add(top);

      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.174, 0.025, 20), ribbon);
      rib.position.set(0, 0.285, -0.01);
      sockets.hat.add(rib);
    },
  },
];

export const EYEWEAR_CATALOG = [
  { id: 'none', name: 'Gözlük Yok', icon: '🚫', tag: 'Temel', attach: () => {} },
  {
    id: 'round_glasses',
    name: 'Yuvarlak Gözlük',
    icon: '👓',
    tag: 'Klasik',
    attach: (sockets, colors) => {
      const frame = makeMat(colors.metal, { roughness: 0.25, metalness: 0.8 });
      [-1, 1].forEach((s) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 18), frame);
        ring.position.set(0.058 * s, 0.145, 0.165);
        sockets.eyewear.add(ring);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.005, 0.005), frame);
      bridge.position.set(0, 0.148, 0.165);
      sockets.eyewear.add(bridge);
    },
  },
  {
    id: 'sunglasses',
    name: 'Güneş Gözlüğü',
    icon: '🕶️',
    tag: 'Havalı',
    attach: (sockets, colors) => {
      const frame = makeMat(colors.accessory, { roughness: 0.3 });
      const lens = makeMat(0x11131a, { roughness: 0.1, metalness: 0.5 });
      [-1, 1].forEach((s) => {
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 0.012), frame);
        f.position.set(0.058 * s, 0.145, 0.166);
        sockets.eyewear.add(f);
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.032, 0.014), lens);
        l.position.set(0.058 * s, 0.145, 0.167);
        sockets.eyewear.add(l);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), frame);
      bridge.position.set(0, 0.155, 0.166);
      sockets.eyewear.add(bridge);
    },
  },
  {
    id: 'cyber_visor',
    name: 'Siber Vizör',
    icon: '🥽',
    tag: 'Bilim Kurgu',
    attach: (sockets, colors) => {
      const glow = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 });
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.055, 20, 1, true, -Math.PI * 0.32, Math.PI * 0.64), glow);
      visor.position.set(0, 0.148, 0.01);
      visor.userData.isGlow = true;
      sockets.eyewear.add(visor);
    },
  },
  {
    id: 'kitsune_mask',
    name: 'Kitsune Maskesi (Yan)',
    icon: '🦊',
    tag: 'Anime',
    attach: (sockets, colors) => {
      const white = makeMat(0xf8fafc, { roughness: 0.35 });
      const red = makeMat(colors.accent, { roughness: 0.4 });
      const mask = new THREE.Group();
      const face = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), white);
      face.scale.set(0.95, 1.15, 0.45);
      mask.add(face);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4), white);
        ear.position.set(0.05 * s, 0.10, 0);
        ear.rotation.z = -0.25 * s;
        mask.add(ear);
        const mark = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.008, 0.01), red);
        mark.position.set(0.035 * s, 0.015, 0.038);
        mask.add(mark);
      });
      mask.position.set(0.13, 0.28, 0.04);
      mask.rotation.set(-0.25, 0.55, -0.2);
      sockets.eyewear.add(mask);
    },
  },
];

export const BACK_CATALOG = [
  { id: 'none', name: 'Sırt Boş', icon: '🚫', tag: 'Temel', attach: () => {} },
  {
    id: 'angel_wings',
    name: 'Melek Kanatları',
    icon: '🪽',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m = makeMat(0xf8fafc, { roughness: 0.45 });
      const gold = makeMat(colors.accent, { roughness: 0.3, metalness: 0.5 });
      [-1, 1].forEach((s) => {
        const wing = new THREE.Group();
        for (let i = 0; i < 6; i++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32 - i * 0.035, 0.016), i === 0 ? gold : m);
          feather.position.set((0.12 + i * 0.065) * s, 0.12 - i * 0.045, -0.02 * i);
          feather.rotation.z = (-0.55 - i * 0.12) * s;
          wing.add(feather);
        }
        wing.position.set(0.04 * s, 0.08, -0.14);
        wing.rotation.y = -0.35 * s;
        sockets.backAcc.add(wing);
      });
    },
  },
  {
    id: 'demon_wings',
    name: 'Şeytan Kanatları',
    icon: '🦇',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const bone = makeMat(0x1e1e28, { roughness: 0.4 });
      const mem = makeMat(colors.accent, { roughness: 0.65, side: THREE.DoubleSide });
      [-1, 1].forEach((s) => {
        const wing = new THREE.Group();
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.46, 8), bone);
        rib.position.set(0.18 * s, 0.14, 0);
        rib.rotation.z = -0.85 * s;
        wing.add(rib);

        const web = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 4), mem);
        web.position.set(0.22 * s, 0.04, 0);
        web.scale.set(1.2, 1.0, 0.08);
        web.rotation.z = -0.75 * s;
        wing.add(web);

        wing.position.set(0.04 * s, 0.08, -0.13);
        wing.rotation.y = -0.38 * s;
        sockets.backAcc.add(wing);
      });
    },
  },
  {
    id: 'katana_sheath',
    name: 'Sırt Katana Kını',
    icon: '⚔️',
    tag: 'Samuray',
    attach: (sockets, colors) => {
      const scabbard = makeMat(0x181822, { roughness: 0.35 });
      const wrap = makeMat(colors.accent, { roughness: 0.6 });
      const gold = makeMat(colors.metal, { roughness: 0.25, metalness: 0.85 });

      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.78, 10), scabbard);
      g.add(body);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), wrap);
      hilt.position.y = 0.48;
      g.add(hilt);
      const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 12), gold);
      tsuba.position.y = 0.38;
      g.add(tsuba);

      g.position.set(0.02, 0.02, -0.14);
      g.rotation.z = -0.62;
      sockets.backAcc.add(g);
    },
  },
  {
    id: 'backpack',
    name: 'Macera Sırt Çantası',
    icon: '🎒',
    tag: 'Indie',
    attach: (sockets, colors) => {
      const m1 = makeMat(colors.accessory, { roughness: 0.75 });
      const m2 = makeMat(colors.accent, { roughness: 0.65 });
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.13), m1);
      bag.position.set(0, 0.0, -0.17);
      sockets.backAcc.add(bag);

      const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.04), m2);
      pkt.position.set(0, -0.05, -0.24);
      sockets.backAcc.add(pkt);

      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.26, 12), m2);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0, 0.16, -0.17);
      sockets.backAcc.add(roll);
    },
  },
  {
    id: 'cape',
    name: 'Kahraman Pelerini',
    icon: '🦸',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accent, { roughness: 0.65, side: THREE.DoubleSide });
      const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.34, 0.88, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7), m);
      cape.position.set(0, -0.26, -0.05);
      cape.rotation.x = 0.14;
      sockets.backAcc.add(cape);
    },
  },
  {
    id: 'jetpack',
    name: 'Siber Jetpack',
    icon: '🚀',
    tag: 'Bilim Kurgu',
    attach: (sockets, colors) => {
      const metal = makeMat(colors.metal, { roughness: 0.3, metalness: 0.8 });
      const glow = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.8 });
      [-1, 1].forEach((s) => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.28, 12), metal);
        tank.position.set(0.075 * s, 0.02, -0.16);
        sockets.backAcc.add(tank);

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 10), glow);
        flame.position.set(0.075 * s, -0.17, -0.16);
        flame.rotation.x = Math.PI;
        flame.userData.isGlow = true;
        sockets.backAcc.add(flame);
      });
    },
  },
];

export const HAND_CATALOG = [
  { id: 'none', name: 'El Boş', icon: '✋', tag: 'Temel', attach: () => {} },
  {
    id: 'katana',
    name: 'Katana Kılıcı',
    icon: '🗡️',
    tag: 'Samuray',
    attach: (sockets, colors) => {
      const blade = makeMat(0xe2e8f0, { roughness: 0.18, metalness: 0.92 });
      const hilt = makeMat(colors.accent, { roughness: 0.6 });
      const gold = makeMat(0xfbbf24, { roughness: 0.25, metalness: 0.85 });

      const g = new THREE.Group();
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), hilt);
      g.add(h);
      const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.01, 12), gold);
      guard.position.y = 0.11;
      g.add(guard);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.68, 0.028), blade);
      b.position.y = 0.46;
      g.add(b);

      g.position.set(0, -0.04, 0.04);
      g.rotation.x = Math.PI * 0.45;
      sockets.handItemR.add(g);
    },
  },
  {
    id: 'magic_staff',
    name: 'Büyücü Asası',
    icon: '🪄',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const wood = makeMat(0x5c3a21, { roughness: 0.7 });
      const orb = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.6 });

      const g = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 1.15, 10), wood);
      shaft.position.y = 0.22;
      g.add(shaft);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), orb);
      crystal.position.y = 0.85;
      crystal.userData.isGlow = true;
      g.add(crystal);

      g.position.set(0, -0.04, 0.04);
      g.rotation.x = Math.PI * 0.42;
      sockets.handItemR.add(g);
    },
  },
  {
    id: 'broadsword',
    name: 'Şövalye Kılıcı',
    icon: '⚔️',
    tag: 'Fantastik',
    attach: (sockets, colors) => {
      const blade = makeMat(0xcbd5e1, { roughness: 0.22, metalness: 0.9 });
      const guard = makeMat(colors.metal, { roughness: 0.3, metalness: 0.85 });
      const g = new THREE.Group();
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 8), makeMat(0x3b2314));
      g.add(h);
      const cg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.03), guard);
      cg.position.y = 0.095;
      g.add(cg);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.65, 0.014), blade);
      b.position.y = 0.43;
      g.add(b);
      g.position.set(0, -0.04, 0.04);
      g.rotation.x = Math.PI * 0.46;
      sockets.handItemR.add(g);
    },
  },
  {
    id: 'blaster',
    name: 'Enerji Tabancası',
    icon: '🔫',
    tag: 'Bilim Kurgu',
    attach: (sockets, colors) => {
      const body = makeMat(0x272a36, { roughness: 0.35, metalness: 0.7 });
      const glow = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.5 });
      const g = new THREE.Group();
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.065, 0.24), body);
      barrel.position.set(0, 0.05, 0.09);
      g.add(barrel);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.11, 0.045), body);
      grip.position.set(0, -0.01, 0.01);
      grip.rotation.x = 0.25;
      g.add(grip);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.02, 0.16), glow);
      core.position.set(0, 0.06, 0.10);
      core.userData.isGlow = true;
      g.add(core);
      g.position.set(0, -0.04, 0.03);
      sockets.handItemR.add(g);
    },
  },
  {
    id: 'lantern',
    name: 'Parlayan Fener',
    icon: '🏮',
    tag: 'Indie',
    attach: (sockets) => {
      const frame = makeMat(0x1f2430, { roughness: 0.4, metalness: 0.7 });
      const glow = makeMat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 1.8 });
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 6), glow);
      box.position.y = -0.10;
      box.userData.isGlow = true;
      g.add(box);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.04, 6), frame);
      cap.position.y = -0.035;
      g.add(cap);
      g.position.set(0, -0.04, 0.04);
      sockets.handItemR.add(g);
    },
  },
];

export const NECK_CATALOG = [
  { id: 'none', name: 'Boyun Boş', icon: '🚫', tag: 'Temel', attach: () => {} },
  {
    id: 'scarf',
    name: 'Kış Atkısı',
    icon: '🧣',
    tag: 'Kış / Anime',
    attach: (sockets, colors) => {
      const m = makeMat(colors.accent, { roughness: 0.8 });
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.038, 12, 22), m);
      wrap.position.set(0, 0.018, 0.004);
      wrap.rotation.x = Math.PI / 2;
      sockets.neckAcc.add(wrap);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.24, 0.022), m);
      tail.position.set(0.042, -0.095, 0.145);
      tail.rotation.x = -0.12;
      tail.rotation.z = -0.14;
      // Tilt bottom outward so it drapes cleanly over the chest
      tail.position.z = 0.155;
      tail.rotation.x = -0.04;
      sockets.neckAcc.add(tail);

      const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.17, 0.02), m);
      tail2.position.set(-0.028, -0.072, 0.148);
      tail2.rotation.x = -0.06;
      tail2.rotation.z = 0.12;
      sockets.neckAcc.add(tail2);
    },
  },
  {
    id: 'choker',
    name: 'Dikenli Choker',
    icon: '⛓️',
    tag: 'Gotik',
    attach: (sockets, colors) => {
      const m = makeMat(0x16161d, { roughness: 0.4 });
      const metal = makeMat(colors.metal, { roughness: 0.2, metalness: 0.9 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 18), m);
      ring.position.set(0, 0.025, 0);
      ring.rotation.x = Math.PI / 2;
      sockets.neckAcc.add(ring);

      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), metal);
      bell.position.set(0, 0.02, 0.072);
      sockets.neckAcc.add(bell);
    },
  },
  {
    id: 'necklace',
    name: 'Altın Kolye',
    icon: '📿',
    tag: 'Lüks',
    attach: (sockets) => {
      const gold = makeMat(0xfbbf24, { roughness: 0.2, metalness: 0.9 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.008, 8, 20), gold);
      ring.position.set(0, -0.01, 0.01);
      ring.rotation.x = Math.PI / 2 + 0.25;
      sockets.neckAcc.add(ring);
    },
  },
];
