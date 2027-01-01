/* ═════════════════════════════════════════════
   OFFICES — one list for the Contact page and the
   footer, with Google Maps links. Both URL forms
   work without an API key.
   ═════════════════════════════════════════════ */

export type Office = { id: string; city: string; hq: boolean; lines: string[] }

export const OFFICES: Office[] = [
  { id: 'bengaluru', city: 'Bengaluru',     hq: false, lines: ['Spice Garden, Marathahalli', 'Bengaluru, Karnataka 560037', 'India'] },
  { id: 'patna',     city: 'Patna',         hq: false, lines: ['Gandhi Maidan Rd, Bakarganj', 'Patna, Bihar 800001', 'India'] },
  { id: 'london',    city: 'London',        hq: false, lines: ['86-90 Paul Street', 'London EC2A 4NE', 'United Kingdom'] },
]

const query = (o: Office) => encodeURIComponent(o.lines.join(', '))

/** Opens the address in Google Maps — the app on phones, the website elsewhere. */
export const mapsLink = (o: Office) => `https://www.google.com/maps/search/?api=1&query=${query(o)}`

/** Embeddable map centred on the address, for an <iframe>. */
export const mapsEmbed = (o: Office) => `https://maps.google.com/maps?q=${query(o)}&z=15&output=embed`
