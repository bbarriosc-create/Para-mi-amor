const FOTOS = [
  { src: "fotos01.jpg", titulo: "Contigo todo es mejor ♡" },
  { src: "fotos02.jpg", titulo: "Nuestra primera cita ♡" },
  { src: "fotos03.jpg", titulo: "Siempre juntos ♡" },
  { src: "fotos04.jpg", titulo: "Tú y yo ♡" },
  { src: "fotos05.jpg", titulo: "Riendo siempre ♡" },
  { src: "fotos06.jpg", titulo: "Nuestra primera Navidad ♡" }
];

(() => {
  const contenedorCentro =
    document.getElementById("visor") ||
    document.getElementById("visor-central") ||
    document.getElementById("marco-central") ||
    document.querySelector(".visor, .visor-central, .marco-central, .galeria-centro, .centro-foto");

  const imgsCentro = contenedorCentro
    ? Array.from(contenedorCentro.querySelectorAll("img"))
    : Array.from(document.querySelectorAll("img"));

  const visorBg =
    document.getElementById("foto-central-bg") ||
    imgsCentro.find((img) => /bg|blur|fondo/i.test(`${img.id} ${img.className}`)) ||
    null;

  const visorImg =
    document.getElementById("foto-central") ||
    document.getElementById("visor-foto") ||
    document.getElementById("imagen-central") ||
    imgsCentro.find((img) => img !== visorBg) ||
    null;

  let visorTitulo =
    document.getElementById("titulo-foto") ||
    document.getElementById("visor-titulo") ||
    document.getElementById("pie-foto") ||
    contenedorCentro?.querySelector(
      ".titulo, .visor-titulo, .pie-foto, .pie, .caption, .titulo-central, figcaption"
    ) ||
    document.querySelector(".visor-titulo, .titulo-central, .pie-foto, .pie, .caption");

  if (!visorTitulo && contenedorCentro) {
    visorTitulo = document.createElement("div");
    visorTitulo.id = "visor-titulo-auto";
    visorTitulo.style.cssText = [
      "position:absolute",
      "left:50%",
      "bottom:14px",
      "transform:translateX(-50%)",
      "z-index:5",
      "padding:6px 16px",
      "border-radius:999px",
      "background:rgba(5,7,12,0.72)",
      "color:#f6f1e7",
      "font-size:0.95rem",
      "letter-spacing:0.04em",
      "pointer-events:none",
      "white-space:nowrap"
    ].join(";");
    if (getComputedStyle(contenedorCentro).position === "static") {
      contenedorCentro.style.position = "relative";
    }
    contenedorCentro.appendChild(visorTitulo);
  }

  const visorTexto =
    document.getElementById("texto-foto") ||
    document.getElementById("visor-texto") ||
    document.querySelector(".visor-texto, .texto-central");

  const contadorEl =
    document.getElementById("contador-fotos") ||
    document.querySelector(".contador-fotos, .contador");

  const btnPrev =
    document.getElementById("btn-prev") ||
    document.getElementById("btn-anterior") ||
    contenedorCentro?.querySelector(".prev, .btn-prev, .flecha-izq") ||
    document.querySelector(".btn-prev, .flecha-izq, .prev");

  const btnNext =
    document.getElementById("btn-next") ||
    document.getElementById("btn-siguiente") ||
    contenedorCentro?.querySelector(".next, .btn-next, .flecha-der") ||
    document.querySelector(".btn-next, .flecha-der, .next");

  const modalTodas =
    document.getElementById("modal-todas") ||
    document.getElementById("modal-galeria") ||
    document.querySelector(".modal-todas, .modal-galeria");

  const btnAbrirTodas =
    document.getElementById("btn-ver-todas") ||
    document.querySelector(".btn-ver-todas, .ver-todas");

  const btnCerrarTodas =
    document.getElementById("btn-cerrar-todas") ||
    document.querySelector(".btn-cerrar-todas, .cerrar-galeria");

  const gridTodas =
    document.getElementById("grid-todas") ||
    document.querySelector(".grid-todas, .galeria-grid");

  const dots = Array.from(document.querySelectorAll(".punto, .dot, .punto-galeria"));
  const cards = Array.from(document.querySelectorAll(".polaroid, .foto-polaroid, .tarjeta-foto"));

  let indice = 0;

  // Hidrata las polaroids existentes sin destruir su estructura ni clases
  cards.forEach((card, i) => {
    const item = FOTOS[i];
    if (!item) return;
    const img = card.querySelector("img");
    if (img && !img.getAttribute("src")) {
      img.src = item.src;
    }
    const label = card.querySelector("span, p, small, .caption, .pie, .titulo");
    if (label && !label.textContent.trim()) {
      label.textContent = item.titulo;
    }
    card.dataset.index = String(i);
    card.addEventListener("click", () => render(i, false));
  });

  function render(idx, forzarRecarga = false) {
    const total = FOTOS.length;
    if (!total) return;
    indice = ((idx % total) + total) % total;
    const actual = FOTOS[indice];

    if (visorBg) {
      visorBg.src = actual.src;
      visorBg.style.opacity = "1";
    }

    if (visorImg) {
      if (visorImg.parentElement && visorImg.parentElement.style.display === "none") {
        visorImg.parentElement.style.display = "flex";
      }
      visorImg.style.display = "block";
      visorImg.style.visibility = "visible";
      visorImg.style.opacity = "1";
      visorImg.style.position = visorImg.style.position || "relative";
      visorImg.style.zIndex = "2";

      if (forzarRecarga) {
        visorImg.removeAttribute("src");
      }

      visorImg.alt = actual.titulo;
      visorImg.src = actual.src;
    }

    if (visorTitulo) {
      visorTitulo.textContent = actual.titulo;
      visorTitulo.style.display = "block";
      visorTitulo.style.visibility = "visible";
      visorTitulo.style.opacity = "1";
    }
    if (visorTexto && actual.texto) visorTexto.textContent = actual.texto;
    if (contadorEl) contadorEl.textContent = `${indice + 1} / ${total}`;

    dots.forEach((d, i) => d.classList.toggle("activo", i === indice));
    cards.forEach((c, i) => c.classList.toggle("activa", i === indice));
  }

  function construirGridModal() {
    if (!gridTodas || gridTodas.dataset.listo === "1") return;
    gridTodas.innerHTML = "";
    FOTOS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "miniatura-foto";
      btn.innerHTML = `<img src="${item.src}" alt="${item.titulo}" /><span>${item.titulo}</span>`;
      btn.addEventListener("click", () => {
        render(idx, false);
        if (modalTodas) modalTodas.classList.remove("abierto");
      });
      gridTodas.appendChild(btn);
    });
    gridTodas.dataset.listo = "1";
  }

  if (btnPrev) btnPrev.addEventListener("click", () => render(indice - 1, false));
  if (btnNext) btnNext.addEventListener("click", () => render(indice + 1, false));

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => render(i, false));
  });

  if (btnAbrirTodas && modalTodas) {
    btnAbrirTodas.addEventListener("click", () => {
      construirGridModal();
      modalTodas.classList.add("abierto");
    });
  }

  if (btnCerrarTodas && modalTodas) {
    btnCerrarTodas.addEventListener("click", () => modalTodas.classList.remove("abierto"));
    modalTodas.addEventListener("click", (e) => {
      if (e.target === modalTodas) modalTodas.classList.remove("abierto");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") render(indice - 1, false);
    if (e.key === "ArrowRight") render(indice + 1, false);
    if (e.key === "Escape" && modalTodas) modalTodas.classList.remove("abierto");
  });

  function iniciar() {
    render(0, true);
    requestAnimationFrame(() => {
      if (visorImg && (!visorImg.complete || visorImg.naturalWidth === 0)) {
        render(indice, false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();

// Audio: arranca en 00:00 al entrar a recuerdos.html y conserva continuidad para historia/secretos
(() => {
  const STORAGE_KEY = "dg_audio_state_v1";
  const RESET_RECUERDOS_KEY = "dg_reset_recuerdos_v1";
  const musica = document.getElementById("musica");
  const btnAudio = document.getElementById("btn-audio");
  const btnMute = document.getElementById("btn-mute");
  if (!musica) return;

  let forzarDesdeCero = false;
  try {
    forzarDesdeCero =
      sessionStorage.getItem(RESET_RECUERDOS_KEY) === "1" ||
      localStorage.getItem(RESET_RECUERDOS_KEY) === "1";
    sessionStorage.removeItem(RESET_RECUERDOS_KEY);
    localStorage.removeItem(RESET_RECUERDOS_KEY);
  } catch (_) {}

  let estadoInicial = null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (raw) estadoInicial = JSON.parse(raw);
  } catch (_) {}

  if (forzarDesdeCero || !estadoInicial) {
    estadoInicial = {
      time: 0,
      paused: false,
      muted: false,
      volume: 0.65,
      updatedAt: Date.now()
    };
    try {
      const txt = JSON.stringify(estadoInicial);
      sessionStorage.setItem(STORAGE_KEY, txt);
      localStorage.setItem(STORAGE_KEY, txt);
    } catch (_) {}
  }

  let inicioAplicado = forzarDesdeCero;

  function guardarEstado(forzarPausa) {
    const t = inicioAplicado && Number.isFinite(musica.currentTime) ? musica.currentTime : 0;
    const paused = typeof forzarPausa === "boolean" ? forzarPausa : musica.paused;
    const payload = {
      time: t,
      paused,
      muted: musica.muted,
      volume: musica.volume,
      updatedAt: Date.now()
    };
    try {
      const txt = JSON.stringify(payload);
      sessionStorage.setItem(STORAGE_KEY, txt);
      localStorage.setItem(STORAGE_KEY, txt);
    } catch (_) {}
  }

  function actualizarBotones() {
    if (btnAudio) btnAudio.textContent = musica.paused ? "▶" : "⏸";
    if (btnMute) btnMute.textContent = musica.muted ? "🔇" : "🔊";
  }

  function ponerEnCero() {
    try {
      musica.currentTime = 0;
      inicioAplicado = true;
    } catch (_) {}
  }

  function intentarPlayDesdeCero() {
    ponerEnCero();
    const p = musica.play();
    if (p && typeof p.catch === "function") {
      p.then(() => {
        ponerEnCero();
        actualizarBotones();
        guardarEstado(false);
      }).catch(() => {
        actualizarBotones();
        armarPrimerToque();
      });
    }
  }

  function armarPrimerToque() {
    const activar = () => {
      ponerEnCero();
      const p = musica.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          actualizarBotones();
          guardarEstado(false);
        }).catch(() => {});
      }
      document.removeEventListener("pointerdown", activar);
      document.removeEventListener("keydown", activar);
    };
    document.addEventListener("pointerdown", activar, { once: true });
    document.addEventListener("keydown", activar, { once: true });
  }

  musica.volume = typeof estadoInicial.volume === "number" ? estadoInicial.volume : 0.65;
  musica.muted = Boolean(estadoInicial.muted);
  musica.preload = "auto";
  guardarEstado(false);

  musica.addEventListener("loadedmetadata", () => {
    ponerEnCero();
    actualizarBotones();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", intentarPlayDesdeCero, { once: true });
  } else {
    intentarPlayDesdeCero();
  }

  if (btnAudio) {
    btnAudio.addEventListener("click", () => {
      if (musica.paused) {
        intentarPlayDesdeCero();
      } else {
        musica.pause();
        actualizarBotones();
        guardarEstado(true);
      }
    });
  }

  if (btnMute) {
    btnMute.addEventListener("click", () => {
      musica.muted = !musica.muted;
      actualizarBotones();
      guardarEstado();
    });
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    guardarEstado();
  }, true);

  window.addEventListener("pagehide", () => guardarEstado());
  window.addEventListener("beforeunload", () => guardarEstado());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) guardarEstado();
  });

  musica.addEventListener("play", () => { actualizarBotones(); guardarEstado(false); });
  musica.addEventListener("pause", () => { actualizarBotones(); guardarEstado(true); });

  setInterval(() => {
    if (!musica.paused) guardarEstado(false);
  }, 700);
})();