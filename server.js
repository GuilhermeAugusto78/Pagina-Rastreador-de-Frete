const http = require("http");
const fs = require("fs");
const path = require("path");

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 3000);
const TRACKING_PROVIDER = (process.env.TRACKING_PROVIDER || "mock").toLowerCase();
const TRACK123_API_SECRET = process.env.TRACK123_API_SECRET || "";
const SEVENTEENTRACK_TOKEN = process.env.SEVENTEENTRACK_TOKEN || "";

const STATIC_DIR = __dirname;
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const ORDERS_DB = {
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
  },
};

const TRACK123_STATUS_MAP = {
  INIT: { headline: "Pedido realizado", stageIndex: 0 },
  NO_RECORD: { headline: "Aguardando atualização", stageIndex: 1 },
  INFO_RECEIVED: { headline: "Pedido pronto", stageIndex: 1 },
  PICKUP: { headline: "Coletado pela transportadora", stageIndex: 2 },
  IN_TRANSIT: { headline: "Em trânsito", stageIndex: 2 },
  OUT_FOR_DELIVERY: { headline: "Saiu para entrega", stageIndex: 3 },
  DELIVERED: { headline: "Entregue", stageIndex: 4 },
  AVAILABLE_FOR_PICKUP: { headline: "Disponível para retirada", stageIndex: 3 },
  DELIVERY_FAILED: { headline: "Tentativa de entrega", stageIndex: 3 },
  EXCEPTION: { headline: "Ocorrência no envio", stageIndex: 2 },
  EXPIRED: { headline: "Rastreamento expirado", stageIndex: 2 },
};

/**
 * Identifica padrões comuns de códigos de rastreamento no Brasil
 * para evitar detecção errada automática (ex.: SPX Express vs Amazon).
 */
function detectTrack123CourierCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  // Shopee Xpress / SPX Express Brasil (ex.: BR269626206752Q ou BR2681320090281)
  if (/^BR\d{12,14}[A-Z]?$/.test(normalized)) return "spx-br";
  // Jadlog (checar antes de Correios caso termine com BR)
  if (/^JD\d{8,}[A-Z]*$/.test(normalized)) return "jadlog";
  // Loggi
  if (/^LOG\d{6,}$/.test(normalized)) return "loggi";
  // Correios Brasil padrão UPU (2 letras + 9 dígitos + BR)
  if (/^[A-Z]{2}\d{9}BR$/.test(normalized)) return "brazil-correios";
  return null;
}

function mapStatusToStageIndex(statusText) {
  const upper = String(statusText || "").toUpperCase();
  if (TRACK123_STATUS_MAP[upper]) {
    return TRACK123_STATUS_MAP[upper].stageIndex;
  }
  const s = upper.toLowerCase();
  if (s.includes("deliver") || s.includes("entreg")) return 4;
  if (s.includes("out") || s.includes("rota") || s.includes("saiu")) return 3;
  if (s.includes("transit") || s.includes("trânsito") || s.includes("caminho")) return 2;
  if (s.includes("info") || s.includes("ready") || s.includes("post")) return 1;
  return 0;
}

function translateTrack123Status(statusText) {
  const upper = String(statusText || "").toUpperCase();
  return TRACK123_STATUS_MAP[upper]?.headline || statusText || "Em trânsito";
}

const GEOCODE_CACHE = new Map();

