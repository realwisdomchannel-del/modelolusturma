import * as THREE from 'three';
import {
  makeMat,
  createTaperedLimb,
  createSculptedTorso,
  createSculptedHead,
  createDetailedHand,
  clearGroup,
} from '../parts/geometryHelpers.js';

/**
 * Hierarchical 3D Humanoid Character Rig with articulated joints,
 * proportion scaling, attachment sockets, and procedural animations.
 */
export class CharacterRig {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'CharacterRoot';

    // Core skeleton hierarchy
    this.pelvis = new THREE.Group();
    this.pelvis.name = 'Pelvis';
    this.pelvis.position.y = 0.88;
    this.root.add(this.pelvis);

    this.spine = new THREE.Group();
    this.spine.name = 'Spine';
    this.spine.position.y = 0.06;
    this.pelvis.add(this.spine);

    this.chest = new THREE.Group();
    this.chest.name = 'Chest';
    this.chest.position.y = 0.22;
    this.spine.add(this.chest);

    this.neck = new THREE.Group();
    this.neck.name = 'Neck';
    this.neck.position.y = 0.22;
    this.chest.add(this.neck);

    this.head = new THREE.Group();
    this.head.name = 'Head';
    this.head.position.y = 0.08;
    this.neck.add(this.head);

    // Arms
    this.leftShoulder = new THREE.Group();
    this.leftShoulder.position.set(0.16, 0.155, 0);
    this.chest.add(this.leftShoulder);

    this.leftElbow = new THREE.Group();
    this.leftElbow.position.set(0, -0.25, 0);
    this.leftShoulder.add(this.leftElbow);

    this.leftHand = new THREE.Group();
    this.leftHand.position.set(0, -0.24, 0);
    this.leftElbow.add(this.leftHand);

    this.rightShoulder = new THREE.Group();
    this.rightShoulder.position.set(-0.16, 0.155, 0);
    this.chest.add(this.rightShoulder);

    this.rightElbow = new THREE.Group();
    this.rightElbow.position.set(0, -0.25, 0);
    this.rightShoulder.add(this.rightElbow);

    this.rightHand = new THREE.Group();
    this.rightHand.position.set(0, -0.24, 0);
    this.rightElbow.add(this.rightHand);

    // Legs
    this.leftHip = new THREE.Group();
    this.leftHip.position.set(0.095, -0.02, 0);
    this.pelvis.add(this.leftHip);

    this.leftKnee = new THREE.Group();
    this.leftKnee.position.set(0, -0.40, 0);
    this.leftHip.add(this.leftKnee);

    this.leftFoot = new THREE.Group();
    this.leftFoot.position.set(0, -0.40, 0);
    this.leftKnee.add(this.leftFoot);

    this.rightHip = new THREE.Group();
    this.rightHip.position.set(-0.095, -0.02, 0);
    this.pelvis.add(this.rightHip);

    this.rightKnee = new THREE.Group();
    this.rightKnee.position.set(0, -0.40, 0);
    this.rightHip.add(this.rightKnee);

    this.rightFoot = new THREE.Group();
    this.rightFoot.position.set(0, -0.40, 0);
    this.rightKnee.add(this.rightFoot);

    // Attachment sockets for modular parts
    this.sockets = {
      body: new THREE.Group(),
      headBase: new THREE.Group(),
      face: new THREE.Group(),
      hair: new THREE.Group(),
      hat: new THREE.Group(),
      eyewear: new THREE.Group(),
      neckAcc: new THREE.Group(),
      backAcc: new THREE.Group(),
      topChest: new THREE.Group(),
      topArmL: new THREE.Group(),
      topArmR: new THREE.Group(),
      bottomPelvis: new THREE.Group(),
      bottomLegL: new THREE.Group(),
      bottomLegR: new THREE.Group(),
      shoeL: new THREE.Group(),
      shoeR: new THREE.Group(),
      handItemR: new THREE.Group(),
      handItemL: new THREE.Group(),
    };

    this.chest.add(this.sockets.topChest);
    this.chest.add(this.sockets.backAcc);
    this.neck.add(this.sockets.neckAcc);
    this.leftShoulder.add(this.sockets.topArmL);
    this.rightShoulder.add(this.sockets.topArmR);

    this.pelvis.add(this.sockets.bottomPelvis);
    this.leftHip.add(this.sockets.bottomLegL);
    this.rightHip.add(this.sockets.bottomLegR);
    this.leftFoot.add(this.sockets.shoeL);
    this.rightFoot.add(this.sockets.shoeR);

