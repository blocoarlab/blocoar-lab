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

  // Assinatura cinética: as letras se aproximam ao entrar na área visível
  const nameOrigin = document.querySelector("#name-origin");
  if (nameOrigin) {
    const formName = () => nameOrigin.classList.add("is-formed");
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        formName();
        observer.disconnect();
      }
    }, { threshold: 0.35, rootMargin: "0px 0px -5% 0px" });
    observer.observe(nameOrigin);
    nameOrigin.addEventListener("pointerenter", formName);
    nameOrigin.addEventListener("focus", formName);

    // Interação sutil: a letra mais próxima do ponteiro ganha destaque.
    const letters = [...nameOrigin.querySelectorAll(".origin-letters span")];
    const clearLetterFocus = () => {
      nameOrigin.classList.remove("has-active-letter");
      letters.forEach((letter) => letter.classList.remove("is-active", "is-neighbor"));
    };
    nameOrigin.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const targetX = event.clientX;
      let closest = 0;
      let distance = Infinity;
      letters.forEach((letter, index) => {
        const rect = letter.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const nextDistance = Math.abs(targetX - center);
        if (nextDistance < distance) { distance = nextDistance; closest = index; }
      });
      letters.forEach((letter, index) => {
        letter.classList.toggle("is-active", index === closest);
        letter.classList.toggle("is-neighbor", Math.abs(index - closest) === 1);
      });
      nameOrigin.classList.add("has-active-letter");
    });
    nameOrigin.addEventListener("pointerleave", clearLetterFocus);
    nameOrigin.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") {
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const letter = target && target.closest(".origin-letters span");
        if (!letter) return;
        clearLetterFocus();
        letter.classList.add("is-active");
        nameOrigin.classList.add("has-active-letter");
      }
    });
  }

})();