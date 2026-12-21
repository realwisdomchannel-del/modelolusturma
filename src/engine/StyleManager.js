import * as THREE from 'three';

/**
 * Manages material conversion and inverted-hull anime outlines
 * across the 3 rendering modes: 'stylized', 'anime', 'pixel'.
 */
export class StyleManager {
  constructor() {
    this.mode = 'stylized'; // 'stylized' | 'anime' | 'pixel'
    this.outlineThickness = 1.0;
    this.toonGradient = this._createToonGradient([60, 145, 225, 255]);
    this.pixelGradient = this._createToonGradient([80, 175, 255]);
    this.outlineMaterial = new THREE.MeshBasicMaterial({
      color: 0x11121a,
      side: THREE.BackSide,
    });
  }

  _createToonGradient(steps) {
    const data = new Uint8Array(steps.length * 4);
    for (let i = 0; i < steps.length; i++) {
      const v = steps[i];
      data[i * 4] = v;
      data[i * 4 + 1] = v;
      data[i * 4 + 2] = v;
      data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  setMode(mode) {
    this.mode = mode;
  }

  setOutlineThickness(val) {
    this.outlineThickness = val;
  }

  /**
   * Applies the active visual style to all meshes in the character root.
   */
  applyToRoot(root) {
    if (!root) return;

    // First remove existing outline meshes
    const toRemove = [];
    root.traverse((obj) => {
      if (obj.userData && obj.userData.isOutline) {
        toRemove.push(obj);
      }
    });
    for (const o of toRemove) {
      if (o.parent) o.parent.remove(o);
    }

    root.traverse((obj) => {
      if (!obj.isMesh || obj.userData?.isOutline) return;

      // Save original material properties once
      if (!obj.userData.baseMat) {
        const src = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        obj.userData.baseMat = {
          color: src.color ? src.color.clone() : new THREE.Color(0xffffff),
          roughness: src.roughness ?? 0.55,
          metalness: src.metalness ?? 0.05,
          emissive: src.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
          emissiveIntensity: src.emissiveIntensity ?? 1,
          transparent: !!src.transparent,
          opacity: src.opacity ?? 1,
          side: src.side ?? THREE.FrontSide,
          flatShading: !!src.flatShading,
          noOutline: !!obj.userData.noOutline,
          isGlow: !!obj.userData.isGlow,
        };
      }

      const base = obj.userData.baseMat;

      if (base.isGlow) {
        obj.material = new THREE.MeshBasicMaterial({
          color: base.color,
          transparent: base.transparent,
          opacity: base.opacity,
          side: base.side,
        });
        return;
      }

      if (this.mode === 'stylized') {
        obj.material = new THREE.MeshStandardMaterial({
          color: base.color,
          roughness: base.roughness,
          metalness: base.metalness,
          emissive: base.emissive,
          emissiveIntensity: base.emissiveIntensity,
          transparent: base.transparent,
          opacity: base.opacity,
          side: base.side,
          flatShading: base.flatShading,
        });
      } else if (this.mode === 'anime') {
        obj.material = new THREE.MeshToonMaterial({
          color: base.color,
          gradientMap: this.toonGradient,
          emissive: base.emissive,
          emissiveIntensity: base.emissiveIntensity * 0.6,
          transparent: base.transparent,
          opacity: base.opacity,
          side: base.side,
        });

        // Add inverted-hull outline if thickness > 0 and not excluded
        if (this.outlineThickness > 0.01 && !base.noOutline && !base.transparent) {
          const outline = new THREE.Mesh(obj.geometry, this.outlineMaterial);
          outline.userData.isOutline = true;
          // Scale slightly along normals via uniform scale per mesh
          const s = 1 + 0.022 * this.outlineThickness;
          outline.scale.set(s, s, s);
          outline.castShadow = false;
          outline.receiveShadow = false;
          obj.add(outline);
        }
      } else if (this.mode === 'pixel') {
        obj.material = new THREE.MeshToonMaterial({
          color: base.color,
          gradientMap: this.pixelGradient,
          emissive: base.emissive,
          emissiveIntensity: base.emissiveIntensity,
          transparent: base.transparent,
          opacity: base.opacity,
          side: base.side,
        });
      }

      obj.castShadow = !base.transparent;
      obj.receiveShadow = !base.transparent;
    });
  }
}
