/* ============================================================
   main.js — renderiza a página pública do Hyperlink
   ============================================================ */

const VIEWS_API = "https://long-art-5a03.joaorouba1010.workers.dev/api/view";
const inIframe = window.self !== window.top;

const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

const domCache = {
  profile: document.getElementById("profile"),
  name: document.getElementById("name"),
  description: document.getElementById("description"),
  redesContainer: document.getElementById("redes"),
  pastasContainer: document.getElementById("pastas"),
};

/* ------------------------------------------------------------
   Tema — localStorage tem prioridade na página pública;
   no preview do editor, o tema vem do próprio data.json.
   ------------------------------------------------------------ */
function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch (_) {
    return null;
  }
}

function applyTheme(theme) {
  const value = theme === "light" ? "light" : "dark";
  body.classList.remove("dark-theme", "light-theme");
  body.classList.add(value + "-theme");

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", value === "light" ? "#edf0f9" : "#0a0c16");

  refreshTextColors();

  if (themeToggle) {
    themeToggle.innerHTML = `<i class="fas fa-${value === "dark" ? "moon" : "sun"}"></i>`;
    themeToggle.setAttribute(
      "aria-label",
      value === "dark" ? "Ativar tema claro" : "Ativar tema escuro",
    );
    themeToggle.setAttribute("aria-pressed", String(value === "light"));
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = body.classList.contains("dark-theme") ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (_) {
      /* localStorage indisponível */
    }
  });
}

applyTheme(getSavedTheme() || "dark");

/* ------------------------------------------------------------
   Aparência — cores de destaque, estilo de fundo e movimento
   ------------------------------------------------------------ */
const motionState = {
  enabled: DEFAULT_APPEARANCE.mouseEffect,
  ready: false,
  pointerFine: false,
  reduceMotion: false,
  raf: 0,
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
};

function setMouseEffectsEnabled(enabled) {
  const canRun = motionState.pointerFine && !motionState.reduceMotion;
  motionState.enabled = Boolean(enabled) && canRun;
  body.classList.toggle("no-pointer-effect", !motionState.enabled);

  if (!motionState.enabled) {
    body.classList.remove("has-pointer");
    if (motionState.raf) cancelAnimationFrame(motionState.raf);
    motionState.raf = 0;
  }
}

function applyAppearance(rawAppearance) {
  const appearance = normalizeAppearance(rawAppearance);
  const root = document.documentElement;

  root.style.setProperty("--accent", appearance.accent);
  root.style.setProperty("--accent-2", appearance.accent2);
  root.style.setProperty("--accent-rgb", colorToRgbTriplet(appearance.accent));
  root.style.setProperty("--accent-2-rgb", colorToRgbTriplet(appearance.accent2));

  body.classList.remove("bg-aurora", "bg-gradient", "bg-solid");
  body.classList.add(`bg-${appearance.backgroundStyle}`);

  setMouseEffectsEnabled(appearance.mouseEffect);
}

function initPointerEffects() {
  if (motionState.ready) return;
  motionState.ready = true;

  motionState.pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  motionState.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!motionState.pointerFine || motionState.reduceMotion) {
    setMouseEffectsEnabled(false);
    return;
  }

  const root = document.documentElement;
  const width = () => window.innerWidth || 1;
  const height = () => window.innerHeight || 1;

  motionState.x = motionState.targetX = width() / 2;
  motionState.y = motionState.targetY = height() / 2;
  root.style.setProperty("--pointer-x", `${motionState.x}px`);
  root.style.setProperty("--pointer-y", `${motionState.y}px`);

  const tick = () => {
    const s = motionState;
    s.x += (s.targetX - s.x) * 0.14;
    s.y += (s.targetY - s.y) * 0.14;

    root.style.setProperty("--pointer-x", `${s.x.toFixed(1)}px`);
    root.style.setProperty("--pointer-y", `${s.y.toFixed(1)}px`);
    root.style.setProperty("--parallax-x", `${((s.x / width()) - 0.5) * 24}px`);
    root.style.setProperty("--parallax-y", `${((s.y / height()) - 0.5) * 24}px`);

    if (Math.abs(s.targetX - s.x) > 0.2 || Math.abs(s.targetY - s.y) > 0.2) {
      s.raf = requestAnimationFrame(tick);
    } else {
      s.raf = 0;
    }
  };

  const startMotion = () => {
    if (!motionState.raf) motionState.raf = requestAnimationFrame(tick);
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!motionState.enabled || event.pointerType === "touch") return;

      motionState.targetX = event.clientX;
      motionState.targetY = event.clientY;
      body.classList.add("has-pointer");
      startMotion();

      // Brilho localizado no cartão sob o ponteiro.
      const card =
        event.target instanceof Element
          ? event.target.closest(".topic-link, .folder-toggle, .folder-link")
          : null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
      }
    },
    { passive: true },
  );

  document.addEventListener("mouseleave", () => body.classList.remove("has-pointer"));
  window.addEventListener("blur", () => body.classList.remove("has-pointer"));
}

