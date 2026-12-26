const MAX_PUPIL_OFFSET = 6;
const BLINK_DURATION_MS = 120;
const MIN_BLINK_INTERVAL_MS = 3000;
const MAX_BLINK_INTERVAL_MS = 6000;

function clampPupil(value) {
  return Math.max(-MAX_PUPIL_OFFSET, Math.min(MAX_PUPIL_OFFSET, value));
}

function buildPetalMarkup(count, rx, ry, offsetDeg, fillId, opacity) {
  let markup = '';
  for (let i = 0; i < count; i += 1) {
    const angle = (i * 360) / count + offsetDeg;
    markup += `
      <g transform="rotate(${angle} 150 150)">
        <path
          d="M150 150 C${150 - rx} ${150 - ry * 0.34} ${150 - rx * 0.72} ${150 - ry * 0.88} 150 ${150 - ry} C${150 + rx * 0.72} ${150 - ry * 0.88} ${150 + rx} ${150 - ry * 0.34} 150 150 Z"
          fill="url(#${fillId})"
          opacity="${opacity}"
        />
        <line
          x1="150"
          y1="132"
          x2="150"
          y2="${150 - ry * 0.78}"
          stroke="rgba(255, 248, 255, 0.24)"
          stroke-width="0.9"
          stroke-linecap="round"
        />
      </g>
    `;
  }
  return markup;
}

function buildStamenMarkup(count, radius) {
  let markup = '';
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const x = 150 + Math.cos(angle) * radius;
    const y = 150 + Math.sin(angle) * radius;
    const r = i % 2 === 0 ? 1.8 : 1.15;
    markup += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="#fff4d6" opacity="0.72" />`;
  }
  return markup;
}

function buildIrisFiberMarkup() {
  let markup = '';
  const count = 24;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const x1 = 150 + Math.cos(angle) * 9.5;
    const y1 = 150 + Math.sin(angle) * 9.5;
    const x2 = 150 + Math.cos(angle) * 18.2;
    const y2 = 150 + Math.sin(angle) * 18.2;
    markup += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="rgba(248, 224, 255, 0.34)" stroke-width="0.75" />`;
  }
  return markup;
}

