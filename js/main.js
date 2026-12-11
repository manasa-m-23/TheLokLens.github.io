/**
 * The LokLens — Editorial Interactions
 * Lightweight vanilla JS:
 *  - Sliding navigation underline indicator + scroll-spy
 *  - Subtle top reading-progress hairline
 *  - Accessible CSS grid-row accordions
 *  - Restrained section reveal via IntersectionObserver
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-enabled");

  /* ------------------------------------------------------------------------
     1. Accessible Accordions (Vision Statement & Mission)
     ------------------------------------------------------------------------ */
  const accordionTriggers = document.querySelectorAll(".accordion-trigger");

  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion-item");
      const isOpen = item.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(isOpen));
    });
  });

  /* ------------------------------------------------------------------------
     2. Sliding Navigation Indicator & Scroll-Spy
     ------------------------------------------------------------------------ */
  const navLinksContainer = document.getElementById("navLinks");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navIndicator = document.getElementById("navIndicator");
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  let clickLockTimer = null;

  function moveIndicator(activeLink) {
    if (!activeLink || !navIndicator) return;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.opacity = "1";
  }

  function setActiveSection(sectionId) {
    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.dataset.section === sectionId;
      link.classList.toggle("is-active", match);
      if (match) activeLink = link;
    });
    if (activeLink) {
      // Wait one frame so font-weight: 600 layout width is measured accurately
      window.requestAnimationFrame(() => moveIndicator(activeLink));
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setActiveSection(link.dataset.section);
      window.clearTimeout(clickLockTimer);
      clickLockTimer = window.setTimeout(() => {
        clickLockTimer = null;
      }, 650);
    });
  });

  // Update active nav item based on scroll position
  if ("IntersectionObserver" in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        if (clickLockTimer) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  // Initial indicator positioning (re-sync once web fonts & full page finish loading)
  const initialActive = document.querySelector(".nav-link.is-active") || navLinks[0];
  moveIndicator(initialActive);
  window.addEventListener("resize", () => {
    const current = document.querySelector(".nav-link.is-active");
    moveIndicator(current);
  });
  window.addEventListener("load", () => {
    const current = document.querySelector(".nav-link.is-active");
    moveIndicator(current);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const current = document.querySelector(".nav-link.is-active");
      moveIndicator(current);
    });
  }

  /* ------------------------------------------------------------------------
     3. Subtle Top Reading-Progress Hairline
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("readingProgress");
  let ticking = false;

  function updateReadingProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateReadingProgress);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateReadingProgress();

  /* ------------------------------------------------------------------------
     4. Restrained Section Reveal on Scroll
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    // Immediately reveal anything already in the viewport (e.g., About)
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.05,
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }
})();