    this.head.add(this.sockets.headBase);
    this.head.add(this.sockets.face);
    this.head.add(this.sockets.hair);
    this.head.add(this.sockets.hat);
    this.head.add(this.sockets.eyewear);

    this.rightHand.add(this.sockets.handItemR);
    this.leftHand.add(this.sockets.handItemL);

    // Animation state
    this.animName = 'idle';
    this.animTime = 0;
    this.animSpeed = 1.0;
    this.animPlaying = true;
  }

  /**
   * Rebuilds the base anatomical body meshes (skin) based on colors & proportions.
   */
  buildBaseBody(state) {
    const skinMat = makeMat(state.colors.skin, { roughness: 0.62, metalness: 0.02 });
    const isAnime = state.style === 'anime';

    // Clear previous body meshes
    [
      this.sockets.body,
      this.sockets.headBase,
    ].forEach(clearGroup);

    // Remove old skin meshes from joints
    const cleanJoint = (g) => {
      for (let i = g.children.length - 1; i >= 0; i--) {
        if (g.children[i].userData?.isBaseBody) g.remove(g.children[i]);
      }
    };
    [
      this.pelvis, this.spine, this.chest, this.neck,
      this.leftShoulder, this.leftElbow, this.leftHand,
      this.rightShoulder, this.rightElbow, this.rightHand,
      this.leftHip, this.leftKnee, this.leftFoot,
      this.rightHip, this.rightKnee, this.rightFoot,
    ].forEach(cleanJoint);

    const addSkin = (parent, mesh) => {
      mesh.userData.isBaseBody = true;
      parent.add(mesh);
    };

    // Sculpted Torso
    const torso = new THREE.Mesh(createSculptedTorso(0.46, 1.0, 0.72), skinMat);
    torso.position.y = -0.02;
    addSkin(this.spine, torso);

    // Pelvis / Hips bridge
    const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), skinMat);
    pelvisMesh.scale.set(1.02, 0.72, 0.76);
    pelvisMesh.position.y = 0.01;
    addSkin(this.pelvis, pelvisMesh);

    // Neck
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.12, 14), skinMat);
    neckMesh.position.y = 0.03;
    addSkin(this.neck, neckMesh);

    // Sculpted Head + Ears
    const headMesh = new THREE.Mesh(createSculptedHead(isAnime), skinMat);
    headMesh.position.y = 0.14;
    this.sockets.headBase.add(headMesh);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.034, 10, 10);
    earGeo.scale(0.45, 1.0, 0.65);
    const earL = new THREE.Mesh(earGeo, skinMat);
    earL.position.set(0.162, 0.13, -0.01);
    earL.rotation.z = -0.15;
    this.sockets.headBase.add(earL);

    const earR = new THREE.Mesh(earGeo, skinMat);
    earR.position.set(-0.162, 0.13, -0.01);
    earR.rotation.z = 0.15;
    this.sockets.headBase.add(earR);

    // Shoulder / Trapezius bridge (blends torso smoothly into arms & neck)
    const shoulderBridge = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), skinMat);
    shoulderBridge.scale.set(1.65, 0.52, 0.72);
    shoulderBridge.position.set(0, 0.16, 0);
    addSkin(this.chest, shoulderBridge);

    // Rounded deltoid shoulder caps
    const deltoidGeo = new THREE.SphereGeometry(0.056, 14, 12);
    deltoidGeo.scale(1.0, 1.08, 0.92);
    const deltL = new THREE.Mesh(deltoidGeo, skinMat);
    deltL.position.set(0, -0.015, 0);
    addSkin(this.leftShoulder, deltL);

    const deltR = new THREE.Mesh(deltoidGeo, skinMat);
    deltR.position.set(0, -0.015, 0);
    addSkin(this.rightShoulder, deltR);

    // Arms (Upper + Forearm + Detailed Hands)
    const upperArmGeo = createTaperedLimb(0.052, 0.046, 0.042, 0.25, 12);
    const foreArmGeo = createTaperedLimb(0.042, 0.038, 0.030, 0.24, 12);

    const uaL = new THREE.Mesh(upperArmGeo, skinMat);
    addSkin(this.leftShoulder, uaL);
    const faL = new THREE.Mesh(foreArmGeo, skinMat);
    addSkin(this.leftElbow, faL);
    const handL = createDetailedHand(skinMat, 1);
    addSkin(this.leftHand, handL);

    const uaR = new THREE.Mesh(upperArmGeo, skinMat);
    addSkin(this.rightShoulder, uaR);
    const faR = new THREE.Mesh(foreArmGeo, skinMat);
    addSkin(this.rightElbow, faR);
    const handR = createDetailedHand(skinMat, -1);
    addSkin(this.rightHand, handR);

    // Legs (Thigh + Shin)
    const thighGeo = createTaperedLimb(0.078, 0.068, 0.054, 0.40, 14);
    const shinGeo = createTaperedLimb(0.054, 0.050, 0.036, 0.40, 14);

    const thL = new THREE.Mesh(thighGeo, skinMat);
    addSkin(this.leftHip, thL);
    const shL = new THREE.Mesh(shinGeo, skinMat);
    addSkin(this.leftKnee, shL);

    const thR = new THREE.Mesh(thighGeo, skinMat);
    addSkin(this.rightHip, thR);
    const shR = new THREE.Mesh(shinGeo, skinMat);
    addSkin(this.rightKnee, shR);

    // Sculpted Bare Feet (visible when barefoot or in sandals, tucked inside closed shoes)
    const buildBareFoot = () => {
      const f = new THREE.Group();
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
      heel.scale.set(0.95, 0.72, 1.15);
      heel.position.set(0, -0.012, -0.005);
      f.add(heel);

      const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.075, 6, 10), skinMat);
      bridge.rotation.x = Math.PI / 2;
      bridge.scale.set(1.15, 1.0, 0.65);
      bridge.position.set(0, -0.016, 0.038);
      f.add(bridge);

      const toes = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), skinMat);
      toes.scale.set(1.05, 0.45, 0.85);
      toes.position.set(0, -0.021, 0.082);
      f.add(toes);
      return f;
    };
    addSkin(this.leftFoot, buildBareFoot());
    addSkin(this.rightFoot, buildBareFoot());

    this.applyProportions(state.proportions);
  }

  applyProportions(p) {
    if (!p) return;
    this.root.scale.set(p.width, p.height, p.width);
    const hScale = p.headScale;
    this.head.scale.set(hScale, hScale, hScale);
    this.chest.scale.set(p.shoulderWidth, 1, 1);
  }

  clearAllPartSockets() {
    const partKeys = [
      'face', 'hair', 'hat', 'eyewear', 'neckAcc', 'backAcc',
      'topChest', 'topArmL', 'topArmR',
      'bottomPelvis', 'bottomLegL', 'bottomLegR',
      'shoeL', 'shoeR', 'handItemR', 'handItemL',
    ];
    for (const k of partKeys) {
      clearGroup(this.sockets[k]);
    }
  }

  setAnimation(name) {
    this.animName = name;
  }

  _resetPose() {
    this.pelvis.position.set(0, 0.88, 0);
    this.pelvis.rotation.set(0, 0, 0);
    this.spine.rotation.set(0, 0, 0);
    this.chest.rotation.set(0, 0, 0);
    this.neck.rotation.set(0, 0, 0);
    this.head.rotation.set(0, 0, 0);

    this.leftShoulder.rotation.set(0, 0, 0.14);
    this.leftElbow.rotation.set(-0.1, 0, 0);
    this.leftHand.rotation.set(0, 0, 0);

    this.rightShoulder.rotation.set(0, 0, -0.14);
    this.rightElbow.rotation.set(-0.1, 0, 0);
    this.rightHand.rotation.set(0, 0, 0);

    this.leftHip.rotation.set(0, 0, 0);
    this.leftKnee.rotation.set(0, 0, 0);
    this.leftFoot.rotation.set(0, 0, 0);

    this.rightHip.rotation.set(0, 0, 0);
    this.rightKnee.rotation.set(0, 0, 0);
    this.rightFoot.rotation.set(0, 0, 0);
  }

  update(dt) {
    if (this.animPlaying) {
      this.animTime += dt * this.animSpeed;
    }
    const t = this.animTime;
    this._resetPose();

    switch (this.animName) {
      case 'tpose':
        this.leftShoulder.rotation.z = Math.PI * 0.48;
        this.rightShoulder.rotation.z = -Math.PI * 0.48;
        this.leftElbow.rotation.x = 0;
        this.rightElbow.rotation.x = 0;
        break;

      case 'walk': {
        const w = t * 5.2;
        const s = Math.sin(w);
        const c = Math.cos(w);
        this.pelvis.position.y = 0.88 + Math.abs(c) * 0.035;
        this.pelvis.rotation.y = s * 0.08;
        this.chest.rotation.y = -s * 0.1;

        this.leftHip.rotation.x = s * 0.55;
        this.leftKnee.rotation.x = Math.max(0, -c * 0.65);
        this.rightHip.rotation.x = -s * 0.55;
        this.rightKnee.rotation.x = Math.max(0, c * 0.65);

        this.leftShoulder.rotation.x = -s * 0.45;
        this.leftElbow.rotation.x = -0.25 - Math.max(0, s * 0.25);
        this.rightShoulder.rotation.x = s * 0.45;
        this.rightElbow.rotation.x = -0.25 - Math.max(0, -s * 0.25);
        break;
      }

      case 'run': {
        const w = t * 9.5;
        const s = Math.sin(w);
        const c = Math.cos(w);
        this.pelvis.position.y = 0.86 + Math.abs(c) * 0.06;
        this.spine.rotation.x = 0.16;
        this.pelvis.rotation.y = s * 0.14;
        this.chest.rotation.y = -s * 0.18;

        this.leftHip.rotation.x = s * 0.9;
        this.leftKnee.rotation.x = Math.max(0.1, -c * 1.15);
        this.rightHip.rotation.x = -s * 0.9;
        this.rightKnee.rotation.x = Math.max(0.1, c * 1.15);

        this.leftShoulder.rotation.x = -s * 0.85;
        this.leftElbow.rotation.x = -1.1;
        this.rightShoulder.rotation.x = s * 0.85;
        this.rightElbow.rotation.x = -1.1;
        break;
      }

      case 'jump': {
        const p = (t * 2.4) % (Math.PI * 2);
        const air = Math.max(0, Math.sin(p));
        this.pelvis.position.y = 0.88 + air * 0.42;
        this.leftHip.rotation.x = -air * 0.45;
        this.leftKnee.rotation.x = air * 0.75;
        this.rightHip.rotation.x = -air * 0.25;
        this.rightKnee.rotation.x = air * 0.45;
        this.leftShoulder.rotation.z = 0.2 + air * 1.2;
        this.rightShoulder.rotation.z = -0.2 - air * 1.2;
        break;
      }

      case 'slash': {
        const w = t * 3.5;
        const s = Math.sin(w);
        this.pelvis.rotation.y = -0.3 + s * 0.45;
        this.chest.rotation.y = -0.2 + s * 0.5;
        this.spine.rotation.x = 0.12;
        this.rightShoulder.rotation.set(-1.1 + s * 0.9, 0.2, -0.45);
        this.rightElbow.rotation.x = -0.5 + s * 0.3;
        this.leftShoulder.rotation.set(-0.35, 0, 0.35);
        this.leftElbow.rotation.x = -0.6;
        this.leftHip.rotation.x = -0.25;
        this.leftKnee.rotation.x = 0.3;
        this.rightHip.rotation.x = 0.22;
        break;
      }

      case 'dance': {
        const w = t * 5.0;
        const s = Math.sin(w);
        const c = Math.cos(w * 0.5);
        this.pelvis.position.y = 0.88 + Math.abs(s) * 0.05;
        this.pelvis.rotation.z = c * 0.1;
        this.chest.rotation.z = -c * 0.12;
        this.head.rotation.z = c * 0.12;
        this.leftShoulder.rotation.set(-0.5 + s * 0.4, 0, 0.8 + c * 0.3);
        this.leftElbow.rotation.x = -0.8;
        this.rightShoulder.rotation.set(-0.5 - s * 0.4, 0, -0.8 + c * 0.3);
        this.rightElbow.rotation.x = -0.8;
        this.leftHip.rotation.x = Math.max(0, s * 0.25);
        this.leftKnee.rotation.x = Math.max(0, -s * 0.3);
        this.rightHip.rotation.x = Math.max(0, -s * 0.25);
        this.rightKnee.rotation.x = Math.max(0, s * 0.3);
        break;
      }

      case 'idle':
      default: {
        const b = Math.sin(t * 2.1);
        const sway = Math.sin(t * 1.05);
        this.pelvis.position.y = 0.88 + b * 0.008;
        this.chest.rotation.x = b * 0.025;
        this.head.rotation.y = sway * 0.05;
        this.head.rotation.x = -b * 0.015;
        this.leftShoulder.rotation.z = 0.14 + b * 0.02;
        this.rightShoulder.rotation.z = -0.14 - b * 0.02;
        this.leftElbow.rotation.x = -0.14;
        this.rightElbow.rotation.x = -0.14;
        break;
      }
    }
  }
}
