document.documentElement.classList.remove("no-js");

document.addEventListener("DOMContentLoaded", () => {
  const section = document.querySelector("[data-cinematic]");
  const stage = section?.querySelector(".cinematic-stage");

  if (!section || !stage) {
    return;
  }

  const timeline = Object.freeze({
    intro: [0.04, 0.17],
    opening: [0.13, 0.27],
    panelA: [0.245, 0.27, 0.36, 0.45],
    cleanPage: [0.44, 0.49],
    panelB: [0.49, 0.55, 0.69, 0.75],
    pageReturns: [0.69, 0.75],
    journey: [0.75, 0.88],
    final: [0.92, 1],
  });

  const elements = {
    progressValue: stage.querySelector(".scene-progress-value"),
    journey: stage.querySelector(".product-journey"),
    journeyTrack: stage.querySelector(".journey-track"),
    journeyCards: [...stage.querySelectorAll("[data-journey-card]")],
    journeyPrevious: stage.querySelector(".journey-previous"),
    journeyNext: stage.querySelector(".journey-next"),
    journeyStatus: stage.querySelector(".journey-status"),
  };

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const debugValue = Number.parseFloat(new URLSearchParams(window.location.search).get("scene"));
  const debugProgress = Number.isFinite(debugValue) ? Math.min(Math.max(debugValue, 0), 1) : null;

  const state = {
    active: debugProgress !== null,
    current: debugProgress ?? 0,
    target: debugProgress ?? 0,
    frame: 0,
    pointerCurrentX: 0,
    pointerCurrentY: 0,
    pointerTargetX: 0,
    pointerTargetY: 0,
    railLocked: false,
    reducedMotion: reducedMotionQuery.matches,
  };

  const geometry = {
    sectionTop: 0,
    travel: 1,
    compact: false,
    staticFlow: false,
  };

  const clamp = (value, minimum = 0, maximum = 1) => Math.min(Math.max(value, minimum), maximum);
  const lerp = (start, end, amount) => start + (end - start) * amount;
  const smoothstep = (start, end, value) => {
    const progress = clamp((value - start) / (end - start || 1));
    return progress * progress * (3 - 2 * progress);
  };
  const rangeProgress = (value, start, end) => clamp((value - start) / (end - start || 1));
  const segmentInOut = (value, enterStart, enterEnd, exitStart, exitEnd) => {
    const enter = smoothstep(enterStart, enterEnd, value);
    const exit = 1 - smoothstep(exitStart, exitEnd, value);
    return Math.min(enter, exit);
  };

  function measure() {
    const sectionRect = section.getBoundingClientRect();
    geometry.sectionTop = sectionRect.top + window.scrollY;
    geometry.travel = Math.max(section.offsetHeight - stage.offsetHeight, 1);
    geometry.compact = window.innerWidth <= 820;
    geometry.staticFlow = window.innerHeight <= 560;
    updateTarget();
  }

  function updateTarget() {
    if (debugProgress !== null) {
      state.target = debugProgress;
      return;
    }
    state.target = clamp((window.scrollY - geometry.sectionTop) / geometry.travel);
    if (state.railLocked && state.target < 0.72) {
      state.railLocked = false;
    }
  }

  function calculateScene(progress) {
    const opening = smoothstep(timeline.opening[0], timeline.opening[1], progress);
    const panelA = segmentInOut(progress, ...timeline.panelA);
    const panelB = segmentInOut(progress, ...timeline.panelB);
    const pageReturn = smoothstep(timeline.pageReturns[0], timeline.pageReturns[1], progress);
    const journey = smoothstep(timeline.journey[0], timeline.journey[1], progress);
    const final = smoothstep(timeline.final[0], timeline.final[1], progress);
    const cleanPage = rangeProgress(progress, timeline.cleanPage[0], timeline.cleanPage[1]);
    const paperOpen = smoothstep(0.42, 0.73, progress);

    return {
      worldScale: 1 + opening * 0.15 - smoothstep(0.7, 0.86, progress) * 0.08,
      worldX: lerp(0, -18, opening) + lerp(0, 14, journey),
      worldY: lerp(0, -24, opening) + lerp(0, 18, journey),
      paperX: panelA * (geometry.compact ? 290 : 145) - panelB * 155 + journey * 42,
      paperY:
        opening * -18 +
        panelA * (geometry.compact ? 170 : 0) +
        panelB * (geometry.compact ? 150 : 24) +
        journey * 36,
      paperScale: 1 + opening * 0.12 - pageReturn * 0.07 - journey * 0.05,
      paperRotate: lerp(-3, -0.7, paperOpen),
      paperOpen,
      paperFocus: Math.max(panelB * 2.8 - pageReturn * 2.8, 0),
      fragmentSpread: opening * 250,
      fragmentOpacity: 0.78 * (1 - smoothstep(0.34, 0.49, progress)),
      foregroundOpen: opening * 390,
      foregroundOpacity: 1 - smoothstep(0.35, 0.49, progress),
      introOpacity: 1 - smoothstep(timeline.intro[0], timeline.intro[1], progress),
      introY: -34 * smoothstep(timeline.intro[0], timeline.intro[1], progress),
      panelAOpacity: panelA,
      panelAY:
        lerp(42, -20, smoothstep(timeline.panelA[0], timeline.panelA[1], progress)) +
        cleanPage * -8,
      panelBOpacity: panelB,
      panelBY: lerp(42, -16, smoothstep(timeline.panelB[0], timeline.panelB[1], progress)),
      tintOpacity: panelB * 0.72 * (1 - pageReturn),
      journeyOpacity: state.railLocked ? 1 : journey,
      journeyY: state.railLocked ? 0 : lerp(72, 0, journey),
      exitOpacity: final,
    };
  }

  function setProperty(name, value) {
    stage.style.setProperty(name, value);
  }

  function render(progress) {
    const scene = calculateScene(progress);
    const pointerFarX = state.reducedMotion ? 0 : state.pointerCurrentX * -0.42;
    const pointerFarY = state.reducedMotion ? 0 : state.pointerCurrentY * -0.3;
    const pointerNearX = state.reducedMotion ? 0 : state.pointerCurrentX;
    const pointerNearY = state.reducedMotion ? 0 : state.pointerCurrentY;

    setProperty("--world-scale", scene.worldScale.toFixed(4));
    setProperty("--world-x", `${scene.worldX.toFixed(2)}px`);
    setProperty("--world-y", `${scene.worldY.toFixed(2)}px`);
    setProperty("--pointer-far-x", `${pointerFarX.toFixed(2)}px`);
    setProperty("--pointer-far-y", `${pointerFarY.toFixed(2)}px`);
    setProperty("--pointer-near-x", `${pointerNearX.toFixed(2)}px`);
    setProperty("--pointer-near-y", `${pointerNearY.toFixed(2)}px`);
    setProperty("--paper-x", `${scene.paperX.toFixed(2)}px`);
    setProperty("--paper-y", `${scene.paperY.toFixed(2)}px`);
    setProperty("--paper-scale", scene.paperScale.toFixed(4));
    setProperty("--paper-rotate", `${scene.paperRotate.toFixed(2)}deg`);
    setProperty("--paper-open", scene.paperOpen.toFixed(4));
    setProperty("--paper-focus", `${scene.paperFocus.toFixed(2)}px`);
    setProperty("--fragment-spread", `${scene.fragmentSpread.toFixed(2)}px`);
    setProperty("--fragment-opacity", scene.fragmentOpacity.toFixed(4));
    setProperty("--foreground-open", `${scene.foregroundOpen.toFixed(2)}px`);
    setProperty("--foreground-opacity", scene.foregroundOpacity.toFixed(4));
    setProperty("--intro-opacity", scene.introOpacity.toFixed(4));
    setProperty("--intro-y", `${scene.introY.toFixed(2)}px`);
    setProperty("--panel-a-opacity", scene.panelAOpacity.toFixed(4));
    setProperty("--panel-a-y", `${scene.panelAY.toFixed(2)}px`);
    setProperty("--panel-b-opacity", scene.panelBOpacity.toFixed(4));
    setProperty("--panel-b-y", `${scene.panelBY.toFixed(2)}px`);
    setProperty("--tint-opacity", scene.tintOpacity.toFixed(4));
    setProperty("--journey-opacity", scene.journeyOpacity.toFixed(4));
    setProperty("--journey-y", `${scene.journeyY.toFixed(2)}px`);
    setProperty("--exit-opacity", scene.exitOpacity.toFixed(4));
    setProperty("--scene-progress", `${(progress * 100).toFixed(2)}%`);

    if (elements.progressValue) {
      elements.progressValue.textContent = String(Math.round(progress * 100)).padStart(2, "0");
    }

    const journeyVisible =
      state.reducedMotion || geometry.staticFlow || progress >= 0.77 || state.railLocked;
    stage.dataset.journeyVisible = String(journeyVisible);
    stage.dataset.sceneComplete = String(progress >= 0.965 || state.railLocked);

    if (elements.journey) {
      elements.journey.inert = !journeyVisible;
      elements.journey.setAttribute("aria-hidden", String(!journeyVisible));
    }
  }

  function animate() {
    state.frame = 0;

    const playheadAmount = state.reducedMotion || debugProgress !== null ? 1 : 0.115;
    state.current = lerp(state.current, state.target, playheadAmount);
    state.pointerCurrentX = lerp(
      state.pointerCurrentX,
      state.pointerTargetX,
      state.reducedMotion ? 1 : 0.09,
    );
    state.pointerCurrentY = lerp(
      state.pointerCurrentY,
      state.pointerTargetY,
      state.reducedMotion ? 1 : 0.09,
    );

    render(state.current);

    const playheadMoving = Math.abs(state.target - state.current) > 0.00035;
    const pointerMoving =
      Math.abs(state.pointerTargetX - state.pointerCurrentX) > 0.04 ||
      Math.abs(state.pointerTargetY - state.pointerCurrentY) > 0.04;

    if (state.active && (playheadMoving || pointerMoving)) {
      requestFrame();
    }
  }

  function requestFrame() {
    if (!state.frame) {
      state.frame = window.requestAnimationFrame(animate);
    }
  }

  function handleScroll() {
    updateTarget();
    if (state.active) {
      requestFrame();
    }
  }

  function handlePointerMove(event) {
    if (!finePointerQuery.matches || state.reducedMotion) {
      return;
    }
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    state.pointerTargetX = clamp(x * 22, -11, 11);
    state.pointerTargetY = clamp(y * 16, -8, 8);
    requestFrame();
  }

  function handlePointerLeave() {
    state.pointerTargetX = 0;
    state.pointerTargetY = 0;
    requestFrame();
  }

  function handleMotionPreference(event) {
    state.reducedMotion = event.matches;
    elements.journey?.removeAttribute("aria-hidden");
    if (state.reducedMotion && elements.journey) {
      elements.journey.inert = false;
    }
    window.requestAnimationFrame(() => {
      measure();
      render(state.current);
    });
  }

  function jumpToProgress(progress, hash) {
    if (state.reducedMotion) {
      const target = progress < 0.5 ? stage.querySelector(".narrative-panel-a") : elements.journey;
      target?.scrollIntoView({ behavior: "auto", block: "start" });
    } else {
      window.scrollTo({
        top: geometry.sectionTop + geometry.travel * clamp(progress),
        behavior: "smooth",
      });
    }

    if (hash) {
      window.history.pushState(null, "", hash);
    }
  }

  function wireTimelineLinks() {
    document.querySelectorAll("[data-scene-target]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        jumpToProgress(Number.parseFloat(link.dataset.sceneTarget), link.hash);
      });
    });
  }

  function wireRail() {
    const {
      journeyTrack: track,
      journeyCards: cards,
      journeyPrevious: previous,
      journeyNext: next,
    } = elements;
    if (!track || cards.length === 0 || !previous || !next) {
      return;
    }

    let activeIndex = 0;
    let dragStartX = 0;
    let dragStartScrollLeft = 0;
    let dragging = false;
    let statusFrame = 0;

    function lockRail() {
      state.railLocked = true;
      requestFrame();
    }

    function updateRailStatus() {
      statusFrame = 0;
      const trackLeft = track.getBoundingClientRect().left;
      let nearestDistance = Number.POSITIVE_INFINITY;
      let nearestIndex = 0;

      cards.forEach((card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      activeIndex = nearestIndex;
      previous.disabled = activeIndex === 0;
      next.disabled = activeIndex === cards.length - 1;
      if (elements.journeyStatus) {
        elements.journeyStatus.textContent = `Step ${activeIndex + 1} of ${cards.length}`;
      }
    }

    function requestStatusUpdate() {
      if (!statusFrame) {
        statusFrame = window.requestAnimationFrame(updateRailStatus);
      }
    }

    function goToCard(index) {
      lockRail();
      const nextIndex = clamp(index, 0, cards.length - 1);
      const left = cards[nextIndex].offsetLeft - track.offsetLeft;
      track.scrollTo({ left, behavior: state.reducedMotion ? "auto" : "smooth" });
    }

    previous.addEventListener("click", () => goToCard(activeIndex - 1));
    next.addEventListener("click", () => goToCard(activeIndex + 1));

    track.addEventListener("scroll", requestStatusUpdate, { passive: true });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToCard(activeIndex + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToCard(activeIndex - 1);
      }
      if (event.key === "Home") {
        event.preventDefault();
        goToCard(0);
      }
      if (event.key === "End") {
        event.preventDefault();
        goToCard(cards.length - 1);
      }
    });

    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        lockRail();
        return;
      }
      lockRail();
      dragging = true;
      dragStartX = event.clientX;
      dragStartScrollLeft = track.scrollLeft;
      track.classList.add("is-dragging");
      track.setPointerCapture(event.pointerId);
    });

    track.addEventListener("pointermove", (event) => {
      if (!dragging) {
        return;
      }
      track.scrollLeft = dragStartScrollLeft - (event.clientX - dragStartX);
    });

    function finishDrag(event) {
      if (!dragging) {
        return;
      }
      dragging = false;
      track.classList.remove("is-dragging");
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }
      updateRailStatus();
      goToCard(activeIndex);
    }

    track.addEventListener("pointerup", finishDrag);
    track.addEventListener("pointercancel", finishDrag);
    updateRailStatus();
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      state.active = entry.isIntersecting || debugProgress !== null;
      if (state.active) {
        updateTarget();
        requestFrame();
      }
    },
    { rootMargin: "20% 0px" },
  );

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      window.requestAnimationFrame(measure);
    },
    { passive: true },
  );
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.frame) {
      window.cancelAnimationFrame(state.frame);
      state.frame = 0;
    } else if (state.active) {
      requestFrame();
    }
  });
  reducedMotionQuery.addEventListener("change", handleMotionPreference);

  wireTimelineLinks();
  wireRail();
  measure();
  render(state.current);
  observer.observe(section);

  Promise.allSettled(
    [...section.querySelectorAll("img")].map((image) =>
      image.complete
        ? image.decode?.()
        : new Promise((resolve) => image.addEventListener("load", resolve, { once: true })),
    ),
  ).then(() => window.requestAnimationFrame(measure));

  window.__prosepalScene = Object.freeze({
    timeline,
    setProgress(progress) {
      const nextProgress = clamp(Number(progress) || 0);
      state.current = nextProgress;
      state.target = nextProgress;
      render(nextProgress);
    },
  });
});
