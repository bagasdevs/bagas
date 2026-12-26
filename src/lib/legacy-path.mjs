// The site used to have separate pages; links to them still exist.
const SECTIONS = new Map([
  ['/about', '#about'],
  ['/portfolio', '#work']
])

export function sectionFor(pathname) {
  return SECTIONS.get(pathname.toLowerCase().replace(/\/$/, '')) ?? null
}
