import * as THREE from 'three';
import { SceneManager } from './engine/SceneManager.js';
import { StyleManager } from './engine/StyleManager.js';
import { CharacterRig } from './engine/CharacterRig.js';
import { HAIR_CATALOG } from './parts/hairCatalog.js';
import { EYE_STYLES, MOUTH_STYLES, MARKING_STYLES, buildFace } from './parts/faceCatalog.js';
import { TOP_CATALOG, BOTTOM_CATALOG, SHOE_CATALOG } from './parts/clothingCatalog.js';
import {
  HAT_CATALOG,
  EYEWEAR_CATALOG,
  BACK_CATALOG,
  HAND_CATALOG,
  NECK_CATALOG,
} from './parts/accessoryCatalog.js';
import { CHARACTER_PRESETS } from './presets.js';
import { exportCharacterGLB, exportViewportPNG } from './exporters.js';

const CATEGORIES = [
  { id: 'hair', name: 'Saç', icon: '💇', title: 'Saç Stilleri', items: HAIR_CATALOG },
  { id: 'eyes', name: 'Göz', icon: '👁️', title: 'Göz Stilleri', items: EYE_STYLES },
  { id: 'mouth', name: 'Ağız', icon: '👄', title: 'İfade & Ağız', items: MOUTH_STYLES },
  { id: 'marking', name: 'Detay', icon: '✨', title: 'Yüz İşaretleri', items: MARKING_STYLES },
  { id: 'top', name: 'Üst', icon: '👕', title: 'Üst Giyim & Zırh', items: TOP_CATALOG },
  { id: 'bottom', name: 'Alt', icon: '👖', title: 'Alt Giyim', items: BOTTOM_CATALOG },
  { id: 'shoes', name: 'Ayak', icon: '👟', title: 'Ayakkabı & Çizme', items: SHOE_CATALOG },
  { id: 'hat', name: 'Şapka', icon: '🎩', title: 'Şapka & Başlık', items: HAT_CATALOG },
  { id: 'eyewear', name: 'Gözlük', icon: '👓', title: 'Gözlük & Maske', items: EYEWEAR_CATALOG },
  { id: 'back', name: 'Sırt', icon: '🪽', title: 'Sırt Aksesuarı', items: BACK_CATALOG },
  { id: 'hand', name: 'El', icon: '🗡️', title: 'El Eşyası', items: HAND_CATALOG },
  { id: 'neck', name: 'Boyun', icon: '🧣', title: 'Boyun & Takı', items: NECK_CATALOG },
];

const CATEGORY_COLOR_MAP = {
  hair: ['hair', 'hairTip'],
  eyes: ['eyes'],
  mouth: [],
  marking: ['accent'],
  top: ['topPrimary', 'topSecondary', 'accent', 'metal'],
  bottom: ['bottom', 'topSecondary', 'accent', 'metal'],
  shoes: ['shoes', 'accent', 'metal'],
  hat: ['accessory', 'accent', 'hair'],
  eyewear: ['accessory', 'metal', 'accent'],
  back: ['accessory', 'accent', 'metal'],
  hand: ['accent', 'metal'],
  neck: ['accent', 'metal'],
};

