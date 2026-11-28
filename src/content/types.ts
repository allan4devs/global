/** Editable historical content. Years BCE use negative numbers; ranges are inclusive. */
export interface Source { title: string; url?: string }
export interface Story { id: string; year: number; eventText: string; headline: string; summary: string; detail?: string; placeIds: string[]; focus?: [number, number]; zoom?: number; sources?: Source[] }
export interface Place { id: string; name: string; kind: 'ciudad' | 'lago' | 'sitio' | 'región' | 'batalla'; coordinates: [number, number]; startYear?: number; endYear?: number; description?: string; sources?: Source[] }
export interface ProfileField { value: string; note?: string; sources?: Source[] }
export interface TerritoryProfile { id: string; source: 'world' | 'historical1492' | 'territoryOverlays'; featureName: string; startYear: number; endYear: number; ruler?: ProfileField; peoples?: ProfileField; languages?: ProfileField; population?: ProfileField; description?: ProfileField }

export interface TerritoryOverlay { id: string; label: string; year: number; focus: [number, number]; zoom: number; detail: string }