initPointerEffects();

/* ------------------------------------------------------------
   Ícones
   ------------------------------------------------------------ */
const resolveIconSrc = (src) => {
  if (!src) return "";
  const value = String(src).trim();
  if (/^(data:|https?:|\/\/|\/|\.\/|\.\.\/)/i.test(value)) return value;

  // Preview do editor: usa a imagem carregada localmente no editor.
  if (inIframe) {
    try {
      const cache = window.parent.localImageCache;
      if (cache && cache[value]) return cache[value];
    } catch (_) {
      /* acesso ao parent bloqueado */
    }
  }
  return `resources/icons/${value}`;
};

function appendIcon(container, icon, { faClass = "", imgClass = "link-icon-img" } = {}) {
  if (!icon || icon.kind === "none") return;

  if (icon.kind === "fa") {
    const i = document.createElement("i");
    i.className = faClass ? `${faClass} ${icon.faClass}` : icon.faClass;
    i.setAttribute("aria-hidden", "true");
    if (icon.iconColor) i.style.color = icon.iconColor;
    if (icon.fontSize) i.style.fontSize = `${icon.fontSize}px`;
    container.appendChild(i);
    return;
  }

  if (icon.kind === "image") {
    const img = document.createElement("img");
    img.src = resolveIconSrc(icon.src);
    img.alt = "";
    img.loading = "lazy";
    if (imgClass) img.className = imgClass;
    img.addEventListener("error", () => img.remove(), { once: true });
    container.appendChild(img);
  }
}

/* ------------------------------------------------------------
   Links
   ------------------------------------------------------------ */
function readableTextColor(color, kind = "link") {
  if (!color) return "";
  const isLight = body.classList.contains("light-theme");
  const background = isLight
    ? kind === "folder"
      ? "#dde2ef"
      : kind === "folderLink"
        ? "#d9dfec"
        : "#e3e7f2"
    : kind === "folder"
      ? "#121521"
      : kind === "folderLink"
        ? "#1c2132"
        : "#171b2a";
  return ensureReadableColor(color, background);
}

function refreshTextColors() {
  document.querySelectorAll("[data-text-color]").forEach((el) => {
    el.style.color = readableTextColor(el.dataset.textColor, el.dataset.textKind || "link");
  });
}

function createLinkElement(link, className = "topic-link") {
  const a = document.createElement("a");
  a.href = safeHref(link.url);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.className = className;

  if (link.textColor) {
    a.dataset.textColor = link.textColor;
    a.dataset.textKind = className === "folder-link" ? "folderLink" : "link";
    a.style.color = readableTextColor(link.textColor, a.dataset.textKind);
  }
  const fontSize = String(link.fontSize || "").trim();
  if (fontSize) a.style.fontSize = `${fontSize}px`;

  appendIcon(a, normalizeIcon(link.icon, link.iconColor, link.fontSize), {
    faClass: "link-icon",
  });

  const label = document.createElement("span");
  label.className = "link-label";
  label.textContent = link.nome || "";
  a.appendChild(label);

  if (!link.nome) a.setAttribute("aria-label", "Link");
  return a;
}

/* ------------------------------------------------------------
   Pastas
   ------------------------------------------------------------ */
