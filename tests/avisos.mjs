// tests/avisos.mjs
//
// Avisos propios (js/avisos.js) y pago del Portal central sin diálogos
// nativos (DEUDA_TECNICA.md, ítems 10 y 16). Sin DOM.
// Ejecutar con `node tests/avisos.mjs`.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { avisar, conCanalAvisos } from '../js/avisos.js';
import { crearEstadoPartida } from '../js/motor/estado.js';
import { completarActivacion } from '../js/motor/acciones.js';
import { pagarActivacionPortalCentral } from '../js/utils.js';

let ok = 0;
function test(nombre, fn) {
  fn();
  ok++;
  console.log(`  ✓ ${nombre}`);
}

const raiz = new URL('../', import.meta.url);
function archivosJs(dir) {
  return fs.readdirSync(new URL(dir, raiz), { withFileTypes: true }).flatMap(e => (
    e.isDirectory() ? archivosJs(`${dir}${e.name}/`) : e.name.endsWith('.js') ? [`${dir}${e.name}`] : []
  ));
}

// `deferredPrompt.prompt()` (instalar la PWA) es un método, no el diálogo.
const NATIVO = /(?:(?<![\w$.])|\b(?:window|globalThis|self)\.)(?:alert|confirm|prompt)\s*(?:\(|=(?!=))/;

test('ningún archivo de la app usa alert(), confirm() ni prompt()', () => {
  assert.match('  alert(x)', NATIVO);
  assert.match('window.confirm(x)', NATIVO);
  assert.match('window.alert = f', NATIVO);
  assert.doesNotMatch('deferredPrompt.prompt()', NATIVO);
  const usos = [...archivosJs('js/'), 'index.html'].flatMap(f => (
    fs.readFileSync(new URL(f, raiz), 'utf8').split(/\r?\n/)
      .map((linea, i) => ({ linea: linea.trim(), donde: `${f}:${i + 1}` }))
      .filter(({ linea }) => !/^(\/\/|\/?\*)/.test(linea) && NATIVO.test(linea.replace(/\s\/\/.*$/, '')))
      .map(({ donde }) => donde)
  ));
  assert.deepEqual(usos, []);
});

test('conCanalAvisos desvía los avisos, admite anidado y restaura el canal aunque falle', () => {
  const a = [], b = [];
  conCanalAvisos(t => a.push(t), () => {
    avisar('uno');
    assert.throws(() => conCanalAvisos(t => b.push(t), () => { avisar('dos'); throw new Error('x'); }));
    avisar('tres');
  });
  assert.deepEqual(a, ['uno', 'tres']);
  assert.deepEqual(b, ['dos']);
});

const unidad = () => ({ valor: 1, nivel: 'unitaria' });
const asterisco = () => ({ valor: 2, nivel: 'C', esAsterisco: true });
function partida(gems) {
  const p = crearEstadoPartida('normal');
  p.players = [{ name: 'Ana', tipo: 'humano', hand: [], portals: [[]], gems }];
  p.neutrals = [[{ name: 'Ocultista', vis: { public: true } }]];
  p.played = true;
  return p;
}
const activar = (p, usarAsterisco) => completarActivacion(p, { origen: 'central:0', personaje: 'Ocultista', usarAsterisco }).map(e => e.tipo);

test('con las dos formas de pago se cobra la elegida, y solo esa', () => {
  const conAsterisco = partida([unidad(), asterisco()]);
  assert.deepEqual(activar(conAsterisco, true), ['habilidadAplicada']);
  assert.deepEqual(conAsterisco.players[0].gems, [unidad(), { ...asterisco(), revelada: true }]);
  const conUnidad = partida([unidad(), asterisco()]);
  assert.deepEqual(activar(conUnidad, false), ['habilidadAplicada']);
  assert.deepEqual(conUnidad.players[0].gems, [asterisco()]);
});

test('sin decir cómo se paga, se cobra la Gema de valor 1 (nunca gratis)', () => {
  const jugadora = { name: 'Ana', gems: [unidad(), asterisco()] };
  assert.equal(pagarActivacionPortalCentral(jugadora), true);
  assert.deepEqual(jugadora.gems, [asterisco()]);
});

test('si no se puede pagar, el motor lo dice y la habilidad del turno queda gastada', () => {
  const p = partida([{ valor: 5, nivel: 'B' }]);
  assert.deepEqual(activar(p, false), ['habilidadAplicada', 'accionInvalida']);
  assert.equal(p.habilidadUsadaEsteTurno, true);
  assert.equal(p.players[0].gems.length, 1);
});

console.log(`\n${ok} pruebas de avisos correctas`);