const EVENT_TRANSLATION_RULES = [
  [/^parcel has been delivered\.?$/i, "Pedido entregue"],
  [/^delivered\.?$/i, "Pedido entregue"],
  [/^parcel is out for delivery\.?$/i, "Pedido em rota de entrega para o seu endereço, aguarde pelas próximas horas."],
  [/^out for delivery\.?$/i, "Pedido em rota de entrega para o seu endereço, aguarde pelas próximas horas."],
  [
    /^everything is fine with your order\.\s*it is on its way to the next logistics center at\s+(.+?)\.?$/i,
    "Tudo certo com seu pedido. Ele está a caminho do centro logístico em $1.",
  ],
  [/^parcel has departed from station\.?$/i, "Seu pedido saiu do centro logístico"],
  [/^departed from station\.?$/i, "Seu pedido saiu do centro logístico"],
  [
    /^parcel is packed in domestic sorting centre and is ready for transit to next station\.?$/i,
    "O pedido está em separação no centro logístico e pronto para seguir viagem.",
  ],
  [
    /^parcel has arrived at station\s*:?\s*(.+)$/i,
    "O pedido chegou ao centro logístico: $1",
  ],
  [/^parcel has arrived at station\.?$/i, "O pedido chegou ao centro logístico"],
  [/^parcel has arrived at sorting cent(?:re|er)\s*:?\s*(.+)$/i, "O pedido chegou ao centro de triagem: $1"],
  [/^parcel has arrived at sorting cent(?:re|er)\.?$/i, "O pedido chegou ao centro de triagem"],
  [/^parcel has departed from sorting cent(?:re|er)\s*:?\s*(.+)$/i, "O pedido saiu do centro de triagem: $1"],
  [/^parcel has departed from sorting cent(?:re|er)\.?$/i, "O pedido saiu do centro de triagem"],
  [/^parcel has been picked up by courier\.?$/i, "Seu pedido foi coletado pela transportadora"],
  [/^picked up by courier\.?$/i, "Seu pedido foi coletado pela transportadora"],
  [/^parcel has been collected\.?$/i, "Seu pedido foi coletado pela transportadora"],
  [/^sender is preparing to ship your parcel\.?$/i, "Pedido em preparação para envio"],
  [/^sender is preparing to ship your order\.?$/i, "Pedido em preparação para envio"],
  [/^order is being prepared\.?$/i, "Pedido em preparação"],
  [/^parcel is being prepared\.?$/i, "Pedido em preparação"],
  [/^order placed\.?$/i, "Pedido realizado"],
  [/^order has been placed\.?$/i, "Pedido realizado"],
  [/^shipment information received\.?$/i, "Dados do envio recebidos pela transportadora"],
  [/^information received\.?$/i, "Etiqueta emitida pelo remetente"],
  [/^delivery (?:attempt )?failed\.?$/i, "Tentativa de entrega não realizada"],
  [/^delivery attempt was unsuccessful\.?$/i, "Tentativa de entrega não realizada"],
  [/^available for pickup\.?$/i, "Disponível para retirada na unidade"],
  [/^returning to sender\.?$/i, "Pedido em devolução ao remetente"],
  [/^returned to sender\.?$/i, "Pedido devolvido ao remetente"],
  [/^in transit\.?$/i, "Em trânsito"],
  [/^accepted at\s+(.+)$/i, "Objeto postado em $1"],
  [/^arrived at\s+(.+)$/i, "Chegou em $1"],
  [/^departed from\s+(.+)$/i, "Saiu de $1"],
  [/^departed\s+(.+)$/i, "Saiu de $1"],
];

function translateEventDetail(detail) {
  const clean = String(detail || "").trim();
  if (!clean) return "Atualização de envio";

  for (const [pattern, replacement] of EVENT_TRANSLATION_RULES) {
    if (pattern.test(clean)) {
      return clean.replace(pattern, replacement);
    }
  }

  return clean
    .replace(/\bDelivery failed\b/gi, "Tentativa de entrega não realizada")
    .replace(/\bAvailable for pickup\b/gi, "Disponível para retirada")
    .replace(/\bSorting cent(?:re|er)\b/gi, "Centro de triagem")
    .replace(/\bIn transit\b/gi, "Em trânsito");
}

function formatDatePtBr(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed
    .toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(/\./g, "");
}

function formatDateTimePtBr(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const datePart = formatDatePtBr(dateStr);
  const timePart = parsed.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

function extractDestinationCity(record, checkpoints) {
  // 1. Procura menção explícita de próximo centro logístico ou cidade/UF nos eventos mais recentes
  for (const cp of checkpoints) {
    const detail = String(cp.eventDetail || "");
    const nextCenterMatch = detail.match(/next logistics center at\s+([A-Za-zÀ-ÿ0-9\s.'-]+-\s*[A-Z]{2})/i);
    if (nextCenterMatch) {
      return `${nextCenterMatch[1].replace(/\s*-\s*/, " - ").trim()}, Brasil`;
    }
  }

  // 2. Procura o endereço cidade - UF mais recente nos checkpoints
  for (const cp of checkpoints) {
    const candidate = String(cp.address || cp.eventDetail || "");
    const cityUfMatch = candidate.match(/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{1,40}\s*-\s*[A-Z]{2})/);
    if (cityUfMatch) {
      return `${cityUfMatch[1].replace(/\s*-\s*/, " - ").trim()}, Brasil`;
    }
  }

  if (record.shipTo && record.shipTo !== "BR") return record.shipTo;
  return "Brasil";
}

async function geocodeCity(cityQuery) {
  const clean = String(cityQuery || "").trim();
  if (!clean || clean === "Brasil") {
    return { lat: -14.235, lng: -51.9253 };
  }
  if (GEOCODE_CACHE.has(clean)) {
    return GEOCODE_CACHE.get(clean);
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(clean)}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "RastreioEcommerceApp/1.0" },
    });
    if (response.ok) {
      const results = await response.json();
      if (Array.isArray(results) && results[0]) {
        const coords = {
          lat: Number(results[0].lat),
          lng: Number(results[0].lon),
        };
        GEOCODE_CACHE.set(clean, coords);
        return coords;
      }
    }
  } catch {
    // Fallback para embed por nome da cidade no frontend
  }
  return null;
}

