# Contador de derechos perdidos

Web estática que responde a una pregunta: ¿han quitado PP y Vox alguno de los derechos que la izquierda y Amnistía Internacional dicen que perderemos tras las elecciones del 29 de noviembre de 2026? La respuesta sale del BOE, no de una opinión.

## Cómo funciona

- `src/data/rights.ts` es la lista editorial: cada derecho (con la frase que completa «¿Todavía puedo…?», el nombre por el que se busca, `topic`, y el día en que entró en la lista, `listedOn`), quién avisa de que se perderá (con enlace), qué proponen PP y Vox, la ley estatal que lo recoge (identificador del BOE) y los veredictos sobre cada cambio.
- `scripts/check-boe.ts` consulta la API de datos abiertos del BOE y escribe `src/data/boe-watch.json`:
  - si cada ley está derogada y qué normas publicadas después del 29-N la modifican (legislación consolidada);
  - qué disposiciones generales del diario citan esas leyes o las palabras clave del derecho (sumario diario, desde el 29-N);
  - cuántos diarios y disposiciones generales publica el BOE cada día leído.
  Si una petición falla o la respuesta no tiene la forma esperada, el script falla sin escribir nada.
- La web cuenta un derecho como perdido solo cuando un cambio del BOE tiene el veredicto `suprime` o `recorta`. Un cambio sin veredicto deja el derecho en «Cambio por revisar» y la respuesta en «Por confirmar».
- `src/data/milestones.ts` guarda las fechas de la legislatura (Cortes, investidura, toma de posesión) que muestra el calendario de la portada. Las fechas de la investidura y de la toma de posesión se ponen a mano, con su fuente, cuando se conocen; los 100 días se calculan solos.
- Una página se sirve durante un día o más después de compilarse, así que el navegador recalcula lo que depende de la fecha. Un script en línea al principio de `Layout.astro` corrige antes de pintar los contadores de días y la fecha de la cabecera, y marca la comprobación antigua; otro en `index.astro` abre la fila de un derecho al llegar con su enlace (`/#aborto`). El cartel de días sin perder derechos y el ritmo de la motosierra se recalculan después, con el script de la portada.
- `src/data/blacklist.ts` asocia los perfiles de «¿Estás en la lista negra?» con los derechos que les afectan. Un perfil que nombra un derecho que no existe hace fallar la compilación.

## Páginas

- `/`: la respuesta, los días sin perder ningún derecho, el ritmo de la motosierra, lo que ha publicado el BOE, el embudo del titular al BOE, los derechos, el calendario y la hemeroteca.
- `/estado/`: los derechos como una página de estado de servidores, con una barra por día. Un día sin leer en el BOE sale en gris.
- `/derechos/<id>/`: la ficha de cada derecho, con su certificado de vigencia (`certificado.png`, que también es su tarjeta para redes), el seguimiento del envío, cuyo código de barras (Code 39, `src/lib/code39.ts`) lleva el identificador de la ley en el BOE y se puede leer con un escáner, y la lista de los demás derechos, con los que comparten ley primero.
- `/lista-negra/` y `/quiniela/`: funcionan en el navegador y guardan la elección en la dirección, para poder compartirla.

## Diseño

