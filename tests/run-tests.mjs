// tests/run-tests.mjs
//
// Runner mínimo sin dependencias (docs/DEUDA_TECNICA.md ítem 6): cubre las
// funciones puras más críticas de js/utils.js y js/abilities.js (economía de
// Gemas, visibilidad, protección de Centinela, y las opciones de Fase B) con
// node:assert nativo — sin framework, sin build step, coherente con el resto
// del proyecto. Ejecutar con `node tests/run-tests.mjs`.
//
// Alcance deliberado (NO es cobertura completa del proyecto, ver el propio
// ítem 6): no cubre actions.js/game.js/render.js (dependen del DOM real, ver
// docs/DEUDA_TECNICA.md), ni todos los `case` de abilities.js (varios abren
// un picker() de UI y no son fácilmente probables sin esa capa). Es un punto
// de partida real, no la solución completa a la falta de tests automatizados.

import assert from 'node:assert/strict';
import {
  sumaGemas, contarGemasPorNivel, tieneGemaAsterisco, gastarGemaAsterisco,
  gastarGemaUnitaria, construirPoolGemas, todosLosPortales,
  contarGemasUnitarias, puedePagarActivacionCentral, pagarActivacionPortalCentral,
  apilarEnPortal, transformacionesDisponiblesMetamorfo,
  jugadoraProtegidaPorCentinela, estaProtegidoParaActivar,
  opcionesActivarHabilidad, generarVis, calcularResultadoFinal, equiposDePartida, admiteEquipos,
  aplicarBonusPasivosInvocacion,
} from '../js/utils.js';
import {
  ocultarOtrasCentinelas, candidatosObjetivoMaestro, bajarCartaMaestro, girarOtrasCentinelasSiAparece,
} from '../js/abilities.js';
import {
  actualizarMemoriaBot, estimarProbabilidadesPersonajes,
  valorMedioGemaNivel, valorEsperadoDeAccion, personajeMemorizadoEnPortal,
  calcularNecesariosUnicosDeRivales,
} from '../js/bot-probabilidad.js';
import {
  listaPortalesConDestino, describirObjetivoHabilidad, decidirJugadaFaseA,
  candidatosCronomante, decidirCronomanteNormal,
  decidirEstrategaNormal, decidirEstrategaDificil,
  decidirCronistaAdversarialNormal, decidirOcultistaAdversarialNormal,
  decidirAprendizNormal, decidirAprendizPropioDificil, decidirAprendizAjenoAjenoDificil,
  decidirMetamorfoNormal, decidirMetamorfoDificil,
  decidirMaestroNormal, completariaLaInvocacionConMaestro,
  decidirJugadaFaseADificil,
} from '../js/bot.js';
import {
  tableroDesdeVista, recompensasSiCierra, valorAmenazaSiguiente, evaluarJugadasFaseA,
  PESOS,
} from '../js/bot-estrategia.js';

// pagarActivacionPortalCentral usa confirm()/alert() nativos del navegador;
// en Node no existen como globales, así que se stubean antes de importar
// cualquier función que pueda llamarlos.
global.alert = () => {};
global.confirm = () => false;
// draw() (utils.js) lee window.deck — se stubea un `window` mínimo; cada
// test de Maestro que necesite que reponerManoSiFalta() robe con éxito fija
// window.deck a un array no vacío antes de llamar.
global.window = { deck: [] };

let pass = 0;
let fail = 0;

function test(name, fn) {
  try {
    fn();
    pass++;
    console.log(`  ok  ${name}`);
  } catch (err) {
    fail++;
    console.error(`FAIL  ${name}`);
    console.error(`      ${err.message}`);
  }
}

console.log('Economía de Gemas (utils.js)');

test('sumaGemas suma los valores reales de todas las Gemas', () => {
  assert.equal(sumaGemas([{ valor: 1 }, { valor: 3 }, { valor: 5 }]), 9);
  assert.equal(sumaGemas([]), 0);
});

test('contarGemasPorNivel agrupa por nivel sin revelar el valor real', () => {
  const r = contarGemasPorNivel([
    { valor: 1, nivel: 'unitaria' },
    { valor: 3, nivel: 'C' },
    { valor: 1, nivel: 'unitaria' },
  ]);
  assert.deepEqual(r, { unitaria: 2, C: 1 });
});

test('gastarGemaUnitaria gasta una Gema unitaria suelta si existe', () => {
  const player = { gems: [{ valor: 1, nivel: 'unitaria' }, { valor: 3, nivel: 'C' }] };
  assert.equal(gastarGemaUnitaria(player), true);
  assert.deepEqual(player.gems, [{ valor: 3, nivel: 'C' }]);
});

test('gastarGemaUnitaria NO da cambio: sin Gema de valor 1 suelta, no paga aunque tenga Gemas mayores', () => {
  const player = { gems: [{ valor: 3, nivel: 'C' }] };
  assert.equal(gastarGemaUnitaria(player), false);
  assert.deepEqual(player.gems, [{ valor: 3, nivel: 'C' }]);
});

test('contarGemasUnitarias solo cuenta Gemas de valor 1 sin asterisco', () => {
  const player = { gems: [{ valor: 1 }, { valor: 1 }, { valor: 8, esAsterisco: true }, { valor: 3 }] };
  assert.equal(contarGemasUnitarias(player), 2);
});

test('puedePagarActivacionCentral: Gema de 1 o asterisco; Metamorfo necesita además otra Gema de 1', () => {
  const soloMayor = { gems: [{ valor: 5 }] };
  const unaUnitaria = { gems: [{ valor: 1 }] };
  const soloAsterisco = { gems: [{ valor: 8, esAsterisco: true }] };
  const asteriscoMasUna = { gems: [{ valor: 8, esAsterisco: true }, { valor: 1 }] };
  const asteriscoRevelado = { gems: [{ valor: 8, esAsterisco: true, revelada: true }] };
  const dosUnitarias = { gems: [{ valor: 1 }, { valor: 1 }] };
  assert.equal(puedePagarActivacionCentral(soloMayor), false);
  assert.equal(puedePagarActivacionCentral(unaUnitaria), true);
  assert.equal(puedePagarActivacionCentral(soloAsterisco), true);
  assert.equal(puedePagarActivacionCentral(asteriscoRevelado), false);
  assert.equal(puedePagarActivacionCentral(unaUnitaria, true), false);
  assert.equal(puedePagarActivacionCentral(soloAsterisco, true), false);
  assert.equal(puedePagarActivacionCentral(asteriscoMasUna, true), true);
  assert.equal(puedePagarActivacionCentral(dosUnitarias, true), true);
});

test('pagarActivacionPortalCentral no da cambio y usa el asterisco si es lo único que hay', () => {
  const soloMayor = { name: 'A', gems: [{ valor: 5 }] };
  assert.equal(pagarActivacionPortalCentral(soloMayor), false);
  assert.deepEqual(soloMayor.gems, [{ valor: 5 }]);
  const soloAsterisco = { name: 'B', gems: [{ valor: 8, esAsterisco: true }, { valor: 3 }] };
  assert.equal(pagarActivacionPortalCentral(soloAsterisco), true);
  assert.deepEqual(soloAsterisco.gems, [{ valor: 8, esAsterisco: true, revelada: true }, { valor: 3 }]);
  assert.equal(pagarActivacionPortalCentral(soloAsterisco), false); // ya revelada: no se reutiliza
  const ambas = { name: 'C', gems: [{ valor: 8, esAsterisco: true }, { valor: 1 }] };
  assert.equal(pagarActivacionPortalCentral(ambas, { usarAsterisco: false }), true);
  assert.deepEqual(ambas.gems, [{ valor: 8, esAsterisco: true }]);
});

test('apilarEnPortal: tapar un Metamorfo transformado le quita la ficha (vuelve a original al destaparse)', () => {
  const metamorfo = { name: 'Metamorfo', aspecto: 'Pícaro', vis: { public: true } };
  const stack = [metamorfo];
  apilarEnPortal(stack, { name: 'Cronista', vis: { public: true } });
  assert.equal('aspecto' in metamorfo, false);
  stack.pop(); // p. ej. Cronista se lleva la carta de encima
  assert.equal(stack.at(-1).name, 'Metamorfo');
  assert.equal(stack.at(-1).aspecto, undefined);
});