function buildStageDatesFromCheckpoints(record, checkpoints, currentStageIndex) {
  const oldest = checkpoints[checkpoints.length - 1]?.eventTime || record.orderTime || record.createTime;
  const readyEv = [...checkpoints].reverse().find((cp) => /packed|ready|info|prepar/i.test(cp.eventDetail || ""));
  const transitEv = [...checkpoints].reverse().find((cp) => /transit|departed|way to|arrived/i.test(cp.eventDetail || ""));
  const outEv = checkpoints.find((cp) => /out for delivery|rota de entrega/i.test(cp.eventDetail || ""));
  const deliveredEv = checkpoints.find((cp) => /delivered|entregue/i.test(cp.eventDetail || ""));

  return [
    formatDatePtBr(oldest),
    currentStageIndex >= 1 ? formatDatePtBr(readyEv?.eventTime || record.shipTime || oldest) : "",
    currentStageIndex >= 2 ? formatDatePtBr(transitEv?.eventTime || record.lastTrackingTime) : "",
    currentStageIndex >= 3 ? formatDatePtBr(outEv?.eventTime || (currentStageIndex === 4 ? deliveredEv?.eventTime : "")) : "",
    currentStageIndex >= 4 ? formatDatePtBr(record.deliveredTime || deliveredEv?.eventTime) : "",
  ];
}

function mapTrack123Record(code, record, destinationCoords = null) {
  const checkpoints = record.localLogisticsInfo?.trackingDetails || [];
  const statusHeadline = translateTrack123Status(record.transitStatus);
  const currentStageIndex = mapStatusToStageIndex(record.transitStatus);
  const orderMeta = ORDERS_DB[code] || {};
  const courierCode = record.localLogisticsInfo?.courierCode || "";
  const courierName = record.localLogisticsInfo?.courierNameEN || courierCode;

  const events = checkpoints.map((cp) => {
    const translatedDetail = translateEventDetail(cp.eventDetail || cp.transitSubStatus);
    const cleanAddress = String(cp.address || "").trim();
    const alreadyContainsAddress = cleanAddress && translatedDetail.toLowerCase().includes(cleanAddress.toLowerCase());
    return {
      title: cleanAddress && !alreadyContainsAddress ? `${cleanAddress} — ${translatedDetail}` : translatedDetail,
      date: formatDateTimePtBr(cp.eventTime),
    };
  });

  const stageDates = orderMeta.stageDates || buildStageDatesFromCheckpoints(record, checkpoints, currentStageIndex);
  const extractedCity = extractDestinationCity(record, checkpoints);
  const destination = orderMeta.destination || {
    city: extractedCity,
    ...(destinationCoords || {}),
  };

  return {
    code,
    courierCode,
    courierName,
    orderNumber: orderMeta.orderNumber || (record.orderNo ? `#${record.orderNo.replace(/^#/, "")}` : "Pedido Track123"),
    statusHeadline,
    currentStageIndex,
    stageDates,
    destination,
    items: orderMeta.items || [],
    events:
      events.length > 0
        ? events
        : [
            {
              title: "Código registrado na transportadora — aguarde alguns segundos e clique em Rastrear novamente para atualizar os eventos.",
              date: formatDateTimePtBr(record.createTime),
            },
          ],
    source: courierName ? `Track123 (${courierName})` : "Track123 API",
  };
}

