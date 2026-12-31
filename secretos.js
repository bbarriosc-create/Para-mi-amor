const SECRETOS = [
  {
    id: 1,
    numero: "01 · Secreto",
    titulo: "Algo que me enamora de ti",
    etiqueta: "01",
    texto:
      "«Hay tantas cosas que me gustan de ti, pero una de mis favoritas es esa forma tan tuya de hacerme sonreír incluso sin darte cuenta».",
    x: 16,
    y: 30,
    dur: "5.2s",
    pulse: "3.1s",
    delay: "0s"
  },
  {
    id: 2,
    numero: "02 · Secreto",
    titulo: "Algo que quizás no sabes",
    etiqueta: "02",
    texto:
      "«A veces me quedo mirándote y pienso en lo afortunado que soy de tener a alguien como tú a mi lado».",
    x: 32,
    y: 56,
    dur: "6.1s",
    pulse: "3.9s",
    delay: "0.6s"
  },
  {
    id: 3,
    numero: "03 · Secreto",
    titulo: "Un recuerdo que guardo",
    etiqueta: "03",
    foto: "fotosh1.jpg",
    texto:
      "Ese día fue muy especial porque volvimos a recordar donde comenzó esta bonita historia.",
    x: 50,
    y: 26,
    dur: "5.6s",
    pulse: "3.4s",
    delay: "1.1s"
  },
  {
    id: 4,
    numero: "04 · Secreto",
    titulo: "Una confesión",
    etiqueta: "04",
    texto:
      "«Aunque a veces me haga el fuerte, también tengo mis momentos en los que solamente quisiera tenerte cerquita y abrazarte».",
    x: 68,
    y: 58,
    dur: "6.4s",
    pulse: "4.2s",
    delay: "0.3s"
  },
  {
    id: 5,
    numero: "05 · Secreto",
    titulo: "Algo que quiero vivir contigo",
    etiqueta: "05",
    texto:
      "«Quiero que algún día tengamos tantas historias juntos que no sepamos ni cuál contar primero».",
    x: 84,
    y: 32,
    dur: "5.4s",
    pulse: "3.5s",
    delay: "0.9s"
  },
  {
    id: 6,
    numero: "06 · El último secreto",
    titulo: "El último secreto",
    etiqueta: "06",
    esFinal: true,
    x: 50,
    y: 74,
    dur: "5.8s",
    pulse: "2.4s",
    delay: "0.2s"
  }
];

function svgEstrella(id) {
  const gradId = `oroEstrella_${id}`;
  if (id === 6) {
    return `
      <svg class="estrella-svg" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff8dc" />
            <stop offset="48%" stop-color="#f5df9e" />
            <stop offset="100%" stop-color="#d4a64a" />
          </radialGradient>
        </defs>
        <path d="M32 3 L38.5 25.5 L61 32 L38.5 38.5 L32 61 L25.5 38.5 L3 32 L25.5 25.5 Z" fill="url(#${gradId})" />
        <path d="M32 14 L34.5 29.5 L50 32 L34.5 34.5 L32 50 L29.5 34.5 L14 32 L29.5 29.5 Z" fill="#fffdf2" opacity="0.85" />
      </svg>`;
  }

  return `
    <svg class="estrella-svg" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff6d6" />
          <stop offset="55%" stop-color="#e9c97b" />
          <stop offset="100%" stop-color="#c6983d" />
        </radialGradient>
      </defs>
      <path d="M32 5 C34 22, 42 30, 59 32 C42 34, 34 42, 32 59 C30 42, 22 34, 5 32 C22 30, 30 22, 32 5 Z" fill="url(#${gradId})" />
      <circle cx="32" cy="32" r="3.2" fill="#fffaf0" />
    </svg>`;
}

const cielo = document.getElementById("cielo");
const contadorEl = document.getElementById("contador");
const avisoFinal = document.getElementById("aviso-final");
const veloOscuroFinal = document.getElementById("velo-oscuro-final");

const modalSecreto = document.getElementById("modal-secreto");
const modalNumero = document.getElementById("modal-numero");
const modalTitulo = document.getElementById("modal-titulo");
const modalTexto = document.getElementById("modal-texto");
const modalFotoWrap = document.getElementById("modal-foto-wrap");
const modalFoto = document.getElementById("modal-foto");
const modalFotoBg = document.getElementById("modal-foto-bg");
const btnListo = document.getElementById("btn-listo");

const modalFinal = document.getElementById("modal-final");

const descubiertos = new Set();
const botonesEstrella = new Map();
let secretoAbiertoId = null;

