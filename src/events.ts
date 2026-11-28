export interface TimelineEvent { year: number; date: string; text: string }

// New JSON files in events/ are collected automatically; filenames control their order.
const files = import.meta.glob<TimelineEvent[]>('./events/*.json', { eager: true, import: 'default' })
const events = Object.keys(files).sort().flatMap(path => files[path])
export default events
