/* ============================================================
   editor.js — Editor de Perfil Linktree Custom
   ============================================================ */

const DATA_JSON_PATH   = "./resources/data.json";
const LOCAL_STORAGE_KEY = "hyperlink-editor";

/* ============================================================
   ÍCONES MAIS COMUNS
   ============================================================ */
const FA_ICONS = [
  { l:"Instagram",        v:"fab fa-instagram",       i:"fab fa-instagram"       },
  { l:"Twitter / X",     v:"fab fa-x-twitter",       i:"fab fa-x-twitter"       },
  { l:"Twitch",          v:"fab fa-twitch",          i:"fab fa-twitch"          },
  { l:"YouTube",         v:"fab fa-youtube",         i:"fab fa-youtube"         },
  { l:"Discord",         v:"fab fa-discord",         i:"fab fa-discord"         },
  { l:"TikTok",          v:"fab fa-tiktok",          i:"fab fa-tiktok"          },
  { l:"GitHub",          v:"fab fa-github",          i:"fab fa-github"          },
  { l:"LinkedIn",        v:"fab fa-linkedin",        i:"fab fa-linkedin"        },
  { l:"Spotify",         v:"fab fa-spotify",         i:"fab fa-spotify"         },
  { l:"Reddit",          v:"fab fa-reddit",          i:"fab fa-reddit"          },
  { l:"Facebook",        v:"fab fa-facebook",        i:"fab fa-facebook"        },
  { l:"WhatsApp",        v:"fab fa-whatsapp",        i:"fab fa-whatsapp"        },
  { l:"Telegram",        v:"fab fa-telegram",        i:"fab fa-telegram"        },
  { l:"Pinterest",       v:"fab fa-pinterest",       i:"fab fa-pinterest"       },
  { l:"Snapchat",        v:"fab fa-snapchat",        i:"fab fa-snapchat"        },
  { l:"Steam",           v:"fab fa-steam",           i:"fab fa-steam"           },
  { l:"Patreon",         v:"fab fa-patreon",         i:"fab fa-patreon"         },
  { l:"Medium",          v:"fab fa-medium",          i:"fab fa-medium"          },
  { l:"Stack Overflow",  v:"fab fa-stack-overflow",  i:"fab fa-stack-overflow"  },
  { l:"CodePen",         v:"fab fa-codepen",         i:"fab fa-codepen"         },
  { l:"Behance",         v:"fab fa-behance",         i:"fab fa-behance"         },
  { l:"Dribbble",        v:"fab fa-dribbble",        i:"fab fa-dribbble"        },
  { l:"Link",            v:"fas fa-link",            i:"fas fa-link"            },
  { l:"Livro / Guia",    v:"fas fa-book",            i:"fas fa-book"            },
  { l:"Vídeo",           v:"fas fa-video",           i:"fas fa-video"           },
  { l:"Gamepad",         v:"fas fa-gamepad",         i:"fas fa-gamepad"         },
  { l:"Estrela",         v:"fas fa-star",            i:"fas fa-star"            },
  { l:"Coração",         v:"fas fa-heart",           i:"fas fa-heart"           },
  { l:"Envelope",        v:"fas fa-envelope",        i:"fas fa-envelope"        },
  { l:"Busca",           v:"fas fa-search",          i:"fas fa-search"          },
  { l:"Usuário",         v:"fas fa-user",            i:"fas fa-user"            },
  { l:"Usuários",        v:"fas fa-users",           i:"fas fa-users"           },
  { l:"Trava",           v:"fas fa-lock",            i:"fas fa-lock"            },
  { l:"Destrava",        v:"fas fa-unlock",          i:"fas fa-unlock"          },
  { l:"Sino",            v:"fas fa-bell",            i:"fas fa-bell"            },
  { l:"Câmera",          v:"fas fa-camera",          i:"fas fa-camera"          },
  { l:"Carrinho",        v:"fas fa-shopping-cart",   i:"fas fa-shopping-cart"   },
  { l:"Sacola",          v:"fas fa-shopping-bag",    i:"fas fa-shopping-bag"    },
  { l:"Cartão",          v:"fas fa-credit-card",     i:"fas fa-credit-card"     },
  { l:"Globo",           v:"fas fa-globe",           i:"fas fa-globe"           },
  { l:"Música",          v:"fas fa-music",           i:"fas fa-music"           },
  { l:"Telefone",        v:"fas fa-phone",           i:"fas fa-phone"           },
  { l:"Mapa",            v:"fas fa-map-marker-alt",  i:"fas fa-map-marker-alt"  },
  { l:"Calendário",      v:"fas fa-calendar",        i:"fas fa-calendar"        },
  { l:"Comentário",      v:"fas fa-comment",         i:"fas fa-comment"         },
  { l:"Raio",            v:"fas fa-bolt",            i:"fas fa-bolt"            },
  { l:"Fogo",            v:"fas fa-fire",            i:"fas fa-fire"            },
  { l:"Folha",           v:"fas fa-leaf",            i:"fas fa-leaf"            },
  { l:"Paleta",          v:"fas fa-palette",         i:"fas fa-palette"         },
  { l:"Escudo",          v:"fas fa-shield-alt",      i:"fas fa-shield-alt"      },
  { l:"Foguete",         v:"fas fa-rocket",          i:"fas fa-rocket"          },
  { l:"Presente",        v:"fas fa-gift",            i:"fas fa-gift"            },
  { l:"Relógio",         v:"fas fa-clock",           i:"fas fa-clock"           },
  { l:"Troféu",          v:"fas fa-trophy",          i:"fas fa-trophy"          },
  { l:"Jornal",          v:"fas fa-newspaper",       i:"fas fa-newspaper"       },
  { l:"Enviar",          v:"fas fa-paper-plane",     i:"fas fa-paper-plane"     },
  { l:"Check",           v:"fas fa-check",           i:"fas fa-check"           },
  { l:"X",               v:"fas fa-xmark",           i:"fas fa-xmark"           },
  { l:"Mais",            v:"fas fa-plus",            i:"fas fa-plus"            },
  { l:"Menos",           v:"fas fa-minus",           i:"fas fa-minus"           },
  { l:"Elipse",          v:"fas fa-ellipsis-h",      i:"fas fa-ellipsis-h"      },
  { l:"Seta Direita",    v:"fas fa-arrow-right",     i:"fas fa-arrow-right"     },
  { l:"Seta Esquerda",   v:"fas fa-arrow-left",      i:"fas fa-arrow-left"      },
  { l:"Chevron Baixo",   v:"fas fa-chevron-down",    i:"fas fa-chevron-down"    },
  { l:"Menu",            v:"fas fa-bars",            i:"fas fa-bars"            },
];

/* ============================================================
   CACHE base64 de imagens carregadas localmente
   ============================================================ */
const localImageCache = {};
// Expõe o cache para o iframe de preview (mesma origem) resolver imagens locais.
window.localImageCache = localImageCache;

/* ============================================================
   TABS
   ============================================================ */
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    document.getElementById("sec-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "json") gerarJSON();
  });
});

/* ============================================================
   TEMA DO EDITOR (claro/escuro)
   ============================================================ */
function applyEditorTheme(theme) {
  const value = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = value;

  const btn = document.getElementById("editor-theme-toggle");
  if (btn) {
    btn.innerHTML = '<i class="fas fa-circle-half-stroke" aria-hidden="true"></i>';
    btn.setAttribute(
      "aria-label",
      value === "light" ? "Ativar tema escuro" : "Ativar tema claro"
    );
    btn.title = value === "light" ? "Ativar tema escuro" : "Ativar tema claro";
  }
}

document.getElementById("editor-theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyEditorTheme(next);
  try {
    localStorage.setItem("editor-theme", next);
  } catch (_) {
    /* localStorage indisponível */
  }
});

applyEditorTheme(document.documentElement.dataset.theme || "dark");

/* ============================================================
   PANEL RESIZER — arrastar para ajustar largura
   ============================================================ */
let isResizing = false;
let startX, startWidthPreview, startWidthEditor;

const resizer = document.getElementById('panel-resizer');
const previewPanel = document.querySelector('.preview-panel');
const editorPanel = document.querySelector('.editor-panel');

resizer.addEventListener('mousedown', (e) => {
  isResizing = true;
  startX = e.clientX;
  startWidthPreview = previewPanel.offsetWidth;
  startWidthEditor = editorPanel.offsetWidth;
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
});

