// Typed DOM events the home islands use to talk to each other without importing each other.
//   home:intro-done  intro finished (or was skipped); reveals and the portrait may start
//   home:mode        human/machine switched (detail: the new mode); e.g. hide the work fan
export type HomeMode = 'human' | 'machine'
export interface HomeEvents {
  'home:intro-done': CustomEvent<void>
  'home:mode': CustomEvent<HomeMode>
}

export function emit<K extends keyof HomeEvents>(type: K, detail?: HomeEvents[K]['detail']): void {
  document.dispatchEvent(new CustomEvent(type, { detail }))
}

export function on<K extends keyof HomeEvents>(type: K, fn: (e: HomeEvents[K]) => void): () => void {
  const h = fn as EventListener
  document.addEventListener(type, h)
  return () => document.removeEventListener(type, h)
}
