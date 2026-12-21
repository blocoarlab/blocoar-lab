const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector("span").textContent = open ? "－" : "＋";
  });

  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector("span").textContent = "＋";
  }));
}

// O símbolo acompanha a rolagem da página, sem animação automática.
const hero = document.querySelector(".hero");
const brandSymbol = document.querySelector(".hero-brand-symbol");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (hero && brandSymbol && !reduceMotion) {
  let ticking = false;

  const updateSymbolRotation = () => {
    const scrollRange = Math.max(hero.offsetHeight * 1.35, 700);
    const progress = Math.min(Math.max(window.scrollY / scrollRange, 0), 1);
    const rotation = progress * 300;

    brandSymbol.style.setProperty("--symbol-rotation", `${rotation.toFixed(1)}deg`);
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateSymbolRotation);
      ticking = true;
    }
  }, { passive: true });

  updateSymbolRotation();
}
