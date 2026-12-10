// A home Work row as the client scripts see it (serialised into the page at build time from the
// projects that have a `home:` block; see getHomeWork() in lib/content.ts). Types only, client-safe.
export type WorkLinkKind = 'live' | 'source' | 'paper'
export interface WorkItem {
  name: string
  slug: string
  q: string
  side: string
  /** up to three screenshot URLs for the hover fan */
  imgs: string[]
  links: [WorkLinkKind, string][]
}
