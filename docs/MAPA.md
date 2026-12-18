# Mapa del proyecto
Qué hay y dónde. Lo ponen al día las tareas que añaden, cambian o quitan algo de esta lista, en el mismo commit.

Una sola app: simulador web (HTML/CSS/JS plano, módulos ES, sin build ni backend) del juego de mesa «Invocadores», instalable como PWA. Todo ocurre en una única página (`index.html`); las «pantallas» son secciones que se muestran u ocultan. El detalle función a función está en `Documentacion_Simulador_Invocadores.md`; la arquitectura, en `CLAUDE.md`.

## Pantallas
- Cabecera (título, subtítulo con enlace al diseñador y barra de botones «Jugar una carta», «Cancelar selección», «Activar habilidad», «Terminar turno», «Ver ayuda», «Reglamento») — acciones del turno y accesos a la ayuda — `index.html` (`.header-bar`), lógica en `js/actions.js`
- Configurar partida (`#setup`) — nº de jugadoras (2-5), nº de autómatas, dificultad de autómatas (solo si hay alguno), set de invocación (introductorio/normal/floral) y, tras «Continuar», nombres (`#nameWrap`/`#nameForm`) e «Iniciar» — `index.html`, `js/setup.js`
- Información del turno (`#info`) — de quién es el turno y estado de la invocación activa (nombre y personajes requeridos) — `index.html`, `js/render.js` (`render()`)
- Portales centrales (`#boardNeutrals`) — fila de Portales neutrales encima del tablero; se oculta con 5 jugadoras (no hay) — `js/render.js` (interna `renderBoardNeutrals`)
- Tablero (`#boardGrid`) — una columna por jugadora con su mano, sus Portales y sus Gemas (círculos de color); clic o arrastrar para jugar carta y clic en Portal como objetivo de habilidad — `js/render.js` (interna `renderBoardGrid`), eventos en `js/actions.js`, estilos en `style.css`
- Panel «Jugar carta» (`#ctrlPlay`) — alternativa con dos desplegables (carta y destino) al clic/arrastre — `index.html`, `js/actions.js`
- Selector genérico (`#picker`) — modal con desplegable + OK/Cancelar que usan las habilidades, la elección de Clarividente y el autómata (lo resuelve por programa) — `index.html`, `js/render.js` (`picker()`, `pickerPortal()`)
- Carta de ayuda (`#helpModal`, botón «Ver ayuda») — muestra anverso y reverso de la carta de ayuda física (imágenes) — `index.html`, `assets/cards/ayuda-*.png`
- Reglamento (botón `#btnReglamento`) — abre el PDF del reglamento en otra pestaña — `index.html` → `docs/reglamento/reglamento-invocadores.pdf`
- Novedades (modal `#novedadesOverlay`, al pulsar el número de versión o el aviso de actualización) — muestra `NOVEDADES.md` en lenguaje de jugadora — `js/version-check.js` (`abrirNovedades()`, interna)
- Número de versión (esquina inferior izquierda, `#version-info`) y aviso «¡Nueva versión disponible!» con botón «Actualizar ahora» — `js/version-check.js`
- Botón de instalar app (`#pwa-install-container`: «Instalar esta app» en Android, instrucciones manuales en iOS) — `js/pwa-install.js`
- Avisos del turno y del autómata (`alert()`/`confirm()` nativos: «Turno de X», «🤖 X está pensando…», resumen del turno del bot, pago con Gema de asterisco o de valor 1) — `js/game.js`, `js/bot.js`, `js/utils.js`
- Final de partida (`confirm()` con recuento de Gemas, ganadora o empate con motivo de desempate, y «¿Quieres jugar otra vez?»; si no, pantalla «Gracias por jugar» que sustituye la página) — `js/game.js` (`finalizarPartida()`); no hay pantalla de resultados dedicada

