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

`docs/reglamento/REGLAMENTO.md` is the source of truth for how the game is
meant to be played. `js/*.js` implements the "Modo normal" rules, but not
the whole rulebook. State verified against the code on 2026-12-24 (version
`1.25.0.86`).

### Not implemented yet

- **Entusiasta** (optional expansion, "Variantes y modos de juego"): never
  shuffled into the deck and no passive ability (on a successful invocation,
  its owner loses a value-1 Gem). Only its card image is registered in
  `iconos` (`utils.js`).
- **Modo Introductorio** as a deck-preparation variant: only its invocation
  set exists. The real roster (Reena, Sora, Lumo, Pícaro, Aprendiz, Cronista,
  Estratega, Cronomante; **29 cards**, none set aside) is not in the code.
- **Modo Avanzado**: no mode selector. Today's `introductorio` invocation set
  (32 base + 9 Animales = 41 cards, 2 set aside) happens to match its deck
  composition. See `docs/AUDITORIA_REGLAS.md` §1.
- **Modo Experto** (central autómata, Gem swap at the end): the 4th
  invocation ("Asterisco") is defined as `INVOCATION_ASTERISCO` in `utils.js`
  but deliberately **not** wired into any game flow.
- **2v2 team variant**: no teams; `calcularResultadoFinal()` adds up and
  breaks ties per player, not per team.
- **UI gaps** (not rules): a transformed Metamorfo shows the imitated
  character with no overlay badge; the final result is shown with
  `confirm()`, not a results screen; there is no button to abandon or restart
  a game in progress.

### Deck composition

`composicionMazoTotal()` (`utils.js`) gives **32 cards for `normal` and
`floral`** and **41 for `introductorio`**, before 2 random cards are set
aside. `floral` reuses the "Modo normal" deck: it only renames/recombines
the invocation cards (`INVOCATION_SETS.floral`), and its required characters
don't exist in the introductorio roster. 43 is the total physical card count
across all modes, not what goes into a single deck.

### Implemented, with invariants to respect

- **Final scoreboard and tiebreak** (2026-07-21): `calcularResultadoFinal()`
  (`utils.js`) applies the rulebook's full tiebreak chain using
  `window.invocacionesCompletadas`; `finalizarPartida()` (`game.js`) shows it.
- **Maestro**: passive bonus and active ability (move a card you can see in
  another player's hand to **that same player's** Portal; they draw a
  replacement via `reponerManoSiFalta()`). Respects Centinela protection
  (`jugadorProtegidoComoObjetivo()`) and cannot target a player with a
  visible Clarividente.
- **Metamorfo**: card objects have `.name` (real identity, never
  overwritten, stays `'Metamorfo'`) and `.aspecto` (imitated character).
  Protection, restrictions and passive bonuses read `.name`; invocation
  fulfilment, Gem distribution and rendering read `aspecto || name`. The
  Fase B menu labels it with its real identity. It can imitate any of
  `PERSONAJES_NO_ANIMALES` except itself. The transformation lasts only while
  it stays visible on top of its Portal: covering it (`apilarEnPortal()`),
  flipping it face down (Ocultista) or taking it to a hand (Cronista) removes
  `.aspecto`. Estratega swapping whole Portals keeps it. Two Metamorfos can't
  imitate the same character (`transformacionesDisponiblesMetamorfo()`).
- **No change is ever given for Gems**: central Portals and the Metamorfo's
  transformation are paid only with value-1 Gems (or, for central access
  only, by revealing an asterisk Gem, which the player keeps).
- **Centinela**: revealing a real Centinela with Ocultista re-triggers
  `ocultarOtrasCentinelas()`, so two are never visible at once.

Do not assume any given piece of game logic is correct just because it's
already in the code — check it against `docs/reglamento/REGLAMENTO.md`
first. When you fix or extend a rule, update both the code and, if the
rulebook text itself changes, the rulebook doc in the same commit.

## Architecture

