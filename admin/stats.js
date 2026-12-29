const shift = (day, by) => new Date(Date.parse(day) + by * 86_400_000).toISOString().slice(0, 10)
const newest = (a, b) => b.localeCompare(a, 'en', { numeric: true })
const ENOUGH = 5

function tally(people, pick, tie = (a, b) => a.localeCompare(b)) {
  const counts = new Map()
  for (const person of people) counts.set(pick(person), (counts.get(pick(person)) ?? 0) + 1)
  return [...counts].map(([name, count]) => ({ name, people: count })).sort((a, b) => b.people - a.people || tie(a.name, b.name))
}

export function summarize({ today, features, settings, people, days }, span) {
  const start = shift(today, 1 - span), startBefore = shift(start, -span)
  const now = days.filter((row) => row.day >= start), before = days.filter((row) => row.day >= startBefore && row.day < start)
  const ids = (rows) => new Set(rows.map((row) => row.id))
  const activeIds = ids(now), active = people.filter((person) => activeIds.has(person.id))
  const users = (rows, name) => ids(rows.filter((row) => row.uses[name] > 0)).size
  const old = people.filter((person) => person.first_seen <= shift(today, -7))

  return {
    total: people.length,
    today: ids(days.filter((row) => row.day === today)).size,
    active: active.length,
    activeBefore: ids(before).size,
    fresh: people.filter((person) => person.first_seen >= start).length,
    kept: { people: old.filter((person) => person.last_seen > shift(today, -7)).length, of: old.length },
    daily: Array.from({ length: span }, (_, index) => {
      const day = shift(start, index)
      return { day, people: ids(now.filter((row) => row.day === day)).size, fresh: people.filter((person) => person.first_seen === day).length }
    }),
    features: features.map((name) => {
      const count = users(now, name)
      return {
        name, people: count, share: active.length ? count / active.length : 0,
        count: now.reduce((sum, row) => sum + (row.uses[name] ?? 0), 0), before: users(before, name),
      }
    }).sort((a, b) => b.people - a.people || b.count - a.count),
    settings: settings.map((name) => {
      const known = active.filter((person) => name in person.settings)
      return { name, people: known.filter((person) => person.settings[name]).length, of: known.length }
    }).sort((a, b) => b.people / (b.of || 1) - a.people / (a.of || 1)),
    versions: tally(active, (person) => person.version, newest),
    systems: tally(active, (person) => 'macOS ' + person.macos.split('.')[0], newest),
    screens: tally(active, (person) => (person.notch ? 'notch' : 'pill')),
    countries: tally(active, (person) => person.country ?? '?'),
    languages: tally(active, (person) => person.language),
  }
}

export function advise(summary) {
  if (summary.active < ENOUGH) return [{ kind: 'few', people: summary.active }]
  const advice = [], { features, versions, active } = summary
  const loved = features.find((feature) => feature.name !== 'open' && feature.share >= 0.3)
  if (loved) advice.push({ kind: 'loved', name: loved.name, share: loved.share })
  for (const { name, people, before } of features) {
    if (before >= ENOUGH && people <= before / 2) advice.push({ kind: 'fading', name, people, before })
  }
  const ignored = features.filter((feature) => !feature.people && feature.before < ENOUGH).map((feature) => feature.name)
  if (ignored.length) advice.push({ kind: 'ignored', names: ignored })
  const latest = versions.map((version) => version.name).sort(newest)[0]
  const outdated = active - versions.find((version) => version.name === latest).people
  if (outdated >= active / 3) advice.push({ kind: 'outdated', people: outdated, of: active, latest })
  return advice
}
