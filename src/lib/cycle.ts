export type Cycle = { id: string; start_date: string; end_date: string | null }
const D = 864e5
export const day = (s: string) => Math.floor(Date.parse(s + 'T00:00:00Z') / D)
export const iso = (d: number) => new Date(d * D).toISOString().slice(0, 10)
const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y) / a.length) : null)

/** Estimates only: not a guarantee and not contraception. Luteal phase assumed ~14 days. */
export function stats(rows: Cycle[]) {
  const c = [...rows].sort((a, b) => a.start_date.localeCompare(b.start_date))
  const gaps = c.slice(1).map((x, i) => day(x.start_date) - day(c[i].start_date))
  const durs = c.filter(x => x.end_date).map(x => day(x.end_date!) - day(x.start_date) + 1)
  const avgCycle = avg(gaps), avgPeriod = avg(durs)
  const next = c.length ? day(c[c.length - 1].start_date) + (avgCycle ?? 28) : null
  return {
    avgCycle, avgPeriod, assumed: avgCycle === null,
    next: next && iso(next),
    ovulation: next && iso(next - 14),
    fertile: next && [iso(next - 19), iso(next - 13)] as [string, string],
  }
}

const MO = ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeri', 'Ukwakira', 'Ugushyingo', 'Ukuboza']
/** Formats YYYY-MM-DD as a Kinyarwanda date, e.g. 5 Mata 2026 */
export const fdRw = (s: string) => { const [y, m, d] = s.split('-'); return `${+d} ${MO[+m - 1]} ${y}` }