test('transformacionesDisponiblesMetamorfo excluye las fichas que ya usa otro Metamorfo', () => {
  const m1 = { name: 'Metamorfo', aspecto: 'Pícaro', vis: { public: true } };
  const m2 = { name: 'Metamorfo', vis: { public: true } };
  const players = [{ portals: [[m1]] }, { portals: [[m2]] }];
  const opciones = transformacionesDisponiblesMetamorfo(players, [], m2);
  assert.equal(opciones.includes('Pícaro'), false);
  assert.equal(opciones.includes('Metamorfo'), false);
  assert.equal(opciones.includes('Centinela'), true);
  // El propio Metamorfo puede volver a elegir su ficha actual (no la tiene "otro").
  assert.equal(transformacionesDisponiblesMetamorfo(players, [], m1).includes('Pícaro'), true);
});

test('gastarGemaUnitaria falla si no hay ninguna Gema con la que pagar', () => {
  const player = { gems: [] };
  assert.equal(gastarGemaUnitaria(player), false);
});

test('gastarGemaAsterisco revela la Gema (se conserva y sigue sumando) y no se puede reutilizar', () => {
  const player = { gems: [{ valor: 2, esAsterisco: true }, { valor: 3 }] };
  assert.equal(tieneGemaAsterisco(player), true);
  assert.equal(gastarGemaAsterisco(player), true);
  assert.deepEqual(player.gems, [{ valor: 2, esAsterisco: true, revelada: true }, { valor: 3 }]);
  assert.equal(sumaGemas(player.gems), 5);
  assert.equal(tieneGemaAsterisco(player), false);
  assert.equal(gastarGemaAsterisco(player), false);
});

test('construirPoolGemas marca como asterisco solo la primera Gema de menor valor', () => {
  const pool = construirPoolGemas([2, 3, 3, 3, 4]);
  assert.equal(pool.length, 5);
  const asteriscos = pool.filter(g => g.esAsterisco);
  assert.equal(asteriscos.length, 1);
  assert.equal(asteriscos[0].valor, 2);
});

console.log('Portales y protección de Centinela (utils.js)');

test('todosLosPortales recorre jugadoras + neutrales con el playerIdx correcto', () => {
  const players = [{ portals: [['a'], ['b']] }, { portals: [['c']] }];
  const neutrals = [['d'], ['e']];
  const r = todosLosPortales(players, neutrals);
  assert.equal(r.length, 5);
  assert.deepEqual(r.map(t => t.playerIdx), [0, 0, 1, null, null]);
});

test('jugadoraProtegidaPorCentinela exige una Centinela realmente visible', () => {
  const conCentinela = { portals: [[{ name: 'Centinela', vis: { public: true } }]] };
  const oculta = { portals: [[{ name: 'Centinela', vis: { public: false } }]] };
  assert.equal(jugadoraProtegidaPorCentinela(conCentinela), true);
  assert.equal(jugadoraProtegidaPorCentinela(oculta), false);
});

test('estaProtegidoParaActivar exime a la propia dueña actuando sobre sí misma', () => {
  const players = [
    { portals: [[{ name: 'Centinela', vis: { public: true } }]] },
    { portals: [[]] },
  ];
  const stack = players[0].portals[0];
  assert.equal(estaProtegidoParaActivar('0:0', stack, players, 1), true);
  assert.equal(estaProtegidoParaActivar('0:0', stack, players, 0), false);
});

test('ocultarOtrasCentinelas oculta cualquier otra Centinela visible, deja la recién jugada', () => {
  const mk = pub => [{ name: 'Centinela', vis: { public: pub } }];
  const players = [{ portals: [mk(true)] }, { portals: [mk(true)] }];
  const neutrals = [mk(true)];
  ocultarOtrasCentinelas(neutrals[0], players, neutrals);
  assert.equal(players[0].portals[0][0].vis.public, false);
  assert.equal(players[1].portals[0][0].vis.public, false);
  assert.equal(neutrals[0][0].vis.public, true);
});

console.log('Fase B: opciones de habilidad activable (utils.js) — regresión deuda ítem 16');

test('opcionesActivarHabilidad no ofrece un Portal central sin Gemas suficientes', () => {
  const players = [{ portals: [], gems: [] }];
  const neutrals = [[{ name: 'Ocultista', vis: { public: true } }]];
  const r = opcionesActivarHabilidad(0, players, neutrals);
  assert.equal(r.some(o => o.val.startsWith('central')), false);
});

test('opcionesActivarHabilidad exige dos Gemas de valor 1 (o asterisco + una de 1) para Metamorfo central, sin cambio', () => {
  const neutrals = [[{ name: 'Metamorfo', vis: { public: true } }]];
  const players = [{ portals: [], gems: [{ valor: 1, nivel: 'unitaria' }] }];
  const ofreceCentral = () => opcionesActivarHabilidad(0, players, neutrals).some(o => o.val.startsWith('central'));
  assert.equal(ofreceCentral(), false);
  players[0].gems = [{ valor: 2, nivel: 'C' }];
  assert.equal(ofreceCentral(), false); // una Gema de 2 no se puede cambiar
  players[0].gems = [{ valor: 1, nivel: 'unitaria' }, { valor: 1, nivel: 'unitaria' }];
  assert.equal(ofreceCentral(), true);
  players[0].gems = [{ valor: 8, nivel: 'C', esAsterisco: true }, { valor: 1, nivel: 'unitaria' }];
  assert.equal(ofreceCentral(), true);
});

test('opcionesActivarHabilidad no ofrece un Portal central si solo hay Gemas de valor superior a 1', () => {
  const players = [{ portals: [], gems: [{ valor: 5, nivel: 'B' }] }];
  const neutrals = [[{ name: 'Ocultista', vis: { public: true } }]];
  assert.equal(opcionesActivarHabilidad(0, players, neutrals).some(o => o.val.startsWith('central')), false);
});

test('opcionesActivarHabilidad siempre ofrece los Portales propios, aunque no haya Gemas', () => {
  const players = [{ portals: [[{ name: 'Ocultista', vis: { public: true } }]], gems: [] }];
  const r = opcionesActivarHabilidad(0, players, []);
  assert.equal(r.some(o => o.val === 'own:0'), true);
});

console.log('Visibilidad de cartas (utils.js)');

test('generarVis: una carta jugada en un Portal siempre es pública', () => {
  assert.deepEqual(generarVis('portal', {}), { public: true });
});

test('generarVis: carta robada del mazo respeta el parámetro visible', () => {
  assert.deepEqual(
    generarVis('mano', { origen: 'mazo', visible: true }),
    { owner: true, others: false, public: false }
  );
  assert.deepEqual(
    generarVis('mano', { origen: 'mazo', visible: false }),
    { owner: false, others: true, public: false }
  );
});

console.log('Habilidad activa del Maestro (abilities.js)');

test('candidatosObjetivoMaestro excluye a quien activa y respeta la protección de Centinela', () => {
  const players = [
    { name: 'Maestro-owner', hand: [], portals: [[]], gems: [] }, // idx 0, activa la habilidad
    { // idx 1: protegida por su propia Centinela visible — excluida aunque tenga carta oculta pública
      name: 'Protegida',
      hand: [{ name: 'Aprendiz', vis: { owner: true, others: false, public: false } },
             { name: 'Cronista', vis: { owner: false, others: true, public: false } }],
      portals: [[{ name: 'Centinela', vis: { public: true } }]],
      gems: [],
    },
    { // idx 2: candidata válida
      name: 'Objetivo',
      hand: [{ name: 'Pícaro', vis: { owner: true, others: false, public: false } },
             { name: 'Estratega', vis: { owner: false, others: true, public: false } }],
      portals: [[]],
      gems: [],
    },
  ];
  const candidatas = candidatosObjetivoMaestro(players, 0);
  assert.deepEqual(candidatas.map(c => c.idx), [2]);
  assert.equal(candidatas[0].cartaOculta.name, 'Estratega');
});