## Datos
No hay backend, base de datos, `localStorage` ni hojas de cálculo: el estado de la partida vive en memoria y se pierde al recargar.
- Estado global de la partida en `window.*` (`players`, `neutrals`, `deck`, `levelIdx`, `turn`, `played`, `habilidadUsadaEsteTurno`, `invocationSet`, `selectedCardIdx`, `invocacionesCompletadas`, `cronomantePortalInvestigado`, `pickerObjetivoPortal`, `juegoTerminado`) — jugadoras, mazo, Portales, turno e historial de invocaciones — lo inicializan `js/index.js`, `js/setup.js` y `js/game.js` (`initGame`/`resetJuego`); lo modifican `js/actions.js` y `js/abilities.js`; lo leen todos los módulos
- Jugadora (`window.players[i]`) — `{ name, tipo: 'humano'|'auto', dificultad?, hand, portals, gems, hasClariActivo… }` — crea `js/setup.js`; ver modelo en `Documentacion_Simulador_Invocadores.md`
- Carta — `{ name, vis, aspecto? }` (`name` = identidad real, `aspecto` = disfraz del Metamorfo) — crea `js/game.js`/`js/utils.js` (`draw`, `generarVis`)
- Gemas (`player.gems`) — array de `{ valor, nivel, esAsterisco?, revelada? }` — escriben `js/setup.js` (3 iniciales), `js/actions.js` (reparto al completar invocación) y helpers de `js/utils.js` (gasto); leen `render.js`, `bot.js`, `utils.js`
- Memoria de los autómatas (`window.memoriaBots[botIdx]`) — qué personajes ha visto cada bot en cada Portal durante la partida — escribe `js/bot-probabilidad.js` (`actualizarMemoriaBot`) desde `js/bot.js`; se reinicia en `initGame()`/`resetJuego()`
- Constantes de reglas (`LEVELS`, `INVOCATION_SETS`, `INVOCATION_ASTERISCO`, `PERSONAJES_CON_HABILIDAD`, `PERSONAJES_NO_ANIMALES`, `CANTIDADES_MODO_NORMAL`, `CANTIDADES_ANIMALES`, `iconos`, `cardImages`) — sets de invocación, gemas por nivel, composición del mazo e imágenes — `js/utils.js`; las leen todos
- `version.json` — versión actual `X.Y.Z.W` — se edita a mano en cada cambio publicado; lo leen `js/version-check.js` y `service-worker.js` (nombre de la caché)
- `NOVEDADES.md` — novedades para jugadoras — se edita a mano junto a `CHANGELOG.md`; lo lee `js/version-check.js`
- `CHANGELOG.md` — historial técnico de versiones — se edita a mano; no lo lee la app
- `manifest.json` — nombre, iconos y colores de la PWA — lo lee el navegador; iconos `icon-192.png`, `icon-512.png`
- `assets/cards/*.png` — imágenes de las cartas (personajes, Animales, reverso, carta de ayuda) — las leen `js/utils.js` (`cardImages`, `CARTA_OCULTA_IMG`) e `index.html`; `entusiasta.png` existe pero el personaje no está en el mazo
- `docs/reglamento/reglamento-invocadores.pdf` — reglamento maquetado (lo mantiene el autor en Canva) — lo abre el botón «Reglamento»
- `docs/reglamento/REGLAMENTO.md` + `docs/reglamento/img/*.jpg` — reglamento en texto (fuente de verdad de las reglas) y páginas del PDF rasterizadas — documentación, no los lee la app
- Caché del Service Worker (Cache Storage `invocadores-<versión>`) — copia offline de HTML/CSS/JS/JSON e imágenes — escribe y lee `service-worker.js`; su lista de precarga no incluye `js/bot-probabilidad.js`, `NOVEDADES.md` ni el PDF (se cachean solo si se piden con red, por network-first)
- API pública de GitHub (`releases/latest` del repositorio) — última versión publicada — solo lectura, desde `js/version-check.js`