No backend, no database — all state lives in memory in the browser tab as
plain JS objects hung off `window` (`window.players`, `window.neutrals`,
`window.deck`, `window.levelIdx`, `window.turn`, `window.played`,
`window.habilidadUsadaEsteTurno`, `window.invocationSet`, `window.LEVELS`,
`window.INVOCATION_SETS`). Refreshing the page loses the game. This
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
(`#btnPlay`/`btnCtrlPlay` in `actions.js`) never auto-triggers an ability
anymore. Activating an ability is a separate action (`#btnAbility`) the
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
- **`js/setup.js`** — the player-count (2-5)/name-entry/invocation-set
  screen. Builds `window.players` / `window.neutrals` (Portal distribution
  by player count lives here, matching the rulebook's table for 2-5
  players), reads `window.invocationSet` from `#selInvocationSet`, gives
  each player their starting 3 unit Gems, and calls `initGame()`. Also
  handles the "Autómatas (bots)" field (0..player count, validated): the
  last `nBots` name slots become read-only autómata names (from
  `bot.js`'s `nombresDisponiblesParaBots()`), the rest stay editable human
  inputs; each `window.players[i]` gets `tipo: 'humano'|'auto'` (plus
  `dificultad` for bots, read from `#selDificultadBots` —
  `'normal'`|`'dificil'`, see `js/bot.js`/`js/bot-probabilidad.js`). The
  difficulty selector (`#lblDificultadBots`) is shown only when at least
  one bot is configured, and is **global for all bots in the match** — not
  one per bot, a deliberate simplification for this MVP (see
  `CHANGELOG.md` for the version that added the `'dificil'` level).
- **`js/bot.js`** — autómata ("bot") decision logic, added 2026-07-21. No
  decision function ever reads `players[botIdx].hand`/`window.deck`
  directly — everything starts from `construirEstadoVisibleParaBot()`, a
  sanitized view (own known card only, no own hidden card, any other
  player's public hidden card, per-Portal visibility, Gem counts) so it's
  auditable at a glance that the bot can't cheat even as the heuristic
  changes. `decidirYJugarTurno(players, neutrals, botIdx, contexto)` is the
  single entry point, dispatching on `players[botIdx].dificultad`
  (`HEURISTICAS_POR_DIFICULTAD`: `'normal'` or `'dificil'`) — it reuses
  the exact same legal actions a human uses (`window.tryPlayOnPortal`,
  `applyAbility()`, a simulated click on `#btnEndTurn`), including
  programmatically resolving whatever `picker()`/`pickerPortal()` modal
  `applyAbility()` opens (same `#pickerSelect`/`#pickerOk` a human click
  would use) — it never duplicates rules logic. Since `1.24.0.83` both
  difficulties use all 7 active abilities in Fase B: `'normal'` with simple
  conditions (`decidir*Normal`), `'dificil'` by expected value
  (`decidirHabilidadFaseBDificil`).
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
  play deterministically completes the invocation right now. `bot.js`'s
  `'dificil'` heuristic evaluates every (card × Portal) combination this
  way for Fase A, and every active ability for Fase B — not implemented: an
  optional tiebreak against rivals' estimated Gems the original task
  description allowed but didn't require (see the comment in
  `decidirJugadaFaseADificil`, `js/bot.js`), and any awareness of "don't
  cover your own visible ability card" when choosing a destination Portal
  in Fase A.
- **`js/game.js`** — builds the character deck (`initGame`, via
  `composicionMazoTotal(window.invocationSet)` in `utils.js` — see the gap
  above), turn advancement and the "no cards left" end condition
  (`nextTurn`), and end-of-game handling (`finalizarPartida`,
  `resetJuego`). `finalizarPartida` must stay `export`ed — it's called
  from `actions.js`. `initGame()`/`resetJuego()` also reset
  `window.memoriaBots = []` (per-bot memory for the `'dificil'` difficulty,
  see `js/bot-probabilidad.js`). `nextTurn()` also branches on
  `current.tipo === 'auto'`: hides the human action buttons and, after a
  short `setTimeout`, calls `bot.js`'s `decidirYJugarTurno()` — which ends
  its own turn by clicking `#btnEndTurn`, so consecutive bot turns chain
  automatically until a human player is up.
- **`js/actions.js`** — wires up the UI controls: card selection, playing a
  card onto a Portal (Fase A only — the one exception is Centinela's
  passive auto-hide effect, see below, which fires right here as a direct
  side effect of `stack.push(...)`, not as an ability), the "Activar
  habilidad" button (Fase B: picks a source Portal, charges the central-Portal
  Gem cost if applicable, then calls `applyAbility`), and the "end turn"
  button, which also runs the invocation-success check and the real Gem
  distribution (drawing from `INVOCATION_SETS[...].gemas` via
  `construirPoolGemas`).