document.addEventListener('mousemove', (e) => {
  if (!isResizing) return;

  const deltaX = e.clientX - startX;
  const newPreviewWidth = Math.max(320, Math.min(startWidthPreview + deltaX, window.innerWidth - 400));
  const newEditorWidth = Math.max(400, window.innerWidth - newPreviewWidth - resizer.offsetWidth);

  previewPanel.style.width = newPreviewWidth + 'px';
  editorPanel.style.width = newEditorWidth + 'px';
});

document.addEventListener('mouseup', () => {
  if (isResizing) {
    isResizing = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }
});


/* ============================================================
   HELPERS — ícones
   O modelo novo guarda a classe FA em "icon" e a cor/tamanho em
   campos separados (iconColor/fontSize). O formato antigo com
   style embutido continua sendo lido por parseIconValue().
   ============================================================ */
function cleanIconValue(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const { faClass } = parseIconValue(value);
  return faClass || value;
}

/** Gera um id que não colida com os já usados no editor. */
function uniqueEditorId(prefix, preferred) {
  if (preferred && /^[A-Za-z0-9_-]+$/.test(preferred) && !document.getElementById(prefix + preferred)) {
    return preferred;
  }
  return generateId();
}

/* ============================================================
   LISTAS COMPACTAS — resumo, expandir/recolher e busca
   ============================================================ */

/** Normaliza texto para busca (minúsculas e sem acentos). */
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Renderiza o ícone do resumo de um card/linha. */
function renderItemIcon(container, rawIcon, fallbackClass = "fas fa-link") {
  if (!container) return;
  const { kind, faClass, src } = normalizeIcon(rawIcon || "");
  container.textContent = "";

  if (kind === "fa") {
    const icon = document.createElement("i");
    icon.className = faClass;
    icon.setAttribute("aria-hidden", "true");
    container.appendChild(icon);
    return;
  }

  if (kind === "image") {
    const img = document.createElement("img");
    img.alt = "";
    img.src =
      typeof localImageCache !== "undefined" && localImageCache[src] ? localImageCache[src] : src;
    img.addEventListener("error", () => { container.textContent = ""; }, { once: true });
    container.appendChild(img);
    return;
  }

  const fallback = document.createElement("i");
  fallback.className = fallbackClass;
  fallback.setAttribute("aria-hidden", "true");
  container.appendChild(fallback);
}

/** Define o estado expandido/recolhido de um card. */
function setCollapsed(card, collapsed) {
  if (!card) return;
  card.classList.toggle("collapsed", Boolean(collapsed));
  const btn = card.querySelector(
    ":scope > .item-header .collapse-toggle, :scope > .folder-header [data-action='collapse'], :scope > .link-row-header [data-action='collapse']"
  );
  if (!btn) return;
  btn.setAttribute("aria-expanded", String(!collapsed));
  btn.title = collapsed ? "Expandir" : "Recolher";
  btn.setAttribute("aria-label", collapsed ? "Expandir" : "Recolher");
}

/** Lê o valor de um input pelo id. */
function fieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

/** Mantém o resumo do cabeçalho e os dados de busca em sincronia. */
function syncCardSummary(card) {
  if (!card) return;

  const titleEl = card.querySelector(":scope > .item-header .item-title");
  const subEl = card.querySelector(":scope > .item-header .item-sub");
  const iconEl = card.querySelector(":scope > .item-header .item-icon");
  if (!titleEl || !subEl) return;

  let title = "";
  let sub = "";
  let iconRaw = "";
  let searchText = "";
  let fallback = "fas fa-link";

  if (card.classList.contains("folder-card")) {
    const id = card.id.replace("pasta-", "");
    title = fieldValue(`pn-${id}`) || "Nova Pasta";
    const topic = fieldValue(`pt-${id}`);
    const count = card.querySelectorAll(".link-row").length;
    const countLabel = count === 1 ? "1 link" : `${count} links`;
    sub = topic ? `${topic} · ${countLabel}` : countLabel;
    iconRaw = fieldValue(`pi-${id}`);
    searchText = [title, topic].join(" ");
    fallback = "fas fa-folder";
  } else if (card.classList.contains("link-row")) {
    const uid = card.id;
    title = fieldValue(`${uid}-n`) || "Novo Link";
    sub = fieldValue(`${uid}-u`);
    iconRaw = fieldValue(`${uid}-i`);
    searchText = [title, sub].join(" ");
  } else if (card.id.startsWith("dl-")) {
    const id = card.id.replace("dl-", "");
    title = fieldValue(`dln-${id}`) || "Novo Link Direto";
    const topic = fieldValue(`dlt-${id}`);
    const url = fieldValue(`dlu-${id}`);
    sub = [topic, url].filter(Boolean).join(" · ");
    iconRaw = fieldValue(`dl-${id}-i`);
    searchText = [title, topic, url].join(" ");
  } else if (card.id.startsWith("rede-")) {
    const id = card.id.replace("rede-", "");
    title = fieldValue(`rn-${id}`) || "Nova rede";
    sub = fieldValue(`ru-${id}`);
    iconRaw = fieldValue(`ri-${id}`);
    searchText = [title, sub].join(" ");
  }

  titleEl.textContent = title;
  subEl.textContent = sub;
  subEl.hidden = !sub;
  renderItemIcon(iconEl, iconRaw, fallback);
  card.dataset.searchOwn = normalizeText(searchText);
}

/** Rola até um card recém-criado e o deixa em destaque. */
function revealNewCard(card) {
  if (!card) return;
  card.classList.add("is-new");
  card.scrollIntoView({ block: "nearest" });

  // Foca o primeiro campo somente se o card estiver aberto
  if (!card.classList.contains("collapsed")) {
    const firstField = card.querySelector(":scope > .item-body input[type='text']");
    if (firstField) setTimeout(() => firstField.focus({ preventScroll: true }), 80);
  }

  setTimeout(() => card.classList.remove("is-new"), 1200);
}

/** Limpa os campos de busca (usado ao criar um item novo). */
function clearSearchInputs() {
  ["search-redes", "search-pastas"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.value) el.value = "";
  });
  applyFilters();
}

/* ---------- Busca / filtros ---------- */
function filterRedes(query) {
  const q = normalizeText(query);
  const cards = Array.from(document.querySelectorAll("#redes-list .card"));

  cards.forEach((card) => {
    const match = !q || normalizeText(card.dataset.searchOwn || "").includes(q);
    card.hidden = !match;
  });

  const empty = document.getElementById("empty-redes");
  if (empty) empty.hidden = !(q && !cards.some((card) => !card.hidden));
}

function filterPastas(query) {
  const q = normalizeText(query);

  const folders = Array.from(document.querySelectorAll("#pastas-list > .folder-card"));
  folders.forEach((folder) => {
    const ownText = normalizeText(folder.dataset.searchOwn || "");
    const ownMatch = !q || ownText.includes(q);
    const rows = Array.from(folder.querySelectorAll(".link-row"));
    let childMatch = false;

    rows.forEach((row) => {
      const rowMatch =
        !q || ownMatch || normalizeText(row.dataset.searchOwn || "").includes(q);
      row.hidden = !rowMatch;
      if (rowMatch) childMatch = true;
    });

    const show = !q || ownMatch || childMatch;
    folder.hidden = !show;

    // Se só um link interno bateu na busca, abre a pasta para mostrá-lo.
    if (q && childMatch && !ownMatch) {
      if (folder.classList.contains("collapsed")) {
        folder.dataset.searchOpened = "1";
        setCollapsed(folder, false);
      }
    } else if (!q && folder.dataset.searchOpened === "1") {
      delete folder.dataset.searchOpened;
      setCollapsed(folder, true);
    }
  });

  const directs = Array.from(document.querySelectorAll("#direct-links-list > .card"));
  directs.forEach((card) => {
    const match = !q || normalizeText(card.dataset.searchOwn || "").includes(q);
    card.hidden = !match;
  });

  const emptyPastas = document.getElementById("empty-pastas");
  const emptyDirect = document.getElementById("empty-direct");
  if (emptyPastas) emptyPastas.hidden = !(q && !folders.some((card) => !card.hidden));
  if (emptyDirect) emptyDirect.hidden = !(q && !directs.some((card) => !card.hidden));
}

function setCountLabel(id, total, visible, query, singular, plural) {
  const el = document.getElementById(id);
  if (!el) return;
  const noun = total === 1 ? singular : plural;
  el.textContent = query ? `${visible} de ${total} ${plural}` : `${total} ${noun}`;
}

