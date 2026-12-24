# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-24 01:48 · Implementar la expansión Entusiasta: opción en la preparación, mazo y efecto pasivo

- Hecho por: Dukas (tarea t9fc568f2ad94)

> La expansión del Entusiasta está implementada, pero **falta la partida a mano en un navegador**: en esta sesión no tenía permiso para abrir uno. No he visto la casilla en pantalla, ni en el móvil. La versión queda en 1.26.0.90, en tres commits y sin push.
>
> **Qué hace**
> - **Activación:** hay una casilla «Expansión Entusiasta» en la preparación, desmarcada por defecto. Vale con cualquier set.
> - **Mazo:** los 2 Entusiastas se barajan con el mazo de robo después de apartar las 2 cartas y repartir las manos.
> - **Efecto:** al completar una invocación, quien tenga un Entusiasta bocarriba en su Portal pierde una Gema de valor 1. Si no tiene ninguna, no pasa nada. El aviso de invocación completada dice quién la pierde.
> - **Autómata:** no tiene estrategia nueva; en difícil solo cuenta las 2 cartas de más.
>
> **Fallo anterior corregido (commit aparte)**
> Con un autómata en difícil, la partida podía quedarse bloqueada al agotarse el mazo, porque elegía una carta oculta que no tenía. Pasaba también sin la expansión.
>
> **Cómo se comprobó**
> - **Tests:** `node tests/run-tests.mjs` da 79 correctos y 0 fallidos; 8 son nuevos.
> - **Partidas simuladas:** usé el código real del juego sobre una página simulada.
>   - Dos humanas, en la misma jugada: sin expansión conservan 3 Gemas de valor 1; con ella, la dueña del Entusiasta baja a 2 y sale el aviso.
>   - 480 partidas solo de autómatas, la mitad con la expansión, con los 3 sets, de 2 a 5 jugadoras y en las dos dificultades: todas terminaron y el número …

**Decisiones**
- ¿Cuándo se barajan los dos Entusiastas? → Después de apartar las 2 cartas de la caja y de repartir las manos iniciales (decidió Claude)
- ¿La Gema se pierde antes o después de repartir las de Pícaro y Maestro? → Después (decidió Claude)
- ¿Qué pasa si una jugadora tiene dos Entusiastas bocarriba en sus dos Portales? → Pierde una Gema de valor 1 por cada uno (decidió Claude)
- ¿Cómo se avisa de la Gema perdida? → Una línea por Gema perdida en el aviso ya existente de invocación completada; si no se pierde nada, no se dice (decidió Claude)
- ¿Icono del Entusiasta? → 🎉 (decidió Claude)
- ¿Se toca el autómata? → Solo el conteo de cartas de la dificultad difícil (2 cartas más) y el bloqueo con el mazo agotado, en un commit aparte (decidió Claude)

<details><summary>Archivos</summary>

```
NOVEDADES.md                           | 11 +++++
 docs/AUDITORIA_REGLAS.md               | 44 ++++++++---------
 docs/MEJORAS_FUTURAS.md                | 28 ++++-------
 docs/reglamento/REGLAMENTO.md          |  7 +--
 index.html                             |  2 +
 js/actions.js                          | 10 +++-
 js/bot-probabilidad.js                 |  4 +-
 js/bot.js                              | 19 +++++---
 js/game.js                             |  9 +++-
 js/index.js                            |  1 +
 js/setup.js                            |  1 +
 js/utils.js                            | 46 ++++++++++++++++--
 tests/run-tests.mjs                    | 88 ++++++++++++++++++++++++++++++++++
 version.json                           |  2 +-
 17 files changed, 266 insertions(+), 80 deletions(-)
```
</details>
