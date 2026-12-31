# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Simulador Invocadores** is a client-side web app (plain HTML/CSS/JS, ES
modules, no framework, no build step, no package manager) that simulates a
physical playtest of "Invocadores", a board game designed by Adrián Jiménez
Valle (@elmeepleazul). It runs entirely in the browser, is installable as a
PWA (`manifest.json` + `service-worker.js`), and is meant to be played
around a table with each participant looking at the same shared screen
(there is no networking yet — see "Future direction" below).

## ⚠️ Read this before touching game logic

**The code and the rulebook are not currently in sync.** `docs/reglamento/REGLAMENTO.md`
is the source of truth for how the game is actually meant to be played today;
`js/*.js` implements an older, simplified prototype of the rules. Known gaps
as of the last audit (2026-07-19), updated after implementing turn-sequence
Fase B and the real Gem economy (also 2026-07-19 — see `CHANGELOG.md` for
the version that shipped this):

- **Game modes (1.34.0, 2026-11-07, rules confirmed by Julio — see
  project memory/REGLAMENTO.md):** `MODOS_JUEGO` in `utils.js` —
  `introductorio` (29 cards, only the introductorio set, none set aside),
  `normal` (32 cards, normal/floral sets, 2 set aside), `avanzado` (41 cards
  with Animales, any set, 2 set aside, Madain optional), `experto` (41
  cards, any set, nothing set aside, Madain always, central autómata). The
  game config lives in `estado.partida` (`modo`, `entusiasta`, `madain`,
  `automataCentral`); `modoDe()` derives the mode from `invocationSet` for
  old saved games (`modo: null`). `prepararMazo(cfg)` is the single deck
  builder (web + arena): composition (`composicionMazoTotal(cfg)`, which
  still accepts a plain set string), Entusiastas shuffled in **before**
  setting cards aside. Levels: `nivelesPartida(cfg)` = C, B, A (+ `'*'` =
  Madain, `INVOCATION_ASTERISCO`); always get the active invocation with
  `invocacionDePartida(cfg)` / `datosInvocacion(cfg, nivel)`, never
  `INVOCATION_SETS[set][LEVELS[i]]`. Bots receive `configPartida(partida)`
  as their `contexto`. Entusiasta: `aplicarEntusiastas()`, resolved last in
  `resolverInvocacion()`, nothing on central Portals, not a Metamorfo
  option. Central autómata (Experto): collects unique required characters
  on central Portals plus Pícaro/Maestro bonuses
  (`aplicarBonusPasivosInvocacion(..., automata)`); end-game swap and
  ranking in `resultadoFinalExperto()` (pure), asked in `finalizarPartida()`.
  Tests: `tests/modos.mjs`. **2v2 team variant (1.43.0):** 4 players, any
  mode but Experto (`admiteEquipos()`); `player.equipo` (0/1, index into
  `EQUIPOS`), teammates always in alternate seats (`sentarPareja()` in
  `setup.js`), scoring through the `equipos` argument of
  `calcularResultadoFinal()`. Still missing: bots ignore their teammate; the
  'dificil' heuristic ignores the Entusiasta and the central autómata
  ('experta' sees them through the real engine).
- Final scoreboard and tiebreak: done (`calcularResultadoFinal()` in
  `utils.js`, shown by `mostrarFinMesa()`).
- **Fixed 2026-07-21**: `case 'Ocultista'` in `abilities.js` used to be able
  to reveal a Centinela that the auto-hide (`ocultarOtrasCentinelas`, Fase
  A) had turned face-down, without re-triggering that auto-hide —
  reachable sequence ending with two simultaneously-visible Centinelas.
  Now fixed: after toggling visibility, if the revealed card's real
  identity (`.name`, not appearance — see the Metamorfo note below) is
  `'Centinela'`, it calls `ocultarOtrasCentinelas()` too. Full repro and
  resolution note in `docs/AUDITORIA_REGLAS.md` §3.1 and
  `docs/DEUDA_TECNICA.md` (moved to "Resueltos").