test('candidatosObjetivoMaestro excluye a una jugadora con la Clarividente visible (nadie ve su mano)', () => {
  const players = [
    { name: 'Maestro-owner', hand: [], portals: [[]], gems: [] },
    {
      name: 'Con Clarividente',
      hand: [{ name: 'Aprendiz', vis: { owner: true, others: false, public: false } },
             { name: 'Cronista', vis: { owner: false, others: true, public: false } }],
      portals: [[{ name: 'Clarividente', vis: { public: true } }]],
      gems: [],
    },
  ];
  assert.deepEqual(candidatosObjetivoMaestro(players, 0), []);
});

test('bajarCartaMaestro mueve la carta oculta-para-el-resto al Portal de la jugadora objetivo (no al del Maestro)', () => {
  const owner = { name: 'Maestro-owner', hand: [], portals: [[]], gems: [] };
  const target = {
    name: 'Objetivo',
    hand: [{ name: 'Aprendiz', vis: { owner: true, others: false, public: false } },
           { name: 'Cronista', vis: { owner: false, others: true, public: false } }],
    portals: [[]],
    gems: [],
  };
  const players = [owner, target];
  global.window.deck = []; // sin cartas: no repone mano en este test, solo se comprueba el movimiento
  bajarCartaMaestro(players, [], 1, 0);
  assert.equal(owner.portals[0].length, 0, 'la carta no debe acabar en el Portal del Maestro');
  assert.equal(target.portals[0].length, 1);
  assert.equal(target.portals[0][0].name, 'Cronista');
  assert.equal(target.portals[0][0].vis.public, true);
  assert.equal(target.hand.some(c => c.name === 'Cronista'), false, 'la carta ya no debe estar en la mano');
});

test('bajarCartaMaestro repone la mano de la jugadora objetivo: acaba con 2 cartas', () => {
  const owner = { name: 'Maestro-owner', hand: [], portals: [[]], gems: [] };
  const target = {
    name: 'Objetivo',
    hand: [{ name: 'Pícaro', vis: { owner: true, others: false, public: false } },
           { name: 'Aprendiz', vis: { owner: false, others: true, public: false } }],
    portals: [[]],
    gems: [],
  };
  global.window.deck = [{ name: 'Cronomante' }];
  bajarCartaMaestro([owner, target], [], 1, 0);
  assert.equal(target.hand.length, 2);
});

test('bajarCartaMaestro re-dispara el auto-giro de Centinela si la carta movida es una Centinela', () => {
  const owner = { name: 'Maestro-owner', hand: [], portals: [[]], gems: [] };
  const target = {
    name: 'Objetivo',
    hand: [{ name: 'Pícaro', vis: { owner: true, others: false, public: false } },
           { name: 'Centinela', vis: { owner: false, others: true, public: false } }],
    portals: [[]],
    gems: [],
  };
  const otraJugadoraConCentinela = { name: 'Otra', hand: [], portals: [[{ name: 'Centinela', vis: { public: true } }]], gems: [] };
  global.window.deck = [{ name: 'Cronista' }];
  bajarCartaMaestro([owner, target, otraJugadoraConCentinela], [], 1, 0);
  assert.equal(target.portals[0][0].vis.public, true, 'la Centinela recién bajada queda visible');
  assert.equal(otraJugadoraConCentinela.portals[0][0].vis.public, false, 'la otra Centinela debe ocultarse');
});

console.log('Marcador final y desempate (utils.js) — Bloque 2');

test('calcularResultadoFinal: sin ninguna invocación completada nadie gana (objetivo principal no cumplido)', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 1, nivel: 'unitaria' }, { valor: 1, nivel: 'unitaria' }] },
    { name: 'Bob', gems: [{ valor: 1, nivel: 'unitaria' }] },
  ];
  const r = calcularResultadoFinal(players, []);
  assert.deepEqual(r.ganadores, []);
  assert.equal(r.objetivoCumplido, false);
  assert.equal(r.stats[0].nombre, 'Ana'); // la clasificación se sigue mostrando
  assert.equal(calcularResultadoFinal(players, ['C']).objetivoCumplido, true);
});

test('calcularResultadoFinal: gana quien tiene mayor suma total, sin necesidad de desempate', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 5, nivel: 'C' }] },
    { name: 'Bob', gems: [{ valor: 3, nivel: 'C' }] },
  ];
  const r = calcularResultadoFinal(players, ['C']);
  assert.deepEqual(r.ganadores.map(g => g.nombre), ['Ana']);
  assert.equal(r.motivoDesempate, null);
});

test('calcularResultadoFinal: con la misma suma, gana quien participó en más invocaciones distintas (Gemas unitarias no cuentan como invocación)', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 3, nivel: 'C' }, { valor: 2, nivel: 'B' }] }, // total 5, 2 invocaciones
    { name: 'Bob', gems: [{ valor: 5, nivel: 'C' }, { valor: 0, nivel: 'unitaria' }] }, // total 5, 1 invocación real
  ];
  const r = calcularResultadoFinal(players, ['C', 'B']);
  assert.deepEqual(r.ganadores.map(g => g.nombre), ['Ana']);
  assert.equal(r.motivoDesempate, 'número de invocaciones distintas');
});

test('calcularResultadoFinal: con suma e invocaciones iguales, gana quien tiene la Gema de mayor valor en la ÚLTIMA invocación completada', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 3, nivel: 'C' }, { valor: 4, nivel: 'B' }] }, // total 7
    { name: 'Bob', gems: [{ valor: 4, nivel: 'C' }, { valor: 3, nivel: 'B' }] }, // total 7
  ];
  const r = calcularResultadoFinal(players, ['C', 'B']); // B es la última completada
  assert.deepEqual(r.ganadores.map(g => g.nombre), ['Ana']);
  assert.equal(r.motivoDesempate, 'Gema de mayor valor en la invocación B');
});

test('calcularResultadoFinal: si el empate persiste incluso tras comparar la invocación anterior, se repite el proceso hacia atrás', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 3, nivel: 'C' }, { valor: 4, nivel: 'B' }] },
    { name: 'Bob', gems: [{ valor: 4, nivel: 'C' }, { valor: 4, nivel: 'B' }, { valor: -1, nivel: 'unitaria' }] },
  ];
  // Sumas: Ana 7, Bob 7 (4+4-1). Invocaciones distintas: ambas 2 (C y B).
  // Última completada (B): Ana 4, Bob 4 — empate, se repite con la anterior (C).
  const r = calcularResultadoFinal(players, ['C', 'B']);
  assert.deepEqual(r.ganadores.map(g => g.nombre), ['Bob']);
  assert.equal(r.motivoDesempate, 'Gema de mayor valor en la invocación C');
});

test('calcularResultadoFinal: empate compartido si persiste tras agotar todas las invocaciones completadas', () => {
  const players = [
    { name: 'Ana', gems: [{ valor: 3, nivel: 'C' }] },
    { name: 'Bob', gems: [{ valor: 3, nivel: 'C' }] },
  ];
  const r = calcularResultadoFinal(players, ['C']);
  assert.deepEqual(r.ganadores.map(g => g.nombre).sort(), ['Ana', 'Bob']);
  assert.equal(r.motivoDesempate, 'empate total');
});

console.log('Variante 2 contra 2: marcador por equipos (utils.js)');

// Asientos alternos: Ana y Cris (equipo 0) contra Bob y Dani (equipo 1).
const mesa2c2 = (ana, bob, cris, dani) => [['Ana', ana], ['Bob', bob], ['Cris', cris], ['Dani', dani]]
  .map(([name, gems], i) => ({ name, equipo: i % 2, gems: gems.map(([valor, nivel]) => ({ valor, nivel })) }));
const final2c2 = (players, hechas) => calcularResultadoFinal(players, hechas, equiposDePartida(players));

