/*
 * Prosepal cinematic homepage engine.
 *
 * Progressive enhancement: the document is a complete normal-flow page.
 * This script adds `cine-active` to <html> (pinning the stage and enabling
 * the scroll timeline) only when motion is allowed and the viewport can
 * hold the scene. All visual mapping lives in /css/cinema.css; this file
 * only computes timeline channels and writes CSS custom properties.
 *
 * QA hook: /?cine=0.58 jumps deterministically to that timeline position.
 */
(() => {
  /* ------------------------------------------------ timeline configuration
   * All values are local timeline progress p in 0..1. Retime the scene here;
   * nothing below hard-codes beat positions. */
  const SEGMENTS = {
    heroExit: [0.04, 0.17],
    push: [0.13, 0.27],
    frag: [0.13, 0.3],
    chips: [0.2, 0.34],
    panelA: { enter: [0.22, 0.265], exit: [0.36, 0.43] },
    soften: { enter: [0.47, 0.53], exit: [0.69, 0.75] },
    panelB: { enter: [0.49, 0.55], exit: [0.66, 0.72] },
    draft: [0.5, 0.66],
    rail: [0.75, 0.93],
    settle: [0.91, 1],
  };
  const PANEL_SHIFT_PX = 26; // narrative copy enter/exit travel
  const PARALLAX_MAX_PX = 10; // pointer parallax at the extremes
  const RAIL_JUMP_P = 0.97; // where "#features" lands on the timeline
  const MIN_STAGE_HEIGHT = 480; // px; below this we stay in static flow
  const SMOOTHING = 0.18; // playhead lerp factor per frame
  const EPSILON = 0.0004; // convergence threshold

  /* ------------------------------------------------------- math helpers */
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };
  const rangeProgress = (p, [a, b]) => clamp((p - a) / (b - a));
  /** 0→1 across seg.enter, 1 through the hold, →0 across seg.exit. */
  const segmentInOut = (p, seg) =>
    smoothstep(rangeProgress(p, seg.enter)) * (1 - smoothstep(rangeProgress(p, seg.exit)));
  /** Enter-from-below / exit-upward offset for a narrative panel. */
  const panelOffset = (p, seg) => {
    const enter = smoothstep(rangeProgress(p, seg.enter));
    const exit = smoothstep(rangeProgress(p, seg.exit));
    return (1 - enter) * PANEL_SHIFT_PX - exit * PANEL_SHIFT_PX;
  };

  /* -------------------------------------------------- scene calculations */
  const computeChannels = (p) => ({
    "--p": p,
    "--hero-x": smoothstep(rangeProgress(p, SEGMENTS.heroExit)),
    "--push": smoothstep(rangeProgress(p, SEGMENTS.push)),
    "--frag": smoothstep(rangeProgress(p, SEGMENTS.frag)),
    "--chips": smoothstep(rangeProgress(p, SEGMENTS.chips)),
    "--draft": smoothstep(rangeProgress(p, SEGMENTS.draft)),
    "--na": segmentInOut(p, SEGMENTS.panelA),
    "--na-y": `${panelOffset(p, SEGMENTS.panelA).toFixed(2)}px`,
    "--nb": segmentInOut(p, SEGMENTS.panelB),
    "--nb-y": `${panelOffset(p, SEGMENTS.panelB).toFixed(2)}px`,
    "--soften": segmentInOut(p, SEGMENTS.soften),
    "--rail-y": smoothstep(rangeProgress(p, SEGMENTS.rail)),
    "--settle": smoothstep(rangeProgress(p, SEGMENTS.settle)),
  });

  const init = () => {
    const section = document.querySelector(".cine");
    const stage = document.querySelector(".cine-stage");
    if (!section || !stage) {
      return;
    }

    const root = document.documentElement;
    const intro = stage.querySelector(".cine-intro");
    const journey = stage.querySelector(".cine-journey");

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");

    /* ------------------------------------------------------------ state */
    const state = {
      active: false,
      inView: true,
      pageVisible: true,
      rafId: 0,
      targetP: 0,
      currentP: 0,
      parTargetX: 0,
      parTargetY: 0,
      parX: 0,
      parY: 0,
      // measurements (cached; refreshed on resize)
      sectionTop: 0,
      travel: 1,
    };

    /* ----------------------------------------------------- measurements */
    const measure = () => {
      const rect = section.getBoundingClientRect();
      state.sectionTop = rect.top + window.scrollY;
      state.travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
    };

    const readTargetFromScroll = () => {
      state.targetP = clamp((window.scrollY - state.sectionTop) / state.travel);
    };

    const scrollTopForProgress = (p) => state.sectionTop + state.travel * clamp(p);

    /* --------------------------------------------------------- rendering */
    const setVisibility = (el, hidden) => {
      if (!el) {
        return;
      }
      if (hidden) {
        el.setAttribute("data-vis", "hidden");
      } else {
        el.removeAttribute("data-vis");
      }
    };

    const render = (p) => {
      const channels = computeChannels(p);
      for (const [prop, value] of Object.entries(channels)) {
        stage.style.setProperty(prop, typeof value === "number" ? value.toFixed(4) : value);
      }
      stage.style.setProperty("--par-x", `${state.parX.toFixed(2)}px`);
      stage.style.setProperty("--par-y", `${state.parY.toFixed(2)}px`);

      // The intro holds focusable controls; once it has left the scene it
      // must also leave the tab order. Narrative panels contain no
      // focusables and stay opacity-only so screen readers keep access.
      setVisibility(intro, channels["--hero-x"] > 0.98);
    };

    const clearInlineChannels = () => {
      const props = [...Object.keys(computeChannels(0)), "--par-x", "--par-y"];
      for (const prop of props) {
        stage.style.removeProperty(prop);
      }
      setVisibility(intro, false);
    };

    /* -------------------------------------------------------- frame loop */
    const frame = () => {
      state.rafId = 0;
      if (!state.active || !state.pageVisible) {
        return;
      }
      const dP = state.targetP - state.currentP;
      state.currentP = Math.abs(dP) < EPSILON ? state.targetP : state.currentP + dP * SMOOTHING;
      state.parX = lerp(state.parX, state.parTargetX, 0.12);
      state.parY = lerp(state.parY, state.parTargetY, 0.12);

      render(state.currentP);

      const settledP = state.currentP === state.targetP;
      const settledPar =
        Math.abs(state.parX - state.parTargetX) < 0.05 &&
        Math.abs(state.parY - state.parTargetY) < 0.05;
      if (!(settledP && settledPar)) {
        requestFrame();
      }
    };

    const requestFrame = () => {
      if (!state.rafId) {
        state.rafId = requestAnimationFrame(frame);
      }
    };

    /* ------------------------------------------------ activate/deactivate */
    const shouldActivate = () => !motionQuery.matches && window.innerHeight >= MIN_STAGE_HEIGHT;

    const activate = () => {
      if (state.active) {
        return;
      }
      state.active = true;
      root.classList.add("cine-active");
      // Measure with the pinned layout applied, then paint the correct
      // frame synchronously so the seeded "finished" state never flashes.
      measure();
      readTargetFromScroll();
      state.currentP = state.targetP;
      render(state.currentP);
    };

    const deactivate = () => {
      if (!state.active) {
        return;
      }
      state.active = false;
      root.classList.remove("cine-active");
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      clearInlineChannels();
    };

    const syncMode = () => {
      if (shouldActivate()) {
        activate();
      } else {
        deactivate();
      }
    };

    /* ------------------------------------------------------ event wiring */
    window.addEventListener(
      "scroll",
      () => {
        if (state.active && state.inView) {
          readTargetFromScroll();
          requestFrame();
        }
      },
      { passive: true },
    );

    let resizeTimer = 0;
    window.addEventListener(
      "resize",
      () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          syncMode();
          if (state.active) {
            measure();
            readTargetFromScroll();
            state.currentP = state.targetP;
            render(state.currentP);
          }
        }, 150);
      },
      { passive: true },
    );

    document.addEventListener("visibilitychange", () => {
      state.pageVisible = document.visibilityState === "visible";
      if (state.pageVisible) {
        requestFrame();
      }
    });

    // Skip animation work entirely while the scene is offscreen.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        state.inView = entry.isIntersecting;
        if (state.inView && state.active) {
          readTargetFromScroll();
          requestFrame();
        }
      }
    });
    observer.observe(section);

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", syncMode);
    }

    // Pointer parallax: fine pointers only, smoothed separately from scroll.
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!state.active || !finePointer.matches || event.pointerType !== "mouse") {
          return;
        }
        state.parTargetX = (event.clientX / window.innerWidth - 0.5) * 2 * PARALLAX_MAX_PX;
        state.parTargetY = (event.clientY / window.innerHeight - 0.5) * 2 * PARALLAX_MAX_PX;
        requestFrame();
      },
      { passive: true },
    );

    /* --------------------------------- navigation into the pinned timeline
     * "#features" points at the journey section inside the sticky stage, so
     * a native anchor jump would land at the top of the scroll track. When
     * the cinematic mode is on we translate it to the timeline position. */
    const scrollToRail = (behavior) => {
      window.scrollTo({ top: scrollTopForProgress(RAIL_JUMP_P), behavior });
    };

    document.addEventListener("click", (event) => {
      const link =
        event.target instanceof Element &&
        event.target.closest('a[href="/#features"], a[href="#features"]');
      if (!link || !state.active) {
        return;
      }
      event.preventDefault();
      history.pushState(null, "", "#features");
      scrollToRail(motionQuery.matches ? "auto" : "smooth");
    });

    // Keyboard users can tab into the rail before the timeline reveals it;
    // fast-forward the scene so focus is never invisible. "instant" beats
    // the document's CSS scroll-behavior: smooth.
    journey?.addEventListener("focusin", () => {
      if (state.active && state.targetP < RAIL_JUMP_P - 0.05) {
        scrollToRail("instant");
        readTargetFromScroll();
        state.currentP = state.targetP;
        render(state.currentP);
      }
    });

    /* -------------------------------------------------------------- boot */
    syncMode();

    if (state.active) {
      const params = new URLSearchParams(window.location.search);
      const qa = Number.parseFloat(params.get("cine") ?? "");
      if (Number.isFinite(qa)) {
        // Deterministic QA checkpoint: jump without smoothing ("instant"
        // bypasses the document's CSS scroll-behavior: smooth).
        window.scrollTo({ top: scrollTopForProgress(qa), behavior: "instant" });
        readTargetFromScroll();
        state.currentP = state.targetP;
        render(state.currentP);
      } else if (window.location.hash === "#features") {
        scrollToRail("instant");
      }
    }
  };

  /* ----------------------------------------------------- journey rail */
  const initRail = () => {
    const rail = document.querySelector(".journey-rail");
    if (!rail) {
      return;
    }
    const track = rail.querySelector(".rail-track");
    const cards = [...rail.querySelectorAll(".rail-card")];
    const prevBtn = rail.querySelector(".rail-prev");
    const nextBtn = rail.querySelector(".rail-next");
    const status = rail.querySelector(".rail-status");
    if (!track || cards.length === 0) {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const behavior = () => (motionQuery.matches ? "auto" : "smooth");
    const cardStride = () => {
      const first = cards[0];
      const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0") || 0;
      return first.offsetWidth + gap;
    };

    const nearestIndex = () => clampIndex(Math.round(track.scrollLeft / cardStride()));
    const clampIndex = (i) => Math.min(cards.length - 1, Math.max(0, i));

    let announced = -1;
    const syncUi = () => {
      const index = nearestIndex();
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (prevBtn) {
        prevBtn.disabled = track.scrollLeft <= 4;
      }
      if (nextBtn) {
        nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
      }
      if (status && index !== announced) {
        announced = index;
        const title = cards[index].querySelector("h3");
        status.textContent = `Step ${index + 1} of ${cards.length}: ${title ? title.textContent : ""}`;
      }
    };

    const scrollToIndex = (index) => {
      track.scrollTo({ left: clampIndex(index) * cardStride(), behavior: behavior() });
    };

    prevBtn?.addEventListener("click", () => scrollToIndex(nearestIndex() - 1));
    nextBtn?.addEventListener("click", () => scrollToIndex(nearestIndex() + 1));

    let scrollTimer = 0;
    track.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(syncUi, 120);
      },
      { passive: true },
    );

    // Arrow keys page one card at a time when the track has focus.
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToIndex(nearestIndex() + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToIndex(nearestIndex() - 1);
      }
    });

    // Mouse drag (touch already scrolls natively).
    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      dragging = true;
      dragStartX = event.clientX;
      dragStartScroll = track.scrollLeft;
      track.classList.add("is-dragging");
      track.setPointerCapture(event.pointerId);
    });
    track.addEventListener("pointermove", (event) => {
      if (dragging) {
        track.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
      }
    });
    const endDrag = (event) => {
      if (!dragging) {
        return;
      }
      dragging = false;
      track.classList.remove("is-dragging");
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }
      scrollToIndex(nearestIndex());
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    syncUi();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      init();
      initRail();
    });
  } else {
    init();
    initRail();
  }
})();
