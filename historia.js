const FOTOS_HISTORIA = [
  { src: "fotosh1.jpg", titulo: "Recordando donde todo empezó ♡" },
  { src: "fotosh2.jpg", titulo: "Me encanta tu sonrisa ♡" },
  { src: "fotosh3.jpg", titulo: "Mi lugar favorito ♡" },
  { src: "fotoh4.jpg", titulo: "Seis meses de nuestro amor ♡" }
];

function svgRespaldo(texto) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
    <rect width="600" height="750" fill="#121626"/>
    <text x="50%" y="50%" fill="#e9c97b" font-family="Georgia,serif" font-size="26" text-anchor="middle" dominant-baseline="middle">${texto}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const modal = document.getElementById("modal-foto");
const modalImg = document.getElementById("modal-img");
const modalBg = document.getElementById("modal-bg");
const modalPie = document.getElementById("modal-pie");

document.querySelectorAll(".foto-marco").forEach((marco) => {
  const idx = Number(marco.dataset.index || 0);
  const item = FOTOS_HISTORIA[idx % FOTOS_HISTORIA.length];
  const caja = marco.querySelector(".foto-caja");
  const imgReal = marco.querySelector(".foto-real");
  const imgBg = marco.querySelector(".foto-bg");
  const cap = marco.querySelector("figcaption");

  cap.textContent = item.titulo;
  imgReal.alt = item.titulo;

  imgReal.addEventListener("load", () => {
    if (imgReal.naturalWidth > imgReal.naturalHeight) {
      caja.classList.add("es-horizontal");
    } else {
      caja.classList.remove("es-horizontal");
    }
  });

  imgReal.onerror = () => {
    const res = svgRespaldo("Foto " + (idx + 1));
    imgReal.src = res;
    imgBg.src = res;
  };

  imgReal.src = item.src;
  imgBg.src = item.src;

  marco.addEventListener("click", () => {
    const srcActual = imgReal.currentSrc || imgReal.src;
    modalImg.src = srcActual;
    modalBg.src = srcActual;
    modalImg.alt = item.titulo;
    modalPie.textContent = item.titulo;
    modal.classList.add("abierto");
  });
});

document.getElementById("btn-cerrar-modal").addEventListener("click", () => {
  modal.classList.remove("abierto");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("abierto");
});

// Continuidad de audio al entrar a Nuestra Historia (reintenta en metadata/canplay/playing)
(() => {
  const STORAGE_KEY = "dg_audio_state_v1";
  const musica = document.getElementById("musica");
  const btnAudio = document.getElementById("btn-audio");
  const btnMute = document.getElementById("btn-mute");
  if (!musica) return;

  let estadoInicial = null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (raw) estadoInicial = JSON.parse(raw);
  } catch (_) {}

  let seekAplicado = false;
  let esperandoSeek = false;

  function leerEstado() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : estadoInicial;
    } catch (_) {
      return estadoInicial;
    }
  }

  function guardarEstado(forzarPausa) {
    const t = Number.isFinite(musica.currentTime) ? musica.currentTime : 0;
    const paused = typeof forzarPausa === "boolean" ? forzarPausa : musica.paused;
    if (!seekAplicado && t < 0.5 && estadoInicial && Number(estadoInicial.time) > 1) return;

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

  function calcularObjetivo(estado) {
    if (!estado) return 0;
    let t = Number(estado.time) || 0;
    if (!estado.paused && estado.updatedAt) {
      t += Math.max(0, (Date.now() - estado.updatedAt) / 1000);
    }
    if (Number.isFinite(musica.duration) && musica.duration > 0) {
      t = musica.loop ? t % musica.duration : Math.min(t, Math.max(0, musica.duration - 0.25));
    }
    return Math.max(0, t);
  }

  function reproducirSeguro() {
    const p = musica.play();
    if (p && typeof p.catch === "function") {
      p.then(() => {
        actualizarBotones();
        guardarEstado(false);
      }).catch(() => {
        actualizarBotones();
        armarPrimerToque();
      });
    }
  }

  function intentarSeekYReproducir() {
    const estado = leerEstado();
    if (estado && typeof estado.volume === "number") {
      musica.volume = Math.min(1, Math.max(0, estado.volume));
    }
    if (estado) musica.muted = Boolean(estado.muted);

    const deberiaSonar = estado ? !estado.paused : true;

    if (seekAplicado) {
      if (deberiaSonar && musica.paused) reproducirSeguro();
      else actualizarBotones();
      return;
    }

    if (!estado || !Number.isFinite(musica.duration) || musica.duration <= 0) {
      if (deberiaSonar && musica.paused) reproducirSeguro();
      return;
    }

    const objetivo = calcularObjetivo(estado);
    if (objetivo <= 0.2) {
      seekAplicado = true;
      if (deberiaSonar && musica.paused) reproducirSeguro();
      return;
    }

    if (esperandoSeek) return;
    esperandoSeek = true;

    const onSeeked = () => {
      musica.removeEventListener("seeked", onSeeked);
      clearTimeout(fallbackTimer);
      esperandoSeek = false;
      seekAplicado = true;
      if (deberiaSonar) reproducirSeguro();
      else actualizarBotones();
    };

    const fallbackTimer = setTimeout(() => {
      musica.removeEventListener("seeked", onSeeked);
      esperandoSeek = false;
      seekAplicado = true;
      if (deberiaSonar && musica.paused) reproducirSeguro();
    }, 900);

    musica.addEventListener("seeked", onSeeked, { once: true });
    try {
      musica.currentTime = objetivo;
    } catch (_) {
      clearTimeout(fallbackTimer);
      esperandoSeek = false;
      seekAplicado = true;
      if (deberiaSonar && musica.paused) reproducirSeguro();
    }
  }

  function armarPrimerToque() {
    const activar = () => {
      const estado = leerEstado();
      if (estado && Number.isFinite(musica.duration) && musica.duration > 0) {
        try {
          musica.currentTime = calcularObjetivo(estado);
          seekAplicado = true;
        } catch (_) {}
      }
      reproducirSeguro();
      document.removeEventListener("pointerdown", activar);
      document.removeEventListener("keydown", activar);
    };
    document.addEventListener("pointerdown", activar, { once: true });
    document.addEventListener("keydown", activar, { once: true });
  }

  musica.volume = estadoInicial && typeof estadoInicial.volume === "number" ? estadoInicial.volume : 0.65;
  musica.preload = "auto";

  musica.addEventListener("loadedmetadata", intentarSeekYReproducir);
  musica.addEventListener("canplay", intentarSeekYReproducir);
  if (musica.readyState >= 1) intentarSeekYReproducir();

  if (btnAudio) {
    btnAudio.addEventListener("click", () => {
      if (musica.paused) {
        seekAplicado = false;
        intentarSeekYReproducir();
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
    if (!musica.paused && seekAplicado) guardarEstado(false);
  }, 700);
})();