function createFolderElement(folder) {
  const folderItem = document.createElement("div");
  folderItem.className = "folder-item";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "folder-toggle";

  const label = document.createElement("span");
  if (folder.textColor) {
    label.dataset.textColor = folder.textColor;
    label.dataset.textKind = "folder";
    label.style.color = readableTextColor(folder.textColor, "folder");
  }
  if (folder.fontSize) label.style.fontSize = `${folder.fontSize}px`;

  appendIcon(label, normalizeIcon(folder.icon || folder.Icon, folder.iconColor, folder.fontSize), {
    faClass: "folder-icon",
    imgClass: "folder-icon",
  });

  const name = document.createElement("span");
  name.className = "folder-name";
  name.textContent = folder.nome || "";
  label.appendChild(name);

  const arrow = document.createElement("i");
  arrow.className = "fas fa-chevron-down folder-arrow";
  arrow.setAttribute("aria-hidden", "true");

  toggle.append(label, arrow);
  folderItem.appendChild(toggle);

  if (Array.isArray(folder.links) && folder.links.length) {
    const wrapper = document.createElement("div");
    wrapper.className = "folder-links";
    const inner = document.createElement("div");
    inner.className = "folder-links-inner";
    folder.links.forEach((link) => inner.appendChild(createLinkElement(link, "folder-link")));
    wrapper.appendChild(inner);

    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
      const open = !wrapper.classList.contains("is-open");
      wrapper.classList.toggle("is-open", open);
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    folderItem.appendChild(wrapper);
  } else {
    const direct = createLinkElement(
      {
        nome: folder.nome,
        url: folder.link || "#",
        icon: folder.icon || folder.Icon,
        iconColor: folder.iconColor,
        textColor: folder.textColor,
        fontSize: folder.fontSize,
      },
      "folder-link",
    );
    folderItem.appendChild(direct);
  }

  return folderItem;
}

/* ------------------------------------------------------------
   Metadados / compartilhamento
   ------------------------------------------------------------ */
