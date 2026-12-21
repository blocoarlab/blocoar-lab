const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const header = document.querySelector(".site-header");

if (toggle && nav && header) {
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    const label = toggle.querySelector(".menu-label");
    if (label) label.textContent = open ? "FECHAR" : "MENU";
  };

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (header.getAttribute("data-menu-lock") === "true") return;
    if (!header.contains(event.target) && nav.classList.contains("open")) setMenu(false);
  });
}

// O símbolo oficial acompanha a rolagem, respeitando a preferência por movimento reduzido.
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
