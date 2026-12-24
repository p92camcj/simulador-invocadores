# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-24 06:18 · Superponer la ficha del personaje imitado sobre el Metamorfo transformado

- Hecho por: Dukas (tarea tbe99914cf705)

> Al transformarse, el Metamorfo ahora muestra su carta y, encima, la del personaje imitado al 60 % de opacidad. Está en el commit `ca0456d` (versión 1.25.1.88), sin push.
>
> **Qué cambia**
> - `cartaImgHtml()` (`js/render.js`) recibe la carta entera y pinta las dos imágenes, tanto en escritorio como en móvil. La lógica de `.name`/`.aspecto` no cambia.
> - Queda marcado como resuelto en `MEJORAS_FUTURAS` y `AUDITORIA_REGLAS`, y actualizados `CHANGELOG`, `NOVEDADES` y `version.json`.
> - También he puesto al día las menciones a este pendiente en `DEUDA_TECNICA`, `CLAUDE.md`, la documentación de módulos y `REGLAMENTO.md`, con su fecha de actualización.
>
> **Comprobación**
>
> `node tests/run-tests.mjs` da 71 OK y 0 fallidos. Además probé la app en Edge headless con un script: coloqué las cartas en los Portales por consola y usé los botones y selectores reales para las habilidades.
>
> | Paso | Imágenes en el Portal |
> |---|---|
> | Transformar en Maestro (escritorio y móvil) | `metamorfo.png` + `maestro.png` (opacidad 0,6), en la misma posición y tamaño |
> | Ponerlo bocabajo con Ocultista | solo el reverso |
> | Destaparlo de nuevo | solo `metamorfo.png` |
> | Transformar en Pícaro | `metamorfo.png` + `picaro.png` |
> | Jugar una carta encima | solo `cronista.png`; no queda ninguna ficha |
>
> No hubo errores de JavaScript, y revisé las capturas de escritorio y móvil.
>
> **Para que lo mires:** las dos ilustraciones tienen una postura muy parecida y los nombres de la cabecera se solapan. Con Maestro se lee bie…

**Decisiones**
- ¿Qué opacidad lleva la ficha del personaje imitado sobre el Metamorfo? → 60 % (decidió Claude)

<details><summary>Archivos</summary>

```
CHANGELOG.md                           | 10 ++++++++++
 CLAUDE.md                              |  7 +++----
 Documentacion_Simulador_Invocadores.md |  2 +-
 NOVEDADES.md                           |  6 ++++++
 docs/AUDITORIA_REGLAS.md               |  2 +-
 docs/DEUDA_TECNICA.md                  |  9 ++++-----
 docs/MEJORAS_FUTURAS.md                |  8 +++++++-
 docs/reglamento/REGLAMENTO.md          |  8 ++++----
 js/render.js                           | 23 +++++++++++++----------
 js/utils.js                            |  9 +++------
 style.css                              | 14 +++++++++++++-
 version.json                           |  2 +-
 12 files changed, 66 insertions(+), 34 deletions(-)
```
</details>
