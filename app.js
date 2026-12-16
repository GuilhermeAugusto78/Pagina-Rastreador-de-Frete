/**
 * Frontend da página de rastreamento.
 * Tenta consultar o backend local (/api/track?code=...) quando servido pelo server.js.
 * Se aberto diretamente como arquivo estático (file://), usa os dados locais de demonstração.
 */
const STAGES = [
  { key: "ordered", label: "Pedido realizado" },
  { key: "ready", label: "Pedido pronto" },
  { key: "transit", label: "Em trânsito" },
  { key: "out_for_delivery", label: "Saiu para entrega" },
  { key: "delivered", label: "Entregue" },
];

const FALLBACK_SHIPMENTS = {
  BR2681320090281: {
    code: "BR2681320090281",
    orderNumber: "#1007",
    statusHeadline: "Entregue",
    currentStageIndex: 4,
    stageDates: [
      "5 de nov de 2026",
      "5 de nov de 2026",
      "6 de nov de 2026",
      "7 de nov de 2026",
      "7 de nov de 2026",
    ],
    destination: {
      city: "Cambé - PR, Brasil",
      lat: -23.2764,
      lng: -51.2783,
    },
    items: [
      {
        title: "Brinquedo Interativo Pato Dispensador de Petiscos para Cães e Gatos",
        qty: 1,
        productUrl: "#produto",
      },
    ],
    events: [
      { title: "Pedido entregue", date: "7 de nov de 2026 06:41 pm" },
      {
        title: "Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.",
        date: "7 de nov de 2026 01:53 pm",
      },
      {
        title: "Seu pedido saiu do centro logístico: Santana de Parnaíba - SP",
        date: "6 de nov de 2026 09:39 pm",
      },
      {
        title: "Santana de Parnaíba - SP, O pedido está em separação no centro logístico, novas atualizações em até 1 dia.",
        date: "6 de nov de 2026 08:24 pm",
      },
      {
        title: "Santana de Parnaíba - SP, O pedido chegou ao centro de : Santana de Parnaíba - SP e segue para a próxima etapa.",
        date: "6 de nov de 2026 06:00 pm",
      },
      { title: "Seu pedido foi coletado", date: "6 de nov de 2026 03:02 pm" },
      { title: "Pedido em preparação", date: "6 de nov de 2026 01:17 am" },
      { title: "Pedido realizado", date: "5 de nov de 2026 12:08 pm" },
    ],
    source: "Demonstração local",
  },
  JD009283712BR: {
    code: "JD009283712BR",
    orderNumber: "#1049",
    statusHeadline: "Saiu para entrega",
    currentStageIndex: 3,
    stageDates: [
      "13 de dez de 2026",
      "14 de dez de 2026",
      "15 de dez de 2026",
      "16 de dez de 2026",
      "",
    ],
    destination: {
      city: "Curitiba - PR, Brasil",
      lat: -25.4284,
      lng: -49.2733,
    },
    items: [
      {
        title: "Coleira Peitoral Ergonômica Antifuga Respirável — Tamanho M",
        qty: 1,
        productUrl: "#produto",
      },
    ],
    events: [
      {
        title: "Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.",
        date: "16 de dez de 2026 08:15 am",
      },
      {
        title: "Chegada na unidade regional de Curitiba - PR",
        date: "15 de dez de 2026 11:10 pm",
      },
      { title: "Seu pedido saiu do centro logístico: Barueri - SP", date: "14 de dez de 2026 07:45 pm" },
      { title: "Pedido em preparação", date: "14 de dez de 2026 09:20 am" },
      { title: "Pedido realizado", date: "13 de dez de 2026 04:12 pm" },
    ],
    source: "Demonstração local",
  },
  BR849201948BR: {
    code: "BR849201948BR",
    orderNumber: "#1054",
    statusHeadline: "Em trânsito",
    currentStageIndex: 2,
    stageDates: [
      "14 de dez de 2026",
      "14 de dez de 2026",
      "15 de dez de 2026",
      "",
      "",
    ],
    destination: {
      city: "Belo Horizonte - MG, Brasil",
      lat: -19.9167,
      lng: -43.9345,
    },
    items: [
      {
        title: "Bebedouro Fonte Automático Silencioso 2,5L com Filtro de Carvão",
        qty: 1,
        productUrl: "#produto",
      },
    ],
    events: [
      {
        title: "Em trânsito de Cajamar - SP para Belo Horizonte - MG",
        date: "15 de dez de 2026 09:40 pm",
      },
      { title: "Objeto postado nos Correios — São Paulo - SP", date: "14 de dez de 2026 05:12 pm" },
      { title: "Pedido pronto para envio", date: "14 de dez de 2026 01:30 pm" },
      { title: "Pedido realizado", date: "14 de dez de 2026 10:05 am" },
    ],
    source: "Demonstração local",
  },
};

