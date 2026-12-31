const FOTOS = [
      { src: "fotos01.jpg", titulo: "Contigo todo es mejor ♡" },
      { src: "fotos02.jpg", titulo: "Nuestra primera cita ♡" },
      { src: "fotos03.jpg", titulo: "Siempre juntos ♡" },
      { src: "fotos04.jpg", titulo: "Tú y yo ♡" },
      { src: "fotos05.jpg", titulo: "Riendo siempre ♡" },
      { src: "fotos06.jpg", titulo: "Nuestra primera Navidad ♡" }
    ];

function svgRespaldo(texto) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="#121626"/>
    <text x="50%" y="50%" fill="#e9c97b" font-family="Georgia,serif" font-size="24" text-anchor="middle" dominant-baseline="middle">${texto}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

let actual = 0;
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visor-img");
const visorBg = document.getElementById("visor-bg");
const visorPie = document.getElementById("visor-pie");
const puntosEl = document.getElementById("puntos");
const polaroids = Array.from(document.querySelectorAll(".polaroid"));

polaroids.forEach((card, i) => {
  const item = FOTOS[i % FOTOS.length];
  const img = card.querySelector("img");
  img.src = item.src;
  img.alt = item.titulo;
  img.onerror = () => { img.src = svgRespaldo("Foto 0" + (i + 1)); };
  card.querySelector(".cap").textContent = item.titulo;
  card.addEventListener("click", () => seleccionar(i % FOTOS.length, true));
});

FOTOS.forEach((_, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "punto";
  b.ariaLabel = `Foto ${i + 1}`;
  b.addEventListener("click", () => seleccionar(i, true));
  puntosEl.appendChild(b);
});

function seleccionar(idx, mostrarVisor = false) {
  actual = (idx + FOTOS.length) % FOTOS.length;
  const item = FOTOS[actual];
  visorImg.onerror = () => {
    const res = svgRespaldo("Recuerdo " + (actual + 1));
    visorImg.src = res;
    visorBg.src = res;
  };
  visorImg.src = item.src;
  visorBg.src = item.src;
  visorImg.alt = item.titulo;
  visorPie.textContent = item.titulo;
  if (mostrarVisor) visor.style.display = "block";
  puntosEl.querySelectorAll(".punto").forEach((p, i) => p.classList.toggle("activo", i === actual));
}

document.getElementById("btn-prev").addEventListener("click", () => seleccionar(actual - 1, true));
document.getElementById("btn-next").addEventListener("click", () => seleccionar(actual + 1, true));
document.getElementById("btn-cerrar").addEventListener("click", () => { visor.style.display = "none"; });

const modalGrid = document.getElementById("modal-grid");
const gridFotos = document.getElementById("grid-fotos");

document.getElementById("btn-ver-todas").addEventListener("click", () => {
  gridFotos.innerHTML = "";
  FOTOS.forEach((item, i) => {
    const fig = document.createElement("figure");
    const im = document.createElement("img");
    im.src = item.src;
    im.alt = item.titulo;
    im.onerror = () => { im.src = svgRespaldo("Foto " + (i + 1)); };
    const cap = document.createElement("figcaption");
    cap.textContent = item.titulo;
    fig.append(im, cap);
    fig.addEventListener("click", () => {
      modalGrid.classList.remove("abierto");
      seleccionar(i, true);
    });
    gridFotos.appendChild(fig);
  });
  modalGrid.classList.add("abierto");
});

document.getElementById("btn-cerrar-modal").addEventListener("click", () => modalGrid.classList.remove("abierto"));
modalGrid.addEventListener("click", (e) => { if (e.target === modalGrid) modalGrid.classList.remove("abierto"); });

// Audio desde el inicio (0:00) en recuerdos.html
(() => {
  const STORAGE_KEY = "dg_audio_state_v1";
  const musica = document.getElementById("musica");
  const btnAudio = document.getElementById("btn-audio");
  const btnMute = document.getElementById("btn-mute");
  if (!musica) return;

  let inicioAplicado = false;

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

  musica.volume = 0.65;
  musica.muted = false;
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