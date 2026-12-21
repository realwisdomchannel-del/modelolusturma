import * as THREE from 'three';
import { makeMat } from './geometryHelpers.js';

export const EYE_STYLES = [
  { id: 'anime_sparkle', name: 'Anime Parlak', icon: '✨', tag: 'Anime' },
  { id: 'sharp', name: 'Keskin / Ciddi', icon: '🦅', tag: 'Aksiyon' },
  { id: 'cute', name: 'Büyük Sevimli', icon: '🥺', tag: 'Sevimli' },
  { id: 'calm', name: 'Sakin / Doğal', icon: '😌', tag: 'Doğal' },
  { id: 'cyber', name: 'Siber Parlayan', icon: '🤖', tag: 'Bilim Kurgu' },
  { id: 'cat', name: 'Kedi Gözü', icon: '😼', tag: 'Vahşi' },
];

export const MOUTH_STYLES = [
  { id: 'smile', name: 'Gülümseme', icon: '🙂' },
  { id: 'smirk', name: 'Kendinden Emin', icon: '😏' },
  { id: 'neutral', name: 'Nötr / Ciddi', icon: '😐' },
  { id: 'happy', name: 'Neşeli Açık', icon: '😄' },
  { id: 'cat_mouth', name: 'Kedi Ağzı (:3)', icon: '🐱' },
];

export const MARKING_STYLES = [
  { id: 'none', name: 'İşaret Yok', icon: '🚫' },
  { id: 'blush', name: 'Allık (Blush)', icon: '🌸' },
  { id: 'scar', name: 'Yara İzi', icon: '⚔️' },
  { id: 'freckles', name: 'Çiller', icon: '✨' },
  { id: 'cyber_lines', name: 'Siber Çizgiler', icon: '⚡' },
];

/**
 * Builds the 3D facial features (eyes, eyebrows, mouth, markings) attached to the head socket.
 */
