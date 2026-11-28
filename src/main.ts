import type { Feature, Polygon, MultiPolygon } from 'geojson'
import * as maplibregl from 'maplibre-gl'
import { geoMercator, geoPath } from 'd3-geo'
import { stories, places as storyPlaces, territoryProfiles, overlays, overlayForStory, type Place, type Source, type Story, type ProfileField } from './story-data'
import events from './events'
import 'maplibre-gl/dist/maplibre-gl.css'
import './style.css'

maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs')

const bounds: [[number, number], [number, number]] = [[-130, -57], [32, 72]]
const map = new maplibregl.Map({ container: 'map', style: { version: 8, sources: { territoryOverlays: { type: 'geojson', data: '/territory-overlays.geojson', generateId: true, attribution: 'Territorios históricos: <a href="https://github.com/ucmerced-giscenter/cliopatria">Cliopatria, UC Merced GIS Center</a> (CC BY 4.0)' }, bordersData: { type: 'geojson', data: '/world-borders.geojson' }, world: { type: 'geojson', data: '/world.geojson', generateId: true, attribution: 'Geografía: <a href="https://www.naturalearthdata.com/">Natural Earth</a>' }, historical1492: { type: 'geojson', data: '/iberia-1492.geojson', generateId: true, attribution: 'Límites históricos: <a href="https://github.com/ucmerced-giscenter/cliopatria">Cliopatria, UC Merced GIS Center</a> (CC BY 4.0)' }, hovered: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } }, layers: [ { id: 'ocean', type: 'background', paint: { 'background-color': '#aec6c0' } }, { id: 'land', type: 'fill', source: 'world', paint: { 'fill-color': '#e8e5cf' } }, { id: 'borders', type: 'line', source: 'bordersData', paint: { 'line-color': '#b7bda9', 'line-width': 0.65 } }, { id: 'highlight', type: 'fill', source: 'world', filter: ['in', ['get', 'name'], ['literal', []]], paint: { 'fill-color': '#c58d57', 'fill-opacity': 0.68 } }, { id: 'highlight-border', type: 'line', source: 'world', filter: ['in', ['get', 'name'], ['literal', []]], paint: { 'line-color': '#865733', 'line-width': 1.5 } }, { id: 'historical-fill', type: 'fill', source: 'historical1492', layout: { visibility: 'none' }, paint: { 'fill-color': ['match', ['get', 'Name'], 'Kingdom of Portugal', '#be8d5c', 'Crown of Castile', '#c67a57', 'Crown of Aragon', '#d5ad65', 'County of Foix', '#91a888', '#d9d5bd'], 'fill-opacity': 0.9 } }, { id: 'historical-border', type: 'line', source: 'historical1492', layout: { visibility: 'none' }, paint: { 'line-color': '#785a42', 'line-width': 1.2 } }, { id: 'territory-overlay', type: 'fill', source: 'territoryOverlays', filter: ['==', ['get', 'scenario'], ''], paint: { 'fill-color': '#bc704a', 'fill-opacity': 0.53 } }, { id: 'territory-outline', type: 'line', source: 'territoryOverlays', filter: ['==', ['get', 'scenario'], ''], paint: { 'line-color': '#88472c', 'line-width': 2, 'line-dasharray': [2, 1] } }, { id: 'modern-reference', type: 'line', source: 'bordersData', paint: { 'line-color': '#697e70', 'line-width': 0.85, 'line-opacity': 0.8 } }, { id: 'hover-shadow', type: 'fill', source: 'hovered', paint: { 'fill-color': '#283b35', 'fill-opacity': 0.25, 'fill-translate': [3, 5] } }, { id: 'hover-fill', type: 'fill', source: 'hovered', paint: { 'fill-color': ['coalesce', ['get', 'hoverColor'], '#d0aa7c'], 'fill-opacity': 1 } }, { id: 'hover-outline', type: 'line', source: 'hovered', paint: { 'line-color': '#604532', 'line-width': 2 } } ] }, bounds, fitBoundsOptions: { padding: 20 }, minZoom: 0, maxZoom: 8, renderWorldCopies: false })
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
const error = document.querySelector<HTMLElement>('#map-error')!
map.on('load', () => { error.hidden = true; paintCountries() })
map.on('error', (event) => { error.hidden = false; error.textContent = 'Error del mapa: ' + (event.error?.message || 'error desconocido') })
for (const [label, coordinates, kind] of [['AMÉRICA DEL NORTE', [-106, 48], 'land-label'], ['AMÉRICA DEL SUR', [-59, -20], 'land-label'], ['EUROPA', [15, 54], 'land-label'], ['ÁFRICA', [17, 5], 'land-label'], ['OCÉANO ATLÁNTICO', [-37, 16], 'ocean-label']] as [string, [number, number], string][]) { const element = document.createElement('span'); element.className = `map-label ${kind}`; element.textContent = label; new maplibregl.Marker({ element }).setLngLat(coordinates).addTo(map) }
document.querySelector<HTMLButtonElement>('#reset-map')!.addEventListener('click', () => map.fitBounds(bounds, { padding: 20, duration: 800 }))

