// BLOCOAR LAB — navegação responsiva e símbolo ligado à rolagem
(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const brandSymbol = document.querySelector(".hero-brand-symbol");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (toggle && nav && header) {
    const setMenu = (open) => {
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      const label = toggle.querySelector(".menu-label");
      if (label) label.textContent = open ? "FECHAR" : "MENU";
    };

    toggle.addEventListener("click", () => {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    const currentPage = window.location.pathname.replace(/\\/$/, "") || "/index.html";
    nav.querySelectorAll("a").forEach((link) => {
      const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\\/$/, "") || "/index.html";
      if (linkPath === currentPage) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });

    document.addEventListener("click", (event) => {
      if (nav.classList.contains("open") &&
          !header.contains(event.target)) setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 800) setMenu(false);
    });
  }

  let scheduled = false;
  const updateScrollEffects = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 12);

    if (hero && brandSymbol) {
      // Rotação contínua: cada movimento de rolagem gira o símbolo.
      const rotation = y * 0.35;
      brandSymbol.style.setProperty("--symbol-rotation", `${rotation.toFixed(1)}deg`);
    }
    scheduled = false;
  };

  window.addEventListener("scroll", () => {
    if (!scheduled) {
      window.requestAnimationFrame(updateScrollEffects);
      scheduled = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });

  updateScrollEffects();

  // Interação sutil entre BLOCO e CRIAR, sem formar outra marca.
  const nameOrigin = document.querySelector("#name-origin");
  if (nameOrigin) {
    const reduceNameMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nameOrigin.classList.remove("is-built");
    if (reduceNameMotion) {
      nameOrigin.classList.remove("is-pending");
      nameOrigin.classList.add("is-built");
    } else {
      nameOrigin.classList.add("is-pending");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            nameOrigin.classList.remove("is-pending");
            nameOrigin.classList.add("is-built");
          }, 180);
        });
      });
    }
    const toggleInteraction = () => nameOrigin.classList.toggle("is-active");
    nameOrigin.addEventListener("click", toggleInteraction);
    nameOrigin.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleInteraction();
      }
    });
  }

})();