test('2 contra 2: suma las Gemas de cada pareja, aunque la mejor jugadora sea del otro equipo', () => {
  const players = mesa2c2([[4, 'C']], [[7, 'C']], [[5, 'C'], [1, 'unitaria']], [[1, 'unitaria']]);
  const r = final2c2(players, ['C']);
  assert.deepEqual(r.stats.map(s => [s.idx, s.nombre, s.total]), [[0, 'Equipo Azul', 10], [1, 'Equipo Naranja', 8]]);
  assert.deepEqual(r.ganadores.map(g => g.idx), [0]);
  assert.equal(r.motivoDesempate, null);
  assert.deepEqual(r.stats[0].miembros, [{ idx: 0, nombre: 'Ana', total: 4 }, { idx: 2, nombre: 'Cris', total: 6 }]);
  // Sin el parámetro de equipos, el marcador sigue siendo individual.
  assert.equal(calcularResultadoFinal(players, ['C']).ganadores[0].nombre, 'Bob');
});

test('2 contra 2: a igual suma gana el equipo con más invocaciones distintas (la misma en las dos cuenta una vez)', () => {
  // Azul: C y C (1 distinta). Naranja: C y B (2 distintas). Ambos suman 9.
  const r = final2c2(mesa2c2([[4, 'C']], [[3, 'C']], [[5, 'C']], [[6, 'B']]), ['C', 'B']);
  assert.deepEqual(r.ganadores.map(g => g.idx), [1]);
  assert.equal(r.motivoDesempate, 'número de invocaciones distintas');
});

test('2 contra 2: después decide la mejor Gema del equipo en la última invocación, y luego en las anteriores', () => {
  // Mismo total (12) y mismas invocaciones; en B, el Naranja tiene un 8.
  const ultima = final2c2(mesa2c2([[5, 'C']], [[8, 'B']], [[7, 'B']], [[4, 'C']]), ['C', 'B']);
  assert.deepEqual(ultima.ganadores.map(g => g.idx), [1]);
  assert.equal(ultima.motivoDesempate, 'Gema de mayor valor en la invocación B');
  // Empatan en B (7); en C decide el 5 de Ana frente a 3 (+2 unitarias).
  const anterior = final2c2(mesa2c2([[5, 'C']], [[7, 'B']], [[7, 'B']], [[3, 'C'], [1, 'unitaria'], [1, 'unitaria']]), ['C', 'B']);
  assert.deepEqual(anterior.ganadores.map(g => g.idx), [0]);
  assert.equal(anterior.motivoDesempate, 'Gema de mayor valor en la invocación C');
});

test('2 contra 2: empate total, victoria compartida; sin invocaciones no gana ningún equipo', () => {
  const players = mesa2c2([[4, 'C']], [[4, 'C']], [[1, 'unitaria']], [[1, 'unitaria']]);
  const r = final2c2(players, ['C']);
  assert.equal(r.ganadores.length, 2);
  assert.equal(r.motivoDesempate, 'empate total');
  assert.deepEqual(final2c2(players, []).ganadores, []);
});

test('2 contra 2: solo con 4 jugadoras y sin autómata central; sin equipo asignado no hay equipos', () => {
  assert.equal(admiteEquipos(4, 'normal'), true);
  assert.equal(admiteEquipos(3, 'normal'), false);
  assert.equal(admiteEquipos(4, 'experto'), false);
  assert.equal(equiposDePartida([{ name: 'Ana', gems: [] }]), null);
  assert.deepEqual(equiposDePartida(mesa2c2([], [], [], [])), [0, 1, 0, 1]);
});

console.log('Uso estratégico de habilidades activas — 4.1 Cronomante (bot.js) — Bloque 4');

test('candidatosCronomante: solo incluye Portales donde la memoria ofrece una alternativa real distinta de lo visible ahora', () => {
  const vista = {
    jugadoras: [{ idx: 0, esUnoMismo: true, portales: [{ name: 'X' }, null] }],
    neutrales: [{ hidden: true }],
  };
  const memoriaBot = { portales: { '0:0': ['Y', 'X'], '0:1': ['Z'], 'n:0': ['Z'] } };
  const r = candidatosCronomante(vista, memoriaBot);
  assert.deepEqual(r.map(p => p.key).sort(), ['0:0', '0:1', 'n:0']);
  assert.deepEqual(r.find(p => p.key === '0:0').alternativas, ['Y']);
});

test('Cronomante (Normal): activa sobre su propio Portal cuando la memoria recuerda con certeza un requisito aún no cumplido', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [{ hidden: true }] },
      { idx: 1, esUnoMismo: false, portales: [null] },
    ],
    neutrales: [],
  };
  const memoriaBot = { portales: { '0:0': ['W', 'X'] } };
  assert.deepEqual(decidirCronomanteNormal(vista, memoriaBot, need), { portalKey: '0:0', nombreDeseado: 'X' });
});

test('Cronomante (Normal): no activa si la memoria no ofrece ningún requisito todavía pendiente', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 0, esUnoMismo: true, portales: [{ hidden: true }] }], neutrales: [] };
  const memoriaBot = { portales: { '0:0': ['W'] } }; // W no es requisito
  assert.equal(decidirCronomanteNormal(vista, memoriaBot, need), null);
});

test('Cronomante (Difícil): el término adversarial justifica tapar el único requisito visible de una rival con una alternativa memorizada', () => {
  const vista = {
    jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] }],
    neutrales: [],
  };
  const need = ['X', 'Y', 'Z'];
  const necesariosUnicosDeRivales = calcularNecesariosUnicosDeRivales(vista, need);
  const memoriaBot = { portales: { '1:0': ['W', 'Z'] } };
  const candidato = candidatosCronomante(vista, memoriaBot).find(p => p.key === '1:0');
  const destKeyFaseA = `a:${candidato.key}`;
  const cubreNecesarioUnicoRival = Object.values(necesariosUnicosDeRivales).includes(destKeyFaseA);
  const contexto = { need, cumplidos: [], valorGemaNivel: 4, necesariosUnicosDeRivales };
  const ev = valorEsperadoDeAccion(
    { personaje: 'W', esPropio: false, esCentral: false, destKey: destKeyFaseA, cubreNecesarioUnicoRival, completaInvocacionSiSeJuega: false },
    { probabilidadPorNombre: {} },
    contexto
  );
  assert.equal(cubreNecesarioUnicoRival, true);
  assert.ok(ev > 0, 'tapar el único Z visible de la rival con W (que no le sirve) debe aportar valor adversarial positivo');
});

console.log('Uso estratégico de habilidades activas — 4.2 Estratega (bot.js) — Bloque 4');

test('Estratega (Normal): intercambia su propio Portal vacío por el Portal ajeno con un requisito aún no cumplido', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [null] },
      { idx: 1, esUnoMismo: false, portales: [{ name: 'Y' }] },
    ],
    neutrales: [],
  };
  assert.deepEqual(decidirEstrategaNormal(vista, need), { portalKeyA: '0:0', portalKeyB: '1:0' });
});

test('Estratega (Normal): no activa si ningún Portal ajeno ofrece un requisito pendiente', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [null] },
      { idx: 1, esUnoMismo: false, portales: [{ name: 'W' }] },
    ],
    neutrales: [],
  };
  assert.equal(decidirEstrategaNormal(vista, need), null);
});

test('Estratega (Difícil): sigue prefiriendo denegar el único requisito visible de una rival a un Portal central aunque no le quede ningún Portal propio con el que beneficiarse', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [] }, // sin Portales propios: aísla el mecanismo, sin posible beneficio propio
      { idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] },
    ],
    neutrales: [null],
  };
  const necesariosUnicosDeRivales = calcularNecesariosUnicosDeRivales(vista, need);
  // 'Z' ya está cumplido (visible en la mesa, en el propio Portal vulnerable de la rival) —
  // simplificación deliberada para aislar el mecanismo: aquí no hay ganancia propia posible,
  // solo la denegación pura.
  const contexto = { need, cumplidos: ['Z'], valorGemaNivel: 4, necesariosUnicosDeRivales };
  const decision = decidirEstrategaDificil(vista, need, { probabilidadPorNombre: {} }, contexto);
  assert.deepEqual(decision, { portalKeyA: '1:0', portalKeyB: 'n:0', ev: 2 });
});

console.log('Uso estratégico de habilidades activas — 4.3 Cronista (bot.js / bot-probabilidad.js) — Bloque 4');

