# Mantenimiento del contador

Esta web cuenta los derechos que PP y Vox han quitado según el BOE. Su valor está en que cada cifra se pueda comprobar, así que no publiques nada que no hayas leído en la fuente. Qué hace cada archivo está en `README.md`. Aquí están las tareas periódicas, que hace un agente.

## Rutina

1. `git pull` en `main` y `pnpm install`. Si `checkedAt` de `src/data/boe-watch.json` no es de hoy y en Madrid ya son las 12:00 o más tarde, la acción diaria no ha corrido o ha fallado. Lánzala con `gh workflow run check-boe.yml`, espera a que termine (`gh run watch <id> --exit-status`) y vuelve a hacer `git pull`. Si falla, abre una incidencia con el error.
2. `pnpm pending:reviews` lista todos los cambios del BOE sin veredicto, agrupados por derecho. Sale con estado 1 si hay alguno. Ese listado es la cola de trabajo. Las incidencias «Revisar cambios del BOE del …» que abre `.github/workflows/check-boe.yml` solo traen los cambios nuevos de cada día (`gh issue list --state open`).
3. Pon un veredicto a cada cambio pendiente (ver «Veredictos»).
4. Investiga lo que no llega por el BOE (ver «Investigación»).
5. `pnpm build` y `pnpm lint` deben terminar sin errores, avisos ni sugerencias. `pnpm pending:reviews` debe decir «Nada pendiente de revisar», salvo lo que dejes pendiente a propósito.
6. Publica (ver «Publicar»).

No ejecutes `pnpm check:boe` para actualizar los datos: lo hace la acción de GitHub cada mañana. Ejecútalo solo después de cambiar `laws` o `keywords` de un derecho, y sube el `boe-watch.json` que genere junto con ese cambio.

## Investigación

Cada día, además de los cambios pendientes, busca en fuentes primarias (BOE, Congreso, Senado, La Moncloa) y en prensa de las últimas 48 horas:

- la fecha de la investidura y la de la toma de posesión del Gobierno (ver «Calendario»);
- proposiciones o proyectos de ley que cambien lo que dice `today` de un derecho (ver «Fase de cada derecho»);
- normas que quiten o recorten uno de los derechos sin citar sus leyes ni sus palabras clave, y que por eso no haya encontrado `check:boe`. Si aparece una, no pongas veredicto: abre una incidencia con el enlace, porque hay que añadir la ley o la palabra clave al derecho;
- avisos nuevos de partidos, sindicatos, ONG o medios sobre derechos que no vigilamos. No los añadas: apúntalos en el informe del día, porque añadir un derecho lo decide una persona.

Todo lo que cambies en la web sale de una fuente que hayas abierto y leído tú, no de un resumen ni de lo que diga otro agente.

## Veredictos

Un veredicto se apunta en `reviews` del derecho, en `src/data/rights.ts`. La clave es el identificador del cambio en el BOE:

```ts
reviews: {
  'BOE-A-2027-1200': { verdict: 'recorta', date: '2027-01-21', note: 'El artículo 3 permite a las mutuas dar el alta en bajas por trastornos musculoesqueléticos.' },
},
```

Cómo revisar un cambio:

1. Abre el texto de la norma en el BOE (`https://www.boe.es/diario_boe/txt.php?id=<identificador>`). Para ver la ley ya modificada, abre la versión consolidada (`https://www.boe.es/buscar/act.php?id=<ley>`). No juzgues por el título ni por el resumen del listado.
2. Compara lo que cambia con el campo `today` del derecho, que dice qué garantiza hoy la ley. El veredicto se refiere solo a eso, no a la ley entera.
3. Elige el veredicto:
   - `suprime`: el derecho de `today` deja de existir, porque se deroga la ley o el precepto que lo da y nada lo sustituye.
   - `recorta`: el derecho sigue, pero llega a menos gente, pide más requisitos, da menos o dura menos. Si una norma amplía una parte y recorta otra, el veredicto es `recorta`, y la nota cuenta las dos.
   - `no_afecta`: toca la ley, pero no lo que dice `today`. Pasa a menudo con cambios técnicos, con otros artículos de la misma ley y con coincidencias de una palabra clave en el título.
   - `amplia`: el derecho llega a más gente o da más.
