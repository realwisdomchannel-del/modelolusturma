import * as THREE from 'three';

/**
 * Helper to create a standard material with base properties.
 */
export function makeMat(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 1.0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1.0,
    side: opts.side ?? THREE.FrontSide,
    flatShading: !!opts.flatShading,
  });
  return m;
}

/**
 * Creates a smooth anatomical tapered limb using LatheGeometry.
 * Origin is at the top joint (y = 0) extending downward to y = -height.
 */
export function createTaperedLimb(rTop, rMid, rBot, height, segs = 14) {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rTop * 0.92, -height * 0.04),
    new THREE.Vector2(rTop, -height * 0.14),
    new THREE.Vector2(rMid, -height * 0.48),
    new THREE.Vector2(rBot * 1.05, -height * 0.85),
    new THREE.Vector2(rBot * 0.88, -height * 0.97),
    new THREE.Vector2(0.001, -height),
  ];
  pts.reverse();
  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted anatomical torso (origin at pelvis y=0, going up to y=height).
 */
export function createSculptedTorso(height = 0.48, sx = 1.0, sz = 0.72) {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.145, height * 0.05),
    new THREE.Vector2(0.155, height * 0.18),
    new THREE.Vector2(0.128, height * 0.42), // waist
    new THREE.Vector2(0.168, height * 0.76), // chest
    new THREE.Vector2(0.175, height * 0.90), // upper chest
    new THREE.Vector2(0.075, height * 0.99), // neck base
    new THREE.Vector2(0.001, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.scale(sx, 1, sz);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted humanoid head with jaw, chin, and cranium volume.
 */
export function createSculptedHead(isAnime = false) {
  const geo = new THREE.SphereGeometry(0.165, 24, 20);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Elongate vertically slightly
    v.y *= 1.12;
    // Taper jaw/chin below y = 0
    if (v.y < 0) {
      const t = Math.min(1, -v.y / 0.185);
      const jawTaper = isAnime ? (1.0 - 0.42 * t * t) : (1.0 - 0.34 * t * t);
      v.x *= jawTaper;
      v.z *= (1.0 - 0.25 * t * t);
      // Slight forward chin
      if (v.z > 0) {
        v.z += 0.015 * t;
      }
    }
    // Flatten face slightly at front for cleaner eye/mouth placement
    if (v.z > 0.08 && v.y > -0.08 && v.y < 0.08) {
      v.z *= 0.94;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a detailed hand with palm, thumb, and fingers.
 */
export function createDetailedHand(mat, side = 1) {
  const group = new THREE.Group();
  // Palm
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.055, 0.022), mat);
  palm.position.y = -0.026;
  group.add(palm);

  // 4 fingers
  const fingerOffsets = [-0.015, -0.005, 0.005, 0.015];
  const fingerLens = [0.036, 0.042, 0.039, 0.031];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0045, fingerLens[i], 4, 6),
      mat
    );
    f.position.set(fingerOffsets[i] * side, -0.068, 0.002);
    f.rotation.x = 0.12;
    group.add(f);
  }

  // Thumb
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.026, 4, 6), mat);
  thumb.position.set(-0.024 * side, -0.036, 0.012);
  thumb.rotation.z = 0.55 * side;
  thumb.rotation.x = 0.25;
  group.add(thumb);

  return group;
}

/**
 * Creates a tapered, curved 3D hair strand mesh along control points.
 * Great for anime locks, bangs, ponytails, and sculpted hair volume.
 */
export function createHairStrand(points, rStart = 0.032, rEnd = 0.003, radialSegs = 7, tubularSegs = 14) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (p instanceof THREE.Vector3 ? p : new THREE.Vector3(p[0], p[1], p[2])))
  );
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  // Taper radius along the curve u
  const ringSize = radialSegs + 1;
  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    curve.getPointAt(u, center);
    // Smooth bell-to-tip taper
    const radius = rStart * Math.sin(Math.min(1, u * 1.4 + 0.25) * Math.PI * 0.5) * (1 - u * 0.92) + rEnd * u;
    for (let j = 0; j < ringSize; j++) {
      const idx = i * ringSize + j;
      if (idx >= pos.count) continue;
      v.fromBufferAttribute(pos, idx);
      v.sub(center).multiplyScalar(radius).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Clears all children of a THREE.Group safely.
 */
export function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
  }
}
