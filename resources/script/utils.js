/* ============================================================
   utils.js — helpers compartilhados (página pública + editor)
   ============================================================ */

const THEME_STORAGE_KEY = "theme";

/**
 * Gera um ID único simples e seguro para usar em atributos id.
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

/**
 * Escapa texto para uso seguro em HTML (conteúdo e atributos).
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Debounce — aguarda X ms sem nova execução antes de chamar a função
 * @param {Function} func
 * @param {number} wait
 * @returns {Function}
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Converte hex (#1d9bf0 ou #1af) para string rgb (rgb(29, 155, 240)).
 * @param {string} hex
 * @returns {string}
 */
function hexToRgb(hex) {
  if (!hex || !String(hex).startsWith("#")) return "";
  let value = String(hex).slice(1);
  if (value.length === 3) {
    value = value.split("").map((c) => c + c).join("");
  }
  if (value.length !== 6) return "";
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return "";
  return `rgb(${r}, ${g}, ${b})`;
}

// Mapa de cores CSS comuns — mais rápido que canvas.
const CSS_COLOR_MAP = {
  red: "#ff0000", green: "#008000", blue: "#0000ff",
  white: "#ffffff", black: "#000000", yellow: "#ffff00",
  cyan: "#00ffff", magenta: "#ff00ff", gray: "#808080",
  orange: "#ffa500", purple: "#800080", pink: "#ffc0cb",
  brown: "#a52a2a", navy: "#000080", teal: "#008080",
  lime: "#00ff00", maroon: "#800000", olive: "#808000",
};

/**
 * Converte cor (rgb, rgba, hex, nome CSS) para hex #rrggbb.
 * @param {string} color
 * @returns {string}
 */
function colorToHex(color) {
  if (!color) return "";
  color = String(color).trim().toLowerCase();
  if (color.startsWith("#")) {
    if (color.length === 4) {
      return "#" + color.slice(1).split("").map((c) => c + c).join("");
    }
    return color.length === 7 ? color : "";
  }

  const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    const toHex = (n) => parseInt(n, 10).toString(16).padStart(2, "0");
    return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
  }
  return CSS_COLOR_MAP[color] || "";
}

/**
 * Aparência padrão do site. Pode ser sobrescrita por data.appearance.
 * Mantida aqui para o site público e o editor usarem os mesmos valores.
 */
const DEFAULT_APPEARANCE = Object.freeze({
  accent: "#8ea1ff",
  accent2: "#c084fc",
  backgroundStyle: "aurora",
  mouseEffect: true,
});

/**
 * Normaliza as opções de aparência vindas do data.json.
 * Aceita formatos antigos/parciais e sempre devolve valores seguros.
 * @param {object} [appearance]
 * @returns {{accent: string, accent2: string, backgroundStyle: string, mouseEffect: boolean}}
 */
function normalizeAppearance(appearance) {
  const ap = appearance && typeof appearance === "object" ? appearance : {};
  const backgroundStyle = ["aurora", "gradient", "solid"].includes(ap.backgroundStyle)
    ? ap.backgroundStyle
    : DEFAULT_APPEARANCE.backgroundStyle;

  return {
    accent: colorToHex(ap.accent) || DEFAULT_APPEARANCE.accent,
    accent2: colorToHex(ap.accent2) || DEFAULT_APPEARANCE.accent2,
    backgroundStyle,
    mouseEffect: ap.mouseEffect !== false,
  };
}

/**
 * Converte uma cor CSS em triplet RGB ("142, 161, 255"), usado em
 * rgba(var(--accent-rgb), ...).
 * @param {string} color
 * @returns {string}
 */
function colorToRgbTriplet(color) {
  const hex = colorToHex(color);
  if (!hex) return "";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return "";
  return `${r}, ${g}, ${b}`;
}

/** @param {string} val */
function isFaIcon(val) {
  return typeof val === "string" && val.trim().startsWith("fa");
}

/** @param {string} val */
function isImageIcon(val) {
  if (typeof val !== "string") return false;
  const v = val.trim();
  return v.length > 0 && !isFaIcon(v) && (v.includes(".") || v.includes("/"));
}

/**
 * Extrai classe FA, cor e fontSize de um valor raw do JSON.
 * Aceita o formato novo (“fas fa-heart”) e o antigo com style embutido
 * (“fas fa-heart" style="color: red; font-size: 14px”).
 * @param {string} raw
 * @returns {{faClass: string, iconColor: string, fontSize: string}}
 */