## Servidor y lógica
No hay servidor ni tareas programadas: toda la lógica corre en el navegador.
- `js/index.js` — punto de entrada: crea el estado global, expone `LEVELS`/`INVOCATION_SETS` en `window` y llama a `initSetup()`
- `js/setup.js` — `initSetup()`: pantalla de configuración, nombres (humanas y autómatas), reparto de Portales según nº de jugadoras, 3 Gemas iniciales y arranque con `initGame()`
- `js/game.js` — `initGame()` (mazo según set: 32 cartas normal/floral, 41 introductorio; aparta 2; reparte), `nextTurn()` (cambio de turno, fin por mano vacía, lanza el turno del autómata), `finalizarPartida()` (marcador final), `resetJuego()`
- `js/actions.js` — `initActions()`: jugar carta (Fase A: clic, arrastre o panel, todo por la interna `jugarCartaSeleccionadaEn`), «Activar habilidad» (Fase B, una vez por turno, cobra el coste de Portal central), «Terminar turno» (robo, comprobación de invocación, reparto de Gemas y bonus de Pícaro/Maestro, nuevo Portal neutral); registra `window.selectHandCard`, `tryPlayOnPortal`, `handleCardDragStart`/`handlePortalDragOver`/`handlePortalDrop`, `selectPortalObjetivo`
- `js/abilities.js` — `applyAbility()` (un caso por habilidad activa: Ocultista, Cronista, Cronomante, Estratega, Aprendiz, Metamorfo, Maestro), `ocultarOtrasCentinelas()` (efecto pasivo de Centinela), `candidatosObjetivoMaestro()`/`bajarCartaMaestro()` (lógica pura del Maestro)
- `js/render.js` — `render()` (tablero, Gemas, estado de invocación; gestiona la pérdida de Clarividente y su elección de carta), `picker()`, `pickerPortal()`
- `js/utils.js` — constantes de reglas y ayudantes puros: mazo (`composicionMazoTotal`, `shuffle`, `draw`, `reponerManoSiFalta`), Portales (`listPortals`, `todosLosPortales`, `stackFrom`, `portalesConEstado`, `apilarEnPortal`), Metamorfo (`retirarFichaMetamorfo`, `transformacionesDisponiblesMetamorfo`), protección de Centinela (`jugadoraProtegidaPorCentinela`, `estaProtegidoParaActivar`), Fase B (`opcionesActivarHabilidad`), Gemas (`sumaGemas`, `contarGemasPorNivel`, `tieneGemaAsterisco`, `gastarGemaAsterisco`, `contarGemasUnitarias`, `gastarGemaUnitaria`, `puedePagarActivacionCentral`, `pagarActivacionPortalCentral`, `construirPoolGemas`), marcador (`calcularResultadoFinal`), visibilidad (`generarVis`, `actualizarClarividente`, `tieneClarividenteVisible`), UI (`$`, `escapeHtml`, `mostrarCarta`)
- `js/bot.js` — autómata: `decidirYJugarTurno()` (punto de entrada, dificultad `normal` o `dificil`), `construirEstadoVisibleParaBot()` (vista sin trampas), `nombresDisponiblesParaBots()`, y decisiones por habilidad y fase (`decidirJugadaFaseA*`, `decidir<Habilidad>Normal/Dificil`, etc., la mayoría exportadas solo para tests)
- `js/bot-probabilidad.js` — motor de la dificultad `dificil`: memoria del bot, conteo de cartas (`estimarProbabilidadesPersonajes`), valor esperado (`valorEsperadoDeAccion`, `PESO_ADVERSARIAL`), requisitos únicos de rivales
- `js/version-check.js` — versión en pantalla, aviso de nueva Release de GitHub y modal de Novedades (script clásico, no módulo)
- `js/pwa-install.js` — botón de instalación PWA (script clásico)
- `service-worker.js` — caché offline: network-first para HTML/JS/CSS/JSON, cache-first para imágenes; nombre de caché según `version.json` y purga de cachés antiguas
- `style.css` — estilos de toda la app (tablero, columnas, Gemas de color, modales)
- `tests/run-tests.mjs` — pruebas sin framework (`node tests/run-tests.mjs`) de la lógica pura de `utils.js`, `abilities.js`, `bot.js` y `bot-probabilidad.js`; no cubre `actions.js`, `game.js` ni `render.js`

## Documentación
- `README.md` — qué es, cómo probarlo en local, PWA, aviso de versión, créditos
- `CLAUDE.md` — instrucciones para agentes: arquitectura, desfases con el reglamento, reglas de versionado y de CHANGELOG/NOVEDADES
- `Documentacion_Simulador_Invocadores.md` — catálogo de exportaciones de cada módulo `js/`
- `docs/AUDITORIA_REGLAS.md` — auditoría reglamento vs. código (2026-07-20) con estimaciones por modo/personaje
- `docs/DEUDA_TECNICA.md` — bugs y deuda de código (prioridad sobre alcance nuevo)
- `docs/MEJORAS_FUTURAS.md` — alcance nuevo pendiente (modos, Entusiasta, 2vs2, multijugador en red, mejoras de UX)
- No existen todavía `docs/DIARIO.md` ni `docs/HISTORIA.md`

