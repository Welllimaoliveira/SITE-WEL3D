(() => {
  const WHATSAPP = "5541984330694";
  const page = document.body.dataset.page;

  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  };

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      headers: options.body ? { "Content-Type": "application/json" } : {},
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    let data = {};
    try { data = await response.json(); } catch { /* resposta sem JSON */ }
    if (!response.ok || data.ok === false) {
      const error = new Error(data.error || "Não foi possível concluir. Tente novamente.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  const whatsappLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  function productCard(product, { selectable, onPick, selected, action } = {}) {
    const card = el("article", {
      class: `product-card${selected ? " is-selected" : ""}${product.line === "navisworks" ? " navis" : ""}`,
      "data-product": product.id
    },
      el("div", { class: "product-top" },
        el("div", { class: "product-icon" }, el("img", { src: product.icon, alt: "", loading: "lazy" })),
        product.stage === "beta" ? el("span", { class: "stage-badge" }, "BETA")
          : product.stage === "breve" ? el("span", { class: "stage-badge soon" }, "EM BREVE")
          : el("span", { class: "stage-badge ready" }, "14 DIAS GRÁTIS")
      ),
      el("small", {}, product.platform),
      el("h3", {}, product.name),
      el("p", {}, product.summary),
      product.manual ? el("a", { class: "product-manual", href: product.manual, target: "_blank", rel: "noopener" }, "Ver manual ↗") : null,
      selectable && product.stage === "breve"
        ? el("a", { class: "pick-button soon", href: whatsappLink(`Olá Wellinson, quero ser avisado quando a ferramenta ${product.name} da WellTec3D estiver disponível.`), target: "_blank", rel: "noopener" }, "Avise-me quando lançar ↗")
        : selectable
        ? el("button", { class: "pick-button", type: "button", "aria-pressed": selected ? "true" : "false", onclick: () => onPick(product) },
            selected ? "Selecionada ✓" : "Testar esta ferramenta")
        : action
    );
    return card;
  }

  // ---------------------------------------------------------------- Teste gratis
  async function initTrial() {
    const form = document.getElementById("trial-form");
    const status = document.getElementById("form-status");
    const selectedBox = document.getElementById("selected-tool");
    let products = [];
    let selected = new URLSearchParams(location.search).get("ferramenta");

    function render() {
      for (const grid of document.querySelectorAll(".product-grid[data-line]")) {
        grid.replaceChildren(...products
          .filter((p) => p.line === grid.dataset.line)
          .map((p) => productCard(p, { selectable: true, selected: p.id === selected, onPick: pick })));
      }
      const product = products.find((p) => p.id === selected);
      selectedBox.replaceChildren(product
        ? el("div", { class: "selected-chip" },
            el("img", { src: product.icon, alt: "" }),
            el("div", {}, el("small", {}, product.platform), el("strong", {}, product.name)))
        : el("span", { class: "selected-empty" }, "Selecione uma ferramenta ao lado"));

      // Versao do Revit/Navisworks nao faz sentido para apps que rodam direto no Windows.
      const softwareField = document.getElementById("software-field");
      softwareField.hidden = product?.line === "windows";
      if (softwareField.hidden) form.elements.software.value = "";
    }

    function pick(product) {
      selected = product.id;
      render();
      status.textContent = "";
      if (window.matchMedia("(max-width: 950px)").matches) {
        document.getElementById("cadastro").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    try {
      const data = await api("/api/products");
      products = data.products;
      if (!products.some((p) => p.id === selected && p.stage !== "breve")) selected = null;
      render();
      if (selected) document.querySelector(`[data-product="${selected}"]`)?.scrollIntoView({ block: "center" });
    } catch {
      status.textContent = "Não foi possível carregar as ferramentas. Atualize a página.";
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(form).entries());
      status.className = "form-status";
      if (!selected) { status.textContent = "Escolha uma ferramenta para testar."; status.classList.add("error"); return; }
      if (!form.reportValidity()) return;

      const button = form.querySelector("button[type=submit]");
      button.disabled = true;
      status.textContent = "Enviando…";
      try {
        const data = await api("/api/trial/request", {
          method: "POST",
          body: { ...fields, consent: form.consent.checked, product: selected, source: document.referrer ? "site-ref" : "site" }
        });
        form.hidden = true;
        document.getElementById("sent-message").textContent = data.message;
        if (data.devLink) {
          const link = document.getElementById("dev-link");
          link.href = data.devLink;
          link.hidden = false;
        }
        document.getElementById("trial-sent").hidden = false;
      } catch (error) {
        status.textContent = error.message;
        status.classList.add("error");
      } finally {
        button.disabled = false;
      }
    });
  }

  // ---------------------------------------------------------------- Area do cliente
  function show(state) {
    for (const id of ["state-loading", "state-login", "state-panel"]) {
      document.getElementById(id).hidden = id !== state;
    }
  }

  function formatDate(iso) {
    return iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "";
  }

  function licenseCard(license, customer) {
    const p = license.product;
    const labels = { active: license.plan === "paid" ? "LICENÇA ATIVA" : "TESTE ATIVO", expired: "TESTE ENCERRADO", pending: "AGUARDANDO E-MAIL", revoked: "DESATIVADA" };
    const isTrial = license.plan === "trial";
    const active = license.status === "active";
    const pct = isTrial && active && license.totalDays ? Math.max(4, Math.round((license.daysLeft / license.totalDays) * 100)) : (active ? 100 : 0);

    const buyText = `Olá Wellinson, sou ${customer.name} (${customer.company || customer.email}) e quero adquirir a licença da ferramenta ${p.name}. Minha chave de teste: ${license.licenseKey || "-"}.`;

    const meter = isTrial
      ? el("div", { class: `trial-meter ${license.status}${active && license.daysLeft <= 3 ? " ending" : ""}` },
          el("div", { class: "meter-numbers" },
            el("strong", {}, active ? String(license.daysLeft) : "0"),
            el("span", {}, active ? (license.daysLeft === 1 ? "dia restante" : "dias restantes") : "dias restantes")),
          el("div", { class: "meter-bar" }, el("i", { style: `width:${pct}%` })),
          el("small", {}, active ? `Teste até ${formatDate(license.expiresAt)}` : license.status === "expired" ? `Encerrado em ${formatDate(license.expiresAt)}` : "Confirme o e-mail para começar"))
      : el("div", { class: "trial-meter paid" },
          el("div", { class: "meter-numbers" }, el("strong", {}, "∞"), el("span", {}, license.expiresAt ? `válida até ${formatDate(license.expiresAt)}` : "licença vitalícia")),
          el("div", { class: "meter-bar" }, el("i", { style: "width:100%" })));

    const keyBox = license.licenseKey
      ? el("div", { class: "key-box" },
          el("small", {}, "SUA CHAVE"),
          el("code", {}, license.licenseKey),
          el("button", {
            type: "button", class: "copy-button",
            onclick: async (event) => {
              try { await navigator.clipboard.writeText(license.licenseKey); event.target.textContent = "Copiada ✓"; }
              catch { event.target.textContent = "Selecione e copie"; }
              setTimeout(() => { event.target.textContent = "Copiar"; }, 2200);
            }
          }, "Copiar"))
      : null;

    const actions = el("div", { class: "license-actions" });
    if (active && p.hasInstaller) {
      actions.append(el("a", { class: "button button-primary", href: `/api/download?product=${encodeURIComponent(p.id)}` }, "Baixar instalador ", el("span", {}, "↓")));
    } else if (active) {
      actions.append(el("span", { class: "button button-disabled" }, "Instalador em preparação"));
    }
    if (p.manual) {
      actions.append(el("a", { class: "button button-outline", href: p.manual, target: "_blank", rel: "noopener" }, "Manual"));
    }
    if (license.plan !== "paid") {
      actions.append(el("a", { class: `button ${active ? "button-outline" : "button-primary"} whatsapp-button`, href: whatsappLink(buyText), target: "_blank", rel: "noopener" }, active ? "Quero comprar" : "Adquirir licença ↗"));
    } else {
      actions.append(el("a", { class: "button button-outline", href: whatsappLink(`Olá Wellinson, preciso de suporte com a ferramenta ${p.name}. Chave: ${license.licenseKey}.`), target: "_blank", rel: "noopener" }, "Suporte"));
    }

    const offer = isTrial && (license.status === "expired" || (active && license.daysLeft <= 3))
      ? el("p", { class: "license-offer" }, license.status === "expired"
          ? "Seu teste terminou. Fale com a gente para adquirir a licença e continuar de onde parou."
          : "Seu teste está acabando. Adquira agora e continue usando sem interrupção.")
      : null;

    return el("article", { class: `license-card ${license.status}${p.line === "navisworks" ? " navis" : ""}` },
      el("div", { class: "license-main" },
        el("div", { class: "product-icon" }, el("img", { src: p.icon, alt: "" })),
        el("div", {},
          el("span", { class: `license-status ${license.status}` }, labels[license.status] || license.status),
          el("small", {}, p.platform),
          el("h3", {}, p.name))),
      meter,
      keyBox,
      offer,
      actions);
  }

  async function loadPanel() {
    const data = await api("/api/me");
    const { customer, licenses } = data;
    const first = (customer.name || "").split(" ")[0];
    document.getElementById("client-title").replaceChildren("Olá, ", el("em", {}, `${first}.`));
    document.getElementById("client-subtitle").textContent = "Acompanhe seus testes, copie suas chaves e baixe os instaladores.";
    document.getElementById("panel-company").textContent = [customer.company, customer.email].filter(Boolean).join(" · ");
    document.getElementById("logout").hidden = false;

    const list = document.getElementById("license-list");
    list.replaceChildren(...(licenses.length
      ? licenses.map((l) => licenseCard(l, customer))
      : [el("p", { class: "empty-note" }, "Você ainda não tem testes ativos. Escolha uma ferramenta abaixo.")]));

    const owned = new Set(licenses.map((l) => l.product.id));
    const { products } = await api("/api/products");
    const others = products.filter((p) => !owned.has(p.id));
    const more = document.getElementById("more-tools");
    more.closest(".more-tools").hidden = others.length === 0;
    more.replaceChildren(...others.map((p) => productCard(p, {
      action: el("button", {
        class: "pick-button", type: "button",
        onclick: async (event) => {
          event.target.disabled = true;
          event.target.textContent = "Liberando…";
          try {
            await api("/api/trial/add", { method: "POST", body: { product: p.id } });
            await loadPanel();
            window.scrollTo({ top: document.getElementById("license-list").offsetTop - 120, behavior: "smooth" });
          } catch (error) {
            event.target.textContent = error.message;
          }
        }
      }, "Iniciar teste de 14 dias")
    })));
    show("state-panel");
  }

  async function initClient() {
    const params = new URLSearchParams(location.search);
    const token = params.get("acesso");
    const loginHint = document.getElementById("login-hint");

    if (token) {
      history.replaceState(null, "", location.pathname);
      try {
        await api("/api/auth/verify", { method: "POST", body: { token } });
      } catch (error) {
        loginHint.textContent = error.message;
        loginHint.classList.add("error");
      }
    }

    try {
      await loadPanel();
    } catch (error) {
      if (error.status !== 401) {
        loginHint.textContent = error.message;
        loginHint.classList.add("error");
      }
      show("state-login");
    }

    document.getElementById("logout").addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST" }).catch(() => {});
      location.reload();
    });

    const form = document.getElementById("login-form");
    const status = document.getElementById("login-status");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector("button[type=submit]");
      button.disabled = true;
      status.className = "form-status";
      try {
        const data = await api("/api/auth/login", { method: "POST", body: { email: form.email.value } });
        status.textContent = data.message;
        status.classList.add("success");
        if (data.devLink) {
          const link = document.getElementById("login-dev-link");
          link.href = data.devLink;
          link.hidden = false;
        }
      } catch (error) {
        status.textContent = error.message;
        status.classList.add("error");
      } finally {
        button.disabled = false;
      }
    });
  }

  if (page === "trial") initTrial();
  if (page === "client") initClient();
})();