async function track123Post(endpointPath, body) {
  const response = await fetch(`https://api.track123.com/gateway/open-api/tk/v2.1${endpointPath}`, {
    method: "POST",
    headers: {
      "Track123-Api-Secret": TRACK123_API_SECRET,
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Track123 retornou HTTP ${response.status}`);
  }

  return response.json();
}

async function importToTrack123Api(code, courierCode) {
  const item = { trackNo: code };
  if (courierCode) {
    item.courierCode = courierCode;
  }
  return track123Post("/track/import", [item]);
}

async function deleteFromTrack123Api(code, courierCode) {
  const item = { trackNo: code };
  if (courierCode) {
    item.courierCode = courierCode;
  }
  return track123Post("/track/delete", [item]);
}

async function fetchFromTrack123(code, requestedCourier) {
  const targetCourier = requestedCourier || detectTrack123CourierCode(code);
  let payload = await track123Post("/track/query", { trackNos: [code] });

  if (payload?.code && payload.code !== "00000") {
    throw new Error(payload.msg || `Erro Track123 (${payload.code})`);
  }

  let record = payload?.data?.accepted?.content?.[0];

  // Se já existia na conta Track123 com transportadora errada, remove e reimporta com a transportadora correta
  const existingCourier = record?.localLogisticsInfo?.courierCode;
  if (record && targetCourier && existingCourier && existingCourier !== targetCourier) {
    try {
      await deleteFromTrack123Api(code, existingCourier);
      await importToTrack123Api(code, targetCourier);
      payload = await track123Post("/track/query", { trackNos: [code] });
      record = payload?.data?.accepted?.content?.[0];
    } catch {
      // Se não for possível reimportar, mantém o registro retornado
    }
  }

  // Se o código ainda não estiver cadastrado no Track123, importa agora
  if (!record) {
    await importToTrack123Api(code, targetCourier);
    payload = await track123Post("/track/query", { trackNos: [code] });
    record = payload?.data?.accepted?.content?.[0];
  }

  if (!record) return null;

  const checkpoints = record.localLogisticsInfo?.trackingDetails || [];
  const extractedCity = extractDestinationCity(record, checkpoints);
  const coords = ORDERS_DB[code]?.destination ? null : await geocodeCity(extractedCity);
  return mapTrack123Record(code, record, coords);
}

async function fetchFrom17Track(code) {
  const response = await fetch("https://api.17track.net/track/v2.2/gettrackinfo", {
    method: "POST",
    headers: {
      "17token": SEVENTEENTRACK_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([{ number: code }]),
  });

  if (!response.ok) {
    throw new Error(`17TRACK retornou HTTP ${response.status}`);
  }

  const payload = await response.json();
  const accepted = payload?.data?.accepted?.[0];
  if (!accepted) return null;

  const track = accepted.track_info || accepted.track || {};
  const latestStatus = track.latest_status?.status || track.z0?.z || "Em trânsito";
  const eventsRaw = track.tracking?.providers?.[0]?.events || track.z1 || [];
  const orderMeta = ORDERS_DB[code] || {};

  return {
    code,
    orderNumber: orderMeta.orderNumber || "Pedido online",
    statusHeadline: latestStatus,
    currentStageIndex: mapStatusToStageIndex(latestStatus),
    stageDates: orderMeta.stageDates || [],
    destination: orderMeta.destination || { city: "Brasil" },
    items: orderMeta.items || [],
    events: eventsRaw.map((ev) => ({
      title: ev.description || ev.z || "Movimentação registrada",
      date: ev.time_iso || ev.a || "",
    })),
    source: "17TRACK API v2.2",
  };
}

async function resolveShipment(code, requestedCourier = "") {
  const cleanCode = code.trim().toUpperCase();
  const cleanCourier = String(requestedCourier || "").trim().toLowerCase();

  if (TRACKING_PROVIDER === "track123" && TRACK123_API_SECRET) {
    return {
      providerLabel: "Track123",
      shipment: await fetchFromTrack123(cleanCode, cleanCourier || null),
    };
  }

  if (TRACKING_PROVIDER === "17track" && SEVENTEENTRACK_TOKEN) {
    return {
      providerLabel: "17TRACK",
      shipment: await fetchFrom17Track(cleanCode),
    };
  }

  const mock = ORDERS_DB[cleanCode] || null;
  return {
    providerLabel: "TrackFlow (Modo Demonstração)",
    shipment: mock ? { ...mock, source: "Banco de demonstração local" } : null,
  };
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function serveStaticFile(res, urlPath) {
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const resolved = path.normalize(path.join(STATIC_DIR, safePath));

  if (!resolved.startsWith(STATIC_DIR)) {
    res.writeHead(403);
    res.end("Acesso negado");
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Arquivo não encontrado");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === "GET" && requestUrl.pathname === "/api/track") {
    const code = requestUrl.searchParams.get("code") || "";
    const courier = requestUrl.searchParams.get("courier") || "";
    if (code.trim().length < 6) {
      sendJson(res, 400, { error: "Código de rastreamento inválido." });
      return;
    }

    try {
      const result = await resolveShipment(code, courier);
      if (!result.shipment) {
        sendJson(res, 404, {
          providerLabel: result.providerLabel,
          shipment: null,
        });
        return;
      }
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 502, {
        error: "Falha ao consultar o provedor de rastreamento.",
        details: error.message,
      });
    }
    return;
  }

  if (req.method === "GET") {
    serveStaticFile(res, requestUrl.pathname);
    return;
  }

  res.writeHead(405);
  res.end("Método não permitido");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Servidor de rastreio rodando em http://localhost:${PORT}`);
    console.log(`Provedor ativo: ${TRACKING_PROVIDER}`);
  });
}

module.exports = {
  server,
  resolveShipment,
  mapTrack123Record,
  detectTrack123CourierCode,
  translateEventDetail,
  extractDestinationCity,
};
