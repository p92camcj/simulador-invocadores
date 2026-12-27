// tests/partidas-automatas.mjs
//
// Juega partidas completas SOLO de autómatas con el código real de la app
// (initGame → nextTurn → decidirYJugarTurno → #btnEndTurn) sobre un DOM
// mínimo simulado, y falla si alguna lanza un error, no hace una jugada
// legal o no llega al final. Ejecutar con:
//   node tests/partidas-automatas.mjs [partidas por configuración]
//
// También cuenta cuántas veces la bot tapa en Fase A un Portal propio con
// una habilidad visible (dato informativo, no hace fallar la prueba).

const PARTIDAS = parseInt(process.argv[2], 10) || 20;
const MAX_TURNOS = 500;

// ---------- DOM mínimo: solo lo que tocan game/actions/render/bot ----------
function crearElemento() {
  const clases = new Set();
  let valor = '';
  const el = {
    // Como en el navegador, `value` siempre es texto aunque se asigne un número.
    get value() { return valor; },
    set value(v) { valor = String(v); },
    style: {}, textContent: '', options: [], disabled: false,
    classList: {
      add: c => clases.add(c),
      remove: c => clases.delete(c),
      contains: c => clases.has(c),
      toggle: (c, poner = !clases.has(c)) => (poner ? clases.add(c) : clases.delete(c)),
    },
    appendChild(hijo) {
      el.options.push(hijo);
      if (el.options.length === 1) el.value = hijo.value;
    },
    click: () => el.onclick?.(),
  };
  Object.defineProperty(el, 'innerHTML', { get: () => '', set: () => { el.options = []; } });
  Object.defineProperty(el, 'text', { get: () => el.textContent });
  return el;
}

let elementos;
let pendientes;
global.window = global;
global.document = {
  querySelector: sel => {
    if (!elementos.has(sel)) elementos.set(sel, crearElemento());
    return elementos.get(sel);
  },
  createElement: crearElemento,
  body: crearElemento(),
};
global.alert = () => {};
global.confirm = () => false; // «¿Jugar otra vez?» → no: marca juegoTerminado
global.setTimeout = fn => { pendientes.push(fn); };

const { LEVELS, INVOCATION_SETS, PERSONAJES_CON_HABILIDAD } = await import('../js/utils.js');
const { initGame } = await import('../js/game.js');
window.LEVELS = LEVELS;
window.INVOCATION_SETS = INVOCATION_SETS;

const cuenta = { turnos: 0, conHabilidadPropia: 0, tapadas: 0 };

/** Jugada de la bot con las comprobaciones: legal, y si tapa una habilidad propia. */
function vigilarJugadas() {
  const original = window.tryPlayOnPortal;
  window.tryPlayOnPortal = destKey => {
    const propios = window.players[window.turn].portals;
    const conHabilidad = stack => {
      const top = stack.at(-1);
      return !!top?.vis?.public && PERSONAJES_CON_HABILIDAD.includes(top.aspecto || top.name);
    };
    if (propios.some(conHabilidad)) cuenta.conHabilidadPropia++;
    if (destKey.startsWith('p:') && conHabilidad(propios[+destKey.slice(2)])) cuenta.tapadas++;
    original(destKey);
    if (!window.played) throw new Error(`jugada ilegal en ${destKey} (carta ${window.selectedCardIdx})`);
  };
}

function jugarPartida(nJugadoras, dificultad, invocationSet) {
  elementos = new Map();
  pendientes = [];
  // Mismo reparto de Portales que js/setup.js (REGLAMENTO.md, 2-5 jugadoras).
  const propios = nJugadoras === 2 ? 2 : 1;
  const centrales = { 2: 1, 3: 2, 4: 1, 5: 0 }[nJugadoras];
  window.invocationSet = invocationSet;
  window.juegoTerminado = false;
  document.querySelector('#picker').classList.add('hidden');
  window.neutrals = Array.from({ length: centrales }, () => []);
  window.players = Array.from({ length: nJugadoras }, (_, i) => ({
    name: `Bot ${i + 1}`, tipo: 'auto', hand: [],
    dificultad: dificultad === 'mixta' ? ['normal', 'dificil'][i % 2] : dificultad,
    portals: Array.from({ length: propios }, () => []),
    gems: Array.from({ length: 3 }, () => ({ valor: 1, nivel: 'unitaria' })),
  }));
  initGame();
  vigilarJugadas();
  let turnos = 0;
  while (!window.juegoTerminado) {
    const turno = pendientes.shift();
    if (!turno) throw new Error(`partida bloqueada tras ${turnos} turnos`);
    if (++turnos > MAX_TURNOS) throw new Error(`la partida no termina en ${MAX_TURNOS} turnos`);
    turno();
  }
  cuenta.turnos += turnos;
}

let jugadas = 0;
let fallos = 0;
for (const set of Object.keys(INVOCATION_SETS)) {
  for (const dificultad of ['normal', 'dificil', 'mixta']) {
    for (const n of [2, 3, 4, 5]) {
      for (let i = 0; i < PARTIDAS; i++) {
        jugadas++;
        try {
          jugarPartida(n, dificultad, set);
        } catch (err) {
          fallos++;
          if (fallos <= 5) console.error(`FAIL  ${set}/${dificultad}/${n} jugadoras: ${err.stack}`);
        }
      }
    }
  }
}

console.log(`${jugadas} partidas, ${fallos} con errores, ${cuenta.turnos} turnos`);
console.log(`Turnos con una habilidad propia visible: ${cuenta.conHabilidadPropia}; tapada en ${cuenta.tapadas}`);
process.exit(fallos ? 1 : 0);
