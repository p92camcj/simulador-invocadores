# Diario del proyecto

## 2026-12-24 01:40 · Estado del proyecto al abrir el diario
- Hecho por: hilo de Claude (tarea de Dukas, documentación)
> Versión `1.25.0.86`. Funcionan las reglas de "Modo normal" para 2–5 jugadoras con los sets introductorio, normal y floral: Fase A/B, las 7 habilidades activas, Centinela y Clarividente, Gemas sin cambio, marcador final con desempate y autómatas en dos dificultades. Se han puesto al día `CLAUDE.md`, `docs/AUDITORIA_REGLAS.md` y `docs/MEJORAS_FUTURAS.md`; no se ha tocado `js/`. Comprobado buscando cada punto en el código con grep y con `node tests/run-tests.mjs` (71 OK, 0 fallidos); no se ha probado en navegador.

**Decisiones**: bug (b) de Clarividente (se pierde la visibilidad de ambas cartas al robar) → cerrado por no reproducible (Julio).

**Pendiente**: Entusiasta, modos Introductorio, Avanzado y Experto, variante 2 contra 2, ficha superpuesta del Metamorfo, pantalla de resultados y abandonar o reiniciar la partida. La sección 7 de la auditoría (autómata frente a las habilidades) no se ha vuelto a auditar desde que el autómata usa las 7.

## 2026-12-24 01:40 · Poner al día CLAUDE.md y AUDITORIA, cerrar el bug (b) de Clarividente y crear DIARIO.md

- Hecho por: Dukas (tarea td7916457d8d6)

> He puesto al día `CLAUDE.md` y la auditoría, cerrado el bug (b) de Clarividente y creado `docs/DIARIO.md`, en el commit `b758d13`. No he tocado `js/`, no he subido la versión y no he hecho push.
>
> **Qué cambió**
> - **`CLAUDE.md`:** he rehecho la lista de huecos. El marcador y el desempate constan como hechos. Quedan pendientes:
>   - Entusiasta.
>   - Modos Introductorio, Avanzado y Experto.
>   - Variante 2 contra 2.
>   - Ficha superpuesta del Metamorfo.
>   - Pantalla de resultados.
>   - Botón para abandonar o reiniciar la partida.
> - **Otros desfases que no citaba el encargo:**
>   - El autómata usa las 7 habilidades, no dos o tres.
>   - Sí existe un `case 'Clarividente'`, vacío.
>   - La transformación del Metamorfo ya no es permanente.
>   - El Entusiasta solo pierde una Gema de valor 1.
> - **`AUDITORIA_REGLAS.md`:** cabecera nueva y estado actualizado en §5 y §6. La §5 no tiene tabla (la tabla resumen es la §6), así que revisé las dos.
> - **Bug (b):** figura como cerrado por no reproducible en `MEJORAS_FUTURAS.md` y en la auditoría. También actualicé la memoria y su índice.
> - **`docs/DIARIO.md`:** creado con la primera entrada sobre el estado actual.
>
> **Comprobación**
> - Contrasté los huecos de la lista con el código mediante búsquedas y leyendo las funciones afectadas.
> - `node tests/run-tests.mjs`: 71 OK, 0 fallidos. No he probado nada en navegador.
>
> **Pendiente**
> - La §7 de la auditoría (autómata frente a las habilidades) se escribió cuando el autómata usaba menos habilidades. Le he puesto…

**Decisiones**
- La «tabla §5» de AUDITORIA_REGLAS: §5 no tiene tabla (la tabla resumen es §6) → Revisar las dos: el texto de §5 y la tabla de §6 (decidió Claude)
- ¿Borrar o actualizar la memoria del bug (b) de Clarividente? → Actualizarla como cerrada y corregir su línea en el índice (decidió Claude)
- ¿Subir versión y CHANGELOG/NOVEDADES? → No (decidió Claude)
- Desfases hallados fuera de los tres citados (autómata, Metamorfo, Entusiasta) → Corregidos en CLAUDE.md, AUDITORIA y MEJORAS_FUTURAS; §7 de la auditoría solo lleva un aviso, sin reauditar (decidió Claude)

<details><summary>Archivos</summary>

```
CLAUDE.md                | 219 ++++++++++++++++++-----------------------------
 docs/AUDITORIA_REGLAS.md |  69 ++++++++-------
 docs/DIARIO.md           |   9 ++
 docs/MEJORAS_FUTURAS.md  |  52 +++++------
 4 files changed, 154 insertions(+), 195 deletions(-)
```
</details>