function updateCounts() {
  const qRedes = normalizeText(document.getElementById("search-redes")?.value || "");
  const qPastas = normalizeText(document.getElementById("search-pastas")?.value || "");

  const redes = Array.from(document.querySelectorAll("#redes-list .card"));
  setCountLabel("count-redes", redes.length, redes.filter((c) => !c.hidden).length, qRedes, "rede", "redes");

  const pastas = Array.from(document.querySelectorAll("#pastas-list > .folder-card"));
  setCountLabel("count-pastas", pastas.length, pastas.filter((c) => !c.hidden).length, qPastas, "pasta", "pastas");

  const directs = Array.from(document.querySelectorAll("#direct-links-list > .card"));
  setCountLabel("count-direct", directs.length, directs.filter((c) => !c.hidden).length, qPastas, "link", "links");
}

function applyFilters() {
  filterRedes(document.getElementById("search-redes")?.value || "");
  filterPastas(document.getElementById("search-pastas")?.value || "");
  updateCounts();
}

document.getElementById("search-redes")?.addEventListener("input", applyFilters);
document.getElementById("search-pastas")?.addEventListener("input", applyFilters);

/* ---------- Expandir / recolher tudo ---------- */
function setupToggleAll(buttonId, selector) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  btn.addEventListener("click", () => {
    const cards = Array.from(document.querySelectorAll(selector));
    if (!cards.length) return;
    const collapse = cards.some((card) => !card.classList.contains("collapsed"));
    cards.forEach((card) => setCollapsed(card, collapse));
    btn.innerHTML = collapse
      ? '<i class="fas fa-angles-down"></i> Expandir tudo'
      : '<i class="fas fa-angles-up"></i> Recolher tudo';
  });
}

setupToggleAll("btn-toggle-redes", "#redes-list > .card");
setupToggleAll("btn-toggle-pastas", "#pastas-list > .folder-card, #direct-links-list > .card");

/* ============================================================
   HELPER — Color picker row HTML
   type: "icon" | "text"
   ============================================================ */
function colorPickerHTML(fieldId, label, currentColor = "") {
  const hex = colorToHex(currentColor) || "#ffffff";
  const plainLabel = String(label).replace(/<[^>]*>/g, "").trim() || "cor";
  return `
    <div class="color-picker-row">
      <span class="cpick-label">${label}</span>
      <input type="color" id="${fieldId}" class="color-swatch" value="${hex}" aria-label="Selecionar cor — ${escapeHTML(plainLabel)}">
      <span class="color-value-label" id="${fieldId}-lbl">${escapeHTML(currentColor) || "padrão"}</span>
      <button class="btn btn-sm" data-clear-color="${fieldId}" title="Remover cor" aria-label="Remover cor">
        <i class="fas fa-xmark"></i>
      </button>
    </div>`;
}

/* Delegação global para botões de limpar cor */
document.body.addEventListener("click", e => {
  const clearTarget = e.target.closest("[data-clear-color]")?.dataset.clearColor;
  if (clearTarget) {
    const el = document.getElementById(clearTarget);
    if (!el) return;
    el.value = "#ffffff";
    el.dataset.cleared = "true";
    const lbl = document.getElementById(clearTarget + "-lbl");
    if (lbl) lbl.textContent = "padrão";
    debouncedSave(); debouncedUpdatePreview();
  }
});

/* Sync label ao mover qualquer color swatch */
document.body.addEventListener("input", e => {
  if (e.target.classList.contains("color-swatch")) {
    const lbl = document.getElementById(e.target.id + "-lbl");
    if (lbl) lbl.textContent = hexToRgb(e.target.value);
    e.target.dataset.cleared = "false";
  }
});

/* ============================================================
   HELPER — Icon Picker HTML  (com busca e previsualizador)
   ============================================================ */
function iconPickerHTML(fieldId, currentValue = "") {
  const esc = v => escapeHTML(v || "");
  const fileId  = fieldId + "-file";
  const thumbId = fieldId + "-thumb";
  const previewId = fieldId + "-preview";
  const faClass = isFaIcon(currentValue) ? currentValue : "";
  
  return `
    <div class="icon-picker-wrap" data-picker-id="${fieldId}">
      <div class="icon-input-row">
        <input id="${fieldId}" type="text" value="${esc(currentValue)}"
               placeholder="fab fa-discord, fas fa-heart, etc.">
        <span class="icon-preview-box" id="${previewId}" data-dropdown="${fieldId}-dropdown">
          ${faClass ? `<i class="${faClass}" title="Prévia do ícone"></i>` : '<span style="color:#666">—</span>'}
        </span>
        <label class="btn btn-file" for="${fileId}" title="Escolher imagem do computador">
          <i class="fas fa-ellipsis"></i>
        </label>
        <input type="file" id="${fileId}" accept="image/*" style="display:none"
               data-target="${fieldId}" data-thumb="${thumbId}">
      </div>
      <div class="icon-help-text">
        <a href="https://fontawesome.com/search" target="_blank" rel="noopener">
          <i class="fas fa-external-link-alt"></i> Procurar ícones no Font Awesome
        </a>
        <span class="hint">Cole a classe completa aqui (ex: fab fa-instagram) ou clique na prévia.</span>
      </div>
      <div class="icon-search-dropdown" id="${fieldId}-dropdown" style="display:none">
        <input type="text" class="icon-search-input" placeholder="Buscar ícone..." />
        <div class="icon-search-results"></div>
      </div>
      <div id="${thumbId}" class="icon-thumb-wrap" style="display:none">
        <img class="icon-thumb-img" src="" alt="">
        <div class="icon-thumb-notice">
          <i class="fas fa-triangle-exclamation"></i>
          Copie este arquivo para <code>resources/icons/</code>
        </div>
      </div>
    </div>`;
}

function renderIconResults(dropdownId, icons) {
  const dropdown = document.getElementById(dropdownId);
  if (!dropdown) return;
  const results = dropdown.querySelector(".icon-search-results");
  if (!results) return;

  results.innerHTML = icons.slice(0, 80).map(icon => `
    <div class="icon-search-item" data-value="${icon.v}">
      <i class="${icon.v}"></i>
      <span>${icon.l}</span>
      <code>${icon.v}</code>
    </div>
  `).join("");

  results.querySelectorAll(".icon-search-item").forEach(item => {
    item.addEventListener("click", () => {
      const dropdown = item.closest(".icon-search-dropdown");
      if (!dropdown) return;
      const picker = dropdown.closest(".icon-picker-wrap");
      const targetId = picker?.dataset.pickerId;
      const targetInput = document.getElementById(targetId);
      if (!targetInput) return;
      targetInput.value = item.dataset.value;
      targetInput.dispatchEvent(new Event("input", { bubbles: true }));
      dropdown.style.display = "none";
      debouncedSave();
      debouncedUpdatePreview();
    });
  });
}

/* Abre / fecha dropdown de busca de ícones */
document.body.addEventListener("click", e => {
  const previewBox = e.target.closest(".icon-preview-box");
  if (previewBox) {
    const dropdown = document.getElementById(previewBox.dataset.dropdown);
    if (!dropdown) return;
    const isOpen = dropdown.style.display === "block";
    document.querySelectorAll(".icon-search-dropdown").forEach(d => d.style.display = "none");
    if (!isOpen) {
      dropdown.style.display = "block";
      const search = dropdown.querySelector(".icon-search-input");
      if (search) {
        search.value = "";
        renderIconResults(dropdown.id, FA_ICONS);
        search.focus();
      }
    }
    return;
  }

  if (!e.target.closest(".icon-search-dropdown") && !e.target.closest(".icon-preview-box")) {
    document.querySelectorAll(".icon-search-dropdown").forEach(d => d.style.display = "none");
  }
});

document.body.addEventListener("input", e => {
  const searchInput = e.target.closest(".icon-search-input");
  if (!searchInput) return;
  const query = searchInput.value.trim().toLowerCase();
  const dropdown = searchInput.closest(".icon-search-dropdown");
  if (!dropdown) return;
  const filtered = query ? FA_ICONS.filter(icon => icon.l.toLowerCase().includes(query) || icon.v.toLowerCase().includes(query)) : FA_ICONS;
  renderIconResults(dropdown.id, filtered);
});

/* ============================================================
   HELPER — Bloco de estilo (ícone + cor do ícone + cor do texto + font size)
   Usado em: sublinks, links diretos, pastas
   ============================================================ */
