# Contenido histórico

El contenido editable está dividido por períodos en `src/events/`, `src/content/stories/` y `src/content/places/`. El selector usa años negativos para fechas a. C.; los rangos `startYear` y `endYear` incluyen ambos extremos. Los acontecimientos conservan la línea del tiempo original. Las historias sin una ficha editorial muestran el texto original y no inventan detalles.

Para añadir acontecimientos, edita el archivo JSON del período correspondiente en `src/events/`, o crea otro archivo `.json` en esa carpeta con un arreglo de objetos `{ "year": 1848, "date": "1848", "text": "..." }`. Los archivos se cargan automáticamente en orden alfabético. Las historias y lugares también se descubren automáticamente: añade un archivo `.ts` que exporte por defecto un arreglo `Story[]` o `Place[]`, respectivamente, o edita uno existente. Los tipos están en `src/content/types.ts`; `src/story-data.ts` solo reúne las exportaciones.

- `stories`: enlaza `year` y `eventText` exactamente con una entrada de los archivos JSON en `src/events/`; añade un identificador estable, título, resumen, detalle opcional y `placeIds`. Puede incluir fuentes `{ title, url }`.
- `places`: cada lugar tiene ID, nombre, tipo, coordenadas `[longitud, latitud]`, descripción opcional, fechas opcionales y fuentes. Solo aparece cuando una historia lo enlaza y la fecha está dentro de su rango.
- `territoryProfiles` en `src/content/territory-profiles.ts`: usa `source: 'world'` para la geografía moderna `source: 'historical1492'` para la capa histórica de 1494, o `source: 'territoryOverlays'` para otras reconstrucciones;  `featureName` debe coincidir con el campo `name` o `Name` del GeoJSON. El perfil activo es el que contiene el año seleccionado. Los campos `ruler`, `peoples`, `languages`, `population` y `description` admiten `{ value, note?, sources? }`. Los campos ausentes se muestran como «Información por añadir».

Ejemplo de estructura para completar con investigación propia (no se carga automáticamente):

```ts
{ id: 'perfil-ejemplo', source: 'world', featureName: 'Peru', startYear: 1800, endYear: 1801,
  ruler: { value: 'Dato por investigar', note: 'Indicar incertidumbre', sources: [{ title: 'Fuente', url: 'https://example.org' }] } }
```

La capa histórica disponible es una aproximación de 1492 aplicada a 1494; los demás años muestran geometría moderna. Los datos vacíos no implican que un país moderno existiera como territorio histórico.
## Capas de comparación territorial

`public/territory-overlays.geojson` contiene extractos del conjunto Aligned Cliopatria v1.2, UC Merced GIS Center, CC BY 4.0 (https://github.com/ucmerced-giscenter/cliopatria). Son reconstrucciones aproximadas, no fronteras definitivas. Cada geometría tiene una propiedad `scenario` y conserva su nombre y año de origen. En `src/content/territory-overlays.ts`, añade la leyenda, fecha real de la reconstrucción, foco y explicación a `overlays`, y enlaza el ID de historia al escenario en `overlayForStory`. Si el año de la geometría es anterior o posterior al acontecimiento, indícalo explícitamente.

Actualmente existen comparaciones seleccionadas para ciudades mayas, la Triple Alianza, el Estado inca, México, Gran Colombia, La Española y Bolivia. Las demás fechas mantienen las fronteras modernas de referencia hasta que se añada una reconstrucción adecuada.

Los nombres mostrados sobre las reconstrucciones proceden del nombre de la entidad en Cliopatria y un diccionario de traducción. Sin geometría histórica verificable, las etiquetas coloniales sobre países modernos indican explícitamente «referencia» y no trazan una jurisdicción precisa. El punto de llegada de Caboto es debatido: los marcadores son referencias, no una ruta demostrada. AP significa años antes del presente, tomando 1950 como referencia; las posiciones cronológicas son aproximadas.
