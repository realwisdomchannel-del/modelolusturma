import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

/**
 * Exports the character root as a binary .glb file.
 */
export function exportCharacterGLB(root, filename = 'charaforge-character.glb') {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    // Temporarily hide anime outline hulls so exported model is clean
    const hiddenOutlines = [];
    root.traverse((obj) => {
      if (obj.userData?.isOutline && obj.visible) {
        obj.visible = false;
        hiddenOutlines.push(obj);
      }
    });

    exporter.parse(
      root,
      (result) => {
        hiddenOutlines.forEach((o) => { o.visible = true; });
        const blob = new Blob([result], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        resolve();
      },
      (err) => {
        hiddenOutlines.forEach((o) => { o.visible = true; });
        reject(err);
      },
      { binary: true }
    );
  });
}

/**
 * Captures the current WebGL viewport as a PNG download.
 */
export function exportViewportPNG(sceneManager, filename = 'charaforge-render.png') {
  sceneManager.render();
  const dataUrl = sceneManager.renderer.domElement.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}
