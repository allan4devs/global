import type { TerritoryOverlay } from './types'

export const overlays: TerritoryOverlay[] = [
 { id:'maya247', label:'Ciudades mayas · c. 247', year:247, focus:[-89.5,18], zoom:4.2, detail:'Representación aproximada de ciudades-Estado, no de un único imperio maya.' },
 { id:'aztec1429', label:'Triple Alianza · c. 1429', year:1429, focus:[-99,19.4], zoom:4, detail:'Reconstrucción cercana a 1428; la influencia política cambió con el tiempo.' },
 { id:'inca1440', label:'Estado inca · c. 1440', year:1440, focus:[-72,-14], zoom:3.6, detail:'Reconstrucción cercana a 1438; sus límites y zonas de influencia cambiaron.' },
 { id:'mexico1822', label:'Imperio mexicano · 1822', year:1822, focus:[-102,26], zoom:3.2, detail:'Extensión aproximada del Primer Imperio Mexicano durante 1822.' },
 { id:'colombia1822', label:'Gran Colombia · 1822', year:1822, focus:[-72,5], zoom:3.5, detail:'Reconstrucción aproximada de la república conocida como Gran Colombia.' },
 { id:'haiti1822', label:'La Española · 1822', year:1822, focus:[-71.1,19], zoom:5, detail:'La isla bajo el gobierno haitiano, según la reconstrucción de 1822.' },
 { id:'haiti1846', label:'La Española · 1846', year:1846, focus:[-71.1,19], zoom:5, detail:'Reconstrucción posterior a la independencia dominicana de 1844.' },
 { id:'mexico1842', label:'México antes de la guerra · 1842', year:1842, focus:[-104,29], zoom:3.5, detail:'Comparación aproximada previa a la guerra de 1846–1848; Texas ya se había separado.' },
 { id:'bolivia1877', label:'Bolivia antes de la guerra · 1877', year:1877, focus:[-67,-20], zoom:3.9, detail:'Reconstrucción anterior a la Guerra del Pacífico y al tratado de 1904.' },
 { id:'bolivia1905', label:'Bolivia después del tratado · 1905', year:1905, focus:[-67,-20], zoom:3.9, detail:'Reconstrucción posterior al tratado de paz de 1904.' },
]
export const overlayForStory: Record<string,string> = {
 'maya-classic':'maya247', 'aztec-alliance':'aztec1429', 'inca-expansion':'inca1440',
 'mexico-empire':'mexico1822', 'gran-colombia':'colombia1822', 'gran-colombia-breakup':'colombia1822',
 'haiti-island':'haiti1822', 'dominican-independence':'haiti1846', 'mexico-texas':'mexico1842', 'mexico-cession':'mexico1842',
 'pacific-war':'bolivia1877', 'bolivia-treaty':'bolivia1877', 'bolivia-after':'bolivia1905'
}