function styleBlockHTML(prefix, data = {}) {
  // data pode ter: icon, iconColor, textColor, fontSize
  const { faClass, iconColor: parsedIconColor, fontSize: parsedFontSize } = parseIconValue(data.icon || "");
  const iconColor = data.iconColor || parsedIconColor || "";
  const textColor = data.textColor || "";
  const fs = data.fontSize || parsedFontSize || "";
  const isIconFA = isFaIcon(faClass || data.icon || "");

  return `
    <div class="style-block">
      <div class="field-group">
        <label>Ícone</label>
        ${iconPickerHTML(prefix + "-i", faClass || data.icon || "")}
      </div>
      <div class="style-extra" id="${prefix}-extras" style="display:${isIconFA ? 'block':'none'}">
        <div class="field-group">
          <label>Cor do ícone</label>
          ${colorPickerHTML(prefix + "-ic", "<i class='fas fa-palette'></i> Ícone", iconColor)}
        </div>
      </div>
      <div class="field-group">
        <label>Cor do texto</label>
        ${colorPickerHTML(prefix + "-tc", "<i class='fas fa-font'></i> Texto", textColor)}
      </div>
      <div class="field-group">
        <label>Tamanho da fonte <span class="hint" style="display:inline">px — deixe vazio para padrão</span></label>
        <input id="${prefix}-fs" type="number" value="${fs}" min="8" max="72" placeholder="14">
      </div>
    </div>`;
}

/* Mostra/esconde cor do ícone conforme tipo de ícone */
document.body.addEventListener("input", e => {
  // Atualiza preview de ícone FA ao digitar
  if (e.target.closest(".icon-picker-wrap input[type='text']")) {
    const input = e.target.closest(".icon-picker-wrap input[type='text']");
    const pickerId = input.closest(".icon-picker-wrap")?.dataset.pickerId;
    if (!pickerId) return;
    
    const previewEl = document.getElementById(pickerId + "-preview");
    const value = input.value.trim();
    
    if (previewEl) {
      if (isFaIcon(value)) {
        previewEl.innerHTML = `<i class="${value}" title="Prévia do ícone"></i>`;
      } else {
        previewEl.innerHTML = '<span style="color:#666">—</span>';
      }
    }
  }

  if (!e.target.classList.contains("icon-picker-wrap input") && e.target.closest(".icon-picker-wrap")) {
    const wrap   = e.target.closest(".icon-picker-wrap");
    const prefix = wrap?.dataset.pickerId?.replace(/-i$/, "");
    if (!prefix) return;
    const extras = document.getElementById(prefix + "-extras");
    if (extras) extras.style.display = isFaIcon(e.target.value) ? "block" : "none";
  }
});

/* ============================================================
   Upload de imagem local → base64 cache, nome no input
   ============================================================ */
document.body.addEventListener("change", e => {
  const fileInput = e.target.closest("input[type='file'][data-target]");
  if (!fileInput) return;
  const file = fileInput.files[0];
  if (!file) return;

  const targetId  = fileInput.dataset.target;
  const thumbId   = fileInput.dataset.thumb;
  const textInput = document.getElementById(targetId);
  const thumbWrap = document.getElementById(thumbId);
  if (!textInput) return;

  textInput.value = file.name;

  // Esconde cor do ícone (é imagem, não FA)
  const prefix = targetId.replace(/-i$/, "");
  const extras = document.getElementById(prefix + "-extras");
  if (extras) extras.style.display = "none";

  const reader = new FileReader();
  reader.onload = ev => {
    localImageCache[file.name] = ev.target.result;
    if (thumbWrap) {
      const img = thumbWrap.querySelector(".icon-thumb-img");
      if (img) img.src = ev.target.result;
      thumbWrap.style.display = "flex";
    }
    debouncedSave(); debouncedUpdatePreview();
  };
  reader.readAsDataURL(file);
});

/* ============================================================
   EVENT DELEGATION — cliques gerais
   ============================================================ */
document.body.addEventListener("click", e => {
  const actionEl = e.target.closest("[data-action]");
  const action = actionEl?.dataset.action;

  // Clicar no cabeçalho (fora dos botões) também expande/recolhe
  if (!action) {
    const header = e.target.closest(".item-header");
    if (header && !e.target.closest("button, a, input, label, select")) {
      const card = header.closest(".folder-card, #redes-list .card, #direct-links-list .card, .link-row");
      if (card) {
        setCollapsed(card, !card.classList.contains("collapsed"));
        return;
      }
    }
    return;
  }

  if (action === "collapse") {
    const card = e.target.closest(".folder-card, #redes-list .card, #direct-links-list .card, .link-row");
    if (!card) return;
    setCollapsed(card, !card.classList.contains("collapsed"));
    return;
  }

  if (action === "duplicate") {
    const redeCard = e.target.closest("#redes-list .card");
    const folderCard = e.target.closest(".folder-card");
    const directCard = e.target.closest("#direct-links-list .card");
    const linkRow = e.target.closest(".link-row");
    if (redeCard) {
      const id = redeCard.id.replace("rede-", "");
      addRede({
        nome: fieldValue(`rn-${id}`),
        url: fieldValue(`ru-${id}`),
        icon: fieldValue(`ri-${id}`),
        iconColor: readColor(`rc-${id}`) || "",
      });
    } else if (folderCard) {
      const data = readPastaCard(folderCard);
      delete data.id;
      addPasta(data);
    } else if (directCard) {
      const data = readDirectLinkCard(directCard);
      delete data.id;
      addDirectLink(data);
    } else if (linkRow) {
      const parent = linkRow.closest(".folder-card");
      if (parent) addSubLink(parent.id.replace("pasta-", ""), readSubLinkRow(linkRow));
    } else {
      return;
    }
    applyFilters();
    debouncedSave(); debouncedUpdatePreview();
    return;
  }

  if (action === "move-up" || action === "move-down") {
    const item = e.target.closest(".card, .folder-card, .link-row");
    if (!item) return;
    moveElement(item, action === "move-up" ? "up" : "down");
    debouncedSave(); debouncedUpdatePreview();
    return;
  }

  if (["remove-rede","remove-pasta","remove-sublink","remove-directlink"].includes(action)) {
    const item = e.target.closest(".card, .folder-card, .link-row");
    const folder = item?.closest(".folder-card");
    item?.remove();
    if (folder) syncCardSummary(folder);
    applyFilters();
    debouncedSave(); debouncedUpdatePreview();
    return;
  }

  if (action === "add-sublink") {
    const pastaId = actionEl.dataset.pastaId;
    const row = addSubLink(pastaId, {}, { expanded: true });
    applyFilters();
    revealNewCard(row);
    debouncedSave(); debouncedUpdatePreview();
    return;
  }

  if (action === "quick-add-sublink") {
    const pastaId = actionEl.dataset.pastaId;
    const bar = actionEl.closest(".quick-add");
    const nome = bar?.querySelector(".qa-name")?.value.trim() || "";
    const url = bar?.querySelector(".qa-url")?.value.trim() || "";

    if (!nome && !url) {
      bar?.querySelector(".qa-name")?.focus();
      return;
    }

    const row = addSubLink(pastaId, { nome, url });
    if (bar) {
      bar.querySelector(".qa-name").value = "";
      bar.querySelector(".qa-url").value = "";
      bar.querySelector(".qa-name").focus();
    }
    applyFilters();
    revealNewCard(row);
    debouncedSave(); debouncedUpdatePreview();
    return;
  }

  if (action === "quick-add-rede") {
    const bar = actionEl.closest(".quick-add");
    const nome = bar?.querySelector(".qa-name")?.value.trim() || "";
    const url = bar?.querySelector(".qa-url")?.value.trim() || "";

    if (!nome && !url) {
      bar?.querySelector(".qa-name")?.focus();
      return;
    }

    addRede({ nome, url });
    if (bar) {
      bar.querySelector(".qa-name").value = "";
      bar.querySelector(".qa-url").value = "";
      bar.querySelector(".qa-name").focus();
    }
    applyFilters();
    const card = document.querySelector("#redes-list .card:last-child");
    revealNewCard(card);
    debouncedSave(); debouncedUpdatePreview();
    return;
  }
});

/* Enter nos campos rápidos: nome → URL → adicionar */
document.body.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !e.target.classList.contains("qa-name") && !e.target.classList.contains("qa-url")) {
    return;
  }
  const bar = e.target.closest(".quick-add");
  if (!bar) return;
  e.preventDefault();

  if (e.target.classList.contains("qa-name")) {
    bar.querySelector(".qa-url")?.focus();
  } else {
    bar.querySelector("[data-action='quick-add-sublink'], [data-action='quick-add-rede']")?.click();
  }
});

