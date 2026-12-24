# Diario del proyecto

## 2026-12-24 01:40 · Estado del proyecto al abrir el diario
- Hecho por: hilo de Claude (tarea de Dukas, documentación)
> Versión `1.25.0.86`. Funcionan las reglas de "Modo normal" para 2–5 jugadoras con los sets introductorio, normal y floral: Fase A/B, las 7 habilidades activas, Centinela y Clarividente, Gemas sin cambio, marcador final con desempate y autómatas en dos dificultades. Se han puesto al día `CLAUDE.md`, `docs/AUDITORIA_REGLAS.md` y `docs/MEJORAS_FUTURAS.md`; no se ha tocado `js/`. Comprobado buscando cada punto en el código con grep y con `node tests/run-tests.mjs` (71 OK, 0 fallidos); no se ha probado en navegador.

**Decisiones**: bug (b) de Clarividente (se pierde la visibilidad de ambas cartas al robar) → cerrado por no reproducible (Julio).

**Pendiente**: Entusiasta, modos Introductorio, Avanzado y Experto, variante 2 contra 2, ficha superpuesta del Metamorfo, pantalla de resultados y abandonar o reiniciar la partida. La sección 7 de la auditoría (autómata frente a las habilidades) no se ha vuelto a auditar desde que el autómata usa las 7.