// Approximate reference points; events without a clear location remain in the list only.
const approximatePlaces: [RegExp, [number, number]][] = [
 [/Caral/i,[-77.52,-10.89]],[/olmeca/i,[-95.5,18.1]],[/Tiwanaku/i,[-68.67,-16.55]],[/Tenochtitlán|azteca/i,[-99.13,19.43]],[/maya|Yucatán/i,[-89.6,20.7]],[/inca|Atahualpa|Cusco|Perú/i,[-71.97,-13.53]],[/Costa Rica|Nicoya|Coto/i,[-84.1,9.93]],[/Panamá|Balboa/i,[-79.52,8.98]],[/Cartago/i,[-83.92,9.86]],[/Brasil|Cabral|Acre/i,[-47.88,-15.8]],[/Bolivia|Potosí|Chaco/i,[-65.26,-19.59]],[/Chile|Santiago|Tarapacá|Arica/i,[-70.67,-33.45]],[/Argentina|Buenos Aires/i,[-58.38,-34.6]],[/Uruguay|Sacramento/i,[-56.16,-34.9]],[/Paraguay/i,[-57.63,-25.3]],[/Venezuela/i,[-66.9,10.5]],[/Ecuador/i,[-78.47,-0.18]],[/Colombia|Nueva Granada/i,[-74.08,4.71]],[/México|Nueva España/i,[-99.13,19.43]],[/Guatemala|Centroamérica/i,[-90.5,14.63]],[/Haití/i,[-72.34,18.54]],[/Cuba/i,[-82.37,23.11]],[/Jamaica/i,[-76.79,18]],[/Alaska/i,[-149.9,61.2]],[/Canadá|Quebec/i,[-71.21,46.81]],[/Jamestown/i,[-76.78,37.21]],[/Nueva York|Nueva Ámsterdam/i,[-74,40.7]],[/Luisiana/i,[-91.14,30.45]],[/Estados Unidos|Norteamérica/i,[-77.04,38.9]],[/Texas/i,[-97.74,30.27]],[/Belice|Honduras Británica/i,[-88.77,17.19]],[/Surinam/i,[-55.2,5.85]],[/Guyana/i,[-58.16,6.8]],[/Malvinas/i,[-59,-51.7]],[/Caribe|Colón/i,[-75,23]],[/Francia|Napoleón/i,[2.35,48.86]],[/España|Tordesillas/i,[-3.7,40.4]]
]
// Contemporary countries connected to each event, not historical territorial claims.
const countryRules: [RegExp, string[]][] = [
 [/Caral|Perú|peruana|Ayacucho|Atahualpa/i,['Peru']], [/maya|Yucatán/i,['Mexico','Guatemala','Belize','Honduras','El Salvador']], [/olmeca|Tenochtitlán|azteca|México|Nueva España|Mesilla/i,['Mexico']],
 [/Tiwanaku|Bolivia|Potosí|Chaco/i,['Bolivia']], [/inca/i,['Peru','Bolivia','Ecuador']], [/Costa Rica|Nicoya|Cartago|Coto/i,['Costa Rica']], [/Panamá|Balboa|Bocas del Toro/i,['Panama']], [/Nicaragua/i,['Nicaragua']],
 [/Brasil|Cabral|Acre/i,['Brazil']], [/Chile|Santiago|Tarapacá|Arica|Pacífico entre/i,['Chile']], [/Argentina|Provincias Unidas/i,['Argentina']], [/Uruguay|Sacramento/i,['Uruguay']], [/Paraguay/i,['Paraguay']], [/Venezuela/i,['Venezuela']], [/Ecuador/i,['Ecuador']], [/Colombia|Nueva Granada/i,['Colombia']], [/Centroamérica|Federación Centroamericana/i,['Guatemala','El Salvador','Honduras','Nicaragua','Costa Rica']],
 [/Haití/i,['Haiti']], [/Dominicana/i,['Dominican Rep.']], [/Cuba/i,['Cuba']], [/Jamaica/i,['Jamaica']], [/Alaska|Estados Unidos|Jamestown|Nueva York|Nueva Ámsterdam|Luisiana|Texas|Norteamérica/i,['United States of America']], [/Canadá|Quebec/i,['Canada']], [/Belice|Honduras Británica/i,['Belize']], [/Surinam/i,['Suriname']], [/Guyana/i,['Guyana']], [/Malvinas/i,['Falkland Is.']], [/Puerto Rico/i,['Puerto Rico']], [/Bahamas/i,['Bahamas']], [/Trinidad y Tobago/i,['Trinidad and Tobago']], [/Francia|francesa|Napoleón/i,['France']], [/España|español|Tordesillas/i,['Spain']], [/Portugal/i,['Portugal']], [/Gran Bretaña|Reino Unido|Inglaterra/i,['United Kingdom']], [/Rusia/i,['Russia']], [/Países Bajos|neerlandés/i,['Netherlands']], [/Dinamarca/i,['Denmark']]
]
let highlightedCountries: string[] = []
let historicalMode = false
let overlayId = ''
function paintCountries() {
 if (!map.getLayer('highlight')) return
 const filter: maplibregl.FilterSpecification = ['in', ['get', 'name'], ['literal', overlayId ? [] : highlightedCountries]]
 map.setFilter('highlight', filter)
 map.setFilter('highlight-border', filter)
 map.setFilter('territory-overlay', ['==', ['get', 'scenario'], overlayId])
 map.setFilter('territory-outline', ['==', ['get', 'scenario'], overlayId])
 map.setLayoutProperty('modern-reference', 'visibility', overlayId || historicalMode ? 'visible' : 'none')
 map.setPaintProperty('hover-fill', 'fill-opacity', overlayId ? 0.22 : 1)
 map.setPaintProperty('hover-shadow', 'fill-opacity', overlayId ? 0.08 : 0.25)
 for (const id of ['borders', 'highlight', 'highlight-border']) map.setLayoutProperty(id, 'visibility', historicalMode ? 'none' : 'visible')
 for (const id of ['historical-fill', 'historical-border']) map.setLayoutProperty(id, 'visibility', historicalMode ? 'visible' : 'none')
}
// Keep the original polygons so a hovered shape is lifted as a whole, not as clipped tiles.
type MapFeature = Feature<Polygon | MultiPolygon, Record<string, unknown>>
const hoverData: Record<string, MapFeature[]> = {}
Promise.all([['world', '/world.geojson'], ['historical1492', '/iberia-1492.geojson'], ['territoryOverlays', '/territory-overlays.geojson']].map(async ([key, url]) => {
 const response = await fetch(url)
 if (response.ok) hoverData[key] = (await response.json()).features
})).catch(() => {})
const hoverLabelElement = document.createElement('div')
hoverLabelElement.className = 'country-center-label'
const hoverLabel = new maplibregl.Marker({ element: hoverLabelElement, anchor: 'center' })
let hoverKey = ''
let hoverFrame = 0
const historicalNames: Record<string, string> = { 'Kingdom of Portugal': 'Reino de Portugal', 'Crown of Castile': 'Corona de Castilla', 'Crown of Aragon': 'Corona de Aragón', 'County of Foix': 'Navarra / Foix', 'Kingdom of France': 'Reino de Francia', 'Mayan City-States': 'Ciudades-Estado mayas', 'Aztec Triple Alliance': 'Triple Alianza mexica', 'Inca Empire': 'Estado inca', 'First Mexican Empire': 'Primer Imperio Mexicano', 'Gran Colombia': 'Gran Colombia', 'Empire of Haiti': 'Gobierno haitiano · reconstrucción', 'Dominican Republic': 'República Dominicana', 'Federated Republic of Mexico': 'México · reconstrucción de 1842', 'Centralist Mexico': 'México centralista · 1842', 'Bolivia': 'Bolivia · reconstrucción histórica' }
const modernNames: Record<string, string> = { 'Spain': 'España', 'Portugal': 'Portugal', 'United States of America': 'Estados Unidos', 'Mexico': 'México', 'Brazil': 'Brasil', 'Peru': 'Perú', 'Colombia': 'Colombia', 'France': 'Francia', 'United Kingdom': 'Reino Unido', 'Canada': 'Canadá', 'Chile': 'Chile', 'Argentina': 'Argentina', 'Bolivia': 'Bolivia', 'Venezuela': 'Venezuela', 'Panama': 'Panamá', 'Costa Rica': 'Costa Rica' }
function territoryName(rawName: string, source: 'world' | 'historical1492' | 'territoryOverlays', year: number): string {
 if (source !== 'world') return historicalNames[rawName] ?? rawName
 const modern = modernNames[rawName] ?? rawName
 if (year >= 1571 && year <= 1820 && ['Guatemala', 'El Salvador', 'Honduras', 'Nicaragua', 'Costa Rica'].includes(rawName)) return `Capitanía General de Guatemala · ${modern} actual (referencia)`
 if (year === 1717 && ['Colombia','Ecuador','Panama','Venezuela'].includes(rawName)) return `Virreinato de Nueva Granada · ${modern} actual (referencia)`
 if (year === 1500 && rawName === 'Brazil') return 'Costa del Brasil actual · llegada portuguesa (referencia)'
 if (year >= 1534 && year <= 1821 && rawName === 'Brazil') return 'América portuguesa · Brasil actual (referencia)'
 return year === 2026 ? modern : `${modern} actual (referencia)`
}
function clearHover() {
 hoverKey = ''; cancelAnimationFrame(hoverFrame); hoverLabel.remove(); map.getCanvas().style.cursor = ''
 const source = map.getSource('hovered') as maplibregl.GeoJSONSource | undefined
 source?.setData({ type: 'FeatureCollection', features: [] })
}
function showHover(feature: MapFeature, name: string, color: string) {
 const source = map.getSource('hovered') as maplibregl.GeoJSONSource | undefined
 if (!source) return
 let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
 const visit = (value: unknown): void => { if (!Array.isArray(value)) return; if (typeof value[0] === 'number' && typeof value[1] === 'number') { minX = Math.min(minX, value[0]); maxX = Math.max(maxX, value[0]); minY = Math.min(minY, value[1]); maxY = Math.max(maxY, value[1]) } else value.forEach(visit) }
 visit(feature.geometry.coordinates)
 const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2
 // Anchor the label to the largest polygon rather than distant islands.
 const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates
 const mainRing = polygons.map(polygon => polygon[0]).sort((a, b) => {
  const area = (ring: number[][]) => Math.abs(ring.reduce((sum, point, i) => { const next = ring[(i + 1) % ring.length]; return sum + point[0] * next[1] - next[0] * point[1] }, 0))
  return area(b) - area(a)
 })[0]
 if (mainRing?.length) {
  const xs = mainRing.map(point => point[0]), ys = mainRing.map(point => point[1])
  hoverLabelElement.textContent = name
  const labelCenter: [number, number] = maxX - minX > 180 && name === 'Russia' ? [100, 60] : [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
  hoverLabel.setLngLat(labelCenter).addTo(map)
 }
 const transform = (value: unknown, scale: number): unknown => Array.isArray(value) ? (typeof value[0] === 'number' && typeof value[1] === 'number' ? [cx + (value[0] - cx) * scale, cy + (value[1] - cy) * scale, ...value.slice(2)] : value.map(v => transform(v, scale))) : value
 cancelAnimationFrame(hoverFrame)
 const started = performance.now()
 const animate = (now: number) => {
  const t = Math.min((now - started) / 280, 1)
  const eased = 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2)
  // Scaling longitude across the antimeridian stretches polygons around the world.
  const geometry = maxX - minX > 180 ? feature.geometry : { ...feature.geometry, coordinates: transform(feature.geometry.coordinates, 1 + 0.035 * eased) } as Polygon | MultiPolygon
  source.setData({ type: 'Feature', properties: { hoverColor: color, name }, geometry })
  if (t < 1) hoverFrame = requestAnimationFrame(animate)
 }
 hoverFrame = requestAnimationFrame(animate)
}
map.on('mousemove', event => {
 const layer = historicalMode ? 'historical-fill' : 'land'
 if (!map.getLayer(layer)) return
 const overlayHit = overlayId ? map.queryRenderedFeatures(event.point, { layers: ['territory-overlay'] })[0] : undefined
 const hit = overlayHit ?? map.queryRenderedFeatures(event.point, { layers: [layer] })[0]
 if (!hit || hit.id === undefined) { if (hoverKey) clearHover(); return }
 const sourceKey = overlayHit ? 'territoryOverlays' : historicalMode ? 'historical1492' : 'world'
 const feature = hoverData[sourceKey]?.[Number(hit.id)]
 if (!feature) return
 const rawName = String(feature.properties?.Name ?? feature.properties?.name ?? '')
 const name = territoryName(rawName, sourceKey, years[Number(select.value)])
 const key = `${sourceKey}:${hit.id}`
 if (key !== hoverKey) {
  hoverKey = key; map.getCanvas().style.cursor = 'pointer'
  const colors: Record<string, string> = { 'Kingdom of Portugal': '#be8d5c', 'Crown of Castile': '#c67a57', 'Crown of Aragon': '#d5ad65', 'County of Foix': '#91a888' }
  showHover(feature, name, historicalMode ? (colors[rawName] ?? '#d9d5bd') : (highlightedCountries.includes(rawName) ? '#c58d57' : '#e8e5cf'))
 }
})
map.getCanvas().addEventListener('mouseleave', clearHover)