test('Cronista (Normal): denegación gratuita — se lleva a la mano el único requisito visible de una rival, aunque esté visible (no oculto)', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] }],
    neutrales: [],
  };
  assert.equal(decidirCronistaAdversarialNormal(vista, need), '1:0');
});

test('Cronista (Normal): no activa si ningún requisito está visible en exclusiva en un Portal ajeno', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'W' }] }], neutrales: [] };
  assert.equal(decidirCronistaAdversarialNormal(vista, need), null);
});

test('Cronista (Difícil): retirar un personaje VISIBLE (no solo oculto) que hoy solo tiene una rival aporta valor adversarial positivo', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] }], neutrales: [] };
  const necesariosUnicosDeRivales = calcularNecesariosUnicosDeRivales(vista, need);
  const destKeyFaseA = 'a:1:0';
  const contexto = { need, cumplidos: ['Z'], valorGemaNivel: 4, necesariosUnicosDeRivales };
  const ev = valorEsperadoDeAccion(
    { personaje: null, esPropio: false, esCentral: false, destKey: destKeyFaseA, cubreNecesarioUnicoRival: true, completaInvocacionSiSeJuega: false },
    { probabilidadPorNombre: {} },
    contexto
  ) * 0.5;
  assert.ok(ev > 0);
});

console.log('Uso estratégico de habilidades activas — 4.4 Aprendiz (bot.js) — Bloque 4');

test('Aprendiz (Normal): se intercambia con la rival cuya carta pública conocida es un requisito útil, si la propia no lo es', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    propiaCartaConocida: { name: 'W' },
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [], cartaOcultaPublica: 'Y' },
    ],
    neutrales: [],
  };
  assert.deepEqual(decidirAprendizNormal(vista, need), { idx1: 0, idx2: 1 });
});

test('Aprendiz (Normal): no se intercambia si su propia carta conocida ya es útil', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    propiaCartaConocida: { name: 'X' },
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [], cartaOcultaPublica: 'Y' },
    ],
    neutrales: [],
  };
  assert.equal(decidirAprendizNormal(vista, need), null);
});

test('Aprendiz (Difícil, incluyéndose): prefiere a la rival cuya carta pública aporta más valor neto que la propia carta cedida', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    propiaCartaConocida: { name: 'W' },
    jugadoras: [
      { idx: 0, esUnoMismo: true, cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, cartaOcultaPublica: 'Y' },
      { idx: 2, esUnoMismo: false, cartaOcultaPublica: null },
    ],
  };
  assert.deepEqual(decidirAprendizPropioDificil(vista, need, [], 4), { idx1: 0, idx2: 1, ev: 2 });
});

test('Aprendiz (Difícil, adversarial sin el bot): intercambia las manos de las DOS rivales para desbaratar a la que va mejor posicionada', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, gemasPorNivel: {} },
      { idx: 1, esUnoMismo: false, gemasPorNivel: { C: 3 }, cartaOcultaPublica: 'Z' },
      { idx: 2, esUnoMismo: false, gemasPorNivel: { C: 1 }, cartaOcultaPublica: 'Q' },
    ],
  };
  assert.deepEqual(decidirAprendizAjenoAjenoDificil(vista, need, [], 4), { idx1: 1, idx2: 2, ev: 2 });
});

test('Aprendiz (Difícil, adversarial): no activa con una sola rival (no hay "otra" con la que intercambiar sin el bot)', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 0, esUnoMismo: true }, { idx: 1, esUnoMismo: false, gemasPorNivel: { C: 3 }, cartaOcultaPublica: 'Z' }] };
  assert.equal(decidirAprendizAjenoAjenoDificil(vista, need, [], 4), null);
});

console.log('Uso estratégico de habilidades activas — 4.5 Ocultista (bot.js / bot-probabilidad.js) — Bloque 4');

test('Ocultista (Normal): denegación gratuita — esconde el único requisito visible de una rival, aunque no esté oculto', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] }], neutrales: [] };
  assert.equal(decidirOcultistaAdversarialNormal(vista, need), '1:0');
});

test('Ocultista (Normal): no activa si ningún requisito está visible en exclusiva en un Portal ajeno', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'W' }] }], neutrales: [] };
  assert.equal(decidirOcultistaAdversarialNormal(vista, need), null);
});

test('Ocultista (Difícil): esconder un requisito VISIBLE de una rival aporta valor adversarial pleno, sin el descuento de Cronista', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { jugadoras: [{ idx: 1, esUnoMismo: false, portales: [{ name: 'Z' }] }], neutrales: [] };
  const necesariosUnicosDeRivales = calcularNecesariosUnicosDeRivales(vista, need);
  const destKeyFaseA = 'a:1:0';
  const contexto = { need, cumplidos: ['Z'], valorGemaNivel: 4, necesariosUnicosDeRivales };
  const evOcultista = valorEsperadoDeAccion(
    { personaje: null, esPropio: false, esCentral: false, destKey: destKeyFaseA, cubreNecesarioUnicoRival: true, completaInvocacionSiSeJuega: false },
    { probabilidadPorNombre: {} },
    contexto
  );
  assert.equal(evOcultista, 4 * 0.5); // valorGemaNivel * PESO_ADVERSARIAL, sin el *0.5 adicional de Cronista
});

console.log('Uso estratégico de habilidades activas — 4.6 Metamorfo (bot.js) — Bloque 4');

test('Metamorfo (Normal): se transforma en el primer requisito activo aún no cumplido, si tiene con qué pagar', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { gemasUnitariasPropias: 3, jugadoras: [{ idx: 0, esUnoMismo: true, portales: [] }], neutrales: [] };
  assert.equal(decidirMetamorfoNormal(vista, need), 'X');
});

test('Metamorfo (Normal): no activa sin ninguna Gema con la que pagar la transformación', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { gemasUnitariasPropias: 0, jugadoras: [{ idx: 0, esUnoMismo: true, portales: [] }], neutrales: [] };
  assert.equal(decidirMetamorfoNormal(vista, need), null);
});

test('Metamorfo (Difícil): prefiere el beneficio propio (crédito completo) sobre la denegación cuando ambos están disponibles', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = { gemasUnitariasPropias: 1 };
  const contexto = { need, cumplidos: [], valorGemaNivel: 4, necesariosUnicosDeRivales: {} };
  const decision = decidirMetamorfoDificil(vista, need, true, { probabilidadPorNombre: {} }, contexto);
  assert.deepEqual(decision, { nombreDeseado: 'X', ev: 3 }); // 4*1 (beneficio propio) - 1 (coste de la Gema)
});

test('Metamorfo (Difícil): transformarse en el requisito que una rival tiene en exclusiva sigue mereciendo la pena tras pagar la Gema, aunque no haya beneficio propio', () => {
  const need = ['Z'];
  const vista = { gemasUnitariasPropias: 1 };
  const contexto = { need, cumplidos: ['Z'], valorGemaNivel: 4, necesariosUnicosDeRivales: { Z: 'a:1:0' } };
  const decision = decidirMetamorfoDificil(vista, need, true, { probabilidadPorNombre: {} }, contexto);
  assert.deepEqual(decision, { nombreDeseado: 'Z', ev: 1 }); // 4*0.5 (denegación) - 1 (coste de la Gema)
});

test('Metamorfo (Difícil): no activa sin ninguna Gema con la que pagar la transformación', () => {
  const vista = { gemasUnitariasPropias: 0 };
  const contexto = { need: ['X'], cumplidos: [], valorGemaNivel: 4, necesariosUnicosDeRivales: {} };
  assert.equal(decidirMetamorfoDificil(vista, ['X'], true, { probabilidadPorNombre: {} }, contexto), null);
});

console.log('Uso estratégico de habilidades activas — 4.7 Maestro (bot.js) — Bloque 4');

test('Maestro (Normal): baja la carta pública conocida de la primera rival cuya carta sea un requisito activo aún no cumplido', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [], cartaOcultaPublica: 'Y' },
    ],
    neutrales: [],
  };
  assert.equal(decidirMaestroNormal(vista, need), 1);
});

