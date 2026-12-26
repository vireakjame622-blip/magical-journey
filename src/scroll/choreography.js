import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function createStoryChoreography({ flowerField, faceSequence }) {
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.35
  });

  lenis.on('scroll', ScrollTrigger.update);

  const onGsapTick = (time) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(onGsapTick);
  gsap.ticker.lagSmoothing(0);

  const storyRoot = document.getElementById('story-root');
  const heroStage = document.querySelector('.hero-stage');
  const heroCopy = document.querySelector('.hero-copy');
  const eyeStage = document.getElementById('eye-in-flower-mount');
  const scrollIndicator = document.getElementById('scroll-indicator');
  const awakeningCopy = document.getElementById('awakening-copy');
  const meterLabel = document.querySelector('.journey-meter-label');
  const meterFill = document.querySelector('.journey-meter-fill');
  const chapterButtons = Array.from(document.querySelectorAll('.chapter-link'));
  const brandMark = document.querySelector('.brand-mark');
  const storyBeats = Array.from(document.querySelectorAll('.story-beat'));

  gsap.fromTo(
    [eyeStage, heroCopy, scrollIndicator],
    { opacity: 0, y: 20 },
    {
      opacity: 1,
      y: 0,
      duration: 1.4,
      stagger: 0.16,
      ease: 'power3.out'
    }
  );

  function updateChapterNav(progress) {
    let activeIndex = 0;
    if (progress >= 0.86) {
      activeIndex = 3;
    } else if (progress >= 0.54) {
      activeIndex = 2;
    } else if (progress >= 0.22) {
      activeIndex = 1;
    }
    chapterButtons.forEach((button, index) => {
      button.classList.toggle('is-active', index === activeIndex);
    });
  }

  function updateFinalReveal(progress) {
    if (!awakeningCopy) {
      return;
    }
    const revealStart = 0.89;
    const raw = (progress - revealStart) / (1 - revealStart);
    const clamped = Math.max(0, Math.min(1, raw));
    const eased = 1 - Math.pow(1 - clamped, 3);

    awakeningCopy.style.opacity = eased.toFixed(3);
    awakeningCopy.style.transform = `translate3d(0, ${(28 * (1 - eased)).toFixed(2)}px, 0)`;
    awakeningCopy.style.filter = `blur(${(8 * (1 - eased)).toFixed(2)}px)`;
    awakeningCopy.dataset.revealProgress = eased.toFixed(3);
  }

  function updateHeroFade(progress) {
    if (heroStage) {
      const fade = Math.max(0, Math.min(1, 1 - progress / 0.2));
      heroStage.style.opacity = fade.toFixed(3);
      heroStage.style.transform = `translate3d(0, ${(-42 * (1 - fade)).toFixed(2)}px, 0) scale(${(0.92 + fade * 0.08).toFixed(4)})`;
      heroStage.style.pointerEvents = fade > 0.15 ? 'auto' : 'none';
    }
    if (scrollIndicator) {
      const indicatorOpacity = Math.max(0, Math.min(1, 1 - progress / 0.07));
      scrollIndicator.style.opacity = indicatorOpacity.toFixed(3);
    }
  }

  function applyProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    flowerField.setScrollProgress(clamped);
    faceSequence.setProgress(clamped);
    updateHeroFade(clamped);
    updateFinalReveal(clamped);
    updateChapterNav(clamped);

    const percent = Math.round(clamped * 100);
    if (meterLabel) {
      meterLabel.textContent = `${String(percent).padStart(2, '0')}%`;
    }
    if (meterFill) {
      meterFill.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }
    document.documentElement.dataset.scrollProgress = clamped.toFixed(4);
  }

  const masterTrigger = ScrollTrigger.create({
    trigger: storyRoot,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      applyProgress(self.progress);
    }
  });

  const beatTriggers = storyBeats.map((beat) => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: beat.closest('.story-act'),
        start: 'top 78%',
        end: 'bottom 22%',
        scrub: true
      }
    });

    tl.fromTo(
      beat,
      { opacity: 0, y: 42, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.38, ease: 'power2.out' }
    ).to(
      beat,
      { opacity: 0, y: -36, filter: 'blur(6px)', duration: 0.36, ease: 'power2.in' },
      0.64
    );

    return tl.scrollTrigger;
  });

  function scrollToProgress(targetProgress) {
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = Math.round(maxScroll * Math.max(0, Math.min(1, targetProgress)));
    lenis.scrollTo(targetY, { duration: 1.5 });
  }

  const buttonListeners = chapterButtons.map((button) => {
    const handler = () => {
      const value = Number(button.dataset.scrollProgress || 0);
      scrollToProgress(value);
    };
    button.addEventListener('click', handler);
    return { element: button, handler };
  });

  const brandHandler = (event) => {
    event.preventDefault();
    scrollToProgress(0);
  };
  if (brandMark) {
    brandMark.addEventListener('click', brandHandler);
  }

  applyProgress(0);

  function refresh() {
    ScrollTrigger.refresh();
  }

  function destroy() {
    gsap.ticker.remove(onGsapTick);
    masterTrigger.kill();
    beatTriggers.forEach((trigger) => {
      if (trigger) {
        trigger.kill();
      }
    });
    buttonListeners.forEach(({ element, handler }) => {
      element.removeEventListener('click', handler);
    });
    if (brandMark) {
      brandMark.removeEventListener('click', brandHandler);
    }
    lenis.destroy();
  }

  return {
    lenis,
    scrollToProgress,
    refresh,
    destroy
  };
}
