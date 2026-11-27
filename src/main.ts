import * as maplibregl from 'maplibre-gl'
import events from './events.json'
import './style.css'

const bounds: [[number, number], [number, number]] = [[-130, -57], [32, 72]]
const map = new maplibregl.Map({ container: 'map', style: { version: 8, sources: { world: { type: 'geojson', data: '/world.geojson', attribution: 'Geografía: <a href="https://www.naturalearthdata.com/">Natural Earth</a>' } }, layers: [ { id: 'ocean', type: 'background', paint: { 'background-color': '#aec6c0' } }, { id: 'land', type: 'fill', source: 'world', paint: { 'fill-color': '#e8e5cf' } }, { id: 'borders', type: 'line', source: 'world', paint: { 'line-color': '#b7bda9', 'line-width': 0.65 } } ] }, bounds, fitBoundsOptions: { padding: 20 }, minZoom: 0, maxZoom: 8, renderWorldCopies: false })
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
const error = document.querySelector<HTMLElement>('#map-error')!
map.on('load', () => { error.hidden = true })
map.on('error', () => { error.hidden = false })
for (const [label, coordinates, kind] of [['AMÉRICA DEL NORTE', [-106, 48], 'land-label'], ['AMÉRICA DEL SUR', [-59, -20], 'land-label'], ['EUROPA', [15, 54], 'land-label'], ['ÁFRICA', [17, 5], 'land-label'], ['OCÉANO ATLÁNTICO', [-37, 16], 'ocean-label']] as [string, [number, number], string][]) { const element = document.createElement('span'); element.className = `map-label ${kind}`; element.textContent = label; new maplibregl.Marker({ element }).setLngLat(coordinates).addTo(map) }
document.querySelector<HTMLButtonElement>('#reset-map')!.addEventListener('click', () => map.fitBounds(bounds, { padding: 20, duration: 800 }))

// Approximate reference points; events without a clear location remain in the list only.
const places: [RegExp, [number, number]][] = [
 [/Caral/i,[-77.52,-10.89]],[/olmeca/i,[-95.5,18.1]],[/Tiwanaku/i,[-68.67,-16.55]],[/Tenochtitlán|azteca/i,[-99.13,19.43]],[/maya|Yucatán/i,[-89.6,20.7]],[/inca|Atahualpa|Cusco|Perú/i,[-71.97,-13.53]],[/Costa Rica|Nicoya|Coto/i,[-84.1,9.93]],[/Panamá|Balboa/i,[-79.52,8.98]],[/Cartago/i,[-83.92,9.86]],[/Brasil|Cabral|Acre/i,[-47.88,-15.8]],[/Bolivia|Potosí|Chaco/i,[-65.26,-19.59]],[/Chile|Santiago|Tarapacá|Arica/i,[-70.67,-33.45]],[/Argentina|Buenos Aires/i,[-58.38,-34.6]],[/Uruguay|Sacramento/i,[-56.16,-34.9]],[/Paraguay|Ayacucho/i,[-57.63,-25.3]],[/Venezuela/i,[-66.9,10.5]],[/Ecuador/i,[-78.47,-0.18]],[/Colombia|Nueva Granada/i,[-74.08,4.71]],[/México|Nueva España/i,[-99.13,19.43]],[/Guatemala|Centroamérica/i,[-90.5,14.63]],[/Haití/i,[-72.34,18.54]],[/Cuba/i,[-82.37,23.11]],[/Jamaica/i,[-76.79,18]],[/Alaska/i,[-149.9,61.2]],[/Canadá|Quebec/i,[-71.21,46.81]],[/Jamestown/i,[-76.78,37.21]],[/Nueva York|Nueva Ámsterdam/i,[-74,40.7]],[/Luisiana/i,[-91.14,30.45]],[/Estados Unidos|Norteamérica/i,[-77.04,38.9]],[/Texas/i,[-97.74,30.27]],[/Belice|Honduras Británica/i,[-88.77,17.19]],[/Surinam/i,[-55.2,5.85]],[/Guyana/i,[-58.16,6.8]],[/Malvinas/i,[-59,-51.7]],[/Caribe|Colón/i,[-75,23]],[/Francia|Napoleón/i,[2.35,48.86]],[/España|Tordesillas/i,[-3.7,40.4]]
]
const years = [...new Set(events.map(e => e.year))].sort((a,b) => a-b)
const select = document.querySelector<HTMLSelectElement>('#year-select')!
const slider = document.querySelector<HTMLInputElement>('#year-slider')!
const formatYear = (year: number) => year < 0 ? `${-year} a. C.` : `${year}`
years.forEach((year, index) => { const option = document.createElement('option'); option.value = String(index); option.textContent = formatYear(year); select.append(option) })
slider.max = String(years.length - 1)
let markers: maplibregl.Marker[] = []
function render(index: number) {
 index = Math.max(0, Math.min(years.length - 1, index)); const year = years[index]; const selected = events.filter(e => e.year === year)
 select.value = slider.value = String(index)
 slider.style.setProperty('--progress', `${index / (years.length - 1) * 100}%`)
 document.querySelector('#map-year')!.textContent = formatYear(year).toUpperCase()
 document.querySelector('#event-year')!.textContent = formatYear(year)
 document.querySelector('#event-heading')!.textContent = selected.length === 1 ? 'Un momento en la historia' : `${selected.length} acontecimientos`
 const list = document.querySelector('#event-list')!; list.replaceChildren(); markers.forEach(marker => marker.remove()); markers = []
 selected.forEach((event, i) => { const item = document.createElement('div'); item.className = 'event-item'; const number = document.createElement('span'); number.className = 'event-number'; number.textContent = String(i + 1).padStart(2,'0'); const body = document.createElement('div'); const date = document.createElement('span'); date.className = 'event-date'; date.textContent = event.date; const description = document.createElement('p'); description.textContent = event.text; body.append(date, description); item.append(number, body); list.append(item)
  const place = places.find(([pattern]) => pattern.test(event.text)); if (place) { const el = document.createElement('button'); el.className = 'event-marker'; el.textContent = String(i+1); el.setAttribute('aria-label', event.text); const popup = new maplibregl.Popup({ offset: 18 }).setText(event.text); markers.push(new maplibregl.Marker({ element: el }).setLngLat(place[1]).setPopup(popup).addTo(map)) }
 })
 document.querySelector<HTMLButtonElement>('#prev-year')!.disabled = index === 0; document.querySelector<HTMLButtonElement>('#next-year')!.disabled = index === years.length-1
}
select.addEventListener('change', () => render(Number(select.value)))
slider.addEventListener('input', () => render(Number(slider.value)))
document.querySelector('#prev-year')!.addEventListener('click', () => render(Number(select.value)-1))
document.querySelector('#next-year')!.addEventListener('click', () => render(Number(select.value)+1))
render(years.indexOf(1492))