test('Maestro (Normal): no activa si ninguna rival tiene una carta pública que sea un requisito pendiente', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [], cartaOcultaPublica: 'W' },
    ],
    neutrales: [],
  };
  assert.equal(decidirMaestroNormal(vista, need), null);
});

test('completariaLaInvocacionConMaestro: cierto solo si como mucho el Portal de destino queda sin ocupar-y-visible y el resto de need queda cubierto', () => {
  const need = ['X', 'Y', 'Z'];
  const vistaCompleta = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [{ name: 'X' }] },
      { idx: 1, esUnoMismo: false, portales: [null], cartaOcultaPublica: 'Z' },
    ],
    neutrales: [{ name: 'Y' }],
  };
  assert.equal(completariaLaInvocacionConMaestro(vistaCompleta, need, 'Z'), true);

  const vistaConOtroHueco = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [null] }, // otro Portal también sin ocupar-y-visible
      { idx: 1, esUnoMismo: false, portales: [null], cartaOcultaPublica: 'Z' },
    ],
    neutrales: [{ name: 'Y' }],
  };
  assert.equal(completariaLaInvocacionConMaestro(vistaConOtroHueco, need, 'Z'), false);
});

test('Maestro (Difícil): el mecanismo de denegación por duplicado ya existente se aplica sin caso especial cuando la carta objetivo coincide con el único requisito visible de OTRA rival', () => {
  const contexto = { need: ['Z'], cumplidos: ['Z'], valorGemaNivel: 4, necesariosUnicosDeRivales: { Z: 'a:2:0' } };
  const ev = valorEsperadoDeAccion(
    { personaje: 'Z', esPropio: false, esCentral: false, completaInvocacionSiSeJuega: false },
    { probabilidadPorNombre: {} },
    contexto
  );
  assert.equal(ev, 2); // 4 * PESO_ADVERSARIAL(0.5), sin crédito de beneficio propio (Z ya cumplido)
});

console.log('Mensajes del autómata en tercera persona (bot.js) — Bloque 1');

test('listaPortalesConDestino etiqueta cada Portal en tercera persona, nunca en segunda ("tu")', () => {
  const vista = {
    jugadoras: [
      { idx: 0, nombre: 'Arcanobot', esUnoMismo: true, portales: [{ hidden: true }] },
      { idx: 1, nombre: 'Ana', esUnoMismo: false, portales: [{ hidden: true }, null] },
    ],
    neutrales: [{ hidden: true }],
  };
  const lista = listaPortalesConDestino(vista);
  assert.deepEqual(lista.map(p => p.etiqueta), [
    'su propio Portal 1',
    'el Portal 1 de Ana',
    'el Portal 2 de Ana',
    'el Portal central 1',
  ]);
  lista.forEach(p => assert.ok(!/\btu\b/i.test(p.etiqueta), `no debe usar segunda persona: "${p.etiqueta}"`));
});

test('describirObjetivoHabilidad identifica correctamente de quién es cada Portal/mano afectada', () => {
  const vista = {
    jugadoras: [
      { idx: 0, nombre: 'Arcanobot', esUnoMismo: true },
      { idx: 1, nombre: 'Ana', esUnoMismo: false },
    ],
  };
  assert.equal(describirObjetivoHabilidad('Ocultista', ['1:0'], vista), 'cambió la visibilidad del Portal 1 de Ana');
  assert.equal(describirObjetivoHabilidad('Cronista', ['0:0'], vista), 'se llevó a la mano la carta superior de su propio Portal 1');
  assert.equal(describirObjetivoHabilidad('Maestro', ['1'], vista), 'bajó una carta de la mano de Ana a su propio Portal');
});

console.log('Motor probabilístico del autómata "dificil" (bot-probabilidad.js)');

test('estimarProbabilidadesPersonajes: conteo de cartas (composición total - contabilizadas = desconocidas)', () => {
  // Escenario reproducible a mano, modo 'normal' (32 cartas totales):
  // memoria del bot ya vio un Ocultista y un Pícaro (aunque ahora tapados);
  // otra jugadora tiene un Cronista público en la mano; el propio bot
  // conoce su Aprendiz.
  const memoria = { portales: { '0:0': ['Ocultista'], 'n:0': ['Pícaro'] } };
  const vista = {
    propiaCartaConocida: { name: 'Aprendiz' },
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [{ hidden: true }], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [{ hidden: true }], cartaOcultaPublica: 'Cronista' },
    ],
    neutrales: [{ hidden: true }],
  };
  const r = estimarProbabilidadesPersonajes(vista, memoria, 'normal');
  // Composición modo normal: Maestro2 Clarividente2 Ocultista2 Cronomante3
  // Estratega3 Cronista4 Aprendiz4 Centinela4 Pícaro6 Metamorfo2 = 32.
  assert.equal(r.contabilizadas.Ocultista, 1);
  assert.equal(r.contabilizadas['Pícaro'], 1);
  assert.equal(r.contabilizadas.Cronista, 1);
  assert.equal(r.contabilizadas.Aprendiz, 1);
  assert.equal(r.desconocidos.Ocultista, 1); // 2 - 1
  assert.equal(r.desconocidos['Pícaro'], 5); // 6 - 1
  assert.equal(r.desconocidos.Cronista, 3); // 4 - 1
  assert.equal(r.desconocidos.Aprendiz, 3); // 4 - 1
  assert.equal(r.desconocidos.Centinela, 4); // sin contabilizar, intacto
  assert.equal(r.totalHuecosDesconocidos, 32 - 4); // 4 cartas contabilizadas en total
  assert.equal(r.probabilidadPorNombre['Pícaro'], 5 / (32 - 4));
});

test('estimarProbabilidadesPersonajes: nunca necesita ni acepta el estado real, solo la vista saneada + memoria (mismo resultado si el contenido real de un Portal oculto cambia)', () => {
  const memoria = { portales: {} }; // el bot nunca ha visto nada todavía
  const base = {
    propiaCartaConocida: { name: 'Aprendiz' },
    neutrales: [],
  };
  // Un Portal marcado "oculto" (hay carta, pero no se sabe cuál) frente al
  // mismo Portal simplemente vacío: como la memoria no registró nada en
  // ninguno de los dos casos, el resultado debe ser IDÉNTICO — la función
  // no puede estar mirando qué hay "de verdad" bajo la carta oculta, solo
  // lo que este bot ya memorizó.
  const vistaConPortalOculto = { ...base, jugadoras: [{ idx: 0, esUnoMismo: true, portales: [{ hidden: true }], cartaOcultaPublica: null }] };
  const vistaConPortalVacio = { ...base, jugadoras: [{ idx: 0, esUnoMismo: true, portales: [null], cartaOcultaPublica: null }] };
  const r1 = estimarProbabilidadesPersonajes(vistaConPortalOculto, memoria, 'normal');
  const r2 = estimarProbabilidadesPersonajes(vistaConPortalVacio, memoria, 'normal');
  assert.deepEqual(r1, r2);
});

test('actualizarMemoriaBot solo añade una entrada nueva si el nombre visible cambia (no duplica al alternar visibilidad de la misma carta)', () => {
  const memoria = { portales: {} };
  const vistaConOcultista = { jugadoras: [{ idx: 0, esUnoMismo: true, portales: [{ name: 'Ocultista' }], cartaOcultaPublica: null }], neutrales: [] };
  actualizarMemoriaBot(memoria, vistaConOcultista);
  actualizarMemoriaBot(memoria, vistaConOcultista); // se "vuelve a mirar" el mismo estado
  assert.deepEqual(memoria.portales['0:0'], ['Ocultista']);
  assert.equal(personajeMemorizadoEnPortal(memoria, '0:0'), 'Ocultista');

  const vistaConCronista = { jugadoras: [{ idx: 0, esUnoMismo: true, portales: [{ name: 'Cronista' }], cartaOcultaPublica: null }], neutrales: [] };
  actualizarMemoriaBot(memoria, vistaConCronista);
  assert.deepEqual(memoria.portales['0:0'], ['Ocultista', 'Cronista']);
});