export function createEyeInFlower(mountElement) {
  const outerPetals = buildPetalMarkup(8, 34, 128, 0, 'outerPetalGrad', 0.88);
  const innerPetals = buildPetalMarkup(8, 25, 96, 22.5, 'innerPetalGrad', 0.94);
  const stamens = buildStamenMarkup(24, 58);
  const irisFibers = buildIrisFiberMarkup();

  mountElement.innerHTML = `
    <div class="eye-flower-shell" data-eye-state="open">
      <div class="eye-flower-halo" aria-hidden="true"></div>
      <svg class="eye-flower-svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="Glowing nocturnal flower containing a living eye">
        <defs>
          <radialGradient id="flowerAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#e9d8ff" stop-opacity="0.44" />
            <stop offset="48%" stop-color="#8b7dff" stop-opacity="0.16" />
            <stop offset="100%" stop-color="#05050a" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="outerPetalGrad" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#3c2f74" stop-opacity="0.92" />
            <stop offset="48%" stop-color="#9e8ef7" stop-opacity="0.62" />
            <stop offset="100%" stop-color="#f6ecff" stop-opacity="0.14" />
          </linearGradient>
          <linearGradient id="innerPetalGrad" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#5a4594" stop-opacity="0.95" />
            <stop offset="52%" stop-color="#e5c8ff" stop-opacity="0.74" />
            <stop offset="100%" stop-color="#fff4ea" stop-opacity="0.22" />
          </linearGradient>
          <radialGradient id="eyeSocketGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#17112b" stop-opacity="0.98" />
            <stop offset="76%" stop-color="#22193f" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#4e3d84" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="scleraGrad" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stop-color="#fbf9ff" />
            <stop offset="72%" stop-color="#e4ddf5" />
            <stop offset="100%" stop-color="#b9add6" />
          </radialGradient>
          <radialGradient id="irisGrad" cx="46%" cy="42%" r="56%">
            <stop offset="0%" stop-color="#ffe7b8" />
            <stop offset="28%" stop-color="#b594ff" />
            <stop offset="68%" stop-color="#4c368f" />
            <stop offset="100%" stop-color="#1d133e" />
          </radialGradient>
          <linearGradient id="eyelidUpperGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#120e22" />
            <stop offset="100%" stop-color="#2b2149" />
          </linearGradient>
          <linearGradient id="eyelidLowerGrad" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#120e22" />
            <stop offset="100%" stop-color="#271e42" />
          </linearGradient>
          <clipPath id="flower-eye-clip">
            <path d="M103 150 Q150 114 197 150 Q150 186 103 150 Z" />
          </clipPath>
        </defs>

        <circle cx="150" cy="150" r="142" fill="url(#flowerAuraGrad)" />

        <g class="flower-petals-outer">${outerPetals}</g>
        <g class="flower-petals-inner">${innerPetals}</g>
        <g class="flower-stamens">${stamens}</g>

        <circle cx="150" cy="150" r="56" fill="url(#eyeSocketGrad)" />

        <g clip-path="url(#flower-eye-clip)">
          <path d="M103 150 Q150 114 197 150 Q150 186 103 150 Z" fill="url(#scleraGrad)" />

          <g class="eye-pupil-group" data-eye-pupil data-pupil-x="0" data-pupil-y="0">
            <circle cx="150" cy="150" r="20.5" fill="#211645" />
            <circle cx="150" cy="150" r="18.8" fill="url(#irisGrad)" />
            <g class="eye-iris-fibers">${irisFibers}</g>
            <circle cx="150" cy="150" r="9.2" fill="#07050f" />
            <circle cx="145.6" cy="145.2" r="2.9" fill="#ffffff" opacity="0.96" />
            <circle cx="155.4" cy="154.6" r="1.35" fill="#e9d8ff" opacity="0.78" />
          </g>

          <path d="M101 150 Q150 116 199 150 L199 112 L101 112 Z" fill="rgba(18, 12, 36, 0.24)" />

          <rect
            class="eye-lid eye-lid-upper"
            x="96"
            y="108"
            width="108"
            height="43"
            fill="url(#eyelidUpperGrad)"
          />
          <rect
            class="eye-lid eye-lid-lower"
            x="96"
            y="149"
            width="108"
            height="43"
            fill="url(#eyelidLowerGrad)"
          />
        </g>

        <path
          d="M103 150 Q150 114 197 150"
          fill="none"
          stroke="rgba(246, 232, 255, 0.85)"
          stroke-width="1.65"
          stroke-linecap="round"
        />
        <path
          d="M103 150 Q150 186 197 150"
          fill="none"
          stroke="rgba(196, 178, 255, 0.56)"
          stroke-width="1.2"
          stroke-linecap="round"
        />
      </svg>
    </div>
  `;

  const shell = mountElement.querySelector('.eye-flower-shell');
  const pupilGroup = mountElement.querySelector('[data-eye-pupil]');

  const state = {
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    blinkScheduleTimer: null,
    blinkReopenTimer: null,
    destroyed: false
  };

  function handlePointerMove(event) {
    const rect = shell.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;
    const dx = (event.clientX - centerX) / 42;
    const dy = (event.clientY - centerY) / 42;

    state.targetX = clampPupil(dx);
    state.targetY = clampPupil(dy);
  }

  function handlePointerLeave() {
    state.targetX = 0;
    state.targetY = 0;
  }

  function triggerBlink() {
    if (state.destroyed) {
      return;
    }
    shell.classList.add('is-blinking');
    shell.dataset.eyeState = 'closed';

    state.blinkReopenTimer = window.setTimeout(() => {
      if (state.destroyed) {
        return;
      }
      shell.classList.remove('is-blinking');
      shell.dataset.eyeState = 'open';
      scheduleNextBlink();
    }, BLINK_DURATION_MS);
  }

  function scheduleNextBlink() {
    if (state.destroyed) {
      return;
    }
    const delay =
      MIN_BLINK_INTERVAL_MS +
      Math.random() * (MAX_BLINK_INTERVAL_MS - MIN_BLINK_INTERVAL_MS);
    state.blinkScheduleTimer = window.setTimeout(triggerBlink, delay);
  }

  function update() {
    state.currentX = clampPupil(state.currentX + (state.targetX - state.currentX) * 0.22);
    state.currentY = clampPupil(state.currentY + (state.targetY - state.currentY) * 0.22);

    const roundedX = Number(state.currentX.toFixed(2));
    const roundedY = Number(state.currentY.toFixed(2));
    pupilGroup.style.transform = `translate3d(${roundedX}px, ${roundedY}px, 0)`;
    pupilGroup.dataset.pupilX = String(roundedX);
    pupilGroup.dataset.pupilY = String(roundedY);
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  scheduleNextBlink();

  function destroy() {
    state.destroyed = true;
    window.clearTimeout(state.blinkScheduleTimer);
    window.clearTimeout(state.blinkReopenTimer);
    window.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('pointerleave', handlePointerLeave);
  }

  return {
    element: shell,
    update,
    triggerBlink,
    destroy
  };
}
