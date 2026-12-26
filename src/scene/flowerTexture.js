import * as THREE from 'three';

export function generateProceduralFlowerCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  ctx.clearRect(0, 0, size, size);

  const outerAura = ctx.createRadialGradient(cx, cy, size * 0.02, cx, cy, size * 0.49);
  outerAura.addColorStop(0, 'rgba(255, 248, 255, 0.72)');
  outerAura.addColorStop(0.28, 'rgba(196, 182, 255, 0.34)');
  outerAura.addColorStop(0.62, 'rgba(126, 148, 255, 0.11)');
  outerAura.addColorStop(1, 'rgba(5, 5, 10, 0)');
  ctx.fillStyle = outerAura;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  ctx.fill();

  const drawPetalLayer = (petalCount, length, width, rotationOffset, innerColor, outerColor) => {
    for (let i = 0; i < petalCount; i += 1) {
      const angle = (i / petalCount) * Math.PI * 2 + rotationOffset;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const grad = ctx.createLinearGradient(0, 0, 0, -length);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.55, outerColor);
      grad.addColorStop(1, 'rgba(220, 210, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-width, -length * 0.32, -width * 0.78, -length * 0.85, 0, -length);
      ctx.bezierCurveTo(width * 0.78, -length * 0.85, width, -length * 0.32, 0, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 250, 255, 0.28)';
      ctx.lineWidth = Math.max(1, size * 0.004);
      ctx.beginPath();
      ctx.moveTo(0, -length * 0.08);
      ctx.lineTo(0, -length * 0.78);
      ctx.stroke();

      ctx.restore();
    }
  };

  drawPetalLayer(
    6,
    size * 0.43,
    size * 0.145,
    0,
    'rgba(255, 240, 255, 0.92)',
    'rgba(180, 165, 255, 0.56)'
  );

  drawPetalLayer(
    6,
    size * 0.31,
    size * 0.115,
    Math.PI / 6,
    'rgba(255, 250, 244, 0.96)',
    'rgba(248, 198, 232, 0.62)'
  );

  const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.14);
  coreGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  coreGlow.addColorStop(0.45, 'rgba(255, 236, 198, 0.88)');
  coreGlow.addColorStop(1, 'rgba(220, 190, 255, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.14, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export function createFlowerSpriteTexture(assetUrl = null, onTextureUpdated = null) {
  const proceduralCanvas = generateProceduralFlowerCanvas(256);
  const texture = new THREE.CanvasTexture(proceduralCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  if (assetUrl) {
    const loader = new THREE.TextureLoader();
    loader.load(
      assetUrl,
      (loadedTexture) => {
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture.needsUpdate = true;
        if (typeof onTextureUpdated === 'function') {
          onTextureUpdated(loadedTexture);
        }
      },
      undefined,
      () => {}
    );
  }

  return texture;
}