4. Escribe la nota en español, en una o dos frases: qué cambia y en qué artículo, sin opinar. `date` es la fecha de hoy en Madrid.

Reglas:

- Si un mismo cambio sale en varios derechos, cada derecho necesita su propio veredicto, y pueden ser distintos. Ahora comparten ley pensiones y bajas (la Ley General de la Seguridad Social) y protesta y expresión (el Código Penal). Un cambio en las bajas puede recortar `bajas` y no tocar `pensiones`.
- Una coincidencia del sumario (sale como «sumario» en `pending:reviews`) suele volver días después como cambio consolidado con el mismo identificador. El veredicto que ya tenga le sirve también entonces.
- Si una ley figura como derogada, lo normal es que también aparezca la norma que la deroga, y esa es la que lleva el veredicto. Si la sustituye otra ley que mantiene el derecho, cambia el identificador en `laws`, ejecuta `pnpm check:boe` y pon `no_afecta` a la norma que derogó la anterior. Si la ley figura como derogada sin ninguna norma que lo explique, no inventes un veredicto: déjala pendiente y cuéntalo en la incidencia.
- Un veredicto `suprime` o `recorta` necesita dos lecturas independientes del texto del BOE, cada una de un modelo de un proveedor distinto, y la segunda sin ver la primera. Si no coinciden, no pongas ninguno.
- Si dudas entre dos veredictos o no puedes leer el texto completo, no pongas ninguno. Deja el cambio pendiente, que la web muestra como «Por confirmar», y explica la duda en la incidencia.
- `pnpm build` falla si un veredicto usa un identificador que no corresponde a ningún cambio encontrado para ese derecho. No toques `boe-watch.json` a mano para que compile.

## Calendario

`src/data/milestones.ts` guarda las fechas de la legislatura que muestra la portada. Cada fecha nueva lleva su fuente en `source`, y cuando una fecha se rellena se borra su `pendingNote`.

- **Investidura.** Pon la fecha de la votación en la que el Congreso da la confianza al candidato. La fuente es el BOE del real decreto que lo nombra presidente del Gobierno, que se publica uno o dos días después.
- **Toma de posesión del Gobierno.** Pon en `governmentTakesOffice` el día en que toman posesión los ministros, con el BOE de sus nombramientos como fuente. Los primeros 100 días se calculan solos a partir de esa fecha.
- Si pasan dos meses desde la primera votación sin investidura, el artículo 99.5 de la Constitución obliga a repetir las elecciones. Entonces no cambies el calendario: abre una incidencia, porque eso lo decide una persona.

## Fase de cada derecho

Cuando PP o Vox registren en las Cortes una proposición de ley, o el Gobierno apruebe un proyecto de ley, que cambie lo que dice `today` de un derecho, pon su `stage` en `en_tramite`. Explica en `stageNote` qué iniciativa es y añade su página del Congreso o del Senado a `stageSources`. Una declaración o una entrevista no basta.

## Publicar

- Los veredictos `no_afecta` y `amplia`, las fechas del calendario y los cambios de `stage` van en un commit directo a `main`. Cada push a `main` despliega la web. Si el commit resuelve una incidencia, pon `Closes #<número>` en el mensaje, y GitHub la cerrará al subirlo.
- Un veredicto `suprime` o `recorta` cambia la cifra de la portada y pone a cero los días sin perder derechos. Va en una rama propia y una pull request con el enlace al BOE y el artículo afectado. No la fusiones: la fusiona una persona.
- Los mensajes de commit van en inglés y en imperativo, como los anteriores («Review BOE changes of 2027-01-21»).
- No edites `src/data/boe-watch.json` ni el flujo de GitHub para tapar un fallo. Si la acción diaria falla, abre una incidencia con el error.

## Astro

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