const els = {
  form: document.getElementById("trackingForm"),
  input: document.getElementById("trackingCode"),
  courierSelect: document.getElementById("courierSelect"),
  error: document.getElementById("formError"),
  button: document.getElementById("trackButton"),
  result: document.getElementById("trackingResult"),
  demoChips: document.querySelectorAll(".demo-chip"),
  headerSearchForm: document.getElementById("headerSearchForm"),
  providerLabel: document.getElementById("providerLabel"),
  currentYear: document.getElementById("currentYear"),
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setLoading(isLoading) {
  els.button.classList.toggle("is-loading", isLoading);
  els.button.disabled = isLoading;

  if (isLoading) {
    els.result.innerHTML = `
      <div class="tracking-loader" role="status" aria-label="Consultando rastreamento">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
    `;
    els.result.classList.remove("is-hidden");
  }
}

function buildMapEmbedUrl(destination) {
  if (destination?.lat && destination?.lng) {
    const query = `${destination.lat},${destination.lng}`;
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=12&hl=pt-BR&output=embed`;
  }
  if (destination?.city) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(destination.city)}&z=11&hl=pt-BR&output=embed`;
  }
  return `https://maps.google.com/maps?q=Brasil&z=4&hl=pt-BR&output=embed`;
}

function buildGoogleMapsLink(destination) {
  if (destination?.lat && destination?.lng) {
    return `https://www.google.com/maps/search/?api=1&query=${destination.lat},${destination.lng}`;
  }
  if (destination?.city) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination.city)}`;
  }
  return "https://www.google.com/maps";
}

function getDefaultProductIconSvg() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="10" fill="#F6F6FA"/>
      <path d="M32 14L48 23V41L32 50L16 41V23L32 14Z" fill="#261A66"/>
      <path d="M32 14L48 23L32 32L16 23L32 14Z" fill="#EF5F18"/>
      <path d="M24 18.5L40 27.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function queryTracking(code, courier = "") {
  const cleanCode = code.trim().toUpperCase();

  // Quando servido via HTTP (server.js), consulta a rota segura /api/track
  if (window.location.protocol.startsWith("http")) {
    let response;
    try {
      const params = new URLSearchParams({ code: cleanCode });
      if (courier) params.set("courier", courier);
      response = await fetch(`/api/track?${params.toString()}`);
    } catch {
      // Servidor local indisponível: usa demonstração local
      await new Promise((resolve) => setTimeout(resolve, 380));
      return FALLBACK_SHIPMENTS[cleanCode] || null;
    }

    const payload = await response.json().catch(() => ({}));
    if (payload.providerLabel && els.providerLabel) {
      els.providerLabel.textContent = `Powered by ${payload.providerLabel}`;
    }

    if (response.ok) {
      return payload.shipment || null;
    }
    if (response.status === 404) {
      return null;
    }
    throw new Error(payload.details || payload.error || "Erro ao consultar API de rastreamento.");
  }

  await new Promise((resolve) => setTimeout(resolve, 380));
  return FALLBACK_SHIPMENTS[cleanCode] || null;
}

function renderNotFound(code) {
  els.result.innerHTML = `
    <div class="result-empty">
      <h3>Rastreamento não encontrado para "${escapeHtml(code)}"</h3>
      <p>
        Confira se o código foi digitado corretamente. Se você acabou de receber o código,
        a transportadora pode levar até 24 horas para registrar a primeira movimentação.
      </p>
    </div>
  `;
  els.result.classList.remove("is-hidden");
}

function renderResult(shipment) {
  const currentStage = Math.max(0, Math.min(STAGES.length - 1, shipment.currentStageIndex ?? 0));

  const stepperHtml = STAGES.map((stage, idx) => {
    let cls = "";
    if (idx < currentStage) cls = "is-done";
    else if (idx === currentStage) cls = "is-current";

    const dateLabel = shipment.stageDates?.[idx] || "";
    const icon = idx <= currentStage ? `<span class="step-check">✓</span>` : "";
    const circleDelay = idx * 260;
    const lineDelay = Math.max(0, (idx - 1) * 260 + 80);

    return `
      <div class="step-node ${cls}" style="--circle-delay: ${circleDelay}ms; --line-delay: ${lineDelay}ms;">
        <span class="step-circle">${icon}</span>
        <div>
          <div class="step-label">${escapeHtml(stage.label)}</div>
          ${dateLabel ? `<div class="step-date">${escapeHtml(dateLabel)}</div>` : ""}
        </div>
      </div>
    `;
  }).join("");

  const timelineHtml = (shipment.events || [])
    .map(
      (ev) => `
        <li class="timeline-row">
          <div class="timeline-title">${escapeHtml(ev.title)}</div>
          <div class="timeline-time">${escapeHtml(ev.date)}</div>
        </li>
      `
    )
    .join("");

  const mapEmbedUrl = buildMapEmbedUrl(shipment.destination);
  const googleMapsUrl = buildGoogleMapsLink(shipment.destination);
  const items = shipment.items?.length
    ? shipment.items
    : [{ title: "Item do pedido", qty: 1, productUrl: "#produto" }];

  const itemsHtml = items
    .map(
      (item) => `
        <div class="package-item-card">
          <div class="package-thumb">
            <img src="${escapeHtml(item.image || getDefaultProductIconSvg())}" alt="${escapeHtml(item.title)}" />
          </div>
          <div class="package-item-details">
            <div class="package-item-title">${escapeHtml(item.title)}</div>
            <div class="package-item-qty">x${escapeHtml(item.qty || 1)}</div>
            <button type="button" class="btn-buy-again" onclick="window.location.hash='#produto'">
              Comprar novamente
            </button>
          </div>
        </div>
      `
    )
    .join("");

  els.result.innerHTML = `
    <div class="result-top-status">
      <div class="result-order-number">Pedido: ${escapeHtml(shipment.orderNumber || "Não vinculado")}</div>
      <div class="result-status-headline">${escapeHtml(shipment.statusHeadline || STAGES[currentStage].label)}</div>
      <div class="stepper-5" aria-label="Progresso do envio">
        ${stepperHtml}
      </div>
    </div>

    <div class="result-columns">
      <section aria-labelledby="detailsHeading">
        <h2 id="detailsHeading" class="section-subtitle">Detalhes do envio</h2>
        <ul class="shipment-timeline">
          ${timelineHtml}
        </ul>
      </section>

      <aside class="package-info-block" aria-labelledby="packageInfoHeading">
        <h2 id="packageInfoHeading" class="section-subtitle">Informações do pacote</h2>

        <div>
          <div class="info-group-label">Destino${shipment.destination?.city ? `: ${escapeHtml(shipment.destination.city)}` : ""}</div>
          <div class="map-card">
            <a href="${escapeHtml(googleMapsUrl)}" target="_blank" rel="noopener noreferrer" class="map-open-btn">
              Abrir no Maps ↗
            </a>
            ${
              mapEmbedUrl
                ? `<iframe class="map-iframe" title="Mapa de destino" loading="lazy" src="${escapeHtml(mapEmbedUrl)}"></iframe>`
                : ""
            }
          </div>
        </div>

        <div>
          <div class="info-group-label">Conteúdo do pacote</div>
          ${itemsHtml}
        </div>

        <div>
          <div class="info-group-label">Número de rastreamento</div>
          <div class="tracking-code-box">
            <span class="tracking-code-value">${escapeHtml(shipment.code)}</span>
            <button type="button" class="btn-copy-inline" id="copyInlineBtn">Copiar</button>
          </div>
          ${shipment.source ? `<div class="api-source-note">Fonte: ${escapeHtml(shipment.source)}</div>` : ""}
        </div>
      </aside>
    </div>
  `;

  els.result.classList.remove("is-hidden");

  const stepperEl = els.result.querySelector(".stepper-5");
  if (stepperEl) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        stepperEl.classList.add("is-animated");
      });
    });
  }

  const copyBtn = document.getElementById("copyInlineBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shipment.code);
        copyBtn.textContent = "Copiado!";
        setTimeout(() => {
          copyBtn.textContent = "Copiar";
        }, 1600);
      } catch {
        copyBtn.textContent = shipment.code;
      }
    });
  }
}

async function handleLookup(code, courierOverride) {
  const trimmed = code.trim();
  const courier = courierOverride !== undefined ? courierOverride : (els.courierSelect?.value || "");
  els.error.textContent = "";
  els.input.classList.remove("has-error");

  if (trimmed.length < 6) {
    els.input.classList.add("has-error");
    els.error.textContent = "Informe um código de rastreamento válido (mínimo 6 caracteres).";
    els.input.focus();
    return;
  }

  setLoading(true);
  try {
    const shipment = await queryTracking(trimmed, courier);
    if (!shipment) {
      renderNotFound(trimmed.toUpperCase());
      return;
    }
    renderResult(shipment);
  } catch (err) {
    els.result.classList.add("is-hidden");
    els.error.textContent = err?.message || "Não foi possível consultar o rastreio agora. Tente novamente.";
  } finally {
    setLoading(false);
  }
}

function init() {
  if (els.currentYear) {
    els.currentYear.textContent = String(new Date().getFullYear());
  }

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleLookup(els.input.value);
  });

  els.demoChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const demoCode = chip.dataset.demoCode;
      els.input.value = demoCode;
      if (els.courierSelect) els.courierSelect.value = "";
      handleLookup(demoCode, "");
    });
  });

  if (els.headerSearchForm) {
    els.headerSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const searchInput = els.headerSearchForm.querySelector("input");
      const query = searchInput ? searchInput.value.trim() : "";
      if (/^[A-Za-z0-9]{8,}$/.test(query)) {
        els.input.value = query.toUpperCase();
        handleLookup(query);
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const queryCode = params.get("codigo") || params.get("code");
  if (queryCode) {
    els.input.value = queryCode.trim().toUpperCase();
    handleLookup(queryCode);
  }
}

init();