- **`js/abilities.js`** — `applyAbility(name, ownerIdx, stack, players, neutrals, levelIdx, need)`,
  one `switch` case per character ability activated via Fase B (Ocultista,
  Cronista, Cronomante, Estratega, Aprendiz, Metamorfo, Maestro — exactly
  `PERSONAJES_CON_HABILIDAD` in `utils.js`). Centinela and Clarividente are
  passive/automatic: there is no `case 'Centinela'` (don't add one), and
  `case 'Clarividente'` is an unreachable empty no-op. Centinela's actual
  logic lives in the exported
  `ocultarOtrasCentinelas(stackJugada, players, neutrals)` (also in this
  file), called directly from `actions.js` right after `stack.push(...)` in
  Fase A, every time the played card is a Centinela — not through
  `applyAbility()` (`case 'Maestro'` also calls it directly, since moving a
  Centinela out of a hand into a Portal is functionally the same "a
  Centinela just became visible" event as Fase A). `need` is the active
  invocation's required-character array; pass it explicitly from the
  caller, don't recompute it here from globals. It's currently unused by
  every case (Metamorfo dropped its use of it) but stays in the signature for Modo Experto's future Asterisco
  invocation. Always call this with `window.levelIdx` explicitly from
  outside the module. `candidatosObjetivoMaestro(players, ownerIdx)` and
  `bajarCartaMaestro(players, neutrals, targetIdx, portalIdx)` are exported
  separately from `case 'Maestro'` itself — pure functions with no DOM/
  `picker()` dependency, so `tests/run-tests.mjs` can exercise the real
  selection/movement logic directly.
- **`js/render.js`** — pure-ish DOM rendering (`render()`, which draws the
  single interactive board grid into `#boardGrid` — one column per player
  in fixed index order plus a final "Neutrales" column, always with real
  visibility rules, never an "everything visible" mode) and the generic
  `picker()` modal used by several abilities, plus `pickerPortal()` (same
  modal, but also lets the matching Portal in the grid itself be clicked as
  an alternative — used by the ability cases that target a Portal:
  Ocultista, Cronista, Cronomante's first picker, Estratega's both
  pickers). Does not own game state. A column's own "visible" hand card
  (owner-only) only ever renders for a HUMAN active player
  (`esHumanaActiva = esActiva && p.tipo !== 'auto'`) — an autómata never
  has "its own screen" watching this single shared display, so it's always
  treated like a non-active player's hand (only its public "oculta" card
  shows, no click/drag handlers), even on its own turn. Same flag gates the
  exact-Gem-total breakdown vs. the by-level-only one.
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
  to date. `player.gems` is an array of `{ valor, nivel, esAsterisco?,
  revelada? }` objects, not a plain number — see the Gem-economy helpers for how to
  read/spend it.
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
- **`docs/AUDITORIA_REGLAS.md`** — point-in-time audit (2026-07-20, status
  table updated 2026-12-24) cross-referencing the rulebook against the real
  code, with size estimates (S/M/L) per missing mode/character and a deep
  dive into ability-interaction edge cases (Centinela protection, Cronomante
  state across turn/game boundaries, Metamorfo identity, Clarividente +
  Aprendiz). Its narrative sections are dated; check the code before relying
  on a line-level claim.
- **`docs/DIARIO.md`** — project log; read the latest entries before
  starting.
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
Since 2026-07-21 there's a minimal automated check for pure logic (Gem
economy, Portals, Centinela protection, Fase B options, Maestro, final
scoreboard, bot decisions and probability engine) — no framework, native
`node:assert`:

```bash
node tests/run-tests.mjs
```

Deliberately narrow scope (see `docs/DEUDA_TECNICA.md` ítem 6): does not
cover `actions.js`/`game.js`/`render.js` (DOM-dependent) or the `case`s of
`abilities.js` that open a real UI `picker()`. Run it after touching any of
the functions it covers, but it does not replace manual browser testing.

```bash
git add -A
git commit -m "..."
git push
```

Deployment is presumed to be GitHub Pages serving directly from `main` (no
build step needed) — confirm this with the project owner if setting up CI,
since there's no workflow file in the repo yet.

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

The long-term goal is a multiplayer digital version where each player uses
their own phone, joining a "room" either over the same Wi-Fi network or via
a small hosted server. Nothing in the current codebase supports this yet —
today's app assumes one shared screen and trusts every player to look away
during hidden-card moments. Keep this in mind when making architectural
decisions (e.g. don't couple game logic too tightly to direct DOM
manipulation if it can reasonably be avoided), but don't build networking
speculatively until it's actually scoped.