- `src/styles/global.css` tiene la paleta (tinta sobre papel, el violeta del sello de registro y el rojo solo para un derecho perdido), en claro y en oscuro, y los estilos de las piezas que se repiten: la respuesta a todo el ancho, el sello con la fecha de la comprobación, el cartel de días sin perder derechos, las casillas que se marcan con una cruz y la papeleta de la quiniela. `src/lib/share-card.ts` repite los colores del modo claro para las tarjetas PNG.
- La tipografía es Archivo, con su eje de anchura, servida desde la propia web (`@fontsource-variable/archivo`): ancha para respuestas y cifras, normal para leer y estrecha para fechas y rótulos. Lo único que la web pide a otro servidor es el script de Umami (ver «Buscadores y visitas»).
- Hasta que Archivo llega se ve una fuente del sistema (Arial, o Roboto en Android) escalada a las medidas de Archivo, para que el texto no cambie de sitio cuando la sustituye. Al principio de `global.css` hay una regla `@font-face` por cada combinación de ancho y peso que usa la web; una combinación nueva usa la más cercana hasta que se mida la suya, como explica el comentario. La respuesta y las cifras del cartel, en el corte ancho, no se escalan: su caja tiene el tamaño fijado.
- `src/components/Section.astro` da a cada sección su título en una columna lateral, y `src/components/StageMeter.astro` dibuja en cuatro casillas hasta dónde ha llegado un derecho.
- La hoja de estilos va dentro de cada página (`inlineStylesheets` en `astro.config.mjs`), para que la primera visita no espere a otra petición.

## Buscadores y visitas

- Cada página tiene un `<title>` escrito para la búsqueda que debe responder y una descripción propia. El de una ficha es «`topic`: ¿qué ha cambiado con PP y Vox?»; su `<h1>` sigue siendo la pregunta «¿Todavía puedo…?», y la descripción empieza por la respuesta.
- `src/lib/seo.ts` genera los datos estructurados (JSON-LD) que `src/layouts/Layout.astro` pone en cada página: la web y quien la publica, la página y su ruta desde la portada y, en las fichas, un `Article` con las leyes del BOE que vigila. La fecha de modificación de todas las páginas es la de la última comprobación del BOE, que es la que muestran.
- `@astrojs/sitemap` escribe `sitemap-index.xml` con todas las páginas y esa misma fecha, y `src/pages/robots.txt.ts` lo anuncia. nginx redirige las direcciones sin barra final (`/estado`) a la que la lleva, para que cada página tenga una sola dirección. `/derechos/` redirige a la lista de la portada, que enlaza cada ficha sin repetir su contenido: así cada derecho tiene una sola página que responda a su búsqueda.
- Las visitas se cuentan con Umami, alojado por nosotros y sin cookies. `src/lib/analytics.ts` tiene la dirección de su script, el identificador de la web y los eventos: `fuente_boe` (clic en un enlace a boe.es, con el identificador del documento), `compartir` (abrir el tuit o copiar el enlace de una papeleta) y `certificado` (descarga, con el derecho). Solo envía datos la web publicada (`data-domains`), y las direcciones van sin su parte `?…`, porque `?soy=` y `?derecho=` dicen lo que alguien ha marcado o apostado. El pie de cada página lo cuenta; si cambia lo que se mide, hay que cambiar también ese texto.

## Tareas

```sh
pnpm install
pnpm check:boe        # consulta el BOE y actualiza src/data/boe-watch.json
pnpm pending:reviews  # lista los cambios del BOE que aún no tienen veredicto
pnpm build            # comprueba tipos y genera dist/
pnpm lint
pnpm dev
```

## Mantenimiento

`.github/workflows/check-boe.yml` consulta el BOE cada mañana, sube `boe-watch.json` si cambia y abre una incidencia con los cambios nuevos. El resto lo hace un agente siguiendo `AGENTS.md`: dar un veredicto a cada cambio (`suprime`, `recorta`, `no_afecta` o `amplia`), poner las fechas del calendario y marcar un derecho como «En trámite» cuando haya una iniciativa en las Cortes. `CLAUDE.md` solo importa `AGENTS.md`, para que Claude Code lea las mismas instrucciones.

## Publicación

La web está en https://derechos.derrumbar.top. Cada push a `main` construye el `Dockerfile` (Astro compilado y servido con nginx, con compresión gzip, la redirección a la barra final y `/health` para comprobar que responde) y publica la imagen. La comprobación diaria del BOE hace un commit cada mañana, así que la web se reconstruye a diario aunque no haya cambios.