/* Atualiza o resumo do card enquanto o usuário digita */
document.body.addEventListener("input", e => {
  const card = e.target.closest("#redes-list .card, #direct-links-list .card, .folder-card, .link-row");
  if (card) syncCardSummary(card);
});

/* Dispara preview + save em qualquer input/change (exceto campos de busca/atalho) */
document.body.addEventListener("input", e => {
  if (e.target.closest("[data-no-save]")) return;
  debouncedSave(); debouncedUpdatePreview();
});
document.body.addEventListener("change", e => {
  if (e.target.closest("[data-no-save]")) return;
  debouncedSave(); debouncedUpdatePreview();
});

/* ============================================================
   FOTO PREVIEW (miniatura no campo de perfil)
   ============================================================ */
document.getElementById("p-foto").addEventListener("input", function () {
  const img = document.getElementById("foto-preview");
  if (this.value) { img.src = this.value; img.style.display = "block"; }
  else              { img.style.display = "none"; }
});
document.getElementById("p-bg").addEventListener("input", function () {
  const img = document.getElementById("bg-preview");
  if (this.value) { img.src = this.value; img.style.display = "block"; }
  else              { img.style.display = "none"; }
});

/* ============================================================
   MOVER ELEMENTOS
   ============================================================ */
function moveElement(el, direction) {
  const parent = el.parentElement;
  if (direction === "up"   && el.previousElementSibling) parent.insertBefore(el, el.previousElementSibling);
  if (direction === "down" && el.nextElementSibling)     parent.insertBefore(el.nextElementSibling, el);
}

/* ============================================================
   DRAG & DROP — reordenar pastas, links e sublinks
   O arraste só começa pela alça (.drag-handle), para não
   atrapalhar a seleção de texto nos campos.
   ============================================================ */
const DRAG_SELECTOR = "#redes-list .card, .folder-card, #direct-links-list .card, .link-row";
let dragItem = null;

const getDragItem = (target) => target?.closest?.(DRAG_SELECTOR) || null;

document.body.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest(".drag-handle");
  if (!handle) return;
  const item = handle.closest(DRAG_SELECTOR);
  if (item) item.draggable = true;
});

document.body.addEventListener("pointerup", () => {
  if (dragItem) return;
  document.querySelectorAll("[draggable='true']").forEach((el) => { el.draggable = false; });
});

document.body.addEventListener("dragstart", (e) => {
  const item = getDragItem(e.target);
  if (!item || !item.draggable) {
    e.preventDefault();
    return;
  }
  dragItem = item;
  item.classList.add("is-dragging");
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = "move";
    try { e.dataTransfer.setData("text/plain", item.id); } catch (_) {}
  }
});

document.body.addEventListener("dragover", (e) => {
  if (!dragItem) return;
  const over = getDragItem(e.target);
  if (!over || over === dragItem || over.parentElement !== dragItem.parentElement) return;
  e.preventDefault();
  // Usa o cabeçalho como referência para o reordenamento ficar previsível
  // mesmo quando a pasta está expandida e o card é alto.
  const anchor = over.querySelector(":scope > .item-header, :scope > .folder-header, :scope > .link-row-header") || over;
  const rect = anchor.getBoundingClientRect();
  const after = e.clientY - rect.top > rect.height / 2;
  over.parentElement.insertBefore(dragItem, after ? over.nextElementSibling : over);
});

document.body.addEventListener("drop", (e) => {
  if (dragItem) e.preventDefault();
});

document.body.addEventListener("dragend", () => {
  if (!dragItem) return;
  dragItem.classList.remove("is-dragging");
  dragItem.draggable = false;
  dragItem = null;
  debouncedSave();
  debouncedUpdatePreview();
});

/* ============================================================
   REDES SOCIAIS
   ============================================================ */
document.getElementById("btn-add-rede").addEventListener("click", () => {
  clearSearchInputs();
  addRede({}, { expanded: true });
  const card = document.querySelector("#redes-list .card:last-child");
  revealNewCard(card);
});

function addRede(data = {}, options = {}) {
  const id = uniqueEditorId("rede-", data.id);
  const div = document.createElement("div");
  div.className = "card";
  div.id = `rede-${id}`;

  const parsedIcon = parseIconValue(data.icon || "");
  const iconClass = parsedIcon.faClass;
  const iconColor = data.iconColor || parsedIcon.iconColor || "";

  div.innerHTML = `
    <div class="item-header">
      <div class="item-controls">
        <button class="btn drag-handle" title="Arrastar para reordenar" aria-label="Arrastar para reordenar"><i class="fas fa-grip-vertical"></i></button>
        <button class="btn collapse-toggle" data-action="collapse" title="Expandir" aria-label="Expandir" aria-expanded="false"><i class="fas fa-chevron-down"></i></button>
      </div>
      <span class="item-icon" data-icon-preview aria-hidden="true"><i class="fas fa-link"></i></span>
      <div class="item-text">
        <span class="item-title">${escapeHTML(data.nome || "Nova rede")}</span>
        <span class="item-sub">${escapeHTML(data.url || "")}</span>
      </div>
      <div class="item-actions">
        <button class="btn" data-action="move-up" title="Mover para cima" aria-label="Mover para cima"><i class="fas fa-arrow-up"></i></button>
        <button class="btn" data-action="move-down" title="Mover para baixo" aria-label="Mover para baixo"><i class="fas fa-arrow-down"></i></button>
        <button class="btn" data-action="duplicate" title="Duplicar" aria-label="Duplicar"><i class="fas fa-copy"></i></button>
        <button class="btn btn-danger" data-action="remove-rede" title="Remover" aria-label="Remover rede"><i class="fas fa-trash"></i></button>
      </div>
    </div>
    <div class="item-body">
      <div class="two-col">
        <div class="field-group">
          <label>Nome</label>
          <input id="rn-${id}" type="text" value="${escapeHTML(data.nome)}" placeholder="Instagram">
        </div>
        <div class="field-group">
          <label>URL</label>
          <input id="ru-${id}" type="url" value="${escapeHTML(data.url)}" placeholder="https://instagram.com/...">
        </div>
      </div>
      <div class="field-group">
        <label>Ícone</label>
        ${iconPickerHTML("ri-" + id, iconClass)}
      </div>
      <div class="field-group color-picker-group" id="rcolor-group-${id}" style="display:${isFaIcon(iconClass)?'block':'none'}">
        <label>Cor do ícone</label>
        ${colorPickerHTML("rc-" + id, "<i class='fas fa-palette'></i> Ícone", iconColor)}
      </div>
    </div>`;
  document.getElementById("redes-list").appendChild(div);

  // Mostra/esconde cor quando ícone muda
  document.getElementById("ri-" + id).addEventListener("input", function() {
    document.getElementById("rcolor-group-" + id).style.display = isFaIcon(this.value) ? "block" : "none";
  });

  setCollapsed(div, !options.expanded);
  syncCardSummary(div);
}

/* ============================================================
   PASTAS E LINKS DIRETOS
   ============================================================ */
document.getElementById("btn-add-pasta").addEventListener("click", () => {
  clearSearchInputs();
  addPasta({}, { expanded: true });
  revealNewCard(document.querySelector("#pastas-list .folder-card:last-child"));
});
document.getElementById("btn-add-dl").addEventListener("click", () => {
  clearSearchInputs();
  addDirectLink({}, { expanded: true });
  revealNewCard(document.querySelector("#direct-links-list .card:last-child"));
});

