// Motion layer: Lenis smooth scroll, GSAP hero + forest parallax, and AOS scroll reveals.
// Semua animasi dilewati saat prefers-reduced-motion aktif atau library CDN gagal dimuat.
(function () {
  const reduceMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const hasGsap = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const hasAOS = typeof window.AOS !== "undefined";

  if (hasGsap && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({
      limitCallbacks: true,
      ignoreMobileResize: true
    });
  }

  let lenis = null;
  let aosReady = false;

  function initSmoothScroll() {
    if (reduceMotion || !hasLenis) return null;
    const instance = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
      syncTouch: false,
      autoRaf: false
    });

    if (hasGsap) {
      if (hasScrollTrigger) {
        instance.on("scroll", window.ScrollTrigger.update);
      }
      window.gsap.ticker.add(function (time) {
        instance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        instance.raf(time);
        window.requestAnimationFrame(raf);
      }
      window.requestAnimationFrame(raf);
    }
    return instance;
  }

  function scrollTo(target, options) {
    let node = target;
    if (typeof target === "string") node = document.querySelector(target);
    if (!node) return;
    if (lenis) {
      lenis.scrollTo(node, Object.assign({ offset: -8, duration: 1.05 }, options || {}));
    } else {
      node.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    }
  }

  function setScrollLock(locked) {
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }

  function initAnchorLinks() {
    document.addEventListener("click", function (ev) {
      if (ev.defaultPrevented || ev.button !== 0) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.length < 2 || href.charAt(0) !== "#") return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      if (document.body.style.overflow === "hidden") return;
      ev.preventDefault();
      if (link.classList.contains("skip-link")) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        try {
          target.focus({ preventScroll: true });
        } catch (err) {
          target.focus();
        }
      }
      scrollTo(target);
      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", href);
      }
    });
  }

  function initAOS() {
    if (reduceMotion || !hasAOS) return;
    window.AOS.init({
      once: true,
      disable: false,
      duration: 500,
      easing: "ease-out-cubic",
      offset: 40,
      delay: 0,
      mirror: false
    });
    document.documentElement.classList.add("aos-ready");
    aosReady = true;
  }

  function refreshAOS() {
    if (!aosReady || !hasAOS) return;
    if (typeof window.AOS.refreshHard === "function") window.AOS.refreshHard();
    else if (typeof window.AOS.refresh === "function") window.AOS.refresh();
  }

  function refreshScroll() {
    if (hasGsap && hasScrollTrigger) window.ScrollTrigger.refresh();
  }

  function initHero() {
    if (reduceMotion || !hasGsap) return;
    const gsap = window.gsap;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(".hero-frame__media", { opacity: 0.55 }, { opacity: 1, duration: 1.05 }, 0)
      .fromTo(".hero-frame__img", { scale: 1.07 }, { scale: 1, duration: 1.4, ease: "power2.out" }, 0)
      .from(".nav-pill", { y: -16, opacity: 0, duration: 0.7 }, 0)
      .from(".hero-title", { y: 34, opacity: 0, duration: 0.9 }, 0.16)
      .from(".hero-subtitle", { y: 24, opacity: 0, duration: 0.8 }, 0.32)
      .from(".hero-ctas > *", { y: 18, opacity: 0, stagger: 0.12, duration: 0.6 }, 0.46);

    if (document.querySelector(".hero-watermark")) {
      tl.from(".hero-watermark", { opacity: 0, duration: 0.8 }, 0.6);
    }
  }

  function initForestParallax() {
    if (reduceMotion || !hasGsap || !hasScrollTrigger) return;
    const gsap = window.gsap;
    const farLayer = document.querySelector(".forest-backdrop__layer--far");
    const nearLayer = document.querySelector(".forest-backdrop__layer--near");
    const scrollTriggerConfig = {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      invalidateOnRefresh: true
    };

    // Hanya animasikan transform (yPercent -> translate3d) agar tetap di compositor GPU.
    // Far bergerak lebih lambat, near lebih cepat untuk efek kedalaman hutan berlapis.
    if (farLayer) {
      gsap.fromTo(
        farLayer,
        { yPercent: -1.5, force3D: true },
        { yPercent: 3, ease: "none", force3D: true, scrollTrigger: scrollTriggerConfig }
      );
    }
    if (nearLayer) {
      gsap.fromTo(
        nearLayer,
        { yPercent: -5, force3D: true },
        { yPercent: 8, ease: "none", force3D: true, scrollTrigger: Object.assign({}, scrollTriggerConfig, { scrub: 0.75 }) }
      );
    }

    const aboutImg = document.querySelector(".about-banner__img");
    if (aboutImg) {
      gsap.fromTo(
        aboutImg,
        { yPercent: -4, scale: 1.08, force3D: true },
        {
          yPercent: 4,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: ".about-banner",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6
          }
        }
      );
    }
  }

  function initCatalogCarousel() {
    const carousel = document.getElementById("catalogCarousel");
    const grid = document.getElementById("catalogGrid");
    const controls = document.getElementById("catalogCarouselControls");
    const prevBtn = document.getElementById("catalogPrevBtn");
    const nextBtn = document.getElementById("catalogNextBtn");
    const progressBar = document.getElementById("catalogProgressBar");
    if (!carousel || !grid || !controls || !prevBtn || !nextBtn) return;

    let scrollTween = null;
    let updateFrame = 0;

    function updateControls() {
      const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
      const scrollable = maxScroll > 4;
      controls.hidden = !scrollable;
      prevBtn.disabled = !scrollable || grid.scrollLeft <= 1;
      nextBtn.disabled = !scrollable || grid.scrollLeft >= maxScroll - 1;
      if (progressBar) {
        const ratio = scrollable ? grid.scrollLeft / maxScroll : 0;
        progressBar.style.transform = "scaleX(" + (scrollable ? Math.max(0.06, ratio) : 1) + ")";
      }
    }

    function requestUpdate() {
      if (updateFrame) return;
      updateFrame = window.requestAnimationFrame(function () {
        updateFrame = 0;
        updateControls();
      });
    }

    function cancelScrollTween() {
      if (scrollTween) {
        scrollTween.kill();
        scrollTween = null;
      }
      grid.classList.remove("is-programmatic-scroll");
    }

    function scrollByCard(direction) {
      const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
      if (maxScroll <= 0) return;
      const firstCard = grid.querySelector(".animal-card-reveal");
      const styles = window.getComputedStyle(grid);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : grid.clientWidth * 0.8;
      const step = Math.max(80, cardWidth + gap);
      const target = Math.max(0, Math.min(maxScroll, grid.scrollLeft + direction * step));

      if (hasGsap && !reduceMotion) {
        if (scrollTween) scrollTween.kill();
        grid.classList.add("is-programmatic-scroll");
        scrollTween = window.gsap.to(grid, {
          scrollLeft: target,
          duration: 0.55,
          ease: "power3.out",
          overwrite: true,
          onUpdate: requestUpdate,
          onComplete: function () {
            scrollTween = null;
            grid.classList.remove("is-programmatic-scroll");
            requestUpdate();
          }
        });
      } else {
        grid.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
      }
    }

    prevBtn.addEventListener("click", function () {
      scrollByCard(-1);
    });
    nextBtn.addEventListener("click", function () {
      scrollByCard(1);
    });
    grid.addEventListener("scroll", requestUpdate, { passive: true });
    grid.addEventListener("pointerdown", cancelScrollTween, { passive: true });
    grid.addEventListener("touchstart", cancelScrollTween, { passive: true });
    grid.addEventListener("wheel", cancelScrollTween, { passive: true });
    grid.addEventListener("keydown", function (ev) {
      if (ev.target !== grid) return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        scrollByCard(1);
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        scrollByCard(-1);
      }
    });

    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(function () {
        cancelScrollTween();
        grid.scrollLeft = 0;
        requestUpdate();
      }).observe(grid, { childList: true });
    }

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(requestUpdate).observe(grid);
    } else {
      window.addEventListener("resize", requestUpdate, { passive: true });
    }

    updateControls();
    requestUpdate();
  }

  lenis = initSmoothScroll();
  initAOS();
  initHero();
  initForestParallax();
  initCatalogCarousel();
  initAnchorLinks();

  window.WildpetsMotion = {
    scrollTo: scrollTo,
    setScrollLock: setScrollLock,
    refreshAOS: refreshAOS,
    refresh: refreshScroll,
    getLenis: function () { return lenis; }
  };

  window.addEventListener("load", refreshScroll);
})();
