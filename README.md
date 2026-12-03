# Contador de derechos perdidos

Web estática que responde a una pregunta: ¿han quitado PP y Vox alguno de los derechos que la izquierda y Amnistía Internacional dicen que perderemos tras las elecciones del 29 de noviembre de 2026? La respuesta sale del BOE, no de una opinión.

## Cómo funciona

- `src/data/rights.ts` es la lista editorial: cada derecho (con la frase que completa «¿Todavía puedo…?»), quién avisa de que se perderá (con enlace), qué proponen PP y Vox, la ley estatal que lo recoge (identificador del BOE) y los veredictos sobre cada cambio.
- `scripts/check-boe.ts` consulta la API de datos abiertos del BOE y escribe `src/data/boe-watch.json`:
  - si cada ley está derogada y qué normas publicadas después del 29-N la modifican (legislación consolidada);
  - qué disposiciones generales del diario citan esas leyes o las palabras clave del derecho (sumario diario, desde el 29-N);
  - cuántos diarios y disposiciones generales publica el BOE cada día leído.
  Si una petición falla o la respuesta no tiene la forma esperada, el script falla sin escribir nada.
- La web cuenta un derecho como perdido solo cuando un cambio del BOE tiene el veredicto `suprime` o `recorta`. Un cambio sin veredicto deja el derecho en «Cambio por revisar» y la respuesta en «Por confirmar».
- `src/data/milestones.ts` guarda las fechas de la legislatura (Cortes, investidura, toma de posesión) que muestra el calendario de la portada. Se actualiza a mano: cuando se sepa la fecha de la investidura o de la toma de posesión, ponla con su fuente; los 100 días se calculan solos.
- `src/data/blacklist.ts` asocia los perfiles de «¿Estás en la lista negra?» con los derechos que les afectan. Un perfil que nombra un derecho que no existe hace fallar la compilación.

## Páginas

- `/`: la respuesta, los días sin perder ningún derecho, el ritmo de la motosierra, lo que ha publicado el BOE, el embudo del titular al BOE, los derechos, el calendario y la hemeroteca.
- `/estado/`: los derechos como una página de estado de servidores, con una barra por día. Un día sin leer en el BOE sale en gris.
- `/derechos/<id>/`: la ficha de cada derecho, con su certificado de vigencia (`certificado.png`, que también es su tarjeta para redes) y el seguimiento del envío.
- `/lista-negra/` y `/quiniela/`: funcionan en el navegador y guardan la elección en la dirección, para poder compartirla.

## Tareas

```sh
pnpm install
pnpm check:boe   # consulta el BOE y actualiza src/data/boe-watch.json
pnpm build       # comprueba tipos y genera dist/
pnpm lint
pnpm dev
```

## Revisar un cambio del BOE

`.github/workflows/check-boe.yml` consulta el BOE cada mañana, sube `boe-watch.json` si cambia y abre una incidencia con los cambios nuevos. Para cada uno, añade su veredicto en `reviews` del derecho afectado:

```ts
reviews: {
  'BOE-A-2027-1200': { verdict: 'suprime', date: '2027-01-21', note: 'Deroga la ley entera.' },
},
```

Veredictos: `suprime`, `recorta` (cuentan como perdido), `no_afecta`, `amplia`. Un veredicto con un identificador que no corresponde a ningún cambio encontrado para ese derecho hace fallar la compilación.

Cuando PP o Vox registren una iniciativa en las Cortes o el Gobierno apruebe un proyecto, cambia `stage` a `en_tramite` con su fuente.

## Publicación

La web está en https://derechos.derrumbar.top, en Coolify sobre el servidor `docker`. Coolify construye el `Dockerfile` (Astro compilado y servido con nginx, con `/health` para su comprobación) en cada push a `main`, que le llega por un webhook de GitHub. La comprobación diaria del BOE hace un commit cada mañana, así que la web se reconstruye a diario aunque no haya cambios.