function addPasta(data = {}, options = {}) {
  const id = uniqueEditorId("pasta-", data.id);
  const div = document.createElement("div");
  div.className = "folder-card";
  div.id = `pasta-${id}`;
  div.dataset.type = "pasta";

  // Estilo da pasta (cor do texto, ícone com cor, font-size)
  const { faClass: pIconClass, iconColor: pIconColor, fontSize: pFontSize } = parseIconValue(data.icon || data.Icon || "");
  // Fallback para iconColor direto (novo modelo)
  const pIconColorVal = data.iconColor || pIconColor || "";
  const pTextColor = data.textColor || "";

  div.innerHTML = `
    <div class="item-header">
      <div class="item-controls">
        <button class="btn drag-handle" title="Arrastar para reordenar" aria-label="Arrastar para reordenar"><i class="fas fa-grip-vertical"></i></button>
        <button class="btn collapse-toggle" data-action="collapse" title="Expandir" aria-label="Expandir" aria-expanded="false"><i class="fas fa-chevron-down"></i></button>
      </div>
      <span class="item-icon" data-icon-preview aria-hidden="true"><i class="fas fa-folder"></i></span>
      <div class="item-text">
        <span class="item-title">${escapeHTML(data.nome || "Nova Pasta")}</span>
        <span class="item-sub">${escapeHTML(data.topic || "")}</span>
      </div>
      <div class="item-actions">
        <button class="btn" data-action="move-up" title="Mover para cima" aria-label="Mover para cima"><i class="fas fa-arrow-up"></i></button>
        <button class="btn" data-action="move-down" title="Mover para baixo" aria-label="Mover para baixo"><i class="fas fa-arrow-down"></i></button>
        <button class="btn" data-action="duplicate" title="Duplicar" aria-label="Duplicar"><i class="fas fa-copy"></i></button>
        <button class="btn btn-danger" data-action="remove-pasta" title="Remover" aria-label="Remover pasta"><i class="fas fa-trash"></i></button>
      </div>
    </div>
    <div class="item-body">
      <div class="two-col">
        <div class="field-group">
          <label>Nome da Pasta</label>
          <input id="pn-${id}" type="text" value="${escapeHTML(data.nome)}" placeholder="Monster Hunter Wilds">
        </div>
        <div class="field-group">
          <label>Tópico</label>
          <input id="pt-${id}" type="text" value="${escapeHTML(data.topic)}" placeholder="Guia de Progressão">
        </div>
      </div>

      <p class="sub-title">Links dentro desta pasta</p>
      <div class="quick-add" data-quick-add="${id}">
        <input class="qa-name" type="text" placeholder="Nome do link" aria-label="Nome do novo link" data-no-save>
        <input class="qa-url" type="url" placeholder="https://…" aria-label="URL do novo link" data-no-save>
        <button class="btn btn-primary" data-action="quick-add-sublink" data-pasta-id="${id}" type="button">
          <i class="fas fa-plus"></i> Adicionar
        </button>
      </div>
      <div class="folder-links" id="slinks-${id}"></div>
      <div class="flex-end">
        <button class="btn" data-action="add-sublink" data-pasta-id="${id}" type="button">
          <i class="fas fa-plus"></i> Link completo
        </button>
      </div>

      <p class="sub-title">Aparência da pasta</p>
      <div class="style-block">
        <div class="field-group">
          <label>Ícone da Pasta <span class="hint" style="display:inline">— arquivo em resources/icons/ ou classe FA</span></label>
          ${iconPickerHTML("pi-" + id, pIconClass || data.icon || data.Icon || "")}
        </div>
        <div class="style-extra" id="pi-${id}-extras" style="display:${isFaIcon(pIconClass||data.icon||data.Icon||"")?'block':'none'}">
          <div class="field-group">
            <label>Cor do ícone</label>
            ${colorPickerHTML("pi-" + id + "-ic", "<i class='fas fa-palette'></i> Ícone", pIconColorVal)}
          </div>
        </div>
        <div class="field-group">
          <label>Cor do texto</label>
          ${colorPickerHTML("p-" + id + "-tc", "<i class='fas fa-font'></i> Texto", pTextColor)}
        </div>
        <div class="field-group">
          <label>Tamanho da fonte <span class="hint" style="display:inline">px</span></label>
          <input id="p-${id}-fs" type="number" value="${escapeHTML(pFontSize||data.fontSize||"")}" min="8" max="72" placeholder="14">
        </div>
      </div>
    </div>`;

  document.getElementById("pastas-list").appendChild(div);
  (data.links || []).forEach(l => addSubLink(id, l));
  setCollapsed(div, !options.expanded);
  syncCardSummary(div);
}

function addSubLink(pid, data = {}, options = {}) {
  const sid = generateId();
  const uid = `sl-${pid}-${sid}`;
  const div = document.createElement("div");
  div.className = "link-row";
  div.id = uid;

  const { faClass, iconColor, fontSize } = parseIconValue(data.icon || "");
  const iconColorVal = data.iconColor || iconColor || "";
  const textColor = data.textColor || "";
  const fontSizeVal = data.fontSize || fontSize || "";

  div.innerHTML = `
    <div class="item-header">
      <div class="item-controls">
        <button class="btn drag-handle" title="Arrastar para reordenar" aria-label="Arrastar para reordenar"><i class="fas fa-grip-vertical"></i></button>
        <button class="btn collapse-toggle" data-action="collapse" title="Expandir" aria-label="Expandir" aria-expanded="false"><i class="fas fa-chevron-down"></i></button>
      </div>
      <span class="item-icon" data-icon-preview aria-hidden="true"><i class="fas fa-link"></i></span>
      <div class="item-text">
        <span class="item-title">${escapeHTML(data.nome || "Novo Link")}</span>
        <span class="item-sub">${escapeHTML(data.url || "")}</span>
      </div>
      <div class="item-actions">
        <button class="btn" data-action="move-up" title="Mover para cima" aria-label="Mover para cima"><i class="fas fa-arrow-up"></i></button>
        <button class="btn" data-action="move-down" title="Mover para baixo" aria-label="Mover para baixo"><i class="fas fa-arrow-down"></i></button>
        <button class="btn" data-action="duplicate" title="Duplicar" aria-label="Duplicar"><i class="fas fa-copy"></i></button>
        <button class="btn btn-danger" data-action="remove-sublink" title="Remover" aria-label="Remover link"><i class="fas fa-trash"></i></button>
      </div>
    </div>
    <div class="item-body">
      <div class="two-col">
        <div class="field-group">
          <label>Nome</label>
          <input id="${uid}-n" type="text" value="${escapeHTML(data.nome)}" placeholder="Great Sword">
        </div>
        <div class="field-group">
          <label>URL</label>
          <input id="${uid}-u" type="url" value="${escapeHTML(data.url)}" placeholder="https://...">
        </div>
      </div>
      ${styleBlockHTML(uid, { icon: faClass||data.icon||"", iconColor: iconColorVal, textColor, fontSize: fontSizeVal })}
    </div>`;

  document.getElementById(`slinks-${pid}`).appendChild(div);

  setCollapsed(div, !options.expanded);
  syncCardSummary(div);
  const folder = document.getElementById(`pasta-${pid}`);
  if (folder) syncCardSummary(folder);
  return div;
}

/* ============================================================
   LINKS DIRETOS
   ============================================================ */
function addDirectLink(data = {}, options = {}) {
  const id = uniqueEditorId("dl-", data.id);
  const div = document.createElement("div");
  div.className = "card";
  div.id = `dl-${id}`;
  div.dataset.type = "directlink";

  const { faClass, iconColor, fontSize } = parseIconValue(data.icon || "");
  const textColor = data.textColor || "";
  // Fallback para iconColor direto (novo modelo)
  const iconColorVal = data.iconColor || iconColor || "";

  div.innerHTML = `
    <div class="item-header">
      <div class="item-controls">
        <button class="btn drag-handle" title="Arrastar para reordenar" aria-label="Arrastar para reordenar"><i class="fas fa-grip-vertical"></i></button>
        <button class="btn collapse-toggle" data-action="collapse" title="Expandir" aria-label="Expandir" aria-expanded="false"><i class="fas fa-chevron-down"></i></button>
      </div>
      <span class="item-icon" data-icon-preview aria-hidden="true"><i class="fas fa-link"></i></span>
      <div class="item-text">
        <span class="item-title">${escapeHTML(data.nome || "Novo Link Direto")}</span>
        <span class="item-sub">${escapeHTML(data.topic || "")}</span>
      </div>
      <div class="item-actions">
        <button class="btn" data-action="move-up" title="Mover para cima" aria-label="Mover para cima"><i class="fas fa-arrow-up"></i></button>
        <button class="btn" data-action="move-down" title="Mover para baixo" aria-label="Mover para baixo"><i class="fas fa-arrow-down"></i></button>
        <button class="btn" data-action="duplicate" title="Duplicar" aria-label="Duplicar"><i class="fas fa-copy"></i></button>
        <button class="btn btn-danger" data-action="remove-directlink" title="Remover" aria-label="Remover link direto"><i class="fas fa-trash"></i></button>
      </div>
    </div>
    <div class="item-body">
      <div class="two-col">
        <div class="field-group">
          <label>Nome</label>
          <input id="dln-${id}" type="text" value="${escapeHTML(data.nome)}" placeholder="Discord Oficial">
        </div>
        <div class="field-group">
          <label>Tópico</label>
          <input id="dlt-${id}" type="text" value="${escapeHTML(data.topic)}" placeholder="Guia de Progressão">
        </div>
      </div>
      <div class="field-group">
        <label>URL</label>
        <input id="dlu-${id}" type="url" value="${escapeHTML(data.url)}" placeholder="https://discord.gg/...">
      </div>
      ${styleBlockHTML("dl-" + id, { icon: faClass||data.icon||"", iconColor: iconColorVal, textColor, fontSize })}
    </div>`;

  document.getElementById("direct-links-list").appendChild(div);

  setCollapsed(div, !options.expanded);
  syncCardSummary(div);
}

