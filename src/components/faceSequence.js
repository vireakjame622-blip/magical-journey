const DEFAULT_FRAME_COUNT = 60;
const EYES_OPEN_THRESHOLD = 0.9;
const PORTRAIT_WIDTH = 720;
const PORTRAIT_HEIGHT = 900;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) * 0.5;
}

export function computeEyeOpenness(progress) {
  if (progress <= EYES_OPEN_THRESHOLD) {
    return 0;
  }
  const normalized = Math.min(1, (progress - EYES_OPEN_THRESHOLD) / (1 - EYES_OPEN_THRESHOLD));
  return easeOutCubic(normalized);
}

function drawPortraitEye(ctx, cx, cy, side, openness, glowBoost) {
  const eyeHalfW = 46;
  const maxHalfH = 19.5;
  const lidOpenH = maxHalfH * openness;

  ctx.save();
  ctx.translate(cx, cy);

  const socketGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, 62);
  socketGrad.addColorStop(0, 'rgba(18, 12, 34, 0.68)');
  socketGrad.addColorStop(0.65, 'rgba(22, 16, 40, 0.34)');
  socketGrad.addColorStop(1, 'rgba(5, 5, 10, 0)');
  ctx.fillStyle = socketGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 62, 34, side * -0.06, 0, Math.PI * 2);
  ctx.fill();

  const upperControlY = openness <= 0.001 ? 8 : 8 - lidOpenH * 2.15;
  const lowerControlY = openness <= 0.001 ? 9 : 9 + lidOpenH * 0.95;

  if (openness > 0.01) {
    if (glowBoost > 0) {
      const eyeAura = ctx.createRadialGradient(0, 0, 2, 0, 0, 74);
      eyeAura.addColorStop(0, `rgba(218, 198, 255, ${(0.34 * glowBoost).toFixed(3)})`);
      eyeAura.addColorStop(0.5, `rgba(148, 130, 255, ${(0.14 * glowBoost).toFixed(3)})`);
      eyeAura.addColorStop(1, 'rgba(5, 5, 10, 0)');
      ctx.fillStyle = eyeAura;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-eyeHalfW, 2);
    ctx.quadraticCurveTo(0, upperControlY, eyeHalfW, 1);
    ctx.quadraticCurveTo(0, lowerControlY, -eyeHalfW, 2);
    ctx.closePath();
    ctx.clip();

    const scleraGrad = ctx.createRadialGradient(0, -1, 4, 0, 2, eyeHalfW);
    scleraGrad.addColorStop(0, '#f3eeff');
    scleraGrad.addColorStop(0.68, '#d5cbe8');
    scleraGrad.addColorStop(1, '#8c80aa');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(-eyeHalfW - 4, -36, eyeHalfW * 2 + 8, 72);

    const irisRadius = 17.5;
    const irisGrad = ctx.createRadialGradient(-2, -3, 2, 0, 1, irisRadius);
    irisGrad.addColorStop(0, '#ffe8be');
    irisGrad.addColorStop(0.32, '#c5a4ff');
    irisGrad.addColorStop(0.7, '#5840a8');
    irisGrad.addColorStop(1, '#1b1139');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(0, 1, irisRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 240, 255, 0.32)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, 1 + Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 16.5, 1 + Math.sin(a) * 16.5);
      ctx.stroke();
    }

    ctx.fillStyle = '#070511';
    ctx.beginPath();
    ctx.arc(0, 1, 7.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.arc(-4.5, -3.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 214, 255, 0.78)';
    ctx.beginPath();
    ctx.arc(5.2, 4.4, 1.35, 0, Math.PI * 2);
    ctx.fill();

    const lidShadow = ctx.createLinearGradient(0, upperControlY, 0, upperControlY + 18);
    lidShadow.addColorStop(0, 'rgba(12, 8, 28, 0.56)');
    lidShadow.addColorStop(1, 'rgba(12, 8, 28, 0)');
    ctx.fillStyle = lidShadow;
    ctx.fillRect(-eyeHalfW, upperControlY - 6, eyeHalfW * 2, 24);

    ctx.restore();
  } else {
    const closedLidGrad = ctx.createRadialGradient(0, -4, 4, 0, -2, 44);
    closedLidGrad.addColorStop(0, 'rgba(222, 210, 246, 0.24)');
    closedLidGrad.addColorStop(1, 'rgba(30, 22, 52, 0)');
    ctx.fillStyle = closedLidGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4, 42, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(14, 10, 26, 0.94)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-eyeHalfW, 2);
  ctx.quadraticCurveTo(0, upperControlY, eyeHalfW, 1);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(230, 218, 255, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-eyeHalfW * 0.78, -11 - lidOpenH * 0.48);
  ctx.quadraticCurveTo(0, -23 - lidOpenH * 0.72, eyeHalfW * 0.82, -10 - lidOpenH * 0.42);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(14, 10, 26, 0.88)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i += 1) {
    const ratio = 0.25 + (i / 6) * 0.72;
    const t = side > 0 ? ratio : 1 - ratio;
    const bx = (1 - t) * (1 - t) * -eyeHalfW + 2 * (1 - t) * t * 0 + t * t * eyeHalfW;
    const by = (1 - t) * (1 - t) * 2 + 2 * (1 - t) * t * upperControlY + t * t * 1;
    const lashDirY = openness > 0.05 ? -1 : 0.75;
    const lashLen = 7 + i * 0.9;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(
      bx + side * lashLen * 0.48,
      by + lashDirY * lashLen * 0.65,
      bx + side * lashLen * 0.95,
      by + lashDirY * lashLen
    );
    ctx.stroke();
  }

  if (openness > 0.01) {
    ctx.strokeStyle = 'rgba(182, 166, 224, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-eyeHalfW * 0.84, 3);
    ctx.quadraticCurveTo(0, lowerControlY, eyeHalfW * 0.84, 2);
    ctx.stroke();
  }

  ctx.restore();
}