function estaHabilitado(id) {
  if (id === 1) return true;
  return descubiertos.has(id - 1);
}

function sincronizarConstelacion() {
  const count = descubiertos.size;
  contadorEl.textContent = String(count);

  SECRETOS.forEach((item) => {
    const btn = botonesEstrella.get(item.id);
    if (!btn) return;

    const desbloqueado = estaHabilitado(item.id);
    const yaGuardado = descubiertos.has(item.id);

    btn.classList.toggle("bloqueada", !desbloqueado);
    btn.classList.toggle("descubierta", yaGuardado);
    btn.setAttribute("aria-disabled", String(!desbloqueado));

    const etiqueta = btn.querySelector(".estrella-etiqueta");
    if (item.esFinal) {
      etiqueta.textContent = desbloqueado ? "06 · Ábreme ♡" : "06 · Bloqueada";
    } else {
      etiqueta.textContent = desbloqueado ? item.etiqueta : `${item.etiqueta} · Bloqueada`;
    }
  });

  for (let i = 1; i <= 4; i++) {
    const linea = document.getElementById(`linea-${i}`);
    if (linea) {
      linea.classList.toggle("activa", descubiertos.has(i) && descubiertos.has(i + 1));
    }
  }

  const btnFinal = botonesEstrella.get(6);
  const lineaFinal = document.getElementById("linea-5");

  if (count >= 5) {
    if (btnFinal) btnFinal.classList.add("final-lista");
    if (lineaFinal) lineaFinal.classList.add("activa");
    avisoFinal.classList.add("visible");
  } else {
    if (btnFinal) btnFinal.classList.remove("final-lista");
    if (lineaFinal) lineaFinal.classList.remove("activa");
    avisoFinal.classList.remove("visible");
  }
}

function abrirSecreto(item) {
  if (!estaHabilitado(item.id)) return;

  if (item.esFinal) {
    veloOscuroFinal.classList.add("activo");
    modalFinal.classList.add("abierto");
    return;
  }

  secretoAbiertoId = item.id;
  modalNumero.textContent = item.numero;
  modalTitulo.textContent = item.titulo;
  modalTexto.textContent = item.texto;

  if (item.foto) {
    modalFoto.src = item.foto;
    modalFotoBg.src = item.foto;
    modalFotoWrap.classList.add("visible");
  } else {
    modalFotoWrap.classList.remove("visible");
    modalFoto.removeAttribute("src");
    modalFotoBg.removeAttribute("src");
  }

  btnListo.textContent = descubiertos.has(item.id)
    ? "Ya guardado en el corazón ♡"
    : "Guardar en el corazón ♡";

  modalSecreto.classList.add("abierto");
}

function guardarYAvanzar() {
  if (secretoAbiertoId !== null) {
    descubiertos.add(secretoAbiertoId);
    sincronizarConstelacion();
  }
  secretoAbiertoId = null;
  modalSecreto.classList.remove("abierto");
}

function cerrarSinGuardar() {
  secretoAbiertoId = null;
  modalSecreto.classList.remove("abierto");
}

SECRETOS.forEach((item) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "estrella-btn";
  btn.style.left = `${item.x}%`;
  btn.style.top = `${item.y}%`;
  btn.style.setProperty("--dur", item.dur);
  btn.style.setProperty("--pulse", item.pulse);
  btn.style.setProperty("--delay", item.delay);
  btn.setAttribute("aria-label", item.titulo);

  btn.innerHTML = `
    <span class="estrella-halo">${svgEstrella(item.id)}</span>
    <span class="estrella-etiqueta">${item.etiqueta}</span>
  `;

  btn.addEventListener("click", () => abrirSecreto(item));
  botonesEstrella.set(item.id, btn);
  cielo.appendChild(btn);
});

sincronizarConstelacion();

btnListo.addEventListener("click", guardarYAvanzar);
document.getElementById("btn-cerrar-modal").addEventListener("click", cerrarSinGuardar);
modalSecreto.addEventListener("click", (e) => {
  if (e.target === modalSecreto) cerrarSinGuardar();
});

function cerrarModalFinal() {
  modalFinal.classList.remove("abierto");
  veloOscuroFinal.classList.remove("activo");
}

document.getElementById("btn-cerrar-final").addEventListener("click", cerrarModalFinal);
document.getElementById("btn-cerrar-final-2").addEventListener("click", cerrarModalFinal);
modalFinal.addEventListener("click", (e) => {
  if (e.target === modalFinal) cerrarModalFinal();
});

// Continuidad de audio (misma clave que recuerdos.js e historia.js)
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