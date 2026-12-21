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

    if (hero && brandSymbol && !reduceMotion) {
      const range = Math.max(hero.offsetHeight * 1.35, 700);
      const progress = Math.min(Math.max(y / range, 0), 1);
      brandSymbol.style.setProperty("--symbol-rotation", `${(progress * 360).toFixed(1)}deg`);
    }
    scheduled = false;
  };

  window.addEventListener("scroll", () => {
    if (!scheduled) {
      window.requestAnimationFrame(updateScrollEffects);
      scheduled = true;
    }
  }, { passive: true });

  updateScrollEffects();

  // BLOCO + CRIAR se transforma em BLOCOAR; ativar novamente repete a sequência.
  const nameOrigin = document.querySelector("#name-origin");
  if (nameOrigin) {
    let animationTimer;
    const formName = () => {
      window.clearTimeout(animationTimer);
      nameOrigin.classList.remove("is-formed");
      animationTimer = window.setTimeout(() => nameOrigin.classList.add("is-formed"), 950);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        formName();
        observer.disconnect();
      }
    }, { threshold: 0.35, rootMargin: "0px 0px -5% 0px" });
    observer.observe(nameOrigin);
    const toggleName = () => {
      window.clearTimeout(animationTimer);
      if (nameOrigin.classList.contains("is-formed")) {
        nameOrigin.classList.remove("is-formed");
      } else {
        nameOrigin.classList.add("is-formed");
      }
    };
    nameOrigin.addEventListener("click", toggleName);
    nameOrigin.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleName();
      }
    });
  }

})();