- **Fixed 2026-07-21**: Maestro's rulebook **active** ability (`case
  'Maestro'` in `abilities.js`, now in `PERSONAJES_CON_HABILIDAD`) is
  implemented — move a card another player can see (their hidden-to-self
  card, `vis.others === true`) straight to **that same player's own
  Portal** (not the Maestro's), then that player draws a replacement via
  `reponerManoSiFalta()` (`utils.js`, factored out of the identical
  end-of-turn draw logic in `actions.js`). Note the rulebook itself had an
  internal contradiction here — its main paragraph said "to that same
  selected player's Portal" but its own change-note said "to his own
  Portal" (the Maestro's); confirmed with the project owner and fixed in
  `docs/reglamento/REGLAMENTO.md` that the main paragraph was correct.
  Respects Centinela protection via the same `jugadorProtegidoComoObjetivo()`
  helper Aprendiz already used (renamed from
  `jugadorProtegidoContraAprendiz` since it's no longer Aprendiz-specific).
  The pure logic (`candidatosObjetivoMaestro()`, `bajarCartaMaestro()`,
  both exported from `abilities.js`) is deliberately separated from the
  `picker()` orchestration so it's testable in `tests/run-tests.mjs`
  without a DOM. The passive three-Gem bonus (unaffected by this change)
  already existed with its condition bug fixed (see CHANGELOG).
- Metamorfo in `abilities.js` now matches the current rulebook: the old
  restriction ("only the character that completes the invocation") is gone
  — the picker offers all of `PERSONAJES_NO_ANIMALES` (`utils.js`) minus
  Metamorfo itself, any time on the player's turn, independent of `need` or
  what's still in the deck. **Updated 2026-11-05:** the transformation
  (`.aspecto`, the physical token) lasts only while the Metamorfo stays
  visible on top of its Portal — covering it (`apilarEnPortal()` in
  `utils.js`), flipping it face down (Ocultista) or taking it to a hand
  (Cronista) returns the token to the reserve, so it comes back as a plain
  Metamorfo if uncovered later. Estratega swapping whole Portals keeps it.
  Two Metamorfos can never hold the same token at once
  (`transformacionesDisponiblesMetamorfo()`).
- **Updated 2026-11-05: no change is ever given for Gems.** Central Portals
  and the Metamorfo's transformation are paid only with value-1 Gems (or,
  for central access only, by revealing an asterisk Gem) —
  `gastarGemaUnitaria()` no longer breaks larger Gems into ones. The
  Entusiasta (not implemented yet) also loses only a value-1 Gem.
- **Fixed 2026-07-21 (DEUDA_TECNICA.md item 14)**: the transformation used
  to overwrite `stack.at(-1).name = v` directly, so a transformed Metamorfo
  was treated as the real imitated character everywhere `.name` was
  compared — including Centinela protection, Ocultista's own restriction,
  and passive bonuses, none of which the rulebook's interpretation note
  allows apparence to trigger. Card objects now carry two separate fields:
  `.name` (real identity, never overwritten — stays `'Metamorfo'` forever)
  and `.aspecto` (the imitated character, set by `case 'Metamorfo'`).
  Protection/restriction/passive-bonus checks (`jugadoraProtegidaPorCentinela`,
  `estaProtegidoParaActivar`, `esCentinelaVisible`, `ocultarOtrasCentinelas`,
  Clarividente, Pícaro's bonus, the Maestro bonus rewritten in `actions.js`
  to scan for a real `.name === 'Maestro'` instead of reusing the
  aspecto-based invocation `map`) all read `.name`. Invocation-combo
  fulfillment/Gem distribution (`actions.js`) and everything rendered on
  screen (`mostrarCarta()` in `utils.js`, `cartaImgHtml()` calls in
  `render.js`) read `card.aspecto || card.name` instead — since 1.28 a
  transformed, visible Metamorfo is drawn as the Metamorfo card with a
  token (medallion with the imitated character's face and a "como X"
  ribbon) on top — `metamorfoConFichaHtml()` in `render.js`, the `ficha`
  field of `construirVistaMesa()` in the Mesa 3D view, and the token scene
  in `escenaMetamorfo()` (`espectaculo.js`). The one deliberate exception:
  `opcionesActivarHabilidad()` (`utils.js`) labels the Fase-B ability menu
  with real identity, not appearance — clicking that option always
  triggers Metamorfo's own re-transform ability, never the imitated
  character's, so the label has to say so.

Do not assume any given piece of game logic is correct just because it's
already in the code — check it against `docs/reglamento/REGLAMENTO.md`
first. When you fix or extend a rule, update both the code and, if the
rulebook text itself changes, the rulebook doc in the same commit.

## Architecture

No backend, no database — all state lives in memory in the browser tab.
Since 1.26.2 (phase 1 of the engine/UI split, plan in
`docs/ARQUITECTURA_MOTOR.md`) the game state is one plain, JSON-serializable
object, `estado.partida` in **`js/motor/estado.js`** (`players`, `neutrals`,
`deck`, `levelIdx`, `turn`, `played`, `habilidadUsadaEsteTurno`,
`invocationSet`, `juegoTerminado`, `cronomantePortalInvestigado`,
`invocacionesCompletadas`, `memoriaBots`), with UI-only state
(`selectedCardIdx`, `cronomanteOnComplete`, `pickerObjetivoPortal`,
`avanceTurnoPendiente`) kept apart in `estado.ui` and never serialized.
`window.players`, `window.turn`, etc. still work everywhere: `index.js`
calls `instalarAliasGlobales(window)`, which turns each of them into a
getter/setter alias of that object. New per-game state goes into
`CLAVES_PARTIDA` (or `CLAVES_UI`) there, never as a bare new `window.*`.
`js/motor/` is the future home of the pure rules engine: nothing in it may
touch the DOM or `window`. `window.LEVELS`/`window.INVOCATION_SETS` are
plain constants. Refreshing the page loses the game. This
global-state pattern is deliberate for a small single-file-per-concern app,
but it means **module-local variables of the same name (e.g. a bare
`levelIdx`) do not exist unless explicitly imported — always reference
`window.levelIdx` etc. outside of the module that owns the constant.** A
previous bug (`ReferenceError` on every ability use) came from exactly this
mistake — see `CHANGELOG.md` entry `1.3.1.22`. A second instance
(`window.picker`, never actually assigned, called from the now-removed
`gestionarMetamorfos()` in `utils.js`) was fixed by deleting that function
entirely — Metamorfo activation is now unified into the same Fase B flow as
every other ability (see below), so the broken call site no longer exists.

Turn sequence is split into two independent, explicit steps (Fase A / Fase
B in the rulebook's "Secuencia del turno"): playing a card
(`ejecutarJugada()` in `actions.js`) never auto-triggers an ability
anymore. Activating an ability is a separate action (`activarHabilidad()`) the
active player may use **at most once per turn**, on either the top card of
one of their own Portals (free) or a central/neutral Portal (costs 1 unit
Gem, or free by revealing a previously-earned asterisk Gem) —
`window.habilidadUsadaEsteTurno` tracks the once-per-turn limit and is reset
in `nextTurn()`.

- **`index.html`** — the single page/shell. Loads `style.css`, registers the
  service worker, and loads `js/index.js` as an ES module plus
  `js/pwa-install.js` and `js/version-check.js` as plain scripts.
- **`js/index.js`** — entry point. Initializes the global `window.*` state,
  exposes `LEVELS`/`INVOCATION_SETS` on `window`, and calls `initSetup()` on
  `DOMContentLoaded`.
- **`js/setup.js`** — the setup screen. Since 1.33.0 one row per seat
  (2-5, `#numPlayers`, rendered live into `#listaJugadores`): each seat is
  either a person (name input) or an autómata (auto name from `bot.js`'s
  `nombresDisponiblesParaBots()` + its own difficulty select —
  `'normal'`|`'dificil'`|`'experta'`, see `js/bot.js`/
  `js/bot-probabilidad.js`/`js/bot-busqueda.js`; one level **per bot**).
  The config is remembered in `localStorage['invocadores.menuInicio']`.
  `crearJugadoras()` builds `window.players` (`tipo: 'humano'|'auto'`,
  `dificultad` for bots, 3 unit Gems each); the Portal distribution by
  player count (rulebook table for 2-5) lives here too. Since 1.34.0 it
  also reads the mode (`#selModo`; only the sets that mode can complete are
  offered in `#selInvocationSet`), `#chkMadain` and `#chkEntusiasta` into
  `window.modo`/`invocationSet`/`madain`/`entusiasta`, then `initGame()`.