const dialog = document.querySelector<HTMLDialogElement>('#territory-dialog')!
const profileFields: [string, keyof Pick<import('./story-data').TerritoryProfile, 'ruler' | 'peoples' | 'languages' | 'population' | 'description'>][] = [
 ['Gobernante o liderazgo', 'ruler'], ['Pueblos', 'peoples'], ['Lenguas', 'languages'], ['Población estimada', 'population'], ['Contexto', 'description']
]
function addSources(container: HTMLElement, sources?: Source[]) {
 if (!sources?.length) return
 const row = document.createElement('div'); row.className = 'sources'; row.append('Fuentes: ')
 sources.forEach((source, index) => {
  if (index) row.append(' · ')
  let url: URL | undefined
  try { if (source.url) url = new URL(source.url) } catch { /* Keep the source title as text. */ }
  if (url && ['http:', 'https:'].includes(url.protocol)) { const link = document.createElement('a'); link.href = url.href; link.textContent = source.title; link.target = '_blank'; link.rel = 'noopener noreferrer'; row.append(link) }
  else row.append(source.title)
 })
 container.append(row)
}
function openTerritory(feature: MapFeature, source: 'world' | 'historical1492' | 'territoryOverlays') {
 const rawName = String(feature.properties?.Name ?? feature.properties?.name ?? '')
 const year = years[Number(select.value)]
 const name = territoryName(rawName, source, year)
 const profile = territoryProfiles.find(item => item.source === source && item.featureName === rawName && item.startYear <= year && year <= item.endYear)
 document.querySelector('#territory-title')!.textContent = name
 document.querySelector('#territory-date')!.textContent = formatYear(year).toUpperCase()
 document.querySelector('#territory-boundary')!.textContent = source === 'world' ? 'Geografía moderna de referencia; no representa necesariamente un territorio de esta época.' : source === 'historical1492' ? 'Territorio histórico aproximado de 1492, usado para 1494.' : `Reconstrucción histórica aproximada de ${String(feature.properties?.Year ?? '')}; compara con las fronteras actuales.`
 const svg = document.querySelector<SVGSVGElement>('#territory-shape')!
 svg.replaceChildren()
 try {
  const projection = geoMercator().fitExtent([[8, 8], [172, 112]], feature)
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', geoPath(projection)(feature) ?? '')
  svg.append(path)
 } catch { /* Some unusual geometries cannot be projected as a thumbnail. */ }
 const fields = document.querySelector<HTMLElement>('#territory-fields')!; fields.replaceChildren()
 profileFields.forEach(([label, key]) => {
  const value: ProfileField | undefined = profile?.[key]
  const section = document.createElement('section'); section.className = 'profile-field'
  const heading = document.createElement('h3'); heading.textContent = label
  const text = document.createElement('p'); text.textContent = value?.value || 'Información por añadir'; if (!value?.value) text.className = 'field-empty'
  section.append(heading, text)
  if (value?.note) { const note = document.createElement('small'); note.textContent = value.note; section.append(note) }
  addSources(section, value?.sources); fields.append(section)
 })
 if (!dialog.open) dialog.showModal()
}
document.querySelector('#close-territory')!.addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
map.on('click', event => {
 const overlayHit = overlayId ? map.queryRenderedFeatures(event.point, { layers: ['territory-overlay'] })[0] : undefined
 const source: 'world' | 'historical1492' | 'territoryOverlays' = overlayHit ? 'territoryOverlays' : historicalMode ? 'historical1492' : 'world'
 const hit = overlayHit ?? map.queryRenderedFeatures(event.point, { layers: [historicalMode ? 'historical-fill' : 'land'] })[0]
 if (hit?.id === undefined) return
 const feature = hoverData[source]?.[Number(hit.id)]
 if (feature) openTerritory(feature, source)
})

