import './styles/main.css';
import { discoveredAssets } from 'virtual:magical-assets';
import { createFlowerField } from './scene/flowerField.js';
import { createEyeInFlower } from './components/eyeInFlower.js';
import { createFaceSequence } from './components/faceSequence.js';
import { createStoryChoreography } from './scroll/choreography.js';

function bootstrap() {
  const flowerCanvas = document.getElementById('flower-field-canvas');
  const faceCanvas = document.getElementById('face-sequence-canvas');
  const eyeMount = document.getElementById('eye-in-flower-mount');

  if (!flowerCanvas || !faceCanvas || !eyeMount) {
    return;
  }

  const flowerField = createFlowerField(flowerCanvas, {
    flowerAssetUrl: discoveredAssets.flowerUrl
  });

  const faceSequence = createFaceSequence(faceCanvas, {
    frameUrls: discoveredAssets.frameUrls
  });

  const eyeInFlower = createEyeInFlower(eyeMount);

  const choreography = createStoryChoreography({
    flowerField,
    faceSequence
  });

  function handlePointerMove(event) {
    const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    flowerField.setPointerNormalized(nx, ny);
  }

  function handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    flowerField.resize(width, height);
    faceSequence.resize(width, height);
    choreography.refresh();
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('resize', handleResize);

  let rafId = 0;
  function tick(now) {
    eyeInFlower.update();
    flowerField.render(now);
    rafId = window.requestAnimationFrame(tick);
  }
  rafId = window.requestAnimationFrame(tick);

  window.addEventListener('beforeunload', () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('resize', handleResize);
    choreography.destroy();
    eyeInFlower.destroy();
    faceSequence.destroy();
    flowerField.dispose();
  });
}

bootstrap();
