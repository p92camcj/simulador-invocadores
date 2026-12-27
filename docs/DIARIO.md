# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-27 01:50 · Hacer más visible el número de versión y el aviso de actualización

- Hecho por: Dukas (tarea t2201a243b25f)

> El número de versión y el aviso de actualización ya se ven mucho mejor en el móvil. Está en el commit `b596d1c` (versión 1.25.1.88), sin push. **Qué cambió** - **Número de versión:** blanco sobre morado, 13px en negrita, con «v» delante y más fácil de tocar. He dejado un hueco al final de la página para que no tape el tablero al bajar del todo. - **Aviso de actualización:** ya no flota arriba a la derecha. Ahora es una franja amarilla al principio de la página, con texto y botón más grandes, que empuja el contenido en lugar de taparlo. - **Archivos:** los estilos han pasado de `js/version-che…

**Decisiones**
- ¿Dónde debe aparecer el aviso de nueva versión? → A. Franja al principio de la página que empuja el contenido (no tapa nada; deja de verse al bajar) (decidió Julio)
- ¿Qué colores para el número de versión y el aviso? → Versión en blanco sobre morado oscuro; aviso amarillo (como antes) con texto casi negro y botón morado (decidió Claude)
- ¿Mostrar la versión con prefijo «v»? → Sí (v1.25.1.88) (decidió Claude)
- ¿Dónde poner los estilos? → En style.css en vez de en línea dentro de version-check.js (decidió Claude)
- ¿Qué parte de la versión sube? → Z (1.25.1.88) (decidió Claude)

<details><summary>Archivos</summary>

```
CHANGELOG.md            | 12 ++++++++++++
 NOVEDADES.md            |  7 +++++++
 docs/MEJORAS_FUTURAS.md |  3 +++
 js/version-check.js     | 45 +++++++++++----------------------------------
 style.css               | 48 ++++++++++++++++++++++++++++++++++++++++++++++++
 version.json            |  2 +-
 6 files changed, 82 insertions(+), 35 deletions(-)
```
</details>