export function buildFace(faceState, colors) {
  const g = new THREE.Group();
  const eyeStyle = faceState.eyes || 'anime_sparkle';
  const mouthStyle = faceState.mouth || 'smile';
  const markingStyle = faceState.marking || 'none';

  const scleraMat = makeMat(0xfafafa, { roughness: 0.25 });
  scleraMat.noOutline = true;
  const irisMat = makeMat(colors.eyes, { roughness: 0.2 });
  const pupilMat = makeMat(0x11131a, { roughness: 0.15 });
  const specMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = makeMat(0x15151e, { roughness: 0.6 });
  const browMat = makeMat(colors.hair, { roughness: 0.6 });

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0.058 * side, 0.145, 0.138);
    eyeGroup.rotation.y = 0.22 * side;

    if (eyeStyle === 'cyber') {
      const glowMat = makeMat(colors.eyes, { emissive: colors.eyes, emissiveIntensity: 1.8 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, 0.014), glowMat);
      bar.userData.isGlow = true;
      eyeGroup.add(bar);
    } else {
      const hScale = eyeStyle === 'cute' ? 1.25 : eyeStyle === 'sharp' ? 0.72 : eyeStyle === 'calm' ? 0.85 : 1.05;
      const wScale = eyeStyle === 'cute' ? 1.1 : 1.0;

      // Sclera
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), scleraMat);
      sclera.scale.set(1.0 * wScale, 1.15 * hScale, 0.45);
      sclera.userData.noOutline = true;
      eyeGroup.add(sclera);

      // Iris
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), irisMat);
      iris.position.set(-0.002 * side, -0.001, 0.007);
      iris.scale.set(0.95 * wScale, 1.12 * hScale, 0.45);
      iris.userData.noOutline = true;
      eyeGroup.add(iris);

      // Pupil
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), pupilMat);
      pupil.position.set(-0.002 * side, -0.001, 0.012);
      pupil.scale.set(eyeStyle === 'cat' ? 0.45 : 0.9, 1.1 * hScale, 0.4);
      pupil.userData.noOutline = true;
      eyeGroup.add(pupil);

      // Specular highlights (Anime sparkle)
      const sp1 = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), specMat);
      sp1.position.set(0.006, 0.008 * hScale, 0.015);
      sp1.userData.isGlow = true;
      eyeGroup.add(sp1);

      if (eyeStyle === 'anime_sparkle' || eyeStyle === 'cute') {
        const sp2 = new THREE.Mesh(new THREE.SphereGeometry(0.003, 6, 6), specMat);
        sp2.position.set(-0.006, -0.006 * hScale, 0.015);
        sp2.userData.isGlow = true;
        eyeGroup.add(sp2);
      }

      // Upper Eyelash / Eyelid
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.056 * wScale, 0.008, 0.016), lashMat);
      lash.position.set(0, 0.024 * hScale, 0.006);
      lash.rotation.z = (eyeStyle === 'sharp' ? -0.18 : 0.06) * side;
      lash.userData.noOutline = true;
      eyeGroup.add(lash);
    }

    // Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.012), browMat);
    brow.position.set(0, 0.046, 0.008);
    brow.rotation.z = (eyeStyle === 'sharp' ? -0.22 : eyeStyle === 'cute' ? 0.14 : 0.04) * side;
    brow.userData.noOutline = true;
    eyeGroup.add(brow);

    g.add(eyeGroup);
  });

  // Subtle sculpted nose
  const noseMat = makeMat(colors.skin, { roughness: 0.6 });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.026, 6), noseMat);
  nose.position.set(0, 0.115, 0.156);
  nose.rotation.x = Math.PI * 0.38;
  nose.userData.noOutline = true;
  g.add(nose);

  // Mouth
  const mouthMat = makeMat(0x2a181c, { roughness: 0.5 });
  const tongueMat = makeMat(0xe06c75, { roughness: 0.4 });
  if (mouthStyle === 'neutral') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.005, 0.008), mouthMat);
    m.position.set(0, 0.068, 0.145);
    m.userData.noOutline = true;
    g.add(m);
  } else if (mouthStyle === 'smirk') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.006, 0.008), mouthMat);
    m.position.set(0.006, 0.070, 0.145);
    m.rotation.z = 0.18;
    m.userData.noOutline = true;
    g.add(m);
  } else if (mouthStyle === 'happy') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mouthMat);
    m.position.set(0, 0.074, 0.138);
    m.scale.set(1.2, 0.9, 0.5);
    m.userData.noOutline = true;
    g.add(m);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), tongueMat);
    t.position.set(0, 0.064, 0.143);
    t.scale.set(1.1, 0.5, 0.4);
    t.userData.noOutline = true;
    g.add(t);
  } else if (mouthStyle === 'cat_mouth') {
    [-1, 1].forEach((s) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 10, Math.PI), mouthMat);
      arc.position.set(0.011 * s, 0.070, 0.144);
      arc.rotation.z = Math.PI;
      arc.userData.noOutline = true;
      g.add(arc);
    });
  } else {
    // smile
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0035, 6, 12, Math.PI * 0.8), mouthMat);
    arc.position.set(0, 0.076, 0.142);
    arc.rotation.z = Math.PI + Math.PI * 0.1;
    arc.userData.noOutline = true;
    g.add(arc);
  }

  // Facial Markings
  if (markingStyle === 'blush') {
    const blushMat = makeMat(0xff7aa2, { transparent: true, opacity: 0.45, roughness: 0.8 });
    [-1, 1].forEach((s) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), blushMat);
      b.position.set(0.076 * s, 0.105, 0.128);
      b.scale.set(1.3, 0.65, 0.3);
      b.rotation.y = 0.35 * s;
      b.userData.noOutline = true;
      g.add(b);
    });
  } else if (markingStyle === 'scar') {
    const scarMat = makeMat(0xa84852, { roughness: 0.6 });
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.068, 0.008), scarMat);
    scar.position.set(0.068, 0.135, 0.138);
    scar.rotation.z = 0.25;
    scar.userData.noOutline = true;
    g.add(scar);
  } else if (markingStyle === 'freckles') {
    const frMat = makeMat(0x8c5238, { roughness: 0.7 });
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 4; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.003, 6, 6), frMat);
        dot.position.set((0.055 + (i % 2) * 0.018) * s, 0.104 + Math.floor(i / 2) * 0.01, 0.141 - (i % 2) * 0.004);
        dot.userData.noOutline = true;
        g.add(dot);
      }
    });
  } else if (markingStyle === 'cyber_lines') {
    const cyMat = makeMat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.4 });
    [-1, 1].forEach((s) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.048, 0.006), cyMat);
      line.position.set(0.088 * s, 0.11, 0.125);
      line.rotation.z = -0.3 * s;
      line.userData.isGlow = true;
      g.add(line);
    });
  }

  return g;
}