/* ============================================================
   EXTRAIR COR de um campo de cor
   ============================================================ */
function readColor(id) {
  const el = document.getElementById(id);
  if (!el || el.dataset.cleared === "true" || el.value === "#ffffff") return "";
  return hexToRgb(el.value);
}

/* ============================================================
   EXTRAIR DADOS DO DOM
   ============================================================ */
const getValue = (id) => {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
};

function readSubLinkRow(row) {
  const uid = row.id;
  return {
    nome: getValue(uid + "-n"),
    url: getValue(uid + "-u"),
    icon: cleanIconValue(getValue(uid + "-i")),
    iconColor: readColor(uid + "-ic") || "",
    textColor: readColor(uid + "-tc") || "",
    fontSize: getValue(uid + "-fs") || "",
  };
}

function readPastaCard(card) {
  const id = card.id.replace("pasta-", "");
  const links = [];

  card.querySelectorAll(`[id^='sl-${id}-'][id$='-n']`).forEach((input) => {
    const row = input.closest(".link-row");
    if (row) links.push(readSubLinkRow(row));
  });

  return {
    id,
    type: "folder",
    nome: getValue("pn-" + id),
    topic: getValue("pt-" + id),
    icon: cleanIconValue(getValue("pi-" + id)),
    iconColor: readColor("pi-" + id + "-ic") || "",
    textColor: readColor("p-" + id + "-tc") || "",
    fontSize: getValue("p-" + id + "-fs") || "",
    links,
  };
}

function readDirectLinkCard(card) {
  const id = card.id.replace("dl-", "");
  return {
    id,
    type: "link",
    topic: getValue("dlt-" + id),
    nome: getValue("dln-" + id),
    url: getValue("dlu-" + id),
    icon: cleanIconValue(getValue("dl-" + id + "-i")),
    iconColor: readColor("dl-" + id + "-ic") || "",
    textColor: readColor("dl-" + id + "-tc") || "",
    fontSize: getValue("dl-" + id + "-fs") || "",
  };
}

function getEditorData() {
  const redes = [];
  document.querySelectorAll("#redes-list .card").forEach((card) => {
    const id = card.id.replace("rede-", "");
    const obj = {
      nome: getValue("rn-" + id),
      url: getValue("ru-" + id),
      icon: cleanIconValue(getValue("ri-" + id)),
      iconColor: readColor("rc-" + id) || "",
    };
    if (obj.nome || obj.url) redes.push(obj);
  });

  const items = [];
  document.querySelectorAll("#pastas-list .folder-card").forEach((card) => {
    const item = readPastaCard(card);
    if (item.nome) items.push(item);
  });
  document.querySelectorAll("#direct-links-list .card").forEach((card) => {
    const item = readDirectLinkCard(card);
    if (item.nome || item.url) items.push(item);
  });

  return {
    profile: getValue("p-foto"),
    name: getValue("p-nome"),
    description: getValue("p-desc"),
    background: getValue("p-bg"),
    theme: getValue("p-theme") || "dark",
    appearance: readAppearance(),
    redes,
    items,
  };
}

/** Lê as opções de aparência do formulário (sempre com valores seguros). */
function readAppearance() {
  const accent = document.getElementById("p-accent");
  const accent2 = document.getElementById("p-accent2");
  const mouse = document.getElementById("p-mouse-effect");

  return normalizeAppearance({
    accent: accent ? accent.value : "",
    accent2: accent2 ? accent2.value : "",
    backgroundStyle: getValue("p-bg-style") || DEFAULT_APPEARANCE.backgroundStyle,
    mouseEffect: mouse ? mouse.checked : DEFAULT_APPEARANCE.mouseEffect,
  });
}

/* ============================================================
   PREVIEW ao vivo
   ============================================================ */
function atualizarPreview() {
  const iframe = document.getElementById("preview-iframe");
  if (!iframe || !iframe.contentWindow || typeof iframe.contentWindow.renderProfile !== "function") {
    return;
  }
  const data = getEditorData();
  iframe.contentWindow.renderProfile(data);
}

const debouncedUpdatePreview = debounce(atualizarPreview, 200);

/* ============================================================
   LOCAL STORAGE
   ============================================================ */
function saveToLocal() {
  const statusEl = document.getElementById("save-indicator");
  if (statusEl) {
    statusEl.classList.add("saving");
    statusEl.innerHTML = '<i class="fas fa-spinner"></i> Salvando...';
  }
  
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(getEditorData()));
    mostrarSalvo();
  } catch(e) { 
    console.warn("Erro ao salvar:", e);
    if (statusEl) {
      statusEl.classList.remove("saving");
      statusEl.classList.add("error");
      statusEl.innerHTML = '<i class="fas fa-exclamation-circle"></i> Erro ao salvar';
      setTimeout(() => {
        statusEl.classList.remove("error");
        statusEl.innerHTML = '<i class="fas fa-cloud"></i> Salvo';
      }, 2000);
    }
  }
}
const debouncedSave = debounce(saveToLocal, 600);

function loadFromLocal() {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!saved) return false;
    preencherEditor(JSON.parse(saved));
    return true;
  } catch(e) { return false; }
}

function mostrarSalvo() {
  const el = document.getElementById("save-indicator");
  if (!el) return;
  clearTimeout(el._hideTimer);
  el.classList.remove("saving");
  el.innerHTML = '<i class="fas fa-check-circle"></i> Salvo';
  el._hideTimer = setTimeout(() => {
    el.innerHTML = '<i class="fas fa-cloud"></i> Salvo';
  }, 1500);
}

/* ============================================================
   GERAR / COPIAR JSON
   ============================================================ */
document.getElementById("btn-gerar").addEventListener("click", gerarJSON);
function gerarJSON() {
  document.getElementById("json-out").value = JSON.stringify(getEditorData(), null, 2);
}

document.getElementById("btn-copiar").addEventListener("click", () => {
  gerarJSON();
  navigator.clipboard.writeText(document.getElementById("json-out").value).then(() => {
    const msg = document.getElementById("copy-ok");
    msg.classList.add("show");
    setTimeout(() => msg.classList.remove("show"), 2200);
  }).catch(() => {
    alert("Falha ao copiar. Tente novamente.");
  });
});

/* ============================================================
   DOWNLOAD JSON / PACOTE
   ============================================================ */
function downloadJSON() {
  gerarJSON();
  const json = document.getElementById("json-out").value;
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "data.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const PACKAGE_FILES = [
  "index.html",
  "editor.html",
  "resources/style/style.css",
  "resources/style/editor.css",
  "resources/script/utils.js",
  "resources/script/main.js",
  "resources/script/editor.js",
  "resources/icons/Favicon.png",
];

