# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-18 04:19 · Crear el mapa del proyecto

- Hecho por: Dukas (tarea t3ec10d253c92)

> He creado `docs/MAPA.md` y está en el commit `b037a1d`. No he tocado ningún otro fichero del proyecto.
>
> **Qué contiene** (83 líneas, una sola app):
> - **Pantallas:** todo pasa en `index.html`, así que cada «pantalla» es una sección o ventana que se muestra u oculta: configuración, tablero, Portales centrales, panel de jugar carta, selector de las habilidades, carta de ayuda, reglamento, novedades, número de versión y aviso de versión nueva, botón de instalar y final de partida.
> - **Datos:** no hay servidor, base de datos ni almacenamiento persistente. Están el estado en memoria y la memoria de los autómatas, más `version.json`, `NOVEDADES.md`, `CHANGELOG.md`, `manifest.json`, las imágenes de cartas, el PDF del reglamento, la caché del Service Worker y la consulta a la API de versiones de GitHub.
> - **Servidor y lógica:** una línea por módulo de `js/`, más `service-worker.js`, `style.css` y `tests/run-tests.mjs`.
> - **Documentación:** sección extra, porque hay varios documentos que se solapan.
> - **Cosas que se parecen:** 17 parejas o grupos, con lo que distingue cada uno. Por ejemplo, las dos variantes del selector de habilidades, las cuatro funciones que recorren Portales, las tres comprobaciones de protección de Centinela, `CHANGELOG.md` frente a `NOVEDADES.md` y los tres documentos de arquitectura. No he encontrado duplicados de verdad.
>
> **Cómo lo comprobé:** lo saqué de `git ls-files`, de `index.html`, de las funciones exportadas de `js/` (buscadas con grep), de `version-che…

**Decisiones**
- ¿Añadir al mapa una sección «Documentación» además de las cuatro pedidas? → Sí, una sección corta con los .md del proyecto (decidió Claude)
- ¿Cómo tratar como «Pantallas» una app de una sola página sin pestañas? → Una línea por sección/modal visible (configuración, tablero, paneles, modales, avisos alert/confirm) (decidió Claude)
- ¿Señalar la contradicción entre CLAUDE.md (sin marcador final) y el código (con calcularResultadoFinal)? → Sí, en «Cosas que se parecen», sin tocar CLAUDE.md (decidió Claude)

<details><summary>Archivos</summary>

```
docs/MAPA.md | 83 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 83 insertions(+)
```
</details>