- **`js/bot.js`** — autómata ("bot") decision logic, added 2026-07-21. No
  decision function ever reads `players[botIdx].hand`/`window.deck`
  directly — everything starts from `construirEstadoVisibleParaBot()`, a
  sanitized view (own known card only, no own hidden card, any other
  player's public hidden card, per-Portal visibility, Gem counts) so it's
  auditable at a glance that the bot can't cheat even as the heuristic
  changes. `decidirYJugarTurno(players, neutrals, botIdx, contexto, ejecutor)` is the
  single entry point, dispatching on `players[botIdx].dificultad`
  (`HEURISTICAS_POR_DIFICULTAD`: `'normal'`, `'dificil'` or `'experta'`).
  Since 1.29.0 *what to do* (decisions) and *who does it* (the `ejecutor`:
  `jugar`/`activar`/`resumen`/`terminar`) are separate: the default is the
  web one (below); `crearEjecutorMotor()` plays only through the engine,
  with no DOM, and is what `tools/arena.mjs` uses. Since 1.26.7
  (phase 4 of the engine/UI split) it never touches DOM buttons or
  pickers: it plays and ends its turn through `ejecutarJugada()` /
  `ejecutarFinDeTurno()` (`actions.js`, the same functions human clicks
  use), and runs Fase B abilities through the engine's `aplicarHabilidad()`
  answered by `crearUiAutomata(vista, objetivoPreferido)`, charging with
  `completarActivacion(..., { usarAsterisco: false })`. Its memory lives in
  `estado.partida.memoriaBots`. It never duplicates rules logic. The `'normal'` heuristic
  only ever activates Ocultista or Cronista in Fase B (Estratega,
  Cronomante, Aprendiz, Metamorfo, Maestro are deliberately left out of
  this level — Maestro specifically needs the expected-value engine to
  pick a sensible target, see below).
- **`js/bot-probabilidad.js`** — card-counting/expected-value engine for
  the `'dificil'` difficulty, added 2026-07-21. Every function is pure (no
  DOM, no `window`, no real `players`/`neutrals`) — it only ever receives
  the same sanitized `vista` `bot.js` already builds for `'normal'`, plus a
  per-bot `memoriaBot` (`{ portales: { "playerIdx:portalIdx"|"n:k":
  string[] } }`, lives in `window.memoriaBots[botIdx]`, reset in
  `initGame()`/`resetJuego()`, never persisted beyond the current game).
  `actualizarMemoriaBot()` appends to that history only when the visible
  top of a Portal *changes* (so toggling the same card's visibility twice
  doesn't double-count it). `estimarProbabilidadesPersonajes()` subtracts
  what's already accounted for (memory + public hand cards + the bot's own
  known card) from `composicionMazoTotal()` (`utils.js`, the real public
  deck composition) and spreads each remaining character's probability
  uniformly across the still-unknown slots — an explicitly-documented
  simplification, not a certainty. `valorEsperadoDeAccion()` scores a
  candidate (play/move a character, known or as a probability
  distribution, onto a given Portal) by whether it's still-needed for the
  active invocation, weighted by who'd actually collect that character's
  Gem if the invocation completes (own Portal = full weight, another
  player's = discounted, central/neutral = zero — matching the real rule
  that a central-portal-only match on a required character forfeits its
  Gem, see `actions.js`'s `arr[0] !== null` check), plus a bonus if the
  play deterministically completes the invocation right now. Since
  1.26.3 that function is only used for Fase B (Ocultista/Cronista/
  **Maestro**, etc.); Fase A of `'dificil'` is scored by
  **`js/bot-estrategia.js`** instead (see below).
- **`js/bot-estrategia.js`** — strategic Fase A evaluation for `'dificil'`,
  added 1.26.3 (2026-11-05). Pure, same sanitized `vista` + the
  card-counting distribution. For every (known/hidden card × Portal) it
  simulates the resulting board: if it closes the invocation, it computes
  the real Gem split (unique required character on an owned Portal,
  Pícaro +1, Maestro +3) and scores *own gain − `PESO_RIVAL` × best
  rival's gain* — so the bot no longer hands a closing play to rivals; if
  it doesn't close, it adds a positional value (unique required characters
  already placed) and the expected outcome of the **next player** closing
  with her private card (only if it's good for her). The hidden card is
  scored as the probability-weighted average over its possible identities
  (exhaustive determinization). The vista now also carries
  `tieneCartaOcultaPropia` (yes/no only): without it, at the very end of
  the game with one card left, `'dificil'` could choose "play the hidden
  card" without having one and freeze the match. Its weights live in the
  mutable `PESOS` object (`rival`, `posicion`, `amenaza`, plus
  `costeCentral`, subtracted in `bot.js`'s 'dificil' Fase B when activating
  a central Portal: before 1.29.1 it ignored that Gem cost and burned its
  Gems, the biggest weakness found in self-play) so the arena can
  try other values; tune them with `tools/ajustar-pesos.mjs`. Since 1.38.5
  `PESOS` also has a **cooperative** part (asked by Julio: the game is
  semi-cooperative, completing the invocations is the main goal):
  `invocar` (value of the invocation being completed, whoever cashes it)
  and `progreso` (`valorProgreso()`: distinct required characters visible
  on any Portal, central included, minus half per empty/hidden Portal).
  'dificil' Fase A/B and 'experta' world scoring use both; with both at 0
  the bots play exactly as before. Took bot-only tables from ~0.1-0.4 to
  ~2.1 invocations per game (`docs/ESTRATEGIA_AUTOMATAS.md`). 'normal' no
  longer covers a rival's only visible requirement and puts a not-yet-visible
  required card face up (own Portal first).
- **`js/bot-busqueda.js`** — the `'experta'` difficulty (1.29.0): PIMC /
  determinization over the REAL engine. `determinizar(partida, botIdx)` is
  the only function that receives the real game: it deep-copies it and
  re-deals everything the bot can't know (its own hidden card, rivals'
  private cards, the deck, rivals' Gem values) from "composition minus
  cards it has seen" (all Portal cards count as seen: every card was
  played face up at some point). `tests/bot-busqueda.mjs` checks that two
  games differing only in hidden info give identical worlds — keep that
  test passing. In each of `BUSQUEDA.mundos` worlds it tries every Fase A
  candidate followed by every Fase B (enumerated by walking each
  ability's `ui.pedir` choices on throwaway copies), ends the turn with
  `terminarTurno()` and scores *own Gem gain − PESOS.rival × best rival's*
  plus `bot-estrategia.js`'s positional and next-player-threat values.
  With `BUSQUEDA.ronda` (on since 1.29.1) it then plays each rival's turn
  in that world with the 'dificil' heuristic (`simularTurnoRival` in
  `bot.js`) and scores the whole round instead. `BUSQUEDA.rival` (0.5)
  replaces `PESOS.rival` during its turn: same strength as 0.75, more
  invocations closed.
  Picks the best average; after really playing Fase A, repeats for Fase B.
  ~30-300 ms per turn in Node.
- **`js/aprendizaje.js`** + **`js/aprendizaje-navegador.js`** — (1.30.0)
  autonomous learning from games with people, no server. Every human Fase
  A play (`ejecutarJugada()` in `actions.js`, via
  `prepararEjemploPersona`/`guardarEjemploPersona`) stores an example: the
  sanitized vista from HER seat (`construirEstadoVisibleParaBot`, names
  stripped) plus her choice, in `localStorage['invocadores.aprendizaje']`
  (last `MAX_EJEMPLOS` = 300). At game end (`finalizarPartida()` →
  `aprenderAlTerminarPartida()`) `ajustarModelo()` fits `rival`/
  `posicion`/`amenaza` + softmax `beta` + known-card bias by maximum
  likelihood (coordinate search over a grid; ~1.5 s for 300 examples in
  Node). With ≥ `MIN_EJEMPLOS_MODELO` examples the model goes to
  `establecerModeloPersonas()` (`bot.js`) and Experta's round simulation
  plays human seats with `decidirYJugarTurnoComoPersona` (Fase A sampled
  by `elegirJugadaComoPersona`) instead of assuming 'dificil'. The setup
  screen panel (`#panelAprendizaje`) downloads/imports/clears it. Per
  device only. `aprendizaje.js` is pure; keep it that way.
- **`tools/arena.mjs`** — headless self-play: whole games in Node with
  the engine + `crearEjecutorMotor()`, seeded PRNG, rotating seats.
  `node tools/arena.mjs --partidas 1000 --mesa experta,dificil,dificil`;
  a seat can be `nivel@perfil` with `--perfiles '{"perfil":{...PESOS}}'`
  to pit two weight sets against each other. `tools/ajustar-pesos.mjs`
  does a random search over `PESOS` with it. A `persona@perfil` seat is
  a simulated human (`tipo: 'humano'`, played by 'dificil' with that
  profile's weights); `--aprender 1` records their plays and refits the
  people model after each game, like the web does. Use the arena to measure any
  bot change against `main` before shipping it.
- **`tools/equilibrio.mjs`** — (1.34.1) balance analysis by mass
  simulation on top of the arena: extra analysis-only seats `'caotico'`
  (random legal plays, "5-year-old") and `'saboteador'` (searches, like
  Experta, for the play that keeps the invocation furthest and hands out
  fewest Gems), restricted play `'dificil-sin:Cronista'` / `'-sin:todas'`,
  deck overrides (`--cantidades`, `--apartar`) and per-game metrics with
  95 % CIs. Results of the first run (2026-11-07, ~367,000 games) are in
  the Claude Doc "Invocadores: análisis de equilibrio por simulación".
  Since 1.34.2 it can also switch on analysis-only rule variants
  (`js/motor/variantes.js`, all off by default and never touched by the
  web: `--variantes`, `--aleatorias <forma>` for random requirements (uniform, ordered,
  weighted tokens, or cards drawn from the deck — see `FORMAS_ALEATORIAS`),
  `--intercambio` to limit the Experto swap) and a `'peque'` seat (chaotic,
  never pays Gems). Since 1.34.5, `--derrota N` (collective defeat: fewer
  than N invocations and nobody wins) and an `'oportunista'` seat (rational
  blocker). Results of the 2026-11-08 runs are in the same Doc.
- **`js/game.js`** — builds the character deck (`initGame`, via
  `prepararMazo(estado.partida)` in `utils.js`, and the central autómata in
  Experto), turn advancement and the "no cards left" end condition
  (`nextTurn`), and end-of-game handling (`finalizarPartida`,
  `resetJuego`). `finalizarPartida` must stay `export`ed — it's called
  from `actions.js`. `initGame()`/`resetJuego()` also reset
  `window.memoriaBots = []` (per-bot memory for the `'dificil'` difficulty,
  see `js/bot-probabilidad.js`). `nextTurn()` also branches on
  `current.tipo === 'auto'`: hides the human action buttons and, after a
  short `setTimeout`, calls `bot.js`'s `decidirYJugarTurno()` — which ends
  its own turn with `ejecutarFinDeTurno()`, so consecutive bot turns chain
  automatically until a human player is up.
- **`js/motor/acciones.js`** — (phase 2 of the engine/UI split, 1.26.4)
  the turn rules as pure functions over `estado.partida`: `jugarCarta`,
  `terminarTurno` (refill hands + `resolverInvocacion`: combo check, real
  Gem distribution, Pícaro/Maestro bonuses, new central Portal, level up,
  game end after the last one), `pasarTurno`, `comprobarFinPorManoVacia`,
  `validarFaseB`/`opcionesFaseB`/`completarActivacion`. Each returns a list
  of events (`accionInvalida`, `cartaJugada`, `invocacionCompletada`,
  `partidaTerminada`...) and never touches the DOM or `window`. Change turn
  rules HERE, not in `actions.js`.
- **`js/actions.js`** — UI adapter for the turn (since 1.26.4 it holds no
  rules: it calls `js/motor/acciones.js` and turns the returned events into
  `avisar()`, `render()` and espectáculo scenes). Wires up the UI controls: card selection, playing a
  card onto a Portal (Fase A only — the one exception is Centinela's
  passive auto-hide effect, see below, which fires right here as a direct
  side effect of `stack.push(...)`, not as an ability), the "Activar
  habilidad" button (Fase B: picks a source Portal, charges the central-Portal
  Gem cost if applicable, then calls `applyAbility`), and the "end turn"
  button, which also runs the invocation-success check and the real Gem
  distribution (drawing from `INVOCATION_SETS[...].gemas` via
  `construirPoolGemas`).
- **`js/motor/habilidades.js`** — (phase 3, 1.26.5) the ability rules
  described below for `abilities.js` now live here as pure code:
  `aplicarHabilidad(partida, { personaje, jugadora, pila }, ui, alAplicar)`
  asks for choices through an injected `ui.pedir(peticion, responder,
  cancelar)` (synchronous callbacks, not promises, so the bot can answer
  the DOM pickers right after `applyAbility()`) and reports errors through
  `ui.avisar()`. Also holds the Centinela helpers, the Maestro helpers and
  `aplicarEleccionClarividente`. Change ability rules HERE; `abilities.js`
  is now only the web adapter (`uiNavegador` → `picker()`/`pickerPortal()`/
  `avisar()`), with `applyAbility()`'s signature kept for `actions.js` and
  `bot.js`. Everything below about the `case`s still describes the rules,
  now in this file.
- **`js/abilities.js`** — `applyAbility(name, ownerIdx, stack, players, neutrals, levelIdx, need)`,
  one `switch` case per character ability activated via Fase B (Ocultista,
  Cronista, Cronomante, Estratega, Aprendiz, Metamorfo, Maestro — exactly
  `PERSONAJES_CON_HABILIDAD` in `utils.js`). Centinela and Clarividente are
  deliberately **not** cases here: both are passive/automatic, so there's
  no reachable `case 'Centinela'`/`case 'Clarividente'` in this `switch` —
  don't add one back. Centinela's actual logic lives in the exported
  `ocultarOtrasCentinelas(stackJugada, players, neutrals)` (also in this
  file), called directly from `actions.js` right after `stack.push(...)` in
  Fase A, every time the played card is a Centinela — not through
  `applyAbility()` (`case 'Maestro'` also calls it directly, since moving a
  Centinela out of a hand into a Portal is functionally the same "a
  Centinela just became visible" event as Fase A). `need` is the active
  invocation's required-character array; pass it explicitly from the
  caller, don't recompute it here from globals. It's currently unused by
  every case (Metamorfo dropped its use of it — see the rulebook-sync note
  above) but stays in the signature for Modo Experto's future Asterisco
  invocation. Always call this with `window.levelIdx` explicitly from
  outside the module. `candidatosObjetivoMaestro(players, ownerIdx)` and
  `bajarCartaMaestro(players, neutrals, targetIdx, portalIdx)` are exported
  separately from `case 'Maestro'` itself — pure functions with no DOM/
  `picker()` dependency, so `tests/run-tests.mjs` can exercise the real
  selection/movement logic directly.
- **`js/render.js`** — since 1.32.3 a thin layer: `render()` runs the
  Clarividente transitions (`gestionarTransicionesClarividente()`: when a
  player loses her visible Clarividente she must pick which hand card to
  keep seeing — a human via `picker()`, a bot by heuristic) and then
  `renderMesa3D()`; `picker()` always delegates to `pickerMesa()` (bottom
  sheet); `pickerPortal()` also lets the valid Portals be tapped on the
  table (`window.pickerObjetivoPortal`). Used by the ability cases that
  target a Portal: Ocultista, Cronista, Cronomante's first picker,
  Estratega's both pickers. Does not own game state.
- **`js/utils.js`** — constants (`LEVELS`, `INVOCATION_SETS`,
  `INVOCATION_ASTERISCO`, `PERSONAJES_CON_HABILIDAD`,
  `PERSONAJES_NO_ANIMALES`, `CANTIDADES_MODO_NORMAL`, `CANTIDADES_ANIMALES`,
  `iconos`), `composicionMazoTotal(invocationSet)` (total public deck
  composition — the single source `game.js`'s `initGame()` and
  `js/bot-probabilidad.js`'s card counting both read from, so the two never
  drift apart), and
  stateless helpers (`shuffle`, `draw`, `reponerManoSiFalta` (draws to
  restore the "1 owner-visible + 1 hidden" hand invariant — shared by the
  end-of-turn draw in `actions.js` and Maestro's active ability in
  `abilities.js`), visibility helpers, the Gem-economy helpers
  `sumaGemas`/`gastarGemaUnitaria`/`gastarGemaAsterisco`/
  `pagarActivacionPortalCentral`/`construirPoolGemas`). This is where the
  rulebook gaps above are most visible — start here when bringing a rule up
  to date. `player.gems` is an array of `{ valor, nivel, esAsterisco? }`
  objects, not a plain number — see the Gem-economy helpers for how to
  read/spend it.
- **`js/espectaculo.js`** + **`espectaculo.css`** — "Modo espectáculo"
  (added 2026-11-05): a presentation-only layer that stages, full screen,
  what the engine already did (card played on a Portal, ability applied,
  invocation completed). Never decides anything or touches rules. Hooks:
  `anunciarCartaJugada()` in `actions.js`, `envolverHabilidad()` wrapping
  the Fase-B `onComplete` in both `actions.js` and `bot.js` (snapshots the
  public table before/after and diffs it), `anunciarInvocacion()` replacing
  the plain-text invocation notice. While scenes are playing, `ejecutarFinDeTurno()` defers
  the turn advance (`hayEspectaculoEnCurso()`/`cuandoTermineEspectaculo()`,
  guard `window.avanceTurnoPendiente`). Same hidden-info rule as
  `render.js`: a card's face is only shown if it is public on the table.
  Art comes from the original SVGs in `assets/personajes/` (full-body
  characters, the Portal card, and the creatures for Cirelia/Baelorith/
  Aelgorth; Madain's comes from Julio's raster illustration
  `assets/personajes/madain-original.jpg`, cut out from its white
  background into `assets/invocaciones/madain.webp`), turned into `assets/figuras/*.webp`, `assets/invocaciones/*.webp`
  and `assets/portal.jpg` by `node tools/rasterizar_svg.cjs && python3
  tools/generar_figuras.py` (re-run both if the SVGs change; `build/` is
  ignored) — the project owner explicitly asked not to invent new
  character art. `mesa3d.js` also uses `rutaFigura()`/`rutaCriatura()` for
  the Metamorfo token and the invocation panel. The
  card images (`assets/cards/*.png`, incl. the `carta-oculta-reverso.png`
  back from `portal.svg`) are generated from the full-card SVGs in
  `assets/cartas/` by `node tools/rasterizar_svg.cjs cartas && python3
  tools/generar_cartas.py` (same file names and 362x504 size). **Since
  1.30.1 the 14 character cards come instead from Adrián's newer PDF
  ("Invocadores 4.0", corner number = copies in the deck) via
  `tools/cartas_desde_pdf.py`; the SVGs in `assets/cartas/` are outdated
  until new ones arrive, so don't re-run `generar_cartas.py` with them**
  (the back and the two help cards still come from the old ones). Toggle: `#btnEspectaculo` (header) /
  `#chkEspectaculo` (setup), stored in `localStorage`.
- **`js/escenas3d.js`** + **`js/personajes3d/`** — two ways to view a
  game, named by the owner (2026-11-12): **Mesa** (the CSS-3D card table
  below, with 2D espectáculo scenes; the default) and **Escenario** (since
  1.36.0, `js/personajes3d/tablero.js`: the whole game in Three.js, no
  cards). Switched with `#chk3D` in setup or the ☰ menu mid-game
  (`fijarEscenario()`, `localStorage['invocadores.personajes3d']`). In
  Escenario mode `renderMesa3D()` calls `renderEscenario()`: only the top
  bar, player chips and turn buttons stay in the DOM (`body.modo-escenario`)
  and the board is the canvas `#tablero3d`, fed the same pure
  `construirVistaMesa()` view plus which Portals glow. The board diffs what
  it shows against each new view and animates the difference (walk up the
  stairs, cloak off, flip, Metamorfo whirl, Estratega swap, creature + Gems,
  new Portal); `espectaculo.js` skips its 2D scenes and sends it
  `anunciarEscenario()` events instead, and `cuandoTermineEspectaculo()`
  also waits for the board (`escenarioOcupado()`). Taps come back to
  `alTocarEscenario()` in `mesa3d.js`, which uses the same `actions.js`
  functions: tap a hand figure to select, tap a Portal to play or pick a
  target, double-tap a glowing Portal to activate its ability.
  Everything under `js/personajes3d/` and `vendor/three` is loaded with
  `import()` only when Escenario is chosen — never import it statically
  from game modules and don't add it to `urlsToCache`. Same hidden-info
  rule: a card the viewer can't see is an opaque hooded figure with no
  model inside. Since 1.37.0 the Escenario has an ambience
  (`js/personajes3d/ambiente.js`, ☰ → "Ambiente": time of day incl. the
  device's real hour, sky/weather, ground or "sin decorado" with a palette;
  `localStorage['inv3d.ambiente']`). The 🐢–🐇 speed slider
  (`js/velocidad.js`) is in the top bar of both views and the setup screen
  and scales Mesa scenes, bot pauses and the Escenario (only characters
  and ability scenes: Portal runes, ambience and camera use
  `siempreReal()` from `mundo.js`, real time). Since 1.37.1 the Escenario
  reuses the prototype's magic pieces from `js/personajes3d/magia.js`
  (Estratega levitation, Clarividente eye, Cronomante hourglass and
  tappable echoes via `mostrarEcos()`), shows each seat's Gems in front of
  its Portals (count public, total only to its owner) and auto-zooms on
  abilities applied to far Portals. Since 1.37.3 each character in `modelos.js` has its own face
  (`rasgos`) and clothing options matching the card art; keep them distinct.
  Since 1.38.2 every invocation creature (normal, floral and Madain) has
  its own model: shared body in `criatura()` plus `ADORNOS_CRIATURA`.
  The prototype page `prototipos/personajes-3d.html` runs the
  predefined scenes of `escenas.js` with the same models.
  **Since 1.41.0 there are three views** (`VISTAS` in `escenas3d.js`,
  `localStorage['invocadores.vista']`, `#selVista` in setup, ☰ menu
  mid-game): **Por bloques** (the default), **Escenario 3D** and **Mesa**.
  Bloques and Escenario are the SAME 3D board with a different "funda"
  (skin, owner's request: a new view must only change the look):
  `js/personajes3d/funda.js` keeps the active one, and `modelos.js`
  (`construirModelo`), `portales.js` (`crearPortal`) and `ambiente.js`
  (`montarAmbiente`) ask it first. `bloques.js` is the block-toy skin (no
  LEGO brand, hexagonal studs), built from `prototipos/figuras-bloques.html`;
  its ambience is only a coloured plate (no time of day, weather or
  scenery, by owner's choice). A new view = a new `registrarFunda()`.
- **`js/mesa3d.js`** + **`mesa3d.css`** + **`js/vista-mesa.js`** — "Mesa
  3D" view (added 1.27.0, 2026-11-06), built for touch/mobile, pure CSS 3D
  (the owner chose it over Three.js). **It is the only view, on desktop
  too**: the classic column board was frozen in 1.32.1 and deleted in
  1.32.3 (`body.vista-mesa` is now a fixed class in `index.html`;
  `style.css` keeps only the setup screen, modals, narrator and history).
  Holds no rules: it calls the UI actions exported by `actions.js`
  (`seleccionarCartaMano`, `jugarEnPortal`, `elegirPortalObjetivo`,
  `activarHabilidad`, `cancelarSeleccion`, `ejecutarFinDeTurno`) and
  `salirAlMenu()` (`game.js`). Wired in at
  `render()` (calls `renderMesa3D()`), `picker()` (delegates to
  `pickerMesa()`, a bottom sheet), `nextTurn()` (`anunciarTurnoMesa()`:
  hand-off curtain with several humans) and
  `resetJuego()` (`salirDeMesa()`); it also provides the question and
  info sheets (`preguntarMesa()`, `informarMesa()`, also used in the setup
  screen) and shows the end-of-game scoreboard
  (`mostrarFinMesa()`, called from `finalizarPartida()`). Board changes
  fire visual effects (`lanzarEfectos()`), presentation only. What each seat shows comes from the pure
  `construirVistaMesa()` (`js/vista-mesa.js`, tests in
  `tests/vista-mesa.mjs`): a card the viewer can't see has `nombre: null`,
  so hidden names never reach the DOM. Seat rule (since 1.44.0): in
  Mesa the active player, bot or human, is always at the front — bottom of an
  oval on wide screens (`MEDIA_OVALO`, keep it equal to the media query in
  `mesa3d.css`), first in a list on phones — and the table turns on every
  turn change (`prepararGiro()`/`aplicarGiro()`, re-applied after each
  repaint). In the 3D views the last human stays at the bottom during bot
  turns (`elegirAsientoPropio()`); online, each device keeps its own seat in
  front. Who LOOKS is separate from who is in front (`quienMira`,
  `quienMiraMesa()`): a lone human sees her own owner-visible card all the
  time, and with several humans every human hand is face down on a bot's turn.
- **`js/avisos.js`** — (1.42.3) non-blocking toasts: `mostrarAviso()` (this
  device) and `avisar()` (whoever is deciding, maybe an online guest).
  **Never use native `alert()`/`confirm()`/`prompt()`**: `tests/avisos.mjs`
  fails if any file in `js/` does. Questions that decide something are
  sheets with a callback.
- **`js/partida-guardada.js`** — (1.31.0) leave and resume a game. At the
  start of every turn `nextTurn()` saves `serializarPartida()` to
  `localStorage['invocadores.partidaGuardada']`; "Salir al menú de
  inicio" (Mesa 3D ☰ menu) calls
  `salirAlMenu()` (`game.js`), and the setup screen's `#panelRetomar`
  offers `retomarPartida()`, which replays that turn from its start.
  Saving at turn start is deliberate: no pickers, scenes or abilities half
  done. `finalizarPartida()` deletes the save. Leaving bumps a counter in
  `game.js` so a pending bot `setTimeout` doesn't play on, and calls
  `detenerEspectaculo()` so queued scenes don't advance the turn.
- **`js/historial.js`** + **`js/narrador.js`** — (1.32.0) play-by-play
  log and on-screen narration. Every Fase A play (`ejecutarJugada()`),
  Fase B ability (`conHistorialHabilidad()` in `actions.js`, wrapped
  around both the human and the bot `onComplete`), invocation and turn
  start is appended to `estado.partida.historial` (pure, public info only).
  `narrador.js` listens and, for bots, shows a persistent caption, glows
  the affected Portals with a step number (`atributosDestacado()`, read by
  `render.js`/`mesa3d.js`) and draws a colored "magic dust" trail per move
  (`COLOR_MOTIVO`). Bot turns are paced: each heuristic in `bot.js` is a
  generator that `yield`s after Fase A and Fase B, and
  `jugarTurnoAutomataPasoAPaso()` + `nextTurn()` wait for scenes plus
  `pausaTrasPaso()` (speed setting `#selRitmoBots`) between steps; the
  arena still runs them straight through via `decidirYJugarTurno()`.
- **`js/red/`** — (1.38.0) online play, each person on their own device
  (`docs/MEJORAS_FUTURAS.md`, "Multijugador por red"). Host-authoritative
  over PeerJS/WebRTC (`vendor/peerjs/`, free PeerJS broker + its TURN, no
  server of ours): the device that creates the room (`sala.js`) runs the
  real engine and the bots and sends each guest only
  `sanearPartidaParaAsiento()` (`sanear.js`, pure, `tests/red.mjs`): hidden
  card names, the deck, others' Gem values and `idRed` never leave the
  host. Guests render that copy with the normal Mesa/Escenario code and
  send intents; `actions.js` (`ejecutarJugada`, `activarHabilidad`,
  `ejecutarFinDeTurno`) forwards them when `esInvitada()`, and the host runs
  them through the same functions inside `conDecisor(asiento, ...)`.
  `picker()`/`pickerPortal()` (`render.js`) and `preguntarJugadora()` route
  a question to the device of whoever must answer (`decisorRemoto()`), and
  `avisar()` inside `conDecisor` goes to that guest. Players on other
  devices carry `idRed`; `asientoLocal()` pins each device's own seat and
  `construirVistaMesa(..., { pantallaPrivada })` shows her hand all the
  time (no hand-off curtain online). Since 1.38.10 guests keep their id in
  `localStorage`, host and guests exchange heartbeats, and a guest that
  comes back with a new id reclaims her seat by name (`reclamarPorNombre`).
  Since 1.39.0 `voz.js` adds live voice chat (PeerJS media calls in a
  mesh, 🎤/🔊 buttons beside the required-characters row). Since 1.40.0 the host's Escenario ambience is sent to guests (`difundirAmbiente()`), who can't change it. Since 1.41.2 every scene the host stages (card, ability, invocation) also travels to guests inside the next `estado` message (`fijarDifusorEscenas()`/`reproducirEscenasRemotas()` in `espectaculo.js`), so every screen sees invocations; keep scene payloads public-only. Since 1.42.2 a guest using the Escenario renders the post-invocation state only after the board finishes the scene (like the host), so passive effects such as the Pícaro's steal play before he is flipped. Test in one browser with `?red=local`
  (BroadcastChannel) and two tabs, or against a local PeerJS server with
  `?servidorRed=127.0.0.1:9000`.
- **`js/perfiles.js`** + **`js/panel-historial.js`** — (1.42.0) profile,
  game history and ranking, per device only (`localStorage`, no server).
  `mostrarFinMesa()` (runs on the host and on every online guest) saves the
  finished game once per `estado.partida.idPartida` (set in `initGame()`);
  the profile is the same name used online (`invocadores.nombreOnline`).
  The setup screen's `#panelHistorial` shows the ranking by name (games,
  wins, %, average Gems) and the last games. `perfiles.js`'s pure part is
  tested in `tests/perfiles.mjs`.
- **`js/pwa-install.js`** / **`service-worker.js`** / **`manifest.json`** —
  PWA install prompt and offline caching. Not game logic.
- **`js/version-check.js`** — reads `version.json`, shows the current
  version in the corner, and compares against the latest GitHub release to
  show an "update available" banner (see Versioning below for how the
  comparison works).

## Docs worth reading before larger changes

- **`docs/reglamento/REGLAMENTO.md`** — the current rulebook, source of
  truth for game rules. The laid-out player PDF (maintained by the owner in
  Canva) lives next to it as `docs/reglamento/reglamento-invocadores.pdf` —
  always the same file name, so the in-app "Reglamento" button
  (`#btnReglamento` in `index.html`) always opens the latest one. Images in
  `docs/reglamento/img/` are rasterized pages of that PDF (150 dpi,
  `pdftoppm`), kept for visual reference and regenerated whenever a new PDF
  arrives; the Markdown text is what's authoritative and editable.
- **`Documentacion_Simulador_Invocadores.md`** — function-level reference
  for each `js/` module (what each export does). Update it when you add,
  rename, or remove an exported function/constant.
- **`docs/DEUDA_TECNICA.md`** — known code-quality problems (bugs, latent
  fragility, duplication, missing tests) as opposed to rulebook gaps.
- **`docs/MEJORAS_FUTURAS.md`** — backlog of new scope: catching up with
  the rulebook, the future networked-multiplayer direction, and UX ideas.
- **`docs/AUDITORIA_REGLAS.md`** — point-in-time audit (2026-07-20)
  cross-referencing the rulebook against the real code, with size
  estimates (S/M/L) per missing mode/character and a deep dive into
  ability-interaction edge cases (Centinela protection, Cronomante state
  across turn/game boundaries, Metamorfo identity surviving being moved by
  other abilities, Clarividente + Aprendiz). Where it disagrees with a
  summary above, trust the audit — it was produced by reading the actual
  code, this summary is prose that can drift.
- **`docs/ARQUITECTURA_MOTOR.md`** — phased plan (agreed with the owner
  2026-11-05) to split the rules engine from the UI: serializable state
  (phase 1), actions/events (phase 2), decisions as requests (phase 3) and
  UI adapters (phase 4) are done; optional terminal UI (phase 5) is next. Read it before touching how state,
  abilities or turn flow are wired.
- **`docs/ESTRATEGIA_AUTOMATAS.md`** — rule-based strategies the bots
  use, arena results, and the options for learning from real games.
- **`CHANGELOG.md`** — full version history.

## Regla de prioridad: deuda técnica antes que alcance nuevo

Los ítems de prioridad **alta o media** de `docs/DEUDA_TECNICA.md` van
antes que cualquier bloque nuevo de `docs/MEJORAS_FUTURAS.md`, salvo que el
propietario del proyecto indique explícitamente lo contrario para una
tarea concreta. Ante la duda de qué atacar primero en una sesión sin
instrucción específica, esta es la regla por defecto.

## Keep the rulebook and module docs in sync

If a task changes game behavior described in `docs/reglamento/REGLAMENTO.md`
or the function catalog in `Documentacion_Simulador_Invocadores.md`, update
the relevant section in the same commit. Both docs should always reflect
the real state of the game/code — don't let them drift like the rulebook
and the code have until now.

## Keep documentation "last updated" headers current

Any doc in this repo with a header line like "Última actualización: ..."
(currently `docs/reglamento/REGLAMENTO.md`) must have that date/time updated
every time the file is edited, however small the change. Use date **and**
time, in `Europe/Madrid`, taken from the real system clock at the moment of
the edit — never invented or copied from a previous edit. If a new document
with this kind of header is created in the future, this rule applies to it
from its first version.

## Commands

No build/lint tooling, no `package.json` — this is plain static HTML/CSS/JS.
Verification of any UI/game-flow change is still manual: open `index.html`
(or serve the folder locally) and play through the scenario being changed.
Since 2026-07-21 there's a minimal automated check for the pure logic in
`js/utils.js`/`js/abilities.js` (Gem economy, portal traversal, Centinela
protection, Fase B options) — no framework, native `node:assert`:

```bash
node tests/run-tests.mjs
```

Deliberately narrow scope (see `docs/DEUDA_TECNICA.md` ítem 6): does not
cover `actions.js`/`game.js`/`render.js` (DOM-dependent). Run it after
touching any of the functions it covers, but it does not replace manual
browser testing. The ability rules are covered by
`tests/motor-habilidades.mjs` (scripted answers instead of a `picker()`):
add a case there when you change one. The engine modules under `js/motor/`
have their own file:

```bash
node tests/motor-estado.mjs
node tests/motor-acciones.mjs
node tests/motor-habilidades.mjs
node tests/motor-adaptadores.mjs
node tests/vista-mesa.mjs
node tests/bot-busqueda.mjs
node tests/aprendizaje.mjs
node tests/historial.mjs
node tests/modos.mjs
node tests/red.mjs
node tests/bot-cooperacion.mjs
node tests/perfiles.mjs
node tests/avisos.mjs
```

```bash
git add -A
git commit -m "..."
git push
```

Deployment is GitHub Pages serving directly from `main` (no build step,
no workflow file — GitHub's built-in "pages build and deployment" runs on
each push to `main`; confirmed 2026-11-05). Site:
https://p92camcj.github.io/simulador-invocadores/ — the rulebook PDF is at
`docs/reglamento/reglamento-invocadores.pdf` under it. If a merge doesn't
trigger a Pages run (it happened once after a merge that returned a 5xx),
any new push to `main` does.

## Version bump + changelog (mandatory on every shipped code change)

Whenever a task's changes are committed and pushed (i.e. it touched anything
under `js/`, `index.html`, `style.css`, `manifest.json`, or
`service-worker.js`):

1. Bump the version in `version.json` (the single source of truth,
   read dynamically by `js/version-check.js`), following the versioning
   rules below. For `W`, run `git rev-list --count HEAD` **right before
   committing** and use that literal number — don't compute or increment it
   yourself.
2. Add a new entry to `CHANGELOG.md` at the repo root with that version, the
   date, and what changed.
3. **Also add the equivalent entry to `NOVEDADES.md`, in the same commit.**
   `NOVEDADES.md` is the in-app "what's new" modal shown when a player
   clicks the version number or the update banner (`js/version-check.js`,
   `abrirNovedades()`) — it must stay in sync with `CHANGELOG.md` the same
   way the rulebook and `Documentacion_Simulador_Invocadores.md` must stay
   in sync with the code (see "Keep the rulebook and module docs in sync"
   above). Same header format (`## X.Y.Z.W - YYYY-MM-DD` followed by short
   bullets), but written for a player, not a programmer: **no file names,
   function names, or code jargon** — synthesize what changed and why it
   matters to someone playing, don't translate the technical changelog
   entry line by line, and don't invent changes that aren't in the real
   `CHANGELOG.md` entry.
4. If you cut a GitHub Release for a milestone, tag it `vX.Y.Z` (no `W` —
   releases are compared against `version.json` ignoring `W`, see
   `js/version-check.js`).

### Reglas de versionado (`version.json`, formato `X.Y.Z.W`)

- **W**: no se incrementa manualmente. Justo antes de cada commit, ejecuta
  `git rev-list --count HEAD` y usa ese número literal — no lo calcules de
  memoria ni lo incrementes tú mismo, usa siempre el valor real que
  devuelva el comando en ese momento.
- **Z**: incrementa cuando la tarea es una corrección o mejora interna sin
  funcionalidad nueva visible (la mayoría de las tareas de deuda técnica,
  como cerrar el desfase con el reglamento).
- **Y**: incrementa cuando la tarea añade una funcionalidad nueva visible
  para el usuario (p. ej. implementar un modo de juego nuevo); al subir Y,
  reinicia Z a 0.
- **X**: nunca lo incrementes salvo que el usuario lo indique explícitamente.

Si tienes dudas sobre cuál de los tres (X, Y, Z) corresponde a una tarea
concreta, pregúntalo antes de decidir por tu cuenta.

## Future direction (context, not yet implemented)

Online play with each player on their own device exists since 1.38.0
(`js/red/`, option A of the proposal agreed with the owner on 2026-11-12:
direct WebRTC with the room creator's device as the authoritative table).
Its limit: the host must keep the app open, and the host could peek with
dev tools. If that ever matters (or turn-by-turn "play over days" is
wanted), the same message protocol can move to a small server (e.g.
Cloudflare Workers + Durable Objects running `js/motor/` unchanged). Keep
game logic decoupled from the DOM so that stays possible.
