# Reglamento — Invocadores

> **Última actualización:** 2026-12-25 02:18 (Europe/Madrid)
>
> Este documento es la **fuente de verdad** del reglamento del juego de mesa
> «Invocadores», transcrito y organizado a partir del PDF de reglas más
> reciente. Está en Markdown para que sea fácil de editar directamente en
> GitHub cuando cambie alguna regla — no hace falta tocar el PDF original.
>
> **PDF maquetado (versión para jugadores):**
> [`reglamento-invocadores.pdf`](reglamento-invocadores.pdf), exportado de
> Canva el 2026-11-05. Se publica siempre con el mismo nombre, así que el
> enlace del simulador (botón "Reglamento") apunta a la última versión.
>
> Las imágenes de cada sección (`img/`) son las páginas de ese PDF
> (regeneradas el 2026-11-05), incluidas como referencia visual. Si el texto de una sección cambia, la
> imagen correspondiente puede quedar desactualizada — no hay que asumir que
> coinciden si ves un commit que solo toca el texto.
>
> ⚠️ **El simulador digital (`js/`) todavía no implementa todas estas reglas.**
> Ver `CLAUDE.md` para el detalle de qué está desactualizado.
>
> ✅ **Confirmado por Julio el 2026-11-07:** en "Modo avanzado" el PDF dice
> *"se extraen dos cartas al azar que jugarán esta partida"*; la lectura
> correcta es que esas 2 cartas **no** juegan (se apartan sin mirarlas, igual
> que en Modo normal).
>
> ⚠️ **Punto ambiguo en la FAQ, pendiente de confirmar con el diseñador:**
> la pregunta "¿Se puede usar la habilidad de un personaje contra un Portal
> protegido por la Centinela?" responde *"No. Mientras una Centinela esté
> visible en un Portal, ninguna habilidad puede afectar a ese Portal,
> incluidas las que provienen de otros jugadores"*. El texto no distingue
> explícitamente si esa protección también aplica frente a la propia dueña
> de la Centinela activando su propia habilidad contra su propio Portal.
> Por indicación del diseñador del juego, aquí se ha interpretado que la
> protección es frente a las **demás** jugadoras únicamente: una jugadora
> puede dirigir sus propias habilidades (Ocultista, Cronista, Cronomante,
> Estratega, Aprendiz eligiéndose a sí misma) contra un Portal suyo aunque
> esté protegido por su propia Centinela visible. Esto no afecta a la
> restricción independiente del propio Ocultista ("no puede aplicarse sobre
> una Centinela que esté visible"), que sigue vigente siempre, incluso
> sobre la Centinela de la propia jugadora que activa la habilidad. Si la
> intención real era otra, corregir esta nota y `estaProtegidoParaActivar`
> en `js/utils.js`.
>
> ✅ **Confirmado con el autor el 2026-11-05 e incorporado al texto de la
> Clarividente.** Nota original: **Decisión de mesa, más estricta que el
> texto literal — indicación directa del dueño del proyecto:** el glosario de "Carta oculta" (más
> abajo) dice que la carta que la Clarividente revela a su dueña ya era
> visible para el resto de jugadoras desde antes — el texto no dice
> explícitamente que **deje** de serlo mientras la Clarividente está
> activa. Aquí se ha decidido en mesa un efecto más fuerte que esa lectura
> literal: mientras una jugadora tenga a la Clarividente visible en su
> Portal, su mano **completa** — las dos cartas, no solo la que
> Clarividente revela — queda oculta para el resto de jugadoras, no solo
> revelada para su dueña. Es una decisión de diseño de la partida simulada,
> no una lectura distinta del texto original; si en el futuro se prefiere
> volver al texto literal, corregir esta nota y el bloque correspondiente
> de `js/render.js` (`renderBoardGrid()`).
>
> **Corrección 2026-07-21 — no existe ningún periodo de gracia:** una
> versión anterior de esta nota mencionaba de pasada "el periodo de gracia
> previo a voltear una carta al dejar de tenerla visible" como si fuera
> parte aceptada del diseño. El dueño del proyecto ha confirmado que eso es
> incorrecto: no debe existir ningún periodo de gracia. En el instante
> exacto en que una jugadora deja de tener visible su Clarividente (se tapa
> con otra carta, se traslada el Portal, etc.), pierde **inmediatamente**
> la visibilidad de una de sus dos cartas — elegida por **ella**, mediante
> una decisión activa (un picker, no un volteo automático ni una elección
> arbitraria del sistema), tal y como ya decía el propio texto de la
> sección "Clarividente" más abajo ("el jugador debe voltear una carta a su
> elección"). Ni la mano oculta al resto de jugadoras (párrafo anterior) ni
> la vista de ambas cartas para su dueña deben sobrevivir ni un instante
> más allá del momento exacto en que la Clarividente deja de estar visible.

---

## Índice

- [Introducción](#introducción)
- [Componentes](#componentes)
- [Objetivo del juego](#objetivo-del-juego)
- [Preparación](#preparación)
- [Secuencia de juego](#secuencia-de-juego)
- [Habilidades de los personajes](#habilidades-de-los-personajes)
- [Final de la partida](#final-de-la-partida)
- [Variantes y modos de juego](#variantes-y-modos-de-juego)
- [Glosario](#glosario)
- [Preguntas y respuestas frecuentes](#preguntas-y-respuestas-frecuentes)

---

## Introducción

![Portada](img/01-portada.jpg)

En un mundo donde los Portales ancestrales se alzan como cicatrices en el
velo de la realidad, los Magos más poderosos del reino se reúnen para
desatar un poder olvidado. No basta con canalizar la magia: solo cuando los
invocadores correctos se alinean en sus Portales, el cosmos responde… y de
las grietas del infinito surgen Criaturas de otras dimensiones, colosos
majestuosos y seres imposibles que pisan la tierra por un instante. Cada
aparición es un riesgo, un misterio, un premio: Gemas mágicas, ofrendadas en
gratitud a quienes hicieron posible su llegada. Pero cuidado… porque con
cada criatura que parte, un nuevo Portal se abre, cambiando las reglas del
juego y trazando un destino impredecible. Aquí no solo juegas cartas:
dominas la estrategia, la memoria y el ingenio en un combate de voluntades
donde solo los verdaderos maestros de la invocación escribirán su nombre en
la historia.

---

## Componentes

![Componentes](img/02-componentes.jpg)

- **5 cartas de Portal inicial** (anverso/reverso)
- **5 cartas de ayuda** (resumen de reglas y habilidades)
- **10 cartas de invocación**: set a/b/c introductorio, set A/B/C normal, set
  A/B/C floral, e Invocación modo experto (Madain, marcada con \*)
- **40 fichas de Gemas mágicas**:
  - 5 de invocación C — valores 2, 3, 3, 3 y 4
  - 5 de invocación B — valores 5, 6, 6, 6 y 7
  - 5 de invocación A — valores 8, 9, 9, 9 y 10
  - 5 de invocación modo experto — valores 11, 12, 12, 12 y 13
  - 20 Gemas azules de valor 1 (Gemas unitarias)

![43 cartas de personaje](img/03-cartas-personaje.jpg)

**43 cartas de personaje**: 2× Maestro, 2× Clarividente, 2× Ocultista, 3×
Cronomante, 3× Estratega, 4× Cronista, 4× Aprendiz, 4× Centinela, 6× Pícaro,
2× Metamorfo, 2× Entusiasta, 9× Animales (Reena, Sora, Lumo — 3 de cada).

> **Cambio respecto a versiones anteriores:** el mazo de personajes se ha
> reducido de 64 a 43 cartas (bajan las cantidades de Clarividente,
> Ocultista, Cronomante, Estratega, Cronista, Aprendiz, Centinela, Pícaro y
> Animales). Maestro, Metamorfo y Entusiasta mantienen su cantidad.

---

## Objetivo del juego

![Objetivo del juego y preparación](img/04-objetivo-preparacion.jpg)

Ser el jugador que acumule el mayor número de Gemas mágicas al final de la
partida. Las Gemas se consiguen al completar Invocaciones; estas tienen
éxito cuando los tres Personajes requeridos están visibles en Portales
distintos y todos los Portales en juego, también los centrales, están
ocupados.

Tras una Invocación exitosa, cada jugador con un Personaje requerido visible
y no duplicado en su Portal recibe una Gema de esa Invocación; las Gemas de
Personajes duplicados se pierden y, tras el reparto, siempre sobran Gemas.

Al tratarse de un juego semicooperativo, el objetivo es realizar la mayor
cantidad de invocaciones posible, aunque la victoria es para quien tenga más
Gemas. Si no se realiza ninguna invocación, no se considera cumplido el
objetivo principal del juego.

---

## Preparación

### 1. Cartas de ayuda y Portales

- Cada jugador recibe una carta de ayuda.
- Se reparten en total 5 Portales de forma equitativa entre los jugadores.
  Los Portales sobrantes quedan en el centro de la mesa como **Portales
  centrales**:

| Nº de jugadores | Portales por jugador | Portales centrales |
|---|---|---|
| 2 | 2 | 1 |
| 3 | 1 | 2 |
| 4 | 1 | 1 |
| 5 | 1 | 0 |

![Preparación: invocaciones, mazo y reparto](img/05-preparacion-invocaciones-mazo-reparto.jpg)

### 2. Invocaciones

- Elige un set (introductorio, normal o floral). Coloca las 3 cartas de
  Invocación apiladas bocarriba en el centro, en orden **C → B → A** (queda
  visible la C).
- Junto a la carta de Invocación visible, coloca sus Gemas mágicas
  correspondientes según el color, bocabajo y al azar.

### 3. Preparación del mazo de personajes

- **Modo introductorio** (recomendado para familiarizarse con las mecánicas
  y personajes): Reena, Sora, Lumo, Pícaro, Aprendiz, Cronista, Estratega y
  Cronomante (29 cartas: 3 de cada Animal, 6 Pícaros, 4 Aprendices, 4
  Cronistas, 3 Estrategas y 3 Cronomantes). Se baraja y se deja junto a las
  cartas de invocación; no se aparta ninguna carta. Solo se puede jugar con
  el set de invocaciones introductorio (los otros piden personajes que no
  están en este mazo).
- **Modo normal** (para jugadores que ya conocen las mecánicas): Pícaro,
  Centinela, Aprendiz, Cronista, Estratega, Cronomante, Ocultista,
  Clarividente, Maestro y Metamorfo. Se baraja el mazo y se sacan al azar 2
  cartas sin mirarlas, que se dejarán en la caja del juego. Se juega con el
  set normal o el floral (el introductorio necesita Animales).

  > **Cambio respecto a versiones anteriores:** el Metamorfo ya forma parte
  > del mazo base de "Modo normal" desde el principio (antes se barajaba
  > aparte y se introducía después de descartar). También bajan de 4 a 2
  > las cartas que se apartan al azar sin mirar, acorde al mazo más pequeño.

### 4. Reparto de cartas y Gemas a los jugadores

- Cada jugador recibe dos cartas:
  - Una carta que observa en secreto (solo el jugador la ve).
  - Otra carta que no puede ver, pero que sí está visible para el resto.
- Cada jugador recibe tres Gemas de valor 1 (azules).

### Ejemplo de preparación de partida para tres jugadores

![Ejemplo de preparación para tres jugadoras](img/06-ejemplo-preparacion-3-jugadoras.jpg)

---

## Secuencia de juego

### Inicio de la partida

Comienza la persona que más recientemente haya tocado una Gema mágica. A
partir de ahí, el turno avanza en sentido horario.

Se recomienda recordar en voz alta qué personajes son necesarios para
completar la invocación activa (normalmente la de nivel C al inicio).

### Secuencia del turno

![Secuencia del turno: A, B, C](img/07-secuencia-turno-a-b-c.jpg)

Cada jugador, en su turno, debe seguir estas fases:

**A. Jugar una carta (obligatorio)**
- Elige una de tus dos cartas (la que ves o la que tienes oculta) y juégala
  bocarriba sobre la pila de cualquier Portal (propio, de otro jugador o
  central).
- Si eliges la carta oculta, debes decidir el Portal antes de verla.

**B. Activar la habilidad de un personaje (opcional)**
- Puedes activar la habilidad del Personaje visible en tu Portal.
- O paga una Gema azul de valor 1 para activar la habilidad de un Personaje
  visible en un Portal central. **No se da cambio:** las Gemas de valores
  superiores no sirven para pagar.
- Si de una invocación realizada anteriormente obtuviste la Gema de menor
  valor de esa invocación (el valor va acompañado de un asterisco `*`),
  puedes revelarla para hacer de forma gratuita la habilidad de un
  personaje central. La Gema se queda bocarriba delante de ti y sigue
  contando para tu puntuación, pero ya no puedes volver a usarla, y el
  resto de jugadores conoce ahora su valor.

**C. Comprobar invocación**
- Se revisa si se cumplen las condiciones de la invocación activa: están
  visibles todos los personajes necesarios de esa invocación, y todos los
  Portales tienen una carta de personaje visible.
- Si se cumple, la invocación tiene éxito.

![Secuencia del turno: D, E](img/08-secuencia-turno-d-e.jpg)

**D. Reparto de Gemas (si se realiza la invocación)**
- Cada jugador con un Personaje requerido visible y no duplicado en su
  Portal roba al azar y en secreto una Gema de esa Invocación.
- Si un Personaje requerido está duplicado, nadie recibe su Gema y esas
  Gemas se pierden.
- Después de una Invocación exitosa: descarta su carta boca abajo en el
  centro para crear un nuevo Portal central y revela la siguiente Invocación
  de la pila. Coloca a su lado, boca abajo y al azar, sus Gemas.

> **Nota:** las Gemas extra otorgadas por habilidades (Pícaro, Maestro) son
> siempre de valor 1.

> **Ejemplo:** la Invocación requiere Aprendiz, Pícaro y Centinela. Todos
> están visibles y todos los Portales tienen un Personaje visible, pero hay
> dos Pícaros visibles. → Aprendiz y Centinela reciben una Gema de la
> Invocación cada uno. → Los Pícaros no reciben Gemas de la Invocación por
> estar duplicados, pero cada jugador con Pícaro visible gana una Gema de
> valor 1 por su habilidad.

**E. Fin de turno y renovación de mano**
- Al finalizar su turno, cada jugador debe tener dos cartas en su mano,
  siempre que queden cartas en el mazo. Una carta visible y otra oculta.
  - Si le falta la carta visible, roba una y la coloca en su mano visible.
  - Si le falta la carta oculta, roba una y la coloca sin verla (pero el
    resto sí podrá verla).

---

## Habilidades de los personajes

### Modo introductorio

![Habilidades: modo introductorio](img/09-habilidades-modo-introductorio.jpg)

**Cronomante** — Elige un Portal, examina la pila con todas las cartas
jugadas en él y coloca la que elija en la parte superior del Portal. Si hay
cartas ocultas en la pila de un Portal, no podrán voltearse para comprobar
qué personaje era. Si la carta elegida estaba oculta, permanece oculta en la
parte superior.

**Estratega** — Elige dos Portales cualesquiera e intercambia su posición en
la mesa junto con las pilas de todas las cartas jugadas sobre ellos.

**Cronista** — Elige un Portal y toma la carta superior del mismo,
colocándola en su mano con la orientación que corresponda. En la mano
siempre habrá una carta visible y una carta oculta. Si rompe la norma, el
jugador ajusta inmediatamente volteando la carta que prefiera para mantener
una visible y otra oculta.

**Aprendiz** — Elige dos jugadores (puedes elegirte a ti). Ambos intercambian
sus manos completas, sin alterar la orientación de las cartas. Esto
significa que quien podía ver una carta antes del intercambio, seguirá
viéndola después, aunque ya no la tenga. Los jugadores afectados no ganan
información nueva, el resto conocerá todas las cartas de ambas manos.

![Habilidades: Pícaro, Animales, modo normal](img/10-habilidades-picaro-animales-modo-normal.jpg)

**Pícaro** — Si se ejecuta con éxito cualquier invocación y el jugador tiene
un Pícaro visible en su Portal, recibe una Gema de valor 1 (azul),
independientemente de si el Pícaro era o no requisito de la invocación. A
continuación, su carta se gira, quedando oculta sobre su Portal, como si
hubiese desaparecido del lugar sin dejar rastro.

**Animales** — Reena, Sora y Lumo no tienen ninguna habilidad, pero son
adorables.

### Modo normal

**Maestro** — Elige la carta que veas en la mano de otro jugador (la que
ese jugador tiene oculta para sí) y bájala instantáneamente a un Portal de
**ese mismo jugador**, nunca al tuyo. A continuación, ese jugador roba una
carta para reponer su mano. No puedes elegir a un jugador que tenga a la
Clarividente visible, porque no hay ninguna carta de su mano que puedas
ver. Además, si el Maestro es requisito de la Invocación y no hay ningún
Pícaro visible **en toda la mesa**, el jugador que tiene visible al Maestro
en su Portal gana tres Gemas de valor 1 adicionales, además de las de la
Invocación.

> **Cambio respecto a versiones anteriores:** el Maestro tenía únicamente el
> bonus pasivo de las tres Gemas; ahora tiene además una habilidad activa
> (mover una carta visible de la mano de otro jugador directamente al Portal
> de **ese mismo jugador**, no al propio del Maestro — ver la corrección de
> redacción más abajo). Nótese que "la carta que veas en la mano de otro
> jugador" son las cartas que ese jugador tiene ocultas para sí mismo pero
> visibles para el resto — es la única carta de la mano de otro jugador que
> se puede ver. El propio jugador seleccionado repone mano robando del mazo.
>
> **Corrección de redacción 2026-07-21**: esta misma nota decía antes,
> incorrectamente, que la carta bajaba "a su propio Portal" (el del
> Maestro) — contradiciendo el párrafo principal de arriba ("al Portal de
> ese mismo jugador seleccionado"). Verificado con el propietario del
> proyecto: la lectura correcta es la del párrafo principal — la carta baja
> al Portal de la jugadora AFECTADA (dueña de la mano), nunca al del
> Maestro. Se corrige aquí para eliminar la contradicción; el código
> (`js/abilities.js`, `case 'Maestro'`) implementa esta lectura.
>
> **Aclaración 2026-11-05, confirmada con el autor:** el Maestro no puede
> elegir a una jugadora con la Clarividente visible, porque su mano entera
> está oculta para el resto.

**Clarividente** — Mientras un jugador tenga a la Clarividente visible en su
Portal, podrá ver ambas cartas de su mano (la visible y la que era oculta
para él), y los demás jugadores no verán ninguna de ellas. Cuando se deje de
tener visible a la Clarividente, el jugador debe voltear inmediatamente una
carta a su elección, que pasará a estar oculta para él y visible para los
demás.

![Habilidades: Ocultista, Centinela, Metamorfo](img/11-habilidades-ocultista-centinela-metamorfo.jpg)

**Ocultista** — Elige un Portal y cambia la orientación de la carta superior
del mismo: si está visible, pasa a estar oculta; si está oculta, pasa a
estar visible. Las cartas ocultas muestran el reverso del Portal, indicando
que ese Portal no está ocupado por un personaje. Esta habilidad no puede ser
aplicada sobre una Centinela que esté visible.

**Centinela** — Mientras una Centinela esté visible en un Portal de un
jugador, ninguna habilidad puede afectar a sus Portales. Si aparece otra
Centinela visible en cualquier Portal, todas las demás se giran y quedan
boca abajo, de modo que solo puede haber una Centinela visible en mesa. Se
puede jugar una carta sobre una Centinela visible.

**Metamorfo** — Si el Metamorfo está visible en el Portal de un jugador,
este en su turno puede pagar una Gema de valor 1 para que adopte la
identidad de cualquier personaje (no animal). Toma una ficha con la cara del
personaje en quien se transforma y la coloca encima de su carta. No puede
elegir una ficha que ya esté sobre otro Metamorfo: dos Metamorfos no pueden
tener a la vez la misma transformación. Esta transformación no le permite
ejecutar la habilidad del personaje imitado, pero cuenta como dicho
personaje a todos los efectos de la invocación, incluyendo el cumplimiento
de la combinación requerida y el reparto de Gemas. La transformación se
mantiene hasta que el Metamorfo sea tapado por otra carta, volteado
bocabajo o retirado de su Portal: en ese momento la ficha vuelve a la
reserva y, si más adelante el Metamorfo vuelve a quedar visible, es de nuevo
un Metamorfo sin transformar. Si se intercambian Portales completos
(Estratega), la carta no se tapa ni se voltea y conserva su transformación.
También puede transformarse en otro personaje pagando de nuevo su coste.

> **Cambios respecto a versiones anteriores:**
> 1. Antes solo podía transformarse en el personaje concreto que faltase
>    para completar la invocación activa ("Solo puede transformarse si su
>    presencia hace posible completar la invocación"). Esa restricción
>    **desaparece**: ahora puede transformarse en cualquier personaje que
>    no sea animal, en cualquier momento de su turno, sin necesidad de que
>    complete nada.
> 2. Se aclara explícitamente que la transformación es persistente (no es
>    un efecto de un solo uso): dura hasta que se tape la carta o se pague
>    de nuevo el coste para transformarla en otra cosa.
> 3. Detalle de componente físico: se usa una ficha con la cara del
>    personaje imitado, colocada sobre la carta — relevante para cómo debe
>    representarse visualmente en el simulador digital (superponer un
>    icono/etiqueta sobre la carta transformada, y no solo cambiar su
>    nombre internamente sin dejar rastro de que es "en realidad" un
>    Metamorfo).

> **Nota:** si el Metamorfo está en un Portal central costará 2 Gemas de
> valor 1: una por usar una habilidad de un Portal central (o revelando una
> Gema con asterisco) y otra por la habilidad propia de transformarse.

> **Cambio respecto a versiones anteriores (confirmado con el autor,
> 2026-11-05):** antes no se decía qué pasaba con la ficha al voltear o
> retirar el Metamorfo, ni si dos Metamorfos podían imitar al mismo
> personaje. Físicamente, al voltear la carta la ficha cae a la mesa; al
> deslizar un Portal con la Estratega, no.

> **Nota de interpretación — indicación directa del dueño del proyecto:**
> la transformación del Metamorfo es **puramente de apariencia a efectos de
> invocación** (cumplir la combinación requerida y el reparto de Gemas,
> como ya dice el texto principal de esta sección). No concede
> absolutamente ningún otro efecto del personaje imitado, sea del tipo que
> sea:
> - **Ninguna habilidad activa** (esto ya lo decía el texto original: "esta
>   transformación no le permite ejecutar la habilidad del personaje
>   imitado").
> - **Ninguna protección pasiva**: un Metamorfo transformado en Centinela
>   **no** protege los Portales de su dueña — solo una Centinela real y
>   visible lo hace.
> - **Ningún bonus pasivo**: transformarse en Pícaro no otorga la Gema de
>   valor 1 al completarse una invocación; transformarse en Maestro no
>   otorga el bonus pasivo de tres Gemas.
> - **Ninguna restricción asociada al personaje imitado**: Ocultista **sí**
>   puede aplicarse sobre un Metamorfo transformado en Centinela, porque no
>   es una Centinela de verdad — la restricción "no puede aplicarse sobre
>   una Centinela que esté visible" no se activa por apariencia, solo por
>   identidad real.
>
> Si en el futuro se decide que algún efecto pasivo o de protección SÍ debe
> seguir a la apariencia en vez de a la identidad real, esto debe
> corregirse aquí explícitamente antes de implementarlo — hoy la regla es
> "ninguno". **Corrección 2026-07-21:** el simulador ya separa identidad
> real (`.name`, nunca sobrescrito) de apariencia (`.aspecto`) en el modelo
> de datos de la carta — ver `docs/DEUDA_TECNICA.md` ítem 14 (resuelto) para
> el detalle de qué comprobación mira cada campo. Sigue pendiente, aparte,
> la representación visual (ficha superpuesta con transparencia), ver
> `docs/MEJORAS_FUTURAS.md`.

![Habilidades: Metamorfo (continuación), Entusiasta y final de partida](img/12-habilidades-entusiasta-final-partida.jpg)

**Entusiasta** *(expansión, ver [Variantes](#variantes-y-modos-de-juego))* —
Si se ejecuta una invocación con éxito y un Entusiasta está bocarriba en un
Portal, el jugador que lo tenga en su Portal pierde una Gema de valor 1. No
se da cambio: si no tiene ninguna Gema de valor 1, el efecto no se aplica y
no pierde ninguna Gema. Es lo último que se resuelve en la invocación,
después del reparto de Gemas y de los bonus del Pícaro y del Maestro. Un
Entusiasta en un Portal central no hace nada. El Metamorfo no puede
transformarse en Entusiasta.

> **Cambio respecto a versiones anteriores (confirmado con el autor,
> 2026-11-05):** antes decía "(o mayor y toma el cambio)". El Entusiasta
> ya está en el simulador (expansión opcional del menú de inicio).
>
> **Aclaraciones de Julio, 2026-11-07:** el Entusiasta se resuelve el
> último, no actúa en Portales centrales y no es una transformación válida
> del Metamorfo.

---

## Final de la partida

La partida puede terminar de dos maneras:

- Cuando se ha realizado con éxito la última invocación (normalmente
  Invocación A).
- Cuando, al inicio de su turno, un jugador no tiene cartas en la mano para
  poder jugar.

En cualquiera de estos casos, la partida finaliza y se procede al recuento
de Gemas mágicas que cada jugador debe mostrar bocarriba.

El jugador con la mayor suma de Gemas mágicas acumuladas al final del juego
es el ganador.

En caso de empate en la suma de Gemas, se comprueba quién ha participado en
más invocaciones diferentes. Si el empate persiste, quién tiene la Gema de
mayor valor de la última invocación. Si el empate persiste, se repite el
proceso para las invocaciones anteriores. Si se mantiene el empate, se
comparte la victoria.

---

## Variantes y modos de juego

![Variantes y modos de juego](img/13-variantes-modos-juego.jpg)

### Variante para 2 jugadores

- Se juega con las mismas reglas generales.
- Compatible con partidas introductorias o normales, y con todos los modos
  descritos a continuación.
- Cada jugador recibe dos cartas de Portal al inicio de la partida, por lo
  que tendrá habitualmente dos personajes visibles, uno en cada Portal.
- Únicamente podrá realizar la habilidad de uno de los personajes de uno de
  sus Portales en cada turno.

### Variante por equipos (2 vs 2)

- Los dos jugadores de cada equipo se sientan alternos en la mesa para que
  no jueguen turnos consecutivos el mismo equipo.
- Las reglas básicas del juego no cambian. Los Portales siguen perteneciendo
  a cada jugador, por tanto, las habilidades las realiza el jugador
  propietario del Portal.
- Al final de la partida, se suman las Gemas mágicas conseguidas por ambos
  integrantes de cada equipo. Gana el equipo cuya suma total de Gemas sea
  superior a la del equipo contrario.

> **Nota de interpretación (simulador, 2026-12-25; pendiente de confirmar con el
> autor):** el reglamento no dice cómo se desempata por equipos. El simulador
> aplica la cadena de desempate habitual a las Gemas reunidas de cada equipo;
> una invocación en la que participan los dos integrantes cuenta una sola vez.
> Esta variante no se ofrece en el Modo experto.

### Expansión: el Entusiasta

- En cualquiera de las variantes y modos de juego, se puede introducir el
  personaje del Entusiasta.
- Se barajan los dos Entusiastas con el mazo **antes** de apartar las cartas
  al azar del modo elegido, así que alguno puede quedarse fuera de la
  partida (Julio, 2026-11-07).

![Modo avanzado y modo experto](img/14-modo-avanzado-experto.jpg)

### Modo avanzado

- Se juega con todas las cartas, incluidos los Animales, excepto el
  Entusiasta.
- Se baraja el mazo y se extraen dos cartas al azar que **no** se usan esta
  partida, igual que en Modo normal (confirmado el 2026-11-07).
- Se puede jugar con cualquiera de los tres sets de invocaciones.
- Opcionalmente, se puede añadir la cuarta invocación (Madain) como
  invocación final, igual que en Modo experto (decisión de Julio,
  2026-11-07).

> **Cambio respecto a versiones anteriores:** antes se excluían expresamente
> los dos Metamorfos, se descartaban 4 cartas al azar del resto del mazo y
> luego se reincorporaban los Metamorfos. Ahora es un único paso: se baraja
> todo el mazo (Metamorfos incluidos desde el principio) y se apartan 2
> cartas al azar.

### Modo experto

- Se juega con todas las cartas excepto: Entusiasta.
- No se extraen cartas en esta partida.
- Además de las tres invocaciones del set elegido, se añade la cuarta
  invocación, llamada **"Asterisco"** `*`, como invocación final.
- Esta invocación consta de Metamorfo y los tres Animales diferentes, y
  otorga Gemas de mayor puntuación (11, 12, 12, 12, 13). En esta invocación,
  el Metamorfo debe conservar su aspecto natural para llevar a cabo la
  invocación.
- Se crea un jugador autómata central que puede ganar la partida, haciendo
  perder al resto, si consigue la mayor cantidad de Gemas.
- Si en algún Portal central había algún personaje participante (y no
  repetido) al realizarse una invocación, el autómata gana las Gemas
  correspondientes (las **habilidades pasivas** de obtención de Gemas de
  Pícaro y Maestro también surten efecto para el autómata).
- Al finalizar la partida, el jugador con MENOS puntuación PUEDE
  intercambiar todas sus Gemas por todas las del autómata. Si varios
  jugadores empatan con la menor puntuación, cada uno puede puntuar con las
  Gemas del autómata; si así ganan, la victoria es compartida.
- Si el autómata empata con un jugador en el primer puesto, se aplica el
  desempate habitual (invocaciones distintas, Gema de mayor valor de la
  última invocación...). Si el autómata gana, pierden todos los jugadores.
- Se puede jugar con cualquiera de los tres sets de invocaciones.
- Los Portales centrales, ahora del autómata, siguen teniendo el coste de
  una Gema unitaria para realizar la habilidad de uno de sus personajes.

> **Cambio respecto a versiones anteriores:** se nombra formalmente la 4ª
> invocación ("Asterisco"), se aclara que en este modo no se aparta ninguna
> carta al preparar el mazo, y se precisa que solo las **habilidades
> pasivas** de Pícaro y Maestro (el bonus de Gemas) surten efecto para el
> autómata — no su nueva habilidad activa (el Maestro no tiene turno propio
> en el que activarla).

> **Nota:** este modo de juego hará que el jugador que vaya en desventaja
> pueda ganar la partida si hace que el autómata gane más puntos que el
> resto de jugadores durante la partida y luego le intercambia las Gemas.

---

## Glosario

![Glosario (1)](img/15-glosario-1.jpg)

**Carta visible** — Carta que el jugador puede ver en su mano, es decir, ve
el personaje. Se mantiene de forma que el reverso (Portal vacío) esté
visible para las demás.

**Carta oculta** — Carta que el jugador no puede ver en su mano, pero que el
resto de jugadores sí puede ver. Se mantiene en la mano con el reverso
(Portal vacío) visible para su propietario.

**Portal** — Área de juego donde se colocan las cartas de personaje formando
una pila. Puede ser propio, de otro jugador o central.

**Portal personal** — El área de juego vinculada a cada jugador,
representada por una carta de Portal. Cada jugador tiene uno o más Portales
propios donde se colocan los personajes apilados que él juega o que otros
jugadores colocan en su zona.

**Carta de ayuda** — Carta que contiene un resumen de reglas y habilidades.

**Invocación** — Combinación de los personajes visibles requeridos para que
una criatura sea invocada y se repartan las Gemas mágicas de su color
asociado.

**Gema mágica** — Recurso que se obtiene como recompensa tras una invocación
exitosa. Determina la victoria al final de la partida.

**Gema mágica unitaria** — Recurso que se obtiene como recompensa por
habilidades de algunos personajes (Pícaro y Maestro) y que suele servir como
medio de pago para realizar habilidades de personajes de Portales
centrales, por el Metamorfo o por el Entusiasta.

![Glosario (2) y primeras FAQ](img/16-glosario-2-faq-1.jpg)

**Duplicado** — Cuando un mismo personaje aparece visible en más de un
Portal. En ese caso, la criatura invocada no otorga Gemas por ese personaje.
Solo los personajes únicos visibles reciben la recompensa.

**Metamorfo** — Personaje especial que puede adoptar la identidad de otro
personaje pagando una Gema de valor 1, sin copiar la habilidad del personaje en que se
transforma.

**Norma de visibilidad** — Siempre que una carta cambie de mano (por
ejemplo, con la habilidad del Aprendiz), se mantiene su orientación
original. Es decir, "si la veías, la sigues viendo; si no la veías, sigues
sin verla".

---

## Preguntas y respuestas frecuentes

**¿Puedo jugar una carta que no sé qué personaje es?**
Sí. En tu turno debes jugar una de tus dos cartas: puedes elegir la que ves
o la que está oculta para ti, aunque no conozcas su identidad. Puedes
jugarla en tu Portal, en uno central o en el de otro jugador.

**¿Qué pasa si coloco una carta en el Portal de otro jugador?**
La carta se juega siempre de forma visible, y el jugador propietario de ese
Portal podrá ejecutar la habilidad de ese personaje en su turno.

**¿Se puede usar la habilidad de un personaje contra un Portal protegido por
la Centinela?**
No. Mientras una Centinela esté visible en un Portal, ninguna habilidad
puede afectar a ese Portal, incluidas las que provienen de otros jugadores.

**¿Cómo se puede "neutralizar" a una Centinela que está protegiendo un
Portal?**
Hay dos formas: (1) jugando otra Centinela en otro Portal (todas las
anteriores se giran y quedan ocultas automáticamente); (2) jugando una carta
de personaje sobre la Centinela visible, cubriéndola.

![FAQ (2)](img/17-faq-2.jpg)

**¿Qué ocurre si hay más de una Centinela visible a la vez?**
No puede ocurrir. Si se juega una nueva Centinela, todas las demás Centinelas
visibles se giran y pasan a estar ocultas, quedando solo una activa.

**¿Cuándo se considera que una invocación es válida?**
Cuando están visibles los personajes necesarios en Portales distintos, y
todos los Portales tienen al menos un personaje visible. Es decir, tanto los
Portales de los jugadores como los centrales.

**¿Qué significa que un personaje esté duplicado en una invocación?**
Si un personaje necesario para una invocación aparece visible en más de un
Portal, no otorga Gemas a nadie. Solo se recompensa a quienes tienen
personajes únicos visibles implicados en la invocación.

**¿El Metamorfo puede copiar a cualquier personaje en cualquier momento?**
No, solamente en el turno del jugador y siempre que esté visible en su
Portal y este decida pagar una Gema de valor 1. Toma una ficha con la cara del
personaje en quien se transforma y la coloca sobre su cara. No ejecuta la
habilidad del personaje imitado, pero cuenta como tal para cumplir la
invocación y recibir Gemas si corresponde.

**¿Puedo pagar con Gemas que no sean de valor 1?**
No. En el juego no se da cambio: todos los pagos (Portales centrales,
Metamorfo y Entusiasta) se hacen con Gemas azules de valor 1. Para activar
la habilidad de un Portal central también puedes revelar tu Gema con
asterisco.

> **Cambio respecto a versiones anteriores (decisión del dueño del
> proyecto, 2026-11-05):** antes esta respuesta decía que sí, mostrando la
> Gema de color y cambiándola por Gemas unitarias que sumasen su valor.

**¿Puedo usar habilidades sobre una carta oculta sobre un Portal que no veo
cuál es?**
Sí, de hecho puede resultarte muy útil girar la carta con el Ocultista, o
llevarte esa carta a tu mano con la Cronista. Aunque no veas qué personaje
es, puede que lo recuerdes.

![FAQ (3)](img/18-faq-3.jpg)

**¿Puedo hablar, negociar o mentir durante la partida?**
Sí. Forma parte de la estrategia. Puedes decir la verdad o engañar sobre qué
cartas tienes o qué jugadas pretendes hacer. Así como incitar a otros
jugadores a realizar ciertas jugadas que te pueden beneficiar a ti (o a
ambos).

**¿Qué pasa si un jugador se queda sin cartas en la mano?**
Si ocurre al final de su turno y hay cartas en el mazo, repone su mano
completa. Si ocurre al inicio de su turno y no puede jugar, la partida
termina inmediatamente.

**¿Qué pasa si un jugador roba una carta y la coloca en su mano con la
orientación incorrecta (visible/oculta)?**
Devuelve la carta al mazo, barájalo y roba otra con la orientación correcta
(visible si falta la carta conocida, oculta si falta la carta que no puede
ver). Siempre debe tener una carta visible y una carta oculta.

**En una partida a 2 jugadores, ¿la Centinela protege solo el Portal en el
que está o ambos Portales del mismo jugador?**
Protege ambos Portales del jugador. En el modo de 2 jugadores, la Centinela
extiende su protección a todos los Portales de su propietario.

**¿Una Centinela en un Portal central protege ese Portal?**
No. La Centinela protege al jugador en cuyo Portal está (todos sus
Portales). En un Portal central no protege a nadie, así que cualquier
habilidad puede aplicarse sobre ese Portal central. Lo único que sigue
vigente es la restricción propia del Ocultista: no puede girar una Centinela
visible, esté donde esté.

> **Aclaración del dueño del proyecto (2026-11-12):** el simulador
> protegía antes el Portal central que tuviera una Centinela visible.

**¿Qué ocurre exactamente cuando la Aprendiz intercambia las manos de dos
jugadores?**
Los dos jugadores intercambian sus cartas tal como están, manteniendo la
orientación: quien podía ver una carta antes del intercambio, la sigue
viendo. Por eso, los jugadores objetivo del intercambio no ganan
información, pero el resto de jugadores sí sabrá con exactitud qué
personaje tiene cada uno.
