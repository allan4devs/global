import type { Story } from '../types'

const stories: Story[] = [
 { id: 'caral', year: -3000, eventText: 'Civilización de Caral, en Perú.', headline: 'Caral, una civilización en el Perú actual', summary: 'Hace unos 5 000 años, en el valle de Supe surgió una sociedad urbana con grandes construcciones ceremoniales, agricultura y redes de intercambio.', placeIds: ['caral'], sources: [{ title: 'UNESCO: Caral-Supe', url: 'https://whc.unesco.org/en/list/1269' }] },
 { id: 'tiwanaku', year: 400, eventText: 'Esplendor de Tiwanaku, en Bolivia.', headline: 'El esplendor de Tiwanaku', summary: 'La línea del tiempo sitúa el esplendor de Tiwanaku entre los años 400 y 1000.', placeIds: ['tiwanaku', 'titicaca'] },
 { id:'maya-classic', year:250, eventText:'Período clásico de los mayas.', headline:'Las ciudades mayas', summary:'Entre aproximadamente 250 y 900 florecieron numerosas ciudades mayas. No formaban un solo país: sus alianzas y rivalidades cambiaban.', placeIds:[], sources:[{title:'Cliopatria: límites históricos',url:'https://github.com/ucmerced-giscenter/cliopatria'}] },
 { id:'maya-early', year:-2000, eventText:'Primeras comunidades de la civilización maya.', headline:'Las primeras comunidades mayas', summary:'Hacia 2000–1800 a. C. surgieron comunidades mayas tempranas en Mesoamérica. Sus territorios no correspondían a los países actuales ni formaban un Estado único.', detail:'La posición señala una región amplia; no pretende dibujar una frontera para 2000 a. C.', placeIds:['maya-region'], sources:[{title:'Museo Nacional del Indígena Americano: mundo maya',url:'https://maya.nmai.si.edu/the-maya/maya-world'}] },
]
export default stories