## Cosas que se parecen
- `picker()` y `pickerPortal()` (`js/render.js`): mismo modal; `pickerPortal` además deja pulsar el Portal en el tablero. No son duplicados
- Tres formas de jugar carta (clic, arrastrar y panel `#ctrlPlay`): comparten `window.selectedCardIdx` y la interna `jugarCartaSeleccionadaEn`; no duplican validación
- `listPortals`, `portalesConEstado`, `todosLosPortales` (`js/utils.js`) y `listaPortalesConDestino` (`js/bot.js`): todas recorren Portales; las dos primeras dan opciones para desplegables (la segunda con bloqueados), la tercera da pilas para recorrer en lógica, la del bot da destinos con etiqueta en tercera persona sobre la vista saneada
- `jugadoraProtegidaPorCentinela`, `estaProtegidoParaActivar` (`js/utils.js`) y la interna `jugadorProtegidoComoObjetivo` (`js/abilities.js`): misma protección de Centinela aplicada a una jugadora, a un Portal como objetivo, y a una jugadora como objetivo de Aprendiz/Maestro
- `mostrarCarta()` (`js/utils.js`, texto con emoji) y la interna `cartaImgHtml()` (`js/render.js`, imagen): misma carta en desplegables vs. tablero; ambas usan la apariencia (`aspecto || name`)
- `contarGemasPorNivel()` (`js/utils.js`) y la interna `gemDotsHtml()` (`js/render.js`): ambas agrupan Gemas por nivel; la primera la usa el bot, la segunda pinta los círculos y suma valores reales
- `actualizarClarividente()` y `tieneClarividenteVisible()` (`js/utils.js`): la segunda calcula al momento; la primera guarda el resultado en `hasClariActivo` de cada jugadora
- Heurística del autómata para elegir carta tras perder Clarividente: vive en `js/render.js` (`resolverEleccionClarividente`), no en `js/bot.js` como el resto de decisiones del bot
- `completariaLaInvocacion` (interna) y `completariaLaInvocacionConMaestro` (`js/bot.js`): la segunda es una variante para el Maestro, cuyo Portal de destino no se conoce de antemano
- `decidirOcultistaAdversarialNormal` y `decidirCronistaAdversarialNormal` (`js/bot.js`): comparten el criterio de objetivo (interna `primerRequisitoUnicoDeRivalComoClaveHabilidad`); solo cambia el efecto
- Dificultad `normal` y `dificil` del autómata: mismas acciones legales y mismo punto de entrada; cambia el criterio (reglas simples vs. valor esperado en `js/bot-probabilidad.js`)
- Carta de ayuda («Ver ayuda») y Reglamento (botón): la primera es el resumen de la carta física en imagen; el segundo, el PDF completo
- `CHANGELOG.md` y `NOVEDADES.md`: mismos cambios por versión; el primero técnico, el segundo para jugadoras (es el que muestra la app). Deben ir sincronizados
- `docs/reglamento/REGLAMENTO.md`, el PDF y `docs/reglamento/img/`: mismo reglamento; el Markdown es la fuente de verdad editable, el PDF es el que ve la jugadora, las imágenes son páginas del PDF
- `README.md`, `CLAUDE.md` y `Documentacion_Simulador_Invocadores.md`: los tres describen la estructura de `js/`; README da la visión general, CLAUDE.md la arquitectura y advertencias, la Documentación el detalle por función
- `docs/DEUDA_TECNICA.md`, `docs/MEJORAS_FUTURAS.md` y `docs/AUDITORIA_REGLAS.md`: bugs de código vs. alcance nuevo vs. foto fija de desfases con el reglamento; pueden solaparse en los desfases de reglas
- No está claro / contradicción: `CLAUDE.md` dice que no hay desempate ni marcador final, pero el código sí lo tiene (`calcularResultadoFinal()` en `js/utils.js`, mostrado por `finalizarPartida()`, commit «Añade marcador final con desempate completo del reglamento (Bloque 2)»); lo que falta es una pantalla de resultados propia