const years = [...new Set(events.map(e => e.year))].sort((a,b) => a-b)
const select = document.querySelector<HTMLSelectElement>('#year-select')!
const slider = document.querySelector<HTMLInputElement>('#year-slider')!
const formatYear = (year: number) => year === -31000 ? 'c. 33 000 años AP' : year === -21000 ? 'c. 23 000 años AP' : year === -12500 ? 'c. 14 500 años AP' : year === -10000 ? 'c. 12 000 años AP' : year === 2026 ? 'Actualidad' : year === -16000 ? 'c. 16 000 a. C.' : year < 0 ? `${-year} a. C.` : `${year}`
years.forEach((year, index) => { const option = document.createElement('option'); option.value = String(index); option.textContent = formatYear(year); select.append(option) })
slider.max = String(years.length - 1)
let markers: maplibregl.Marker[] = []
let storyMarkers: maplibregl.Marker[] = []
let contextMarker: maplibregl.Marker | undefined
let selectedStoryIndex = 0
let activeYear: number | undefined
const placePopup = new maplibregl.Popup({ offset: 20, closeButton: true, className: 'place-popup' })
const mapFrame = document.querySelector<HTMLElement>('.map-frame')!
placePopup.on('open', () => mapFrame.classList.add('has-place-popup'))
placePopup.on('close', () => mapFrame.classList.remove('has-place-popup'))
function storyFor(event: { year: number; text: string }): Story | undefined {
 return stories.find(story => story.year === event.year && story.eventText === event.text)
}
function linkedPlaces(story: Story | undefined, year: number): Place[] {
 if (!story) return []
 return story.placeIds.flatMap(id => { const place = storyPlaces.find(item => item.id === id); return place && (place.startYear === undefined || year >= place.startYear) && (place.endYear === undefined || year <= place.endYear) ? [place] : [] })
}
function showPlace(place: Place) {
 const content = document.createElement('div'); content.className = 'place-details'
 const type = document.createElement('span'); type.className = 'place-kind'; type.textContent = place.kind.toUpperCase()
 const title = document.createElement('strong'); title.textContent = place.name
 const description = document.createElement('p'); description.textContent = place.description || 'Contexto por añadir.'
 content.append(type, title, description); addSources(content, place.sources)
 placePopup.setLngLat(place.coordinates).setDOMContent(content).addTo(map)
}
function paintStory(year: number, selected: typeof events) {
 storyMarkers.forEach(marker => marker.remove()); storyMarkers = []; contextMarker?.remove(); contextMarker = undefined; placePopup.remove()
 const list = document.querySelector<HTMLElement>('#event-list')!; list.replaceChildren()
 selectedStoryIndex = Math.min(selectedStoryIndex, Math.max(0, selected.length - 1))
 const active = selected[selectedStoryIndex]
 selected.forEach((event, i) => {
  const story = storyFor(event)
  const item = document.createElement('button'); item.type = 'button'; item.className = 'story-card' + (i === selectedStoryIndex ? ' is-active' : '')
  item.setAttribute('aria-pressed', String(i === selectedStoryIndex))
  const kicker = document.createElement('span'); kicker.className = 'story-kicker'; kicker.textContent = `${String(i + 1).padStart(2, '0')} / ${event.date}`
  const heading = document.createElement('strong'); heading.textContent = story?.headline || event.text
  item.append(kicker, heading)
  if (story?.summary) { const summary = document.createElement('span'); summary.className = 'story-summary'; summary.textContent = story.summary; item.append(summary) }
  item.addEventListener('click', () => { selectedStoryIndex = i; render(years.indexOf(year)) })
  list.append(item)
  if (i !== selectedStoryIndex) return
  if (story?.detail) { const detail = document.createElement('p'); detail.className = 'story-detail'; detail.textContent = story.detail; list.append(detail) }
  if (story?.sources?.length) addSources(list, story.sources)
  const points = linkedPlaces(story, year)
  points.forEach(place => {
   const button = document.createElement('button'); button.type = 'button'; button.className = `place-marker place-${place.kind}`; button.setAttribute('aria-label', `Explorar ${place.name}`); button.title = place.name
   const dot = document.createElement('span'); dot.className = 'place-marker-dot'; dot.textContent = place.kind === 'lago' ? '≈' : '✦'
   const label = document.createElement('span'); label.className = 'place-marker-label'; label.textContent = place.name
   button.append(dot, label); button.addEventListener('click', event => { event.stopPropagation(); showPlace(place) })
   storyMarkers.push(new maplibregl.Marker({ element: button, anchor: 'center' }).setLngLat(place.coordinates).addTo(map))
  })
  if (story && points.length) {
   const card = document.createElement('div'); card.className = 'map-story-callout'
   const eyebrow = document.createElement('span'); eyebrow.textContent = 'EN CONTEXTO'
   const title = document.createElement('strong'); title.textContent = story.headline
   const summary = document.createElement('p'); summary.textContent = story.summary
   card.append(eyebrow, title, summary)
   contextMarker = new maplibregl.Marker({ element: card, anchor: 'bottom-right', offset: [-18, -16] }).setLngLat(points[0].coordinates).addTo(map)
  }
 })
 const count = linkedPlaces(storyFor(active), year).length
 document.querySelector('#place-count')!.textContent = count ? `${count} ${count === 1 ? 'lugar señalado' : 'lugares señalados'} · Selecciona un punto para explorar` : overlayId ? 'Territorio histórico resaltado sobre fronteras actuales.' : 'Lugares y contexto por añadir para esta historia.'
}
function render(index: number, moveMap = true) {
 index = Math.max(0, Math.min(years.length - 1, index)); const year = years[index]; const selected = events.filter(e => e.year === year)
 clearHover()
 if (activeYear !== year) { selectedStoryIndex = 0; activeYear = year }
 const focusedStory = storyFor(selected[selectedStoryIndex])
 overlayId = focusedStory ? overlayForStory[focusedStory.id] ?? '' : ''
 const overlay = overlays.find(item => item.id === overlayId)
 const legend = document.querySelector<HTMLElement>('#overlay-legend')!
 legend.hidden = !overlay
 if (overlay) { document.querySelector('#overlay-name')!.textContent = overlay.label; document.querySelector('#overlay-detail')!.textContent = overlay.detail }
 historicalMode = year === 1494
 document.querySelector<HTMLElement>('.panel-note')!.innerHTML = overlay ? 'El color muestra una reconstrucción histórica aproximada; las líneas finas muestran fronteras actuales para comparar. La leyenda indica el año de la reconstrucción.' : historicalMode ? 'Límites históricos aproximados de 1492, usados para 1494. Colores: Castilla en rojo, Aragón en amarillo, Portugal en marrón y Navarra/Foix en verde. Castilla y Aragón estaban unidas dinásticamente; Portugal y Navarra eran independientes. <a href="https://github.com/ucmerced-giscenter/cliopatria" target="_blank" rel="noopener">Fuente: Cliopatria, UC Merced (CC BY 4.0)</a>.' : 'Los países resaltados y sus fronteras son actuales; señalan lugares relacionados con los acontecimientos, no territorios históricos. La vista se centra en ubicaciones aproximadas cuando están disponibles.'
 highlightedCountries = [...new Set(selected.flatMap(event => countryRules.filter(([pattern]) => pattern.test(event.text)).flatMap(([, countries]) => countries)))]
 paintCountries()
 select.value = slider.value = String(index)
 slider.style.setProperty('--progress', `${index / (years.length - 1) * 100}%`)
 document.querySelector('#map-year')!.textContent = formatYear(year).toUpperCase()
 document.querySelector('#event-year')!.textContent = formatYear(year)
 document.querySelector('#event-heading')!.textContent = selected.length === 1 ? 'Una historia para explorar' : `${selected.length} historias para explorar`
 paintStory(year, selected)
 markers.forEach(marker => marker.remove()); markers = []
 selected.forEach(event => {
  const explicit = linkedPlaces(storyFor(event), year)[0]
  const place = explicit ? explicit.coordinates : approximatePlaces.find(([pattern]) => pattern.test(event.text))?.[1]
  if (place) { const el = document.createElement('span'); el.hidden = true; markers.push(new maplibregl.Marker({ element: el }).setLngLat(place).addTo(map)) }
 })
 if (moveMap) {
  const focusedPlaces = linkedPlaces(storyFor(selected[selectedStoryIndex]), year)
  const coordinates = focusedPlaces.length ? focusedPlaces.map(place => maplibregl.LngLat.convert(place.coordinates)) : markers.map(marker => marker.getLngLat())
  const eventBounds = coordinates.length > 1
   ? coordinates.reduce((result, point) => result.extend(point), new maplibregl.LngLatBounds(coordinates[0], coordinates[0]))
   : null
  let camera = coordinates.length === 1
   ? { center: coordinates[0], zoom: year === -16000 ? 2.5 : focusedPlaces.length ? 5 : 3.5 }
   : map.cameraForBounds(eventBounds ?? bounds, { padding: eventBounds ? 100 : 20, maxZoom: focusedPlaces.length ? 6 : 3.5 })
  if (focusedStory?.focus) camera = { center: focusedStory.focus, zoom: focusedStory.zoom ?? 4 }
  if (overlay) camera = { center: overlay.focus, zoom: overlay.zoom }
  if (camera?.center) {
   const destination = maplibregl.LngLat.convert(camera.center)
   const distanceKm = map.getCenter().distanceTo(destination) / 1000
   const duration = Math.min(6500, Math.max(3000, 3000 + distanceKm * 0.3))
   // flyTo zooms out along longer routes, pans across the map, then approaches the destination.
   map.flyTo({ ...camera, duration, curve: 1.42, easing: t => t * t * (3 - 2 * t) })
  }
 }
 document.querySelector<HTMLButtonElement>('#prev-year')!.disabled = index === 0; document.querySelector<HTMLButtonElement>('#next-year')!.disabled = index === years.length-1
}
let sliderTimer: ReturnType<typeof setTimeout> | undefined
let draggingSlider = false
function cancelPendingFlight() { if (sliderTimer) clearTimeout(sliderTimer); sliderTimer = undefined }
select.addEventListener('change', () => { cancelPendingFlight(); render(Number(select.value)) })
slider.addEventListener('pointerdown', () => { draggingSlider = true; cancelPendingFlight(); map.stop() })
slider.addEventListener('input', () => {
 cancelPendingFlight()
 render(Number(slider.value), false)
 if (!draggingSlider) sliderTimer = setTimeout(() => render(Number(slider.value)), 450)
})
slider.addEventListener('change', () => { draggingSlider = false; cancelPendingFlight(); render(Number(slider.value)) })
slider.addEventListener('pointercancel', () => { draggingSlider = false; cancelPendingFlight(); render(Number(slider.value)) })
document.querySelector('#prev-year')!.addEventListener('click', () => { cancelPendingFlight(); render(Number(select.value)-1) })
document.querySelector('#next-year')!.addEventListener('click', () => { cancelPendingFlight(); render(Number(select.value)+1) })
render(years.indexOf(-31000), false)
map.once('load', () => { if (Number(select.value) === years.indexOf(-31000)) render(years.indexOf(-31000)) })
