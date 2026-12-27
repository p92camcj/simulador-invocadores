# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-27 01:54 · Evitar que el autómata tape su propia carta con habilidad visible

- Hecho por: Dukas (tarea tbb5f39c9c44c)

> Las autómatas ya no tapan al azar un personaje propio que muestra una habilidad activable. Está en el commit `d1b49a9`, versión 1.25.1.88, sin push. **Ojo:** esta rama parte de una base antigua, así que el arreglo no llega tal cual a la versión publicada (ver «Pendiente»).
>
> **Qué cambió**
> - **Difícil:** `valorEsperadoDeAccion()` resta un 5 % del valor medio de Gema del nivel si la jugada tapa una habilidad propia visible. Decide los empates; colocar un requisito que falta o cerrar la invocación sigue pesando más.
> - **Normal:** entre Portales equivalentes elige el que no tapa la habilidad. Si su único Portal propio la muestra, juega fuera, salvo que la carta sea un requisito que falta en la mesa.
> - **Bloqueo corregido:** con el mazo agotado, la autómata difícil podía elegir una carta oculta que no tenía y la partida se paraba. He copiado el arreglo del commit `77c8835` (rama `orq/t9fc568f2ad94`), que no estaba en esta base.
>
> **Cómo se comprobó**
> - `node tests/run-tests.mjs`: 79 OK, 0 fallidos. Hay 8 tests nuevos, entre ellos los escenarios de empate en los dos niveles.
> - `node tests/partidas-automatas.mjs 100` (prueba nueva): 3600 partidas solo de autómatas, 0 con errores. Usa el código real sobre un navegador simulado; no lo he probado en uno de verdad.
> - Con una habilidad propia a la vista, la tapan en el 28 % de los turnos; antes, en el 48 %. El dato de antes es aproximado, porque 1992 de esas 3600 partidas fallaban, al menos en parte por ese bloqueo.
>
> **Decisiones**
> - Son…

**Decisiones**
- ¿Cuánto penalizar en 'dificil' tapar la propia habilidad visible? → Un 5 % del valor medio de Gema del nivel (PESO_TAPAR_HABILIDAD_PROPIA = 0.05) (decidió Claude)
- En 'normal', ¿qué hace la autómata si su único Portal propio muestra una habilidad? → Juega en un Portal ajeno o central si la carta no aporta nada; si es un requisito que falta en la mesa, la pone en el suyo (decidió Claude)
- ¿Arreglar aquí el bloqueo de la autómata difícil con el mazo agotado? → Sí, con las mismas líneas del commit 77c8835 (rama orq/t9fc568f2ad94) (decidió Claude)
- ¿Cómo comprobar las partidas solo de autómatas? → Prueba nueva tests/partidas-automatas.mjs, con un DOM mínimo simulado y el código real de la app (decidió Claude)

<details><summary>Archivos</summary>

```
CHANGELOG.md                           |  24 +++++++
 CLAUDE.md                              |   8 ++-
 Documentacion_Simulador_Invocadores.md |   4 +-
 NOVEDADES.md                           |   8 +++
 docs/MEJORAS_FUTURAS.md                |  13 ++--
 js/bot-probabilidad.js                 |  15 +++-
 js/bot.js                              |  44 ++++++++++--
 tests/partidas-automatas.mjs           | 127 +++++++++++++++++++++++++++++++++
 tests/run-tests.mjs                    |  61 +++++++++++++++-
 version.json                           |   2 +-
 10 files changed, 286 insertions(+), 20 deletions(-)
```
</details>