function updateMetadata(data) {
  const title = data.name ? `${data.name} — Hyperlink` : "Hyperlink";
  const description = data.description || "Links e projetos em um só lugar.";

  let image = "";
  if (data.profile) {
    try {
      image = new URL(data.profile, window.location.href).href;
    } catch (_) {
      image = data.profile;
    }
  }

  document.title = title;

  const setMeta = (selector, attr, value) => {
    if (!value) return;
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', "content", description);
  setMeta('meta[property="og:title"]', "content", title);
  setMeta('meta[property="og:description"]', "content", description);
  setMeta('meta[property="og:image"]', "content", image);
  setMeta('meta[name="twitter:title"]', "content", title);
  setMeta('meta[name="twitter:description"]', "content", description);
  setMeta('meta[name="twitter:image"]', "content", image);
}

/* ------------------------------------------------------------
   Contador de views
   ------------------------------------------------------------ */
let viewsInterval = null;
let currentProfileName = null;

const startViewsTimer = () => {
  if (viewsInterval) clearInterval(viewsInterval);
  const duration = 10 * 60 * 1000; // 10 minutos
  viewsInterval = setInterval(() => updateView(), duration);
};

const updateView = () => {
  const name = domCache.name.innerText.trim();
  if (!name) return;

  const countersEl = document.getElementById("counters");
  const viewsEl = document.getElementById("views");
  if (!countersEl || !viewsEl) return;

  const loadViews = async () => {
    try {
      const response = await fetch(`${VIEWS_API}/${encodeURIComponent(name)}`);

      if (response.status === 404) {
        countersEl.style.display = "none";
        if (viewsInterval) clearInterval(viewsInterval);
        return;
      }

      const data = await response.json();
      const currentViews = Number(viewsEl.textContent) || 0;
      const newViews = Number(data.views) || 0;

      if (newViews > currentViews) {
        viewsEl.textContent = newViews;
        countersEl.classList.remove("pulse-update");
        void countersEl.offsetWidth;
        countersEl.classList.add("pulse-update");
      }
      countersEl.style.display = "flex";
    } catch (err) {
      console.error("Erro ao carregar views:", err);
      countersEl.style.display = "none";
    }
  };

  loadViews();

  if (currentProfileName !== name) {
    currentProfileName = name;
    startViewsTimer();
  }
};

/* ------------------------------------------------------------
   Tilt 3D no perfil
   ------------------------------------------------------------ */
function initProfileTilt() {
  const profile = domCache.profile;
  if (!profile) return;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reduceMotion) return;

  profile.addEventListener("mousemove", (e) => {
    const rect = profile.getBoundingClientRect();
    const rotateX = -(e.clientY - rect.top - rect.height / 2) / (rect.height / 20);
    const rotateY = (e.clientX - rect.left - rect.width / 2) / (rect.width / 20);
    profile.style.transform = `perspective(600px) scale(1.06) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  profile.addEventListener("mouseleave", () => {
    profile.style.transform = "";
  });
}

initProfileTilt();

/* ------------------------------------------------------------
   Render
   ------------------------------------------------------------ */
function renderProfile(input) {
  if (!input) return;
  const data = migrateDataFormat(input);

  const theme = inIframe ? data.theme || "dark" : getSavedTheme() || data.theme || "dark";
  applyTheme(theme);
  applyAppearance(data.appearance);

  domCache.redesContainer.innerHTML = "";
  domCache.pastasContainer.innerHTML = "";

  if (data.profile) {
    domCache.profile.src = data.profile;
    domCache.profile.alt = data.name ? `Foto de perfil de ${data.name}` : "Foto de perfil";
    domCache.profile.style.display = "block";
  } else {
    domCache.profile.style.display = "none";
    domCache.profile.removeAttribute("src");
  }

  domCache.name.innerText = data.name || "";
  domCache.description.innerText = data.description || "";

  const customBackground = typeof data.background === "string" ? data.background.trim() : "";
  const hasBackground = Boolean(customBackground);
  body.classList.toggle("has-custom-bg", hasBackground);
  document.body.style.backgroundImage = hasBackground
    ? `url(${JSON.stringify(customBackground)})`
    : "";

  updateMetadata(data);

  const redesFragment = document.createDocumentFragment();
  (data.redes || []).forEach((rede) => {
    const a = document.createElement("a");
    a.href = safeHref(rede.url);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    appendIcon(a, normalizeIcon(rede.icon, rede.iconColor, rede.fontSize));
    if (rede.nome) {
      a.setAttribute("aria-label", rede.nome);
      a.title = rede.nome;
    }
    if (!a.hasChildNodes()) a.textContent = rede.nome || "link";
    redesFragment.appendChild(a);
  });
  domCache.redesContainer.appendChild(redesFragment);

  // Agrupa por tópico preservando a ordem de inserção.
  const topics = new Map();
  (data.items || []).forEach((item) => {
    const topic = item.topic || "";
    if (!topics.has(topic)) topics.set(topic, { folders: [], links: [] });
    const group = topics.get(topic);
    if (item.type === "folder") group.folders.push(item);
    else group.links.push(item);
  });

  const containerFragment = document.createDocumentFragment();

  for (const [topic, group] of topics) {
    const topicDiv = document.createElement("div");
    topicDiv.className = "topic";

    const topicTitle = document.createElement("h2");
    topicTitle.textContent = topic;
    topicDiv.appendChild(topicTitle);

    if (group.links.length) {
      const directLinks = document.createElement("div");
      directLinks.className = "topic-links";
      group.links.forEach((link) => directLinks.appendChild(createLinkElement(link, "topic-link")));
      topicDiv.appendChild(directLinks);
    }

    if (group.folders.length) {
      const folders = document.createElement("div");
      folders.className = "topic-folders";
      group.folders.forEach((folder) => folders.appendChild(createFolderElement(folder)));
      topicDiv.appendChild(folders);
    }

    containerFragment.appendChild(topicDiv);
  }

  domCache.pastasContainer.appendChild(containerFragment);
  updateView();
}

window.renderProfile = renderProfile;

if (!inIframe) {
  fetch("./resources/data.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => renderProfile(data))
    .catch((err) => {
      console.error("Erro ao carregar data.json:", err);
    });
}