function collectLocalIconPaths(data) {
  const paths = new Set();
  const add = (icon) => {
    const raw = String(icon || "").trim();
    if (!raw || isFaIcon(raw)) return;
    const clean = cleanIconValue(raw);
    if (!clean || /^(data:|https?:|\/\/)/i.test(clean)) return;
    if (!(clean.includes(".") || clean.includes("/"))) return;
    let path = clean.replace(/^\.\//, "");
    if (!/^(resources\/|\/|\.\.\/)/.test(path)) path = "resources/icons/" + path;
    paths.add(path);
  };
  (data.redes || []).forEach((r) => add(r.icon));
  (data.items || []).forEach((item) => {
    add(item.icon);
    (item.links || []).forEach((l) => add(l.icon));
  });
  return [...paths];
}

async function BaixarPacote() {
  const btn = document.getElementById("btn-download");
  const original = btn ? btn.innerHTML : "";

  if (!window.JSZip) {
    setStatus("⚠ A biblioteca de ZIP não carregou. Verifique a conexão e recarregue.", "load-err");
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gerando pacote...';
  }
  setStatus("⏳ Gerando pacote com o data.json atual...", "load-ok");

  try {
    const data = getEditorData();
    const zip = new JSZip();
    let included = 0;

    zip.file("resources/data.json", JSON.stringify(data, null, 2));

    const addFile = async (path) => {
      try {
        const res = await fetch("./" + path, { cache: "no-store" });
        if (!res.ok) return;
        zip.file(path, await res.blob());
        included += 1;
      } catch (_) {
        /* arquivo indisponível (ex.: página aberta via file://) */
      }
    };

    for (const path of PACKAGE_FILES) await addFile(path);
    for (const path of collectLocalIconPaths(data)) await addFile(path);

    zip.file("LEIA-ME.txt", [
      "Hyperlink — pacote gerado pelo editor",
      "",
      "Conteúdo:",
      "- index.html: página pública",
      "- editor.html: editor (opcional para publicar)",
      "- resources/: estilos, scripts, data.json e ícones",
      "",
      "Para publicar, envie index.html e a pasta resources/ para o seu host",
      "(GitHub Pages, Netlify, etc.). O editor.html não é necessário no site final.",
      "",
      "Observação: ícones do Font Awesome vêm por CDN e precisam de internet.",
      "Ícones locais referenciados no data.json foram incluídos quando encontrados.",
    ].join("\n"));

    const blob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hyperlink-package.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    setStatus(
      included > 0
        ? `✓ Pacote gerado com o data.json atual (${included} arquivos)`
        : "✓ Pacote gerado apenas com o data.json (abra pelo servidor para incluir o site)",
      "load-ok",
    );
  } catch (err) {
    console.error("Erro ao gerar pacote:", err);
    setStatus("⚠ Falha ao gerar o pacote. Tente novamente.", "load-err");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }
}

document.getElementById("btn-download")?.addEventListener("click", BaixarPacote);
document.getElementById("btn-download-json")?.addEventListener("click", downloadJSON);

/* ============================================================
   LIMPAR EDITOR
   ============================================================ */
function limparEditor() {
  document.querySelectorAll("#redes-list .card, #pastas-list .folder-card, #direct-links-list .card").forEach(el=>el.remove());
  const jsonOut = document.getElementById("json-out"); if (jsonOut) jsonOut.value = "";
  ["p-foto","p-nome","p-desc","p-bg"].forEach(id => { const el=document.getElementById(id); if(el) el.value=""; });
  ["foto-preview","bg-preview"].forEach(id => { const el=document.getElementById(id); if(el) el.style.display="none"; });

  // Aparência volta aos valores padrão.
  const accentEl = document.getElementById("p-accent");
  const accent2El = document.getElementById("p-accent2");
  const bgStyleEl = document.getElementById("p-bg-style");
  const mouseEl = document.getElementById("p-mouse-effect");
  if (accentEl) accentEl.value = DEFAULT_APPEARANCE.accent;
  if (accent2El) accent2El.value = DEFAULT_APPEARANCE.accent2;
  if (bgStyleEl) bgStyleEl.value = DEFAULT_APPEARANCE.backgroundStyle;
  if (mouseEl) mouseEl.checked = DEFAULT_APPEARANCE.mouseEffect;
  const accentLbl = document.getElementById("p-accent-lbl");
  const accent2Lbl = document.getElementById("p-accent2-lbl");
  if (accentLbl) accentLbl.textContent = hexToRgb(DEFAULT_APPEARANCE.accent);
  if (accent2Lbl) accent2Lbl.textContent = hexToRgb(DEFAULT_APPEARANCE.accent2);

  localStorage.removeItem(LOCAL_STORAGE_KEY);
  applyFilters();
  atualizarPreview();
  setStatus("Editor limpo.","load-ok");
}

/* ============================================================
   CARREGAR JSON DO USUÁRIO
   ============================================================ */
function carregarDoUsuario(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      const migratedData = migrateDataFormat(data); // Migração automática
      limparEditor(); preencherEditor(migratedData);
      saveToLocal(); atualizarPreview(); setStatus("✓ JSON carregado com sucesso (migrado se necessário)","load-ok");
    } catch(err) { setStatus("⚠ Arquivo inválido","load-err"); }
  };
  reader.readAsText(file);
}
document.getElementById("jsonFileInput").addEventListener("change", ev => { if(ev.target.files[0]) carregarDoUsuario(ev.target.files[0]); });

/* A migração de formato antigo → novo fica em utils.js (migrateDataFormat),
   compartilhada com a página pública para não divergir. */

/* ============================================================
   PREENCHER EDITOR
   ============================================================ */
function preencherEditor(data) {
  // Aplicar migração automática se necessário
  data = migrateDataFormat(data);

  const set = (id, val) => { const el=document.getElementById(id); if(el) el.value=val||""; };
  set("p-foto", data.profile); set("p-nome", data.name); set("p-desc", data.description);
  set("p-bg",   data.background); set("p-theme", data.theme);

  const appearance = normalizeAppearance(data.appearance);
  set("p-accent", appearance.accent);
  set("p-accent2", appearance.accent2);
  set("p-bg-style", appearance.backgroundStyle);
  const mouseEl = document.getElementById("p-mouse-effect");
  if (mouseEl) mouseEl.checked = appearance.mouseEffect;
  const accentLbl = document.getElementById("p-accent-lbl");
  const accent2Lbl = document.getElementById("p-accent2-lbl");
  if (accentLbl) accentLbl.textContent = hexToRgb(appearance.accent);
  if (accent2Lbl) accent2Lbl.textContent = hexToRgb(appearance.accent2);

  if (data.profile) { const img=document.getElementById("foto-preview"); if(img){img.src=data.profile;img.style.display="block";} }
  if (data.background) { const img=document.getElementById("bg-preview"); if(img){img.src=data.background;img.style.display="block";} }

  (data.redes  ||[]).forEach(r => addRede(r));

  // Suporta novo modelo (items) e modelo antigo (pastas + links) - agora com migração automática
  if (data.items) {
    data.items.forEach(item => {
      if (item.type === "folder") addPasta(item);
      else if (item.type === "link") addDirectLink(item);
    });
  } else {
    // Fallback para modelo antigo (não deveria acontecer após migração)
    (data.pastas ||[]).forEach(p => addPasta(p));
    (data.links  ||[]).forEach(l => addDirectLink(l));
  }

  applyFilters();
}

/* ============================================================
   STATUS BAR
   ============================================================ */
function setStatus(msg, cls) {
  const el = document.getElementById("load-status"); if(!el) return;
  el.textContent = msg; el.className = "load-msg " + cls; el.style.display = "block";
}

/* ============================================================
   INICIALIZAÇÃO
   ============================================================ */
window.addEventListener("load", async () => {
  const hadLocal = loadFromLocal();

  if (hadLocal) {
    setStatus("✓ Rascunho restaurado do navegador", "load-ok");
  } else {
    limparEditor();
    try {
      const res = await fetch(DATA_JSON_PATH);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      preencherEditor(data);
      setStatus("✓ data.json carregado — edite e salve seu rascunho", "load-ok");
    } catch (_) {
      setStatus("✓ Sem rascunho local — edite ou carregue um JSON", "load-ok");
    }
  }

  atualizarPreview();

  // Configura ouvinte para carregar dados no iframe assim que ele estiver pronto
  const iframe = document.getElementById("preview-iframe");
  if (iframe) {
    iframe.addEventListener("load", () => {
      atualizarPreview();
    });
    // Se o iframe já terminou o carregamento antes deste script rodar
    if (iframe.contentWindow && typeof iframe.contentWindow.renderProfile === "function") {
      atualizarPreview();
    }
  }
});

/* ============================================================
   RESETAR PARA data.json
   ============================================================ */
document.getElementById("btn-reset-json")?.addEventListener("click", () => {
  if (!confirm("Descartar rascunho e recarregar o data.json original?")) return;
  localStorage.removeItem(LOCAL_STORAGE_KEY); limparEditor();
  fetch(DATA_JSON_PATH)
    .then(res => { if(!res.ok) throw new Error(); return res.json(); })
    .then(data => { preencherEditor(data); saveToLocal(); atualizarPreview(); setStatus("✓ data.json recarregado","load-ok"); })
    .catch(() => setStatus("⚠ data.json não encontrado: " + DATA_JSON_PATH,"load-err"));
});