const COLOR_FIELDS = [
  { key: 'skin', label: 'Ten Rengi', swatches: ['#fde2d2', '#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#d8b4fe', '#a7f3d0'] },
  { key: 'hair', label: 'Saç Ana Renk', swatches: ['#1e2230', '#4a3222', '#d97706', '#facc15', '#ec4899', '#38bdf8', '#f8fafc'] },
  { key: 'hairTip', label: 'Saç Ucu / Vurgu', swatches: ['#38bdf8', '#a855f7', '#f43f5e', '#10b981', '#fde047', '#f8fafc', '#1e2230'] },
  { key: 'eyes', label: 'Göz Rengi', swatches: ['#38bdf8', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#1e293b'] },
  { key: 'topPrimary', label: 'Üst Ana Renk', swatches: ['#1f2937', '#312e81', '#dc2626', '#059669', '#d97706', '#f8fafc'] },
  { key: 'topSecondary', label: 'Üst İkincil', swatches: ['#f8fafc', '#94a3b8', '#1e293b', '#fef3c7', '#f472b6'] },
  { key: 'bottom', label: 'Alt Renk', swatches: ['#1e293b', '#334155', '#1e1b4b', '#3f3f46', '#78350f'] },
  { key: 'shoes', label: 'Ayakkabı', swatches: ['#ef4444', '#18181b', '#f8fafc', '#2563eb', '#92400e'] },
  { key: 'accessory', label: 'Aksesuar', swatches: ['#1f2937', '#312e81', '#059669', '#be123c', '#f59e0b'] },
  { key: 'accent', label: 'Vurgu / Parlama', swatches: ['#6366f1', '#06b6d4', '#ec4899', '#f59e0b', '#10b981', '#ef4444'] },
  { key: 'metal', label: 'Metal / Zırh', swatches: ['#cbd5e1', '#94a3b8', '#fbbf24', '#475569'] },
];

class App {
  constructor() {
    this.state = structuredClone(CHARACTER_PRESETS[0].state);
    this.activeCategory = null;
    this.searchQuery = '';

    const container = document.getElementById('viewport-canvas-container');
    this.sceneManager = new SceneManager(container);
    this.styleManager = new StyleManager();
    this.rig = new CharacterRig();
    this.sceneManager.scene.add(this.rig.root);

    this._initUI();
    this._rebuildCharacter();
    this._animate();
  }

  _initUI() {
    this._renderCategories();
    this._renderParts();
    this._renderColorsTab();
    this._renderBodyTab();
    this._renderSceneTab();
    this._renderPresetsModal();

    // Style Switcher
    document.querySelectorAll('.style-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setStyle(btn.dataset.style);
      });
    });

    // Search
    document.getElementById('part-search').addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this._renderParts();
    });

    // Camera presets
    document.querySelectorAll('.cam-pills .pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cam-pills .pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.sceneManager.setCameraPreset(btn.dataset.cam);
      });
    });

    // Background presets
    document.querySelectorAll('.bg-pills .pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.bg-pills .pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.sceneManager.setBackground(btn.dataset.bg);
      });
    });

    // Pixel Controls
    const pxSlider = document.getElementById('pixel-size-slider');
    const pxDither = document.getElementById('pixel-dither-toggle');
    const updatePixel = () => {
      const sz = Number(pxSlider.value);
      document.getElementById('pixel-size-val').textContent = `${sz}px`;
      this.sceneManager.setPixelMode(this.state.style === 'pixel', sz, pxDither.checked);
    };
    pxSlider.addEventListener('input', updatePixel);
    pxDither.addEventListener('change', updatePixel);

    // Anime Outline Controls
    const outSlider = document.getElementById('outline-slider');
    outSlider.addEventListener('input', () => {
      const val = Number(outSlider.value);
      document.getElementById('outline-val').textContent = val.toFixed(1);
      this.styleManager.setOutlineThickness(val);
      this.styleManager.applyToRoot(this.rig.root);
    });

    // Animation Controls
    const playBtn = document.getElementById('btn-anim-play');
    playBtn.addEventListener('click', () => {
      this.rig.animPlaying = !this.rig.animPlaying;
      playBtn.textContent = this.rig.animPlaying ? '⏸' : '▶';
    });

    document.querySelectorAll('.anim-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.anim-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.rig.setAnimation(btn.dataset.anim);
      });
    });

    document.getElementById('anim-speed-slider').addEventListener('input', (e) => {
      this.rig.animSpeed = Number(e.target.value);
    });

    // Inspector Tabs
    document.querySelectorAll('.itab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.itab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        ['colors', 'body', 'scene'].forEach((id) => {
          document.getElementById(`tab-${id}`).classList.toggle('hidden', id !== tab.dataset.tab);
        });
      });
    });

    // Topbar Actions
    document.getElementById('btn-randomize').addEventListener('click', () => this.randomize());
    document.getElementById('btn-export-png').addEventListener('click', () => {
      exportViewportPNG(this.sceneManager);
      this._toast('PNG görüntüsü indirildi!');
    });
    document.getElementById('btn-export-glb').addEventListener('click', async () => {
      this._toast('GLB modeli hazırlanıyor...');
      await exportCharacterGLB(this.rig.root);
      this._toast('GLB 3D model indirildi!');
    });

    // Save / Load JSON
    document.getElementById('btn-save-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'charaforge-preset.json';
      a.click();
      URL.revokeObjectURL(url);
      this._toast('Karakter JSON olarak kaydedildi!');
    });

    const fileInput = document.getElementById('file-load-json');
    document.getElementById('btn-load-json').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed.parts && parsed.colors) {
            this.state = parsed;
            this.setStyle(this.state.style || 'stylized', false);
            this._rebuildCharacter();
            this._renderParts();
            this._renderColorsTab();
            this._renderBodyTab();
            this._toast('Karakter yüklendi!');
          }
        } catch {
          this._toast('Geçersiz JSON dosyası!');
        }
      };
      reader.readAsText(file);
      fileInput.value = '';
    });

    // Presets Modal
    const modal = document.getElementById('presets-modal');
    document.getElementById('btn-presets').addEventListener('click', () => modal.classList.remove('hidden'));
    document.getElementById('btn-close-presets').addEventListener('click', () => modal.classList.add('hidden'));
    modal.querySelector('.modal-backdrop').addEventListener('click', () => modal.classList.add('hidden'));

    // Sync initial style UI
    this.setStyle(this.state.style, false);
  }

  setStyle(style, rebuild = true) {
    this.state.style = style;
    this.styleManager.setMode(style);

    document.querySelectorAll('.style-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.style === style);
    });

    document.getElementById('pixel-controls').classList.toggle('hidden', style !== 'pixel');
    document.getElementById('anime-controls').classList.toggle('hidden', style !== 'anime');

    const pxSlider = document.getElementById('pixel-size-slider');
    const pxDither = document.getElementById('pixel-dither-toggle');
    this.sceneManager.setPixelMode(style === 'pixel', Number(pxSlider.value), pxDither.checked);

    if (rebuild) {
      this._rebuildCharacter();
    }
  }

  _rebuildCharacter() {
    this.rig.buildBaseBody(this.state);
    this.rig.clearAllPartSockets();

    const { parts, colors } = this.state;

    // Face
    const faceGroup = buildFace({ eyes: parts.eyes, mouth: parts.mouth, marking: parts.marking }, colors);
    this.rig.sockets.face.add(faceGroup);

    // Hair
    const hairItem = HAIR_CATALOG.find((h) => h.id === parts.hair);
    if (hairItem) this.rig.sockets.hair.add(hairItem.build(colors));

    // Clothing
    const topItem = TOP_CATALOG.find((t) => t.id === parts.top);
    if (topItem) topItem.attach(this.rig.sockets, colors);

    const botItem = BOTTOM_CATALOG.find((b) => b.id === parts.bottom);
    if (botItem) botItem.attach(this.rig.sockets, colors);

    const shoeItem = SHOE_CATALOG.find((s) => s.id === parts.shoes);
    if (shoeItem) shoeItem.attach(this.rig.sockets, colors);

    // Accessories
    const hatItem = HAT_CATALOG.find((h) => h.id === parts.hat);
    if (hatItem) hatItem.attach(this.rig.sockets, colors);

    const eyeItem = EYEWEAR_CATALOG.find((e) => e.id === parts.eyewear);
    if (eyeItem) eyeItem.attach(this.rig.sockets, colors);

    const backItem = BACK_CATALOG.find((b) => b.id === parts.back);
    if (backItem) backItem.attach(this.rig.sockets, colors);

    const handItem = HAND_CATALOG.find((h) => h.id === parts.hand);
    if (handItem) handItem.attach(this.rig.sockets, colors);

    const neckItem = NECK_CATALOG.find((n) => n.id === parts.neck);
    if (neckItem) neckItem.attach(this.rig.sockets, colors);

    // Apply active render style (Stylized / Anime / Pixel)
    this.styleManager.applyToRoot(this.rig.root);
  }

  _renderCategories() {
    const rail = document.getElementById('category-rail');
    rail.innerHTML = '';
    for (const cat of CATEGORIES) {
      const btn = document.createElement('button');
      btn.className = `cat-btn ${cat.id === this.activeCategory ? 'active' : ''}`;
      btn.innerHTML = `<span class="cat-icon">${cat.icon}</span><span>${cat.name}</span>`;
      btn.addEventListener('click', () => {
        this.activeCategory = this.activeCategory === cat.id ? null : cat.id;
        this._renderCategories();
        this._renderParts();
        this._updateColorHighlights();
      });
      rail.appendChild(btn);
    }
  }

  _renderParts() {
    const cat = CATEGORIES.find((c) => c.id === this.activeCategory);
    const titleEl = document.getElementById('part-category-title');
    const countEl = document.getElementById('part-count');
    const grid = document.getElementById('part-grid');
    if (!cat) {
      titleEl.textContent = 'Kategori Seçin';
      countEl.textContent = '—';
      grid.innerHTML = '<div style="grid-column:1/-1;color:var(--text-muted);font-size:12px;padding:18px 8px;text-align:center;line-height:1.5;">Soldan bir sekme seçerek parçaları düzenle.<br>Şu an tüm renkler aktif ve vurgusuz gösteriliyor.</div>';
      return;
    }

    document.getElementById('part-category-title').textContent = cat.title;
    const filtered = cat.items.filter((item) =>
      item.name.toLowerCase().includes(this.searchQuery) ||
      (item.tag && item.tag.toLowerCase().includes(this.searchQuery))
    );
    countEl.textContent = filtered.length;

    grid.innerHTML = '';

    const currentVal = this.state.parts[cat.id];
    for (const item of filtered) {
      const card = document.createElement('div');
      card.className = `part-card ${item.id === currentVal ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="part-icon">${item.icon}</div>
        <div class="part-name">${item.name}</div>
        ${item.tag ? `<div class="part-tag">${item.tag}</div>` : ''}
      `;
      card.addEventListener('click', () => {
        this.state.parts[cat.id] = item.id;
        this._renderParts();
        this._rebuildCharacter();
      });
      grid.appendChild(card);
    }
  }

  _renderColorsTab() {
    const el = document.getElementById('tab-colors');
    el.innerHTML = '';

    for (const f of COLOR_FIELDS) {
      const grp = document.createElement('div');
      grp.className = 'inspector-group';
      grp.dataset.colorKey = f.key;
      grp.innerHTML = `
        <div class="color-row">
          <label>${f.label}</label>
          <div class="color-picker-wrap">
            <input type="color" value="${this.state.colors[f.key]}" data-key="${f.key}" />
          </div>
        </div>
        <div class="swatch-row">
          ${f.swatches.map((hex) => `<button class="swatch" style="background:${hex}" data-hex="${hex}" title="${hex}"></button>`).join('')}
        </div>
      `;

      const input = grp.querySelector('input[type="color"]');
      input.addEventListener('input', (e) => {
        this.state.colors[f.key] = e.target.value;
        this._rebuildCharacter();
      });

      grp.querySelectorAll('.swatch').forEach((sw) => {
        sw.addEventListener('click', () => {
          this.state.colors[f.key] = sw.dataset.hex;
          input.value = sw.dataset.hex;
          this._rebuildCharacter();
        });
      });

      el.appendChild(grp);
    }
    this._updateColorHighlights();
  }

  _updateColorHighlights() {
    const activeKeys = this.activeCategory ? (CATEGORY_COLOR_MAP[this.activeCategory] || []) : null;
    document.querySelectorAll('#tab-colors .inspector-group[data-color-key]').forEach((grp) => {
      if (activeKeys === null) {
        grp.classList.remove('color-dimmed', 'color-highlighted');
      } else if (activeKeys.includes(grp.dataset.colorKey)) {
        grp.classList.remove('color-dimmed');
        grp.classList.add('color-highlighted');
      } else {
        grp.classList.remove('color-highlighted');
        grp.classList.add('color-dimmed');
      }
    });
  }

  _renderBodyTab() {
    const el = document.getElementById('tab-body');
    const sliders = [
      { key: 'height', label: 'Boy Uzunluğu', min: 0.80, max: 1.18, step: 0.01 },
      { key: 'width', label: 'Vücut Genişliği', min: 0.82, max: 1.20, step: 0.01 },
      { key: 'shoulderWidth', label: 'Omuz Genişliği', min: 0.82, max: 1.25, step: 0.01 },
      { key: 'headScale', label: 'Kafa Boyutu (Chibi / Gerçekçi)', min: 0.82, max: 1.35, step: 0.01 },
    ];

    el.innerHTML = `<div class="inspector-group"><div class="group-title">Oranlar & Anatomi</div></div>`;
    const grp = el.querySelector('.inspector-group');

    for (const s of sliders) {
      const row = document.createElement('div');
      row.className = 'slider-row';
      const val = this.state.proportions[s.key];
      row.innerHTML = `
        <div class="slider-label">
          <span>${s.label}</span>
          <span>${val.toFixed(2)}x</span>
        </div>
        <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${val}" />
      `;
      const input = row.querySelector('input');
      const valSpan = row.querySelector('.slider-label span:last-child');
      input.addEventListener('input', () => {
        const v = Number(input.value);
        this.state.proportions[s.key] = v;
        valSpan.textContent = `${v.toFixed(2)}x`;
        this.rig.applyProportions(this.state.proportions);
      });
      grp.appendChild(row);
    }
  }

  _renderSceneTab() {
    const el = document.getElementById('tab-scene');
    el.innerHTML = `
      <div class="inspector-group">
        <div class="group-title">Stüdyo Işıklandırma</div>
        <div class="slider-row">
          <div class="slider-label"><span>Ana Işık (Key)</span><span id="key-val">1.85</span></div>
          <input type="range" id="light-key" min="0.4" max="3.0" step="0.05" value="1.85" />
        </div>
        <div class="slider-row">
          <div class="slider-label"><span>Kenar Işığı (Rim)</span><span id="rim-val">1.15</span></div>
          <input type="range" id="light-rim" min="0.0" max="3.0" step="0.05" value="1.15" />
        </div>
      </div>
    `;
    const keyIn = el.querySelector('#light-key');
    const rimIn = el.querySelector('#light-rim');
    const updateLights = () => {
      el.querySelector('#key-val').textContent = Number(keyIn.value).toFixed(2);
      el.querySelector('#rim-val').textContent = Number(rimIn.value).toFixed(2);
      this.sceneManager.setLightIntensity(Number(keyIn.value), Number(rimIn.value));
    };
    keyIn.addEventListener('input', updateLights);
    rimIn.addEventListener('input', updateLights);
  }

  _renderPresetsModal() {
    const grid = document.getElementById('presets-grid');
    grid.innerHTML = '';
    for (const p of CHARACTER_PRESETS) {
      const card = document.createElement('div');
      card.className = 'preset-card';
      card.innerHTML = `
        <div class="preset-title">${p.title}</div>
        <div class="preset-desc">${p.desc}</div>
      `;
      card.addEventListener('click', () => {
        this.state = structuredClone(p.state);
        this.setStyle(this.state.style, false);
        this._rebuildCharacter();
        this._renderParts();
        this._renderColorsTab();
        this._renderBodyTab();
        document.getElementById('presets-modal').classList.add('hidden');
        this._toast(`${p.title} yüklendi!`);
      });
      grid.appendChild(card);
    }
  }

  randomize() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    const pickNonEmpty = (arr) => {
      const filtered = arr.filter((x) => x.id !== 'none');
      return filtered[Math.floor(Math.random() * filtered.length)].id;
    };

    this.state.parts = {
      hair: pickNonEmpty(HAIR_CATALOG),
      eyes: pick(EYE_STYLES),
      mouth: pick(MOUTH_STYLES),
      marking: pick(MARKING_STYLES),
      top: pickNonEmpty(TOP_CATALOG),
      bottom: pickNonEmpty(BOTTOM_CATALOG),
      shoes: pickNonEmpty(SHOE_CATALOG),
      hat: Math.random() > 0.35 ? pick(HAT_CATALOG) : 'none',
      eyewear: Math.random() > 0.45 ? pick(EYEWEAR_CATALOG) : 'none',
      back: Math.random() > 0.4 ? pick(BACK_CATALOG) : 'none',
      hand: Math.random() > 0.4 ? pick(HAND_CATALOG) : 'none',
      neck: Math.random() > 0.45 ? pick(NECK_CATALOG) : 'none',
    };

    for (const f of COLOR_FIELDS) {
      this.state.colors[f.key] = f.swatches[Math.floor(Math.random() * f.swatches.length)];
    }

    this._rebuildCharacter();
    this._renderParts();
    this._renderColorsTab();
    this._toast('Yeni rastgele karakter oluşturuldu!');
  }

  _toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  _animate() {
    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      this.rig.update(dt);
      this.sceneManager.render();
    };
    loop();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new App();
});
