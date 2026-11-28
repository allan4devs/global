import type { Place, Story } from './content/types'

export type { Source, Story, Place, ProfileField, TerritoryProfile, TerritoryOverlay } from './content/types'
export { territoryProfiles } from './content/territory-profiles'
export { overlays, overlayForStory } from './content/territory-overlays'

// Add a new file in either directory; it will be included automatically.
const storyFiles = import.meta.glob<Story[]>('./content/stories/*.ts', { eager: true, import: 'default' })
const placeFiles = import.meta.glob<Place[]>('./content/places/*.ts', { eager: true, import: 'default' })
export const stories = Object.keys(storyFiles).sort().flatMap(path => storyFiles[path])
export const places = Object.keys(placeFiles).sort().flatMap(path => placeFiles[path])