function renderProceduralPortraitFrame(frameIndex, totalFrames) {
  const canvas = document.createElement('canvas');
  canvas.width = PORTRAIT_WIDTH;
  canvas.height = PORTRAIT_HEIGHT;
  const ctx = canvas.getContext('2d');

  const progress = totalFrames > 1 ? frameIndex / (totalFrames - 1) : 0;
  const eyeOpenness = computeEyeOpenness(progress);
  const breathe = Math.sin(progress * Math.PI * 3) * 3.5;
  const cx = PORTRAIT_WIDTH * 0.5;
  const cy = PORTRAIT_HEIGHT * 0.46 + breathe;

  ctx.clearRect(0, 0, PORTRAIT_WIDTH, PORTRAIT_HEIGHT);

  const haloRadius = 310 + eyeOpenness * 55;
  const backHalo = ctx.createRadialGradient(cx, cy - 10, 30, cx, cy, haloRadius);
  backHalo.addColorStop(0, `rgba(176, 152, 255, ${(0.18 + eyeOpenness * 0.16).toFixed(3)})`);
  backHalo.addColorStop(0.52, `rgba(92, 76, 168, ${(0.09 + eyeOpenness * 0.08).toFixed(3)})`);
  backHalo.addColorStop(1, 'rgba(5, 5, 10, 0)');
  ctx.fillStyle = backHalo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  const scale = 0.95 + easeInOutSine(progress) * 0.07;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);

  const hairBackGrad = ctx.createLinearGradient(cx, cy - 290, cx, cy + 360);
  hairBackGrad.addColorStop(0, '#130f26');
  hairBackGrad.addColorStop(0.55, '#0b0917');
  hairBackGrad.addColorStop(1, 'rgba(5, 5, 10, 0)');
  ctx.fillStyle = hairBackGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 210, cy + 330);
  ctx.bezierCurveTo(cx - 240, cy + 90, cx - 235, cy - 245, cx, cy - 270);
  ctx.bezierCurveTo(cx + 235, cy - 245, cx + 240, cy + 90, cx + 210, cy + 330);
  ctx.closePath();
  ctx.fill();

  const neckGrad = ctx.createLinearGradient(cx, cy + 145, cx, cy + 360);
  neckGrad.addColorStop(0, '#726592');
  neckGrad.addColorStop(0.45, '#463d64');
  neckGrad.addColorStop(1, 'rgba(5, 5, 10, 0)');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy + 140);
  ctx.quadraticCurveTo(cx - 64, cy + 230, cx - 165, cy + 330);
  ctx.lineTo(cx + 165, cy + 330);
  ctx.quadraticCurveTo(cx + 64, cy + 230, cx + 56, cy + 140);
  ctx.closePath();
  ctx.fill();

  const faceGrad = ctx.createRadialGradient(cx, cy - 38, 18, cx, cy + 8, 220);
  faceGrad.addColorStop(0, '#e8e0f8');
  faceGrad.addColorStop(0.38, '#b8acd8');
  faceGrad.addColorStop(0.74, '#5a4e7c');
  faceGrad.addColorStop(1, '#201936');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 205);
  ctx.bezierCurveTo(cx + 142, cy - 200, cx + 162, cy - 45, cx + 132, cy + 68);
  ctx.bezierCurveTo(cx + 106, cy + 150, cx + 48, cy + 204, cx, cy + 208);
  ctx.bezierCurveTo(cx - 48, cy + 204, cx - 106, cy + 150, cx - 132, cy + 68);
  ctx.bezierCurveTo(cx - 162, cy - 45, cx - 142, cy - 200, cx, cy - 205);
  ctx.closePath();
  ctx.fill();

  const cheekGlowLeft = ctx.createRadialGradient(cx - 68, cy + 34, 4, cx - 68, cy + 34, 64);
  cheekGlowLeft.addColorStop(0, 'rgba(246, 224, 255, 0.24)');
  cheekGlowLeft.addColorStop(1, 'rgba(246, 224, 255, 0)');
  ctx.fillStyle = cheekGlowLeft;
  ctx.beginPath();
  ctx.arc(cx - 68, cy + 34, 64, 0, Math.PI * 2);
  ctx.fill();

  const cheekGlowRight = ctx.createRadialGradient(cx + 68, cy + 34, 4, cx + 68, cy + 34, 64);
  cheekGlowRight.addColorStop(0, 'rgba(246, 224, 255, 0.24)');
  cheekGlowRight.addColorStop(1, 'rgba(246, 224, 255, 0)');
  ctx.fillStyle = cheekGlowRight;
  ctx.beginPath();
  ctx.arc(cx + 68, cy + 34, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(232, 222, 255, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 38);
  ctx.quadraticCurveTo(cx + 3, cy + 18, cx, cy + 56);
  ctx.stroke();

  const noseTipGrad = ctx.createRadialGradient(cx, cy + 58, 1, cx, cy + 58, 18);
  noseTipGrad.addColorStop(0, 'rgba(255, 248, 255, 0.34)');
  noseTipGrad.addColorStop(1, 'rgba(255, 248, 255, 0)');
  ctx.fillStyle = noseTipGrad;
  ctx.beginPath();
  ctx.arc(cx, cy + 58, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(42, 32, 68, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 17, cy + 63);
  ctx.quadraticCurveTo(cx, cy + 72, cx + 17, cy + 63);
  ctx.stroke();

  ctx.fillStyle = 'rgba(130, 96, 152, 0.56)';
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 114);
  ctx.quadraticCurveTo(cx - 16, cy + 100, cx, cy + 106);
  ctx.quadraticCurveTo(cx + 16, cy + 100, cx + 42, cy + 114);
  ctx.quadraticCurveTo(cx, cy + 123, cx - 42, cy + 114);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(168, 134, 194, 0.46)';
  ctx.beginPath();
  ctx.moveTo(cx - 38, cy + 115);
  ctx.quadraticCurveTo(cx, cy + 137, cx + 38, cy + 115);
  ctx.quadraticCurveTo(cx, cy + 121, cx - 38, cy + 115);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(34, 24, 58, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy + 114);
  ctx.quadraticCurveTo(cx, cy + 119, cx + 40, cy + 114);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(22, 16, 38, 0.78)';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 108, cy - 42);
  ctx.quadraticCurveTo(cx - 64, cy - 64, cx - 22, cy - 47);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 108, cy - 42);
  ctx.quadraticCurveTo(cx + 64, cy - 64, cx + 22, cy - 47);
  ctx.stroke();

  drawPortraitEye(ctx, cx - 64, cy - 14, -1, eyeOpenness, eyeOpenness);
  drawPortraitEye(ctx, cx + 64, cy - 14, 1, eyeOpenness, eyeOpenness);

  ctx.strokeStyle = 'rgba(216, 200, 255, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 182, cy - 90);
  ctx.bezierCurveTo(cx - 168, cy + 15, cx - 148, cy + 120, cx - 122, cy + 250);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 182, cy - 90);
  ctx.bezierCurveTo(cx + 168, cy + 15, cx + 148, cy + 120, cx + 122, cy + 250);
  ctx.stroke();

  ctx.fillStyle = '#0e0b1c';
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 230);
  ctx.bezierCurveTo(cx - 105, cy - 210, cx - 165, cy - 110, cx - 154, cy + 55);
  ctx.bezierCurveTo(cx - 188, cy - 65, cx - 175, cy - 220, cx - 10, cy - 256);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 10, cy - 230);
  ctx.bezierCurveTo(cx + 105, cy - 210, cx + 165, cy - 110, cx + 154, cy + 55);
  ctx.bezierCurveTo(cx + 188, cy - 65, cx + 175, cy - 220, cx + 10, cy - 256);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 14; i += 1) {
    const seed = i * 1.73 + progress * 2.2;
    const px = cx + Math.sin(seed * 1.9) * (140 + (i % 4) * 38);
    const py = cy + Math.cos(seed * 1.35) * (170 + (i % 3) * 40);
    const radius = 1.2 + (i % 3) * 0.9 + eyeOpenness * 0.8;
    const alpha = 0.22 + (Math.sin(seed * 2.5) * 0.5 + 0.5) * 0.42;
    ctx.fillStyle = `rgba(232, 220, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  const edgeMask = ctx.createRadialGradient(
    cx,
    cy,
    170,
    cx,
    cy,
    Math.max(PORTRAIT_WIDTH, PORTRAIT_HEIGHT) * 0.52
  );
  edgeMask.addColorStop(0, 'rgba(255, 255, 255, 1)');
  edgeMask.addColorStop(0.68, 'rgba(255, 255, 255, 0.92)');
  edgeMask.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = edgeMask;
  ctx.fillRect(0, 0, PORTRAIT_WIDTH, PORTRAIT_HEIGHT);
  ctx.restore();

  return canvas;
}

export function createFaceSequence(canvas, options = {}) {
  const { frameUrls = [] } = options;
  const ctx = canvas.getContext('2d');
  const useExternalFrames = Array.isArray(frameUrls) && frameUrls.length > 0;
  const totalFrames = useExternalFrames ? frameUrls.length : DEFAULT_FRAME_COUNT;
  const frameCache = new Array(totalFrames).fill(null);

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    progress: 0,
    lastFrameIndex: -1,
    lastOpacity: -1,
    warmupCursor: 0,
    destroyed: false
  };

  function preloadExternalFrames() {
    frameUrls.forEach((url, index) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frameCache[index] = img;
        if (index === state.lastFrameIndex) {
          drawFrame(state.progress, true);
        }
      };
      img.src = url;
    });
  }

  function getProceduralFrame(index) {
    if (!frameCache[index]) {
      frameCache[index] = renderProceduralPortraitFrame(index, totalFrames);
    }
    return frameCache[index];
  }

  function warmProceduralCache() {
    if (state.destroyed || useExternalFrames || state.warmupCursor >= totalFrames) {
      return;
    }
    const batchEnd = Math.min(totalFrames, state.warmupCursor + 3);
    for (let i = state.warmupCursor; i < batchEnd; i += 1) {
      getProceduralFrame(i);
    }
    state.warmupCursor = batchEnd;
    if (state.warmupCursor < totalFrames) {
      window.setTimeout(warmProceduralCache, 40);
    }
  }

  function resize(width, height) {
    state.width = Math.max(1, width);
    state.height = Math.max(1, height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    drawFrame(state.progress, true);
  }

  function computeCanvasOpacity(progress) {
    if (progress < 0.25) {
      return 0;
    }
    if (progress < 0.85) {
      return ((progress - 0.25) / 0.6) * 0.78;
    }
    return 0.78 + ((progress - 0.85) / 0.15) * 0.16;
  }

  function drawFrame(progress, force = false) {
    const clamped = Math.max(0, Math.min(1, progress));
    state.progress = clamped;

    const frameIndex = Math.min(
      totalFrames - 1,
      Math.max(0, Math.round(clamped * (totalFrames - 1)))
    );
    const opacity = computeCanvasOpacity(clamped);

    canvas.dataset.frameIndex = String(frameIndex);
    canvas.dataset.totalFrames = String(totalFrames);
    canvas.dataset.eyeOpenness = computeEyeOpenness(clamped).toFixed(3);

    if (
      !force &&
      frameIndex === state.lastFrameIndex &&
      Math.abs(opacity - state.lastOpacity) < 0.002
    ) {
      return;
    }

    state.lastFrameIndex = frameIndex;
    state.lastOpacity = opacity;

    ctx.clearRect(0, 0, state.width, state.height);

    if (opacity <= 0.002) {
      return;
    }

    const source = useExternalFrames ? frameCache[frameIndex] : getProceduralFrame(frameIndex);
    if (!source) {
      return;
    }

    const sourceW = source.naturalWidth || source.width;
    const sourceH = source.naturalHeight || source.height;
    const scale = Math.min(state.width / sourceW, state.height / sourceH) * 1.06;
    const drawW = sourceW * scale;
    const drawH = sourceH * scale;
    const dx = (state.width - drawW) * 0.5;
    const dy = (state.height - drawH) * 0.5;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(source, dx, dy, drawW, drawH);
    ctx.restore();
  }

  if (useExternalFrames) {
    preloadExternalFrames();
  } else {
    window.setTimeout(warmProceduralCache, 120);
  }

  resize(window.innerWidth, window.innerHeight);

  function destroy() {
    state.destroyed = true;
  }

  return {
    totalFrames,
    setProgress: drawFrame,
    resize,
    destroy
  };
}
