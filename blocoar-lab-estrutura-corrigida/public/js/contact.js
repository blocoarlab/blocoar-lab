// BLOCOAR LAB — briefing guiado e interativo
(() => {
  const root = document.querySelector("[data-contact-flow]");
  if (!root) return;

  // Quando houver um número oficial, configure-o aqui no formato internacional, somente dígitos.
  const WHATSAPP_NUMBER = "";
  const form = root.querySelector("#project-contact-form");
  const steps = [...root.querySelectorAll(".contact-step[data-step]")];
  const nav = root.querySelector("[data-form-nav]");
  const next = root.querySelector("[data-next]");
  const back = root.querySelector("[data-back]");
  const count = root.querySelector("[data-step-count]");
  const progress = root.querySelector("[data-progress]");
  const bar = root.querySelector(".contact-progress");
  const summary = root.querySelector("[data-summary]");
  const copyButton = root.querySelector("[data-copy]");
  const copyFeedback = root.querySelector("[data-copy-feedback]");
  let current = 1;
  let briefText = "";

  const value = (name) => (form.elements[name]?.value || "").trim();
  const showStep = (step) => {
    current = step;
    steps.forEach((panel) => {
      const active = panel.dataset.step === String(step) || (step === "finish" && panel.dataset.step === "finish");
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    const isFinish = step === "finish";
    nav.hidden = isFinish;
    if (!isFinish) {
      count.textContent = String(step).padStart(2,"0") + " / 03";
      progress.style.width = (step / 3 * 100) + "%";
      bar.setAttribute("aria-valuenow", String(step));
      back.disabled = step === 1;
      next.innerHTML = step === 3 ? 'CONCLUIR BRIEFING <span>↗</span>' : 'PRÓXIMO PASSO <span>↗</span>';
    }
  };
  const clearErrors = () => root.querySelectorAll(".contact-error").forEach((el) => el.textContent = "");
  const validate = () => {
    clearErrors();
    if (current === 1 && !form.querySelector('input[name="projectType"]:checked')) {
      root.querySelector('[data-error="projectType"]').textContent = "Escolha uma opção para seguirmos.";
      return false;
    }
    if (current === 2 && !value("stage")) {
      const select = form.elements.stage;
      select.focus();
      select.setCustomValidity("Selecione em qual etapa sua ideia está.");
      select.reportValidity();
      select.setCustomValidity("");
      return false;
    }
    if (current === 3) {
      const name = form.elements.name;
      const phone = form.elements.phone;
      const email = form.elements.email;
      if (!name.value.trim() || !phone.value.trim() || !email.value.trim() || !email.validity.valid) {
        root.querySelector('[data-error="contact"]').textContent = !name.value.trim()
          ? "Conte seu nome para personalizarmos a conversa."
          : !phone.value.trim()
            ? "Informe seu telefone para podermos falar com você."
            : "Informe um e-mail válido para podermos retornar.";
        (!name.value.trim() ? name : !phone.value.trim() ? phone : email).focus();
        return false;
      }
    }
    return true;
  };
  const buildBrief = () => {
    const lines = [
      "OLÁ, BLOCOAR LAB! QUERO CONVERSAR SOBRE UM PROJETO.",
      "",
      "TIPO DE PROJETO: " + value("projectType"),
      "ETAPA ATUAL: " + value("stage"),
      "DETALHES: " + (value("details") || "Ainda não informado."),
      "",
      "NOME: " + value("name"),
      "TELEFONE: " + value("phone"),
      "E-MAIL: " + value("email"),
      "EMPRESA / MARCA: " + (value("company") || "Não informado."),
      "",
      "Enviado a partir do briefing no site da BLOCOAR LAB."
    ];
    briefText = lines.join("\n");
    const rows = [
      ["PROJETO", value("projectType")],
      ["ETAPA", value("stage")],
      ["DETALHES", value("details") || "Ainda não informado."],
      ["NOME", value("name")],
      ["TELEFONE", value("phone")],
      ["E-MAIL", value("email")],
      ["EMPRESA", value("company") || "Não informado."]
    ];
    summary.replaceChildren();
    rows.forEach(([label, content]) => {
      const row = document.createElement("div");
      row.className = "contact-summary-row";
      const key = document.createElement("span");
      key.textContent = label;
      const val = document.createElement("strong");
      val.textContent = content;
      row.append(key, val);
      summary.append(row);
    });
  };

  next.addEventListener("click", () => {
    if (!validate()) return;
    if (current < 3) {
      showStep(current + 1);
      root.querySelector(".contact-flow").scrollIntoView({behavior:"smooth",block:"start"});
    } else {
      buildBrief();
      showStep("finish");
      root.querySelector(".contact-flow").scrollIntoView({behavior:"smooth",block:"start"});
    }
  });
  back.addEventListener("click", () => {
    if (current > 1) {
      clearErrors();
      showStep(current - 1);
    }
  });
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      copyFeedback.textContent = "Briefing copiado. Agora é só colar na conversa do Instagram.";
    } catch {
      const area = document.createElement("textarea");
      area.value = briefText;
      area.setAttribute("readonly","");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      copyFeedback.textContent = copied
        ? "Briefing copiado. Agora é só colar na conversa do Instagram."
        : "Não foi possível copiar automaticamente. Você pode selecionar e copiar o resumo.";
    }
  });
  root.querySelector("[data-restart]").addEventListener("click", () => {
    form.reset();
    clearErrors();
    copyFeedback.textContent = "";
    showStep(1);
  });

  // O botão permanece indisponível enquanto o número oficial não for configurado.
  const whatsapp = root.querySelector(".contact-whatsapp");
  if (WHATSAPP_NUMBER) {
    whatsapp.disabled = false;
    whatsapp.removeAttribute("aria-disabled");
    whatsapp.title = "Enviar briefing pelo WhatsApp";
    whatsapp.innerHTML = 'WHATSAPP <span>↗</span>';
    whatsapp.addEventListener("click", () => {
      window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(briefText), "_blank", "noopener,noreferrer");
    });
  }
  showStep(1);
})();