document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  initFooterYear();
  initMobileNav();
  initHeaderScrollAndActiveLinks();
  initScrollReveal(prefersReducedMotion);
  initProjectFilters();
  initCopyEmail();
  initRoamingWidgets(prefersReducedMotion);
  initImageFallbacks();

  if (!prefersReducedMotion) {
    initCardTilt();
    initAntigravityParticles();
  }
});

/**
 * Marks missing profile or project images so styled fallbacks display cleanly.
 */
function initImageFallbacks() {
  const imagePairs = [
    [".hero-profile-photo", ".hero-photo-frame"],
    [".project-photo", ".project-media"],
  ];

  imagePairs.forEach(([imgSelector, containerSelector]) => {
    document.querySelectorAll(imgSelector).forEach((img) => {
      const container = img.closest(containerSelector);
      if (!container) return;

      const markMissing = () => container.classList.add("is-missing");
      img.addEventListener("error", markMissing);
      if (img.complete && img.naturalWidth === 0) {
        markMissing();
      }
    });
  });
}

/**
 * Sets the current year in the footer.
 */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/**
 * Handles mobile navigation drawer toggle and link clicks.
 */
function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (!toggleBtn || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove("open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

/**
 * Updates sticky header style and highlights active navigation link on scroll.
 */
function initHeaderScrollAndActiveLinks() {
  const header = document.querySelector(".site-header");
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  const updateOnScroll = () => {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }

    let currentId = "";
    const offset = window.scrollY + 140;

    sections.forEach((section) => {
      if (offset >= section.offsetTop) {
        currentId = section.getAttribute("id") || "";
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", target === currentId);
    });
  };

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  updateOnScroll();
}

/**
 * Reveals elements gracefully as they enter the viewport.
 */
function initScrollReveal(prefersReducedMotion) {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealItems.forEach((item) => observer.observe(item));
}

/**
 * Filters project cards by category tag.
 */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      projectCards.forEach((card) => {
        const matches =
          selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !matches);

        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });
}

/**
 * Adds subtle antigravity pointer tilt to floating cards on desktop pointers.
 */
function initCardTilt() {
  const supportsHover = window.matchMedia("(hover: hover)").matches;
  if (!supportsHover) return;

  const cards = document.querySelectorAll("[data-tilt]");
  const maxTilt = 5;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      const rotateX = (-y * maxTilt).toFixed(2);
      const rotateY = (x * maxTilt).toFixed(2);

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/**
 * Copies the email address to clipboard and displays feedback toast.
 */
function initCopyEmail() {
  const copyButtons = document.querySelectorAll(".copy-btn[data-email]");
  const toast = document.getElementById("toast");
  if (!copyButtons.length) return;

  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  };

  copyButtons.forEach((copyBtn) => {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copied";
        showToast(`Copied ${email} to clipboard`);
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 2000);
      } catch {
        showToast("Copy failed — please use the email link directly.");
      }
    });
  });
}

/**
 * Renders subtle upward-drifting antigravity particles in the background canvas.
 */
function initAntigravityParticles() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrameId = null;

  const createParticle = (randomY = false) => ({
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 10,
    radius: Math.random() * 1.6 + 0.5,
    speedY: Math.random() * 0.35 + 0.14,
    driftX: (Math.random() - 0.5) * 0.16,
    alpha: Math.random() * 0.38 + 0.12,
  });

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(48, Math.max(20, Math.floor(width / 32)));
    particles = Array.from({ length: targetCount }, () => createParticle(true));
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.speedY;
      p.x += p.driftX;

      if (p.y < -10) {
        particles[i] = createParticle(false);
      } else if (p.x < -10) {
        p.x = width + 10;
      } else if (p.x > width + 10) {
        p.x = -10;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
      ctx.fill();
    }

    animationFrameId = requestAnimationFrame(render);
  };

  resizeCanvas();
  render();

  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    } else if (!document.hidden && !animationFrameId) {
      render();
    }
  });
}

/**
 * Drives all fast-roaming floating buttons and their interactive modals.
 */
