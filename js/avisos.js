// js/avisos.js
//
// Avisos propios de la app: flotantes, sin bloquear nada. Sustituyen a los
// diálogos nativos del navegador, que no se usan en ningún sitio (lo vigila
// tests/avisos.mjs). Las preguntas que deciden algo son hojas con callback:
// `preguntarMesa()` / `informarMesa()` en mesa3d.js, y `preguntarJugadora()`
// en red/sala.js si puede contestar alguien de otro dispositivo.
//
// Lo que ha pasado en la partida no depende de estos avisos: queda en el
// historial de jugadas (js/historial.js, ventana en js/narrador.js).
//
// Módulo sin dependencias, para poder usarlo desde cualquier otro.

let canal = null; // (texto) => void: otro destino para los avisos, o null

/** Aviso flotante en ESTE dispositivo. Se quita solo o al tocarlo. */
export function mostrarAviso(texto, { duracion } = {}) {
  let pila = document.querySelector('.m-avisos');
  if (!pila) {
    pila = document.createElement('div');
    pila.className = 'm-avisos';
    pila.setAttribute('role', 'status');
    pila.setAttribute('aria-live', 'polite');
    document.body.appendChild(pila);
  }
  const el = document.createElement('div');
  el.className = 'm-aviso';
  el.textContent = texto;
  pila.appendChild(el);
  while (pila.children.length > 3) pila.firstElementChild.remove();
  const quitar = () => {
    el.classList.add('saliendo');
    setTimeout(() => el.remove(), 300);
  };
  el.addEventListener('click', quitar);
  setTimeout(quitar, duracion ?? Math.min(7000, 2500 + texto.length * 35));
}

/**
 * Aviso para quien está decidiendo: en este dispositivo o, dentro de
 * `conCanalAvisos()`, en el de la invitada online que ha hecho la jugada.
 */
export function avisar(texto) {
  if (canal) canal(String(texto));
  else mostrarAviso(String(texto));
}

/** Ejecuta `fn` mandando sus avisos a `destino` (null: a este dispositivo). */
export function conCanalAvisos(destino, fn) {
  const previo = canal;
  canal = destino;
  try { return fn(); } finally { canal = previo; }
}