test('valorEsperadoDeAccion valora más un Portal propio que uno central o ajeno para un personaje necesario', () => {
  const contexto = { need: ['Aprendiz', 'Pícaro', 'Centinela'], cumplidos: ['Pícaro'], valorGemaNivel: 3 };
  const probabilidades = { probabilidadPorNombre: {} };
  const evPropio = valorEsperadoDeAccion({ personaje: 'Aprendiz', esPropio: true, esCentral: false, completaInvocacionSiSeJuega: false }, probabilidades, contexto);
  const evAjeno = valorEsperadoDeAccion({ personaje: 'Aprendiz', esPropio: false, esCentral: false, completaInvocacionSiSeJuega: false }, probabilidades, contexto);
  const evCentral = valorEsperadoDeAccion({ personaje: 'Aprendiz', esPropio: false, esCentral: true, completaInvocacionSiSeJuega: false }, probabilidades, contexto);
  assert.ok(evPropio > evAjeno);
  assert.ok(evAjeno > evCentral);
  assert.equal(evCentral, 0);
});

test('valorEsperadoDeAccion no otorga valor por un personaje ya cumplido (duplicado) ni por uno fuera de need', () => {
  const contexto = { need: ['Aprendiz', 'Pícaro', 'Centinela'], cumplidos: ['Aprendiz'], valorGemaNivel: 3 };
  const probabilidades = { probabilidadPorNombre: {} };
  const evDuplicado = valorEsperadoDeAccion({ personaje: 'Aprendiz', esPropio: true, esCentral: false, completaInvocacionSiSeJuega: false }, probabilidades, contexto);
  const evFueraDeNeed = valorEsperadoDeAccion({ personaje: 'Metamorfo', esPropio: true, esCentral: false, completaInvocacionSiSeJuega: false }, probabilidades, contexto);
  assert.equal(evDuplicado, 0);
  assert.equal(evFueraDeNeed, 0);
});

test('valorMedioGemaNivel calcula la media real de los 5 valores de Gema del nivel', () => {
  assert.equal(valorMedioGemaNivel('normal', 'C'), (2 + 3 + 3 + 3 + 4) / 5);
});

console.log('Estrategia adversarial en Fase A (bot.js / bot-probabilidad.js) — Bloque 3');

test('calcularNecesariosUnicosDeRivales: solo marca personajes de need visibles UNA vez y en Portal de una RIVAL', () => {
  const vista = {
    jugadoras: [
      { idx: 0, nombre: 'Bot', esUnoMismo: true, portales: [{ name: 'X' }] }, // propio: no cuenta como "vulnerable"
      { idx: 1, nombre: 'Ana', esUnoMismo: false, portales: [{ name: 'Y' }, { name: 'Y' }] }, // duplicado: ya no es único
      { idx: 2, nombre: 'Bea', esUnoMismo: false, portales: [{ name: 'Z' }] }, // única visible de una rival: vulnerable
    ],
  };
  const r = calcularNecesariosUnicosDeRivales(vista, ['X', 'Y', 'Z']);
  assert.deepEqual(r, { Z: 'a:2:0' });
});

test('Normal: prefiere denegar por duplicado un requisito que ya tiene una rival y el bot no necesita para sí', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    propiaCartaConocida: { name: 'X' },
    jugadoras: [
      { idx: 0, nombre: 'Bot', esUnoMismo: true, portales: [null] },
      { idx: 1, nombre: 'Ana', esUnoMismo: false, portales: [{ name: 'X' }, null] },
    ],
    neutrales: [null],
  };
  const decision = decidirJugadaFaseA(vista, need);
  assert.equal(decision.usaConocida, true);
  assert.equal(decision.destKey, 'p:0'); // gratis: su propio Portal, sin coste real
});

test('Normal: ya no tapa el único requisito visible de una rival (bloquearía la invocación, 1.38.5)', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    propiaCartaConocida: { name: 'W' }, // no es requisito: no aplica la denegación por duplicado
    jugadoras: [
      { idx: 0, nombre: 'Bot', esUnoMismo: true, portales: [null] },
      { idx: 1, nombre: 'Ana', esUnoMismo: false, portales: [{ name: 'Y' }] },
    ],
    neutrales: [null],
  };
  const decision = decidirJugadaFaseA(vista, need);
  assert.notEqual(decision.destKey, 'a:1:0'); // no tapa la Y de Ana: juega en un Portal vacío
});

test('valorEsperadoDeAccion (Bloque 3): el término adversarial permite preferir denegar/tapar a una rival aunque el beneficio propio directo sea nulo', () => {
  const contexto = { need: ['X', 'Y', 'Z'], cumplidos: ['Y'], valorGemaNivel: 4, necesariosUnicosDeRivales: { Z: 'a:1:0' } };
  const probabilidades = { probabilidadPorNombre: {} };
  const evPropioSinValor = valorEsperadoDeAccion(
    { personaje: 'Y', esPropio: true, esCentral: false, destKey: 'p:1', completaInvocacionSiSeJuega: false },
    probabilidades, contexto
  );
  const evTaparRival = valorEsperadoDeAccion(
    { personaje: 'Y', esPropio: false, esCentral: false, destKey: 'a:1:0', cubreNecesarioUnicoRival: true, completaInvocacionSiSeJuega: false },
    probabilidades, contexto
  );
  assert.equal(evPropioSinValor, 0, 'Y ya está cumplido: jugarla de nuevo en un Portal propio no aporta nada');
  assert.ok(evTaparRival > evPropioSinValor, 'tapar el único Z visible de la rival aporta valor aunque Y no ayude ya a nadie');
});

console.log('Bonus pasivos de Pícaro y Maestro al completar una invocación (utils.js)');

const visible = name => ({ name, vis: { public: true } });
const unitarias = p => p.gems.filter(g => g.nivel === 'unitaria').length;

test('Maestro no cobra su bonus si hay un Pícaro visible en el Portal de una jugadora', () => {
  const conMaestro = { name: 'Ana', portals: [[visible('Maestro')]], gems: [] };
  const conPicaro = { name: 'Bea', portals: [[visible('Pícaro')]], gems: [] };
  aplicarBonusPasivosInvocacion([conMaestro, conPicaro], [], ['Aprendiz', 'Maestro', 'Estratega']);
  assert.equal(unitarias(conMaestro), 0, 'el Pícaro estaba visible al completarse la invocación');
  assert.equal(unitarias(conPicaro), 1, 'el Pícaro sí cobra su Gema');
  assert.equal(conPicaro.portals[0][0].vis.public, false, 'y después se voltea');
});

test('Maestro cobra 3 Gemas de valor 1 si es requisito y no hay ningún Pícaro visible', () => {
  const conMaestro = { name: 'Ana', portals: [[visible('Maestro')]], gems: [] };
  const otra = { name: 'Bea', portals: [[visible('Cronista')]], gems: [] };
  aplicarBonusPasivosInvocacion([conMaestro, otra], [], ['Aprendiz', 'Maestro', 'Estratega']);
  assert.equal(unitarias(conMaestro), 3);
});

test('Maestro no cobra si un Pícaro visible está en un Portal central; ese Pícaro ni cobra ni se voltea', () => {
  const conMaestro = { name: 'Ana', portals: [[visible('Maestro')]], gems: [] };
  const neutrals = [[visible('Pícaro')]];
  aplicarBonusPasivosInvocacion([conMaestro], neutrals, ['Aprendiz', 'Maestro', 'Estratega']);
  assert.equal(unitarias(conMaestro), 0);
  assert.equal(neutrals[0][0].vis.public, true);
});

test('Un Metamorfo transformado en Pícaro no bloquea el bonus del Maestro ni cobra como Pícaro', () => {
  const conMaestro = { name: 'Ana', portals: [[visible('Maestro')]], gems: [] };
  const conMetamorfo = { name: 'Bea', portals: [[{ name: 'Metamorfo', aspecto: 'Pícaro', vis: { public: true } }]], gems: [] };
  aplicarBonusPasivosInvocacion([conMaestro, conMetamorfo], [], ['Aprendiz', 'Maestro', 'Estratega']);
  assert.equal(unitarias(conMaestro), 3);
  assert.equal(unitarias(conMetamorfo), 0);
});