function initRoamingWidgets(prefersReducedMotion) {
  const skillsList = document.getElementById("skillsModalList");
  const projectsList = document.getElementById("projectsModalList");
  if (skillsList) populateSkillsModal(skillsList);
  if (projectsList) populateProjectsModal(projectsList);

  const buttonConfigs = [
    { id: "roamingSkillBtn", xRatio: 0.78, yRatio: 0.82, vx: 4.2, vy: 3.4 },
    { id: "roamingAchievementsBtn", xRatio: 0.14, yRatio: 0.24, vx: -3.8, vy: 3.1 },
    { id: "roamingProjectsBtn", xRatio: 0.72, yRatio: 0.28, vx: 3.5, vy: -3.9 },
    { id: "roamingContactBtn", xRatio: 0.18, yRatio: 0.78, vx: -4.0, vy: -3.2 },
  ];

  const margin = 12;
  const topOffset = 84;
  let activeModal = null;
  let activeTrigger = null;
  let rafId = null;
  let lastTime = 0;

  const actors = buttonConfigs
    .map((cfg) => {
      const el = document.getElementById(cfg.id);
      const modalId = el?.dataset.modalTarget;
      const modal = modalId ? document.getElementById(modalId) : null;
      if (!el || !modal) return null;

      const actor = {
        el,
        modal,
        xRatio: cfg.xRatio,
        yRatio: cfg.yRatio,
        posX: 0,
        posY: 0,
        vx: cfg.vx,
        vy: cfg.vy,
        isHovered: false,
      };

      el.addEventListener("mouseenter", () => {
        actor.isHovered = true;
      });
      el.addEventListener("mouseleave", () => {
        actor.isHovered = false;
        lastTime = 0;
      });
      el.addEventListener("click", () => openModal(actor.modal, actor.el));

      return actor;
    })
    .filter(Boolean);

  if (!actors.length) return;

  const getBounds = (el) => {
    const btnWidth = el.offsetWidth || 130;
    const btnHeight = el.offsetHeight || 44;
    const maxX = Math.max(margin, window.innerWidth - btnWidth - margin);
    const maxY = Math.max(topOffset, window.innerHeight - btnHeight - margin);
    return { minX: margin, minY: topOffset, maxX, maxY };
  };

  const applyPosition = (actor) => {
    actor.el.style.transform = `translate3d(${actor.posX.toFixed(1)}px, ${actor.posY.toFixed(1)}px, 0)`;
  };

  const initializePositions = () => {
    actors.forEach((actor) => {
      const { minX, minY, maxX, maxY } = getBounds(actor.el);
      actor.posX = minX + (maxX - minX) * actor.xRatio;
      actor.posY = minY + (maxY - minY) * actor.yRatio;
      applyPosition(actor);
    });
  };

  const clampAllPositions = () => {
    actors.forEach((actor) => {
      const { minX, minY, maxX, maxY } = getBounds(actor.el);
      actor.posX = Math.min(Math.max(actor.posX, minX), maxX);
      actor.posY = Math.min(Math.max(actor.posY, minY), maxY);
      applyPosition(actor);
    });
  };

  const openModal = (modal, triggerEl) => {
    if (activeModal) closeModal(false);
    activeModal = modal;
    activeTrigger = triggerEl;
    modal.hidden = false;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    const closeButton = modal.querySelector(".skills-modal-close");
    closeButton?.focus({ preventScroll: true });
  };

  const closeModal = (restoreFocus = true) => {
    if (!activeModal) return;
    activeModal.classList.remove("open");
    activeModal.hidden = true;
    document.body.style.overflow = "";
    actors.forEach((actor) => {
      actor.isHovered = actor.el.matches(":hover");
    });
    lastTime = 0;
    clampAllPositions();
    if (restoreFocus) {
      activeTrigger?.focus({ preventScroll: true });
    }
    activeModal = null;
    activeTrigger = null;
  };

  document.querySelectorAll(".skills-modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('[data-close-modal="true"]')) {
        closeModal();
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeModal) {
      closeModal();
    }
  });

  const step = (timestamp) => {
    if (!lastTime) lastTime = timestamp;
    const frameScale = Math.min((timestamp - lastTime) / (1000 / 60), 2.5);
    lastTime = timestamp;

    if (!activeModal && !document.hidden) {
      actors.forEach((actor) => {
        if (actor.isHovered) return;
        const { minX, minY, maxX, maxY } = getBounds(actor.el);
        actor.posX += actor.vx * frameScale;
        actor.posY += actor.vy * frameScale;

        if (actor.posX <= minX) {
          actor.posX = minX;
          actor.vx = Math.abs(actor.vx);
        } else if (actor.posX >= maxX) {
          actor.posX = maxX;
          actor.vx = -Math.abs(actor.vx);
        }

        if (actor.posY <= minY) {
          actor.posY = minY;
          actor.vy = Math.abs(actor.vy);
        } else if (actor.posY >= maxY) {
          actor.posY = maxY;
          actor.vy = -Math.abs(actor.vy);
        }

        applyPosition(actor);
      });
    }

    rafId = requestAnimationFrame(step);
  };

  initializePositions();
  window.addEventListener("resize", clampAllPositions);

  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(step);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(step);
      }
    });
  }
}

/**
 * Populates the interactive Skills modal from the existing skill cards in the DOM.
 */
function populateSkillsModal(container) {
  const skillCards = document.querySelectorAll("#skills .skill-card");
  if (!skillCards.length) return;

  const fragment = document.createDocumentFragment();

  skillCards.forEach((card) => {
    const category = card.querySelector(".skill-category")?.textContent?.trim() || "";
    const title = card.querySelector("h3")?.textContent?.trim() || "";
    const description = card.querySelector("p")?.textContent?.trim() || "";

    const item = document.createElement("article");
    item.className = "skills-modal-item";

    const catEl = document.createElement("span");
    catEl.className = "skills-modal-item-category";
    catEl.textContent = category;

    const titleEl = document.createElement("h3");
    titleEl.textContent = title;

    const descEl = document.createElement("p");
    descEl.textContent = description;

    item.append(catEl, titleEl, descEl);
    fragment.appendChild(item);
  });

  container.replaceChildren(fragment);
}

/**
 * Populates the interactive Projects modal from the existing project cards in the DOM.
 */
function populateProjectsModal(container) {
  const projectCards = document.querySelectorAll("#projects .project-card");
  if (!projectCards.length) return;

  const fragment = document.createDocumentFragment();

  projectCards.forEach((card) => {
    const media = card.querySelector(".project-media");
    const badge = card.querySelector(".project-badge")?.textContent?.trim() || "";
    const title = card.querySelector("h3")?.textContent?.trim() || "";
    const description = card.querySelector("p")?.textContent?.trim() || "";

    const item = document.createElement("article");
    item.className = "skills-modal-item";

    if (media) {
      const clonedMedia = media.cloneNode(true);
      clonedMedia.classList.add("modal-project-media");
      item.appendChild(clonedMedia);
    }

    const catEl = document.createElement("span");
    catEl.className = "skills-modal-item-category";
    catEl.textContent = badge;

    const titleEl = document.createElement("h3");
    titleEl.textContent = title;

    const descEl = document.createElement("p");
    descEl.textContent = description;

    item.append(catEl, titleEl, descEl);
    fragment.appendChild(item);
  });

  container.replaceChildren(fragment);
}
