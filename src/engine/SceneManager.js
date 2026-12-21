import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Manages the Three.js WebGLRenderer, studio lighting, camera presets,
 * backgrounds, and the Pixel Indie post-processing render pass.
 */
export class SceneManager {
  constructor(container) {
    this.container = container;
    this.width = container.clientWidth || 800;
    this.height = container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, this.width / this.height, 0.1, 100);
    this.camera.position.set(0.6, 1.35, 3.6);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true, // Needed for PNG capture
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 1.0, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.1;
    this.controls.maxDistance = 8.0;
    this.controls.maxPolarAngle = Math.PI * 0.54;
    this.controls.update();

    this.pixelMode = false;
    this.pixelSize = 4;
    this.pixelDither = true;
    this.bgMode = 'studio';

    this._setupLights();
    this._setupStage();
    this._setupPixelPass();
    this.setBackground('studio');

    window.addEventListener('resize', () => this.resize());
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x2a2e3d, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff6ea, 1.85);
    this.keyLight.position.set(2.8, 4.5, 3.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 14;
    const d = 2.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d * 1.4;
    this.keyLight.shadow.camera.bottom = -d * 0.5;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0x8bb4ff, 0.7);
    this.fillLight.position.set(-3.0, 2.2, 1.5);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xc4b5fd, 1.15);
    this.rimLight.position.set(0.0, 3.2, -3.5);
    this.scene.add(this.rimLight);
  }

  _setupStage() {
    // Sleek studio turntable pedestal
    const pedGeo = new THREE.CylinderGeometry(0.92, 1.0, 0.06, 48);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1d212e,
      roughness: 0.45,
      metalness: 0.35,
    });
    this.pedestal = new THREE.Mesh(pedGeo, pedMat);
    this.pedestal.position.y = -0.03;
    this.pedestal.receiveShadow = true;
    this.scene.add(this.pedestal);

    // Subtle glowing ring on pedestal
    const ringGeo = new THREE.RingGeometry(0.88, 0.91, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.55,
    });
    this.pedestalRing = new THREE.Mesh(ringGeo, ringMat);
    this.pedestalRing.position.y = 0.002;
    this.scene.add(this.pedestalRing);

    // Subtle grid
    this.grid = new THREE.GridHelper(8, 16, 0x33394d, 0x222634);
    this.grid.position.y = -0.06;
    this.scene.add(this.grid);
  }

  _setupPixelPass() {
    this.pixelScene = new THREE.Scene();
    this.pixelCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const lowW = Math.max(64, Math.floor(this.width / this.pixelSize));
    const lowH = Math.max(64, Math.floor(this.height / this.pixelSize));

    this.pixelRT = new THREE.WebGLRenderTarget(lowW, lowH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
    });

    this.pixelQuadMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.pixelRT.texture },
        uDither: { value: 1.0 },
        uResolution: { value: new THREE.Vector2(lowW, lowH) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uDither;
        uniform vec2 uResolution;
        varying vec2 vUv;

        // 4x4 Bayer matrix normalized
        float bayer4x4(vec2 pos) {
          int x = int(mod(pos.x, 4.0));
          int y = int(mod(pos.y, 4.0));
          int index = x + y * 4;
          float m = 0.0;
          if (index == 0) m = 0.0; else if (index == 1) m = 8.0; else if (index == 2) m = 2.0; else if (index == 3) m = 10.0;
          else if (index == 4) m = 12.0; else if (index == 5) m = 4.0; else if (index == 6) m = 14.0; else if (index == 7) m = 6.0;
          else if (index == 8) m = 3.0; else if (index == 9) m = 11.0; else if (index == 10) m = 1.0; else if (index == 11) m = 9.0;
          else if (index == 12) m = 15.0; else if (index == 13) m = 7.0; else if (index == 14) m = 13.0; else m = 5.0;
          return (m / 16.0) - 0.5;
        }

        void main() {
          vec4 col = texture2D(tDiffuse, vUv);
          if (col.a < 0.05) {
            gl_FragColor = col;
            return;
          }
          if (uDither > 0.5) {
            vec2 px = floor(vUv * uResolution);
            float d = bayer4x4(px) * 0.06;
            float levels = 14.0;
            col.rgb = floor((col.rgb + d) * levels + 0.5) / levels;
          }
          gl_FragColor = col;
        }
      `,
      transparent: true,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pixelQuadMat);
    this.pixelScene.add(quad);
  }

  setPixelMode(enabled, pixelSize = 4, dither = true) {
    this.pixelMode = enabled;
    this.pixelSize = pixelSize;
    this.pixelDither = dither;
    this.pixelQuadMat.uniforms.uDither.value = dither ? 1.0 : 0.0;
    this._resizePixelRT();
  }

  _resizePixelRT() {
    const lowW = Math.max(48, Math.floor(this.width / this.pixelSize));
    const lowH = Math.max(48, Math.floor(this.height / this.pixelSize));
    this.pixelRT.setSize(lowW, lowH);
    this.pixelQuadMat.uniforms.uResolution.value.set(lowW, lowH);
  }

  setCameraPreset(preset) {
    switch (preset) {
      case 'face':
        this.camera.position.set(0.15, 1.55, 1.45);
        this.controls.target.set(0, 1.45, 0);
        break;
      case 'back':
        this.camera.position.set(0.0, 1.35, -3.4);
        this.controls.target.set(0, 1.0, 0);
        break;
      case 'threequarter':
        this.camera.position.set(2.1, 1.45, 2.7);
        this.controls.target.set(0, 1.0, 0);
        break;
      case 'full':
      default:
        this.camera.position.set(0.55, 1.35, 3.6);
        this.controls.target.set(0, 1.0, 0);
        break;
    }
    this.controls.update();
  }

  setBackground(mode) {
    this.bgMode = mode;
    const wrap = this.container.parentElement;
    if (mode === 'transparent') {
      this.scene.background = null;
      this.renderer.setClearColor(0x000000, 0);
      this.pedestal.visible = false;
      this.pedestalRing.visible = false;
      this.grid.visible = false;
      if (wrap) wrap.style.background = 'repeating-conic-gradient(#1b1f2a 0% 25%, #141720 0% 50%) 50% / 24px 24px';
    } else if (mode === 'sunset') {
      this.scene.background = new THREE.Color(0x2a1829);
      this.renderer.setClearColor(0x2a1829, 1);
      this.pedestal.visible = true;
      this.pedestalRing.visible = true;
      this.pedestalRing.material.color.setHex(0xf97316);
      this.grid.visible = true;
      if (wrap) wrap.style.background = '';
    } else if (mode === 'cyber') {
      this.scene.background = new THREE.Color(0x080d1a);
      this.renderer.setClearColor(0x080d1a, 1);
      this.pedestal.visible = true;
      this.pedestalRing.visible = true;
      this.pedestalRing.material.color.setHex(0x06b6d4);
      this.grid.visible = true;
      if (wrap) wrap.style.background = '';
    } else {
      // studio
      this.scene.background = null;
      this.renderer.setClearColor(0x000000, 0);
      this.pedestal.visible = true;
      this.pedestalRing.visible = true;
      this.pedestalRing.material.color.setHex(0x6366f1);
      this.grid.visible = true;
      if (wrap) wrap.style.background = 'radial-gradient(circle at 50% 40%, #242938 0%, #101218 100%)';
    }
  }

  setLightIntensity(keyVal, rimVal) {
    this.keyLight.intensity = keyVal;
    this.rimLight.intensity = rimVal;
  }

  resize() {
    this.width = this.container.clientWidth || 800;
    this.height = this.container.clientHeight || 600;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this._resizePixelRT();
  }

  render() {
    this.controls.update();
    if (this.pixelMode) {
      this.renderer.setRenderTarget(this.pixelRT);
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);
      this.renderer.setRenderTarget(null);
      this.renderer.clear();
      this.renderer.render(this.pixelScene, this.pixelCamera);
    } else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
    }
  }
}
