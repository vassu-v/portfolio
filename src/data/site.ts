// Site-wide constants. Shared by every page; edit with care (all owners read it).
export const SITE = 'https://shoryavardhaan.com'
export const AUTHOR = 'Shoryavardhaan'
/** the short name used in browser-tab titles, so they stay readable instead of getting cut */
export const SHORT = 'Shorya'
export const EMAIL = 'hello@shoryavardhaan.com'
/** The cal.com profile with every meeting type; CAL_30 is the 30-minute one (only where a button says 30 min). */
export const CAL = 'https://cal.com/shoryavardhaan'
export const CAL_30 = 'https://cal.com/shoryavardhaan/30min?overlayCalendar=true'
export const GITHUB_USER = 'vassu-v'
/** Birth moment, used by the days counter, the age in the bio and machine mode's uptime. */
export const BIRTH = new Date('2009-09-02T00:00:00+05:30')
export const DEFAULT_OG = '/og-image.png'
export const BLOG_DESCRIPTION = 'Essays on building, money, AI and starting early, from a student developer in Kolkata.'
/** localStorage keys (shared with the old site so returning visitors keep their choice). */
export const STORAGE = { theme: 'v4.theme', mode: 'v4.mode', sound: 'v4.sound' } as const
/** The inline favicon the old index.html used on every page. */
export const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2339d353'/%3E%3Ctext x='16' y='23.5' text-anchor='middle' font-family='Arial,Helvetica,sans-serif' font-weight='900' font-size='24' fill='%2306140a'%3Es%3C/text%3E%3C/svg%3E"