console.log('Centinela que queda a la vista tras Cronista o Cronomante (abilities.js)');

test('Si la cima pasa a ser una Centinela visible, se giran las demás Centinelas visibles', () => {
  const enterrada = visible('Centinela');
  const stack = [enterrada];
  const otra = { name: 'Bea', portals: [[visible('Centinela')]], gems: [] };
  girarOtrasCentinelasSiAparece(stack, [{ name: 'Ana', portals: [stack], gems: [] }, otra], []);
  assert.equal(enterrada.vis.public, true);
  assert.equal(otra.portals[0][0].vis.public, false, 'solo puede haber una Centinela visible en mesa');
});

test('Si la cima no es una Centinela real visible, no se gira nada', () => {
  const otra = { name: 'Bea', portals: [[visible('Centinela')]], gems: [] };
  const conMetamorfo = [{ name: 'Metamorfo', aspecto: 'Centinela', vis: { public: true } }];
  const bocabajo = [{ name: 'Centinela', vis: { public: false } }];
  const players = [{ name: 'Ana', portals: [conMetamorfo, bocabajo], gems: [] }, otra];
  girarOtrasCentinelasSiAparece(conMetamorfo, players, []);
  girarOtrasCentinelasSiAparece(bocabajo, players, []);
  assert.equal(otra.portals[0][0].vis.public, true);
});

console.log('Evaluación estratégica de Fase A (bot-estrategia.js)');

// Vista mínima: bot = jugadora 0. `portales` por jugadora y neutrales con el
// mismo formato que construirEstadoVisibleParaBot() (null | {hidden} | {name}).
function vistaEstrategia(portalesPorJugadora, neutrales, conocida) {
  return {
    botIdx: 0,
    propiaCartaConocida: conocida ? { name: conocida } : null,
    jugadoras: portalesPorJugadora.map((portales, i) => ({
      idx: i, nombre: `J${i}`, esUnoMismo: i === 0, portales, cartaOcultaPublica: null, gemasPorNivel: {},
    })),
    neutrales,
  };
}

test('recompensasSiCierra: Gema solo para requisitos únicos en Portal con dueña; duplicados y centrales no cobran', () => {
  const vista = vistaEstrategia([[{ name: 'X' }], [{ name: 'Y' }], [{ name: 'Y' }]], [{ name: 'Z' }]);
  const g = recompensasSiCierra(tableroDesdeVista(vista), ['X', 'Y', 'Z'], 3, 3);
  assert.deepEqual(g, [3, 0, 0]);
});

test('recompensasSiCierra: Pícaro da 1 a su dueña; Maestro requisito y sin Pícaro da 3 extra', () => {
  const conPicaro = vistaEstrategia([[{ name: 'Maestro' }], [{ name: 'Pícaro' }]], [{ name: 'Z' }]);
  assert.deepEqual(recompensasSiCierra(tableroDesdeVista(conPicaro), ['Maestro', 'Z', 'W'], 9, 2), [9, 1]);
  const sinPicaro = vistaEstrategia([[{ name: 'Maestro' }], [{ name: 'W' }]], [{ name: 'Z' }]);
  assert.deepEqual(recompensasSiCierra(tableroDesdeVista(sinPicaro), ['Maestro', 'Z', 'W'], 9, 2), [12, 9]);
});

test('Fase A Difícil: NO cierra la invocación en un Portal central si solo cobran las rivales', () => {
  // La rival tiene X e Y en exclusiva; la bot tiene Z en la mano y el único
  // hueco es el central. Cerrar le da 0 a la bot y 2 Gemas a la rival.
  const vista = vistaEstrategia([[{ name: 'W' }], [{ name: 'X' }, { name: 'Y' }]], [null], 'Z');
  const memoria = { portales: {} };
  for (let i = 0; i < 20; i++) {
    const d = decidirJugadaFaseADificil(vista, memoria, ['X', 'Y', 'Z'], 'normal', 'C');
    assert.ok(!(d.usaConocida && d.destKey === 'n:0'), `no debe regalar el cierre (eligió ${d.destKey})`);
  }
});

test('Fase A Difícil: SÍ cierra la invocación cuando es quien más cobra', () => {
  const vista = vistaEstrategia([[null, { name: 'X' }], [{ name: 'Y' }]], [{ name: 'W' }], 'Z');
  const d = decidirJugadaFaseADificil(vista, { portales: {} }, ['X', 'Y', 'Z'], 'normal', 'C');
  assert.equal(d.usaConocida, true);
  assert.equal(d.destKey, 'p:0');
});

test('Fase A Difícil: no tapa su propio requisito único sin motivo', () => {
  const vista = vistaEstrategia([[{ name: 'X' }, { name: 'W' }], [{ name: 'V' }]], [{ name: 'U' }], 'T');
  const candidatas = evaluarJugadasFaseA(vista, ['X', 'Y', 'Z'], 3, { Y: 0.5, Q: 0.5 });
  const taparX = candidatas.find(c => c.usaConocida && c.destKey === 'p:0');
  const taparW = candidatas.find(c => c.usaConocida && c.destKey === 'p:1');
  assert.ok(taparX.valor < taparW.valor);
});

test('Fase A Difícil: sin carta oculta en la mano (final de partida) nunca elige jugar la oculta', () => {
  const vista = vistaEstrategia([[null], [{ name: 'X' }]], [{ name: 'W' }], 'Q');
  vista.tieneCartaOcultaPropia = false;
  for (let i = 0; i < 20; i++) {
    assert.equal(decidirJugadaFaseADificil(vista, { portales: {} }, ['X', 'Y', 'Z'], 'normal', 'C').usaConocida, true);
  }
});

test('valorAmenazaSiguiente: negativo si la siguiente jugadora puede cerrar y cobrar más que la bot', () => {
  // Queda un hueco central; si la siguiente (J1) juega Z ahí, cobra X e Y (suyos).
  const vista = vistaEstrategia([[{ name: 'W' }], [{ name: 'X' }, { name: 'Y' }]], [null]);
  // Solo la parte competitiva: con PESOS.invocar (1.38.5) que la
  // invocación salga adelante compensa a la bot aunque cobre otra.
  const previo = PESOS.invocar;
  PESOS.invocar = 0;
  const amenaza = valorAmenazaSiguiente(tableroDesdeVista(vista), ['X', 'Y', 'Z'], 3, 2, 0, 1, { Z: 0.5, Q: 0.5 });
  PESOS.invocar = previo;
  assert.ok(amenaza < 0);
  assert.ok(valorAmenazaSiguiente(tableroDesdeVista(vista), ['X', 'Y', 'Z'], 3, 2, 0, 1, { Z: 0.5, Q: 0.5 }) > 0);
});

console.log('Protección de Centinela en las decisiones de la autómata (bot.js)');

test('Maestro y Aprendiz (Normal) no eligen a una rival protegida por su Centinela', () => {
  const need = ['X', 'Y', 'Z'];
  const vista = {
    botIdx: 0, propiaCartaConocida: { name: 'W' },
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [null], cartaOcultaPublica: null },
      { idx: 1, esUnoMismo: false, portales: [{ name: 'Centinela' }], cartaOcultaPublica: 'X', protegidaPorCentinela: true },
    ],
    neutrales: [],
  };
  assert.equal(decidirMaestroNormal(vista, need), null);
  assert.equal(decidirAprendizNormal(vista, need), null);
  vista.jugadoras[1].protegidaPorCentinela = false;
  assert.equal(decidirMaestroNormal(vista, need), 1);
});

test('Estratega (Normal) no propone intercambiar un Portal de una rival protegida', () => {
  const vista = {
    jugadoras: [
      { idx: 0, esUnoMismo: true, portales: [null] },
      { idx: 1, esUnoMismo: false, portales: [{ name: 'X' }], protegidaPorCentinela: true },
    ],
    neutrales: [],
  };
  assert.equal(decidirEstrategaNormal(vista, ['X', 'Y', 'Z']), null);
});

console.log(`\n${pass} OK, ${fail} fallidos`);
process.exit(fail ? 1 : 0);