function parseIconValue(raw) {
  if (!raw || typeof raw !== "string") {
    return { faClass: "", iconColor: "", fontSize: "" };
  }
  const styleMatch = raw.match(/style\s*=\s*["']([^"']*)/);
  const styleStr = styleMatch ? styleMatch[1] : "";
  const colorMatch = styleStr.match(/color:\s*([^;]+)/);
  const sizeMatch = styleStr.match(/font-size:\s*([^;]+)/);
  const faClass = raw.replace(/["']\s*style=.*$/, "").trim();
  return {
    faClass,
    iconColor: colorMatch ? colorMatch[1].trim() : "",
    fontSize: sizeMatch ? sizeMatch[1].trim().replace("px", "") : "",
  };
}

/**
 * Normaliza um ícone para um descritor seguro, independente do formato
 * de armazenamento (classe FA, imagem ou JSON antigo com style embutido).
 * @param {string} rawIcon
 * @param {string} [iconColor]
 * @param {string|number} [fontSize]
 * @returns {{kind: "fa"|"image"|"none", faClass: string, src: string, iconColor: string, fontSize: string}}
 */
function normalizeIcon(rawIcon, iconColor, fontSize) {
  const raw = typeof rawIcon === "string" ? rawIcon.trim() : "";
  const parsed = parseIconValue(raw);
  const color = String(iconColor || parsed.iconColor || "").trim();
  const size = String(fontSize || parsed.fontSize || "").trim().replace(/px$/i, "");

  if (isFaIcon(parsed.faClass)) {
    return { kind: "fa", faClass: parsed.faClass, src: "", iconColor: color, fontSize: size };
  }
  if (raw) {
    return { kind: "image", faClass: "", src: raw, iconColor: color, fontSize: size };
  }
  return { kind: "none", faClass: "", src: "", iconColor: color, fontSize: size };
}

/**
 * Garante que links só usem protocolos seguros.
 * @param {string} url
 * @returns {string}
 */
function safeHref(url) {
  const raw = String(url || "").trim();
  if (!raw) return "#";
  try {
    const parsed = new URL(raw, document.baseURI);
    if (["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) return raw;
  } catch (_) {
    /* URL relativa inválida */
  }
  if (/^(#|\/|\.\/|\.\.\/)/.test(raw)) return raw;
  return "#";
}

/* ------------------------------------------------------------
   Contraste — clareia/escurece uma cor de texto somente quando
   ela não passa no contraste mínimo (WCAG AA) com o fundo.
   ------------------------------------------------------------ */
const _readableColorCache = new Map();

function parseCssColorToRgb(color) {
  if (!color || typeof document === "undefined") return null;
  const el = document.createElement("span");
  el.style.color = color;
  if (!el.style.color) return null;
  el.style.display = "none";
  document.body.appendChild(el);
  const computed = getComputedStyle(el).color;
  el.remove();
  const match = computed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3) * 255,
    hue2rgb(p, q, h) * 255,
    hue2rgb(p, q, h - 1 / 3) * 255,
  ];
}

/**
 * Retorna uma cor legível próxima da original para o fundo informado.
 * @param {string} color
 * @param {string} background
 * @returns {string}
 */
function ensureReadableColor(color, background) {
  if (!color) return "";
  const key = color + "|" + background;
  if (_readableColorCache.has(key)) return _readableColorCache.get(key);

  const fg = parseCssColorToRgb(color);
  const bg = parseCssColorToRgb(background);
  if (!fg || !bg || contrastRatio(fg, bg) >= 4.5) {
    _readableColorCache.set(key, color);
    return color;
  }

  const darkBg = relativeLuminance(bg) < 0.5;
  let [h, s, l] = rgbToHsl(fg);
  const step = darkBg ? 0.03 : -0.03;
  let out = fg;

  for (let i = 0; i < 40; i += 1) {
    l = Math.min(1, Math.max(0, l + step));
    out = hslToRgb(h, s, l);
    if (contrastRatio(out, bg) >= 4.5 || l === 0 || l === 1) break;
  }

  if (contrastRatio(out, bg) < 4.5) out = darkBg ? [255, 255, 255] : [0, 0, 0];

  const result = `rgb(${out.map((v) => Math.round(v)).join(", ")})`;
  _readableColorCache.set(key, result);
  return result;
}

/**
 * Migração retrocompatível.
 * Antigo: { pastas[], links[] }  →  Novo: { items[] com type }
 * Retorna o próprio objeto quando já está no formato novo.
 * @param {object} data
 * @returns {object}
 */
function migrateDataFormat(data) {
  if (!data || typeof data !== "object") return data;
  if (Array.isArray(data.items)) return data;

  if (Array.isArray(data.pastas) || Array.isArray(data.links)) {
    const migrated = { ...data, items: [] };

    (data.pastas || []).forEach((pasta) => {
      migrated.items.push({
        id: pasta.id || generateId(),
        type: "folder",
        nome: pasta.nome || "",
        topic: pasta.topic || "",
        icon: pasta.icon || pasta.Icon || "", // suporta "Icon" antigo
        iconColor: pasta.iconColor || "",
        textColor: pasta.textColor || "",
        fontSize: pasta.fontSize || "",
        links: Array.isArray(pasta.links) ? pasta.links : [],
      });
    });

    (data.links || []).forEach((link) => {
      migrated.items.push({
        id: link.id || generateId(),
        type: "link",
        nome: link.nome || "",
        topic: link.topic || "",
        url: link.url || "",
        icon: link.icon || "",
        iconColor: link.iconColor || "",
        textColor: link.textColor || "",
        fontSize: link.fontSize || "",
      });
    });

    delete migrated.pastas;
    delete migrated.links;
    return migrated;
  }

  return data;
}

/**
 * Renderiza ícone como HTML (mantido para compatibilidade).
 * @param {string} icon
 * @param {number} size
 * @returns {string}
 */
function createIconHTML(icon, size = 14) {
  if (!icon || !icon.trim()) return "";
  const { kind, faClass, src, iconColor, fontSize } = normalizeIcon(icon);
  if (kind === "fa") {
    const fs = fontSize || size;
    const style = [`font-size:${fs}px`, "flex-shrink:0", iconColor ? `color:${iconColor}` : ""]
      .filter(Boolean)
      .join(";");
    return `<i class="${faClass}" style="${style}"></i>`;
  }
  if (kind === "image") {
    const resolved =
      typeof localImageCache !== "undefined" && localImageCache[src] ? localImageCache[src] : src;
    return `<img src="${escapeHTML(resolved)}" style="width:${size}px;height:${size}px;object-fit:contain;flex-shrink:0" onerror="this.style.display='none'" alt="">`;
  }
  return "";
}
