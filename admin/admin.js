import { advise, summarize } from './stats.js'

const API = location.hostname === 'localhost' ? 'http://localhost:8787' : 'https://islet-stats.caywriter-portfolio.workers.dev'
const RELEASES = 'https://api.github.com/repos/aliinprod/islet/releases?per_page=100'
const FEATURES = {
  open: 'Orolchani ochish', playback: 'Play / keyingi qo‘shiq', seek: 'Qo‘shiqni surish', lyrics: 'Qo‘shiq matnini ko‘rish',
  pinned_lyrics: 'Matnni notch ostida ushlab turish', timer: 'Taymer', stopwatch: 'Sekundomer', shelf: 'Shelf’ga fayl qo‘yish',
  airdrop: 'AirDrop', catch: 'Skrinshot va yuklamalarni ushlash', call: 'Qo‘ng‘iroq vaqti', mute: 'Mikrofonni o‘chirish',
  search: 'Yandex qidiruvi', yandex: 'Yandex’da qo‘yish', like: 'Yandex ❤️', headphones: 'Quloqchin ulanishi',
  levels: 'Ovoz va yorug‘lik', keyboard: 'Klaviatura tili', claude: 'Claude tayyor xabari', equalizer: 'Ekvalayzer',
  lock_screen: 'Qulf ekrani', settings: 'Sozlamalarni ochish',
}
const SETTINGS = {
  lock_screen: 'Qulf ekrani', weather: 'Ob-havo', files: 'Fayl tashlash', screenshots: 'Skrinshotlarni ushlash', downloads: 'Yuklamalarni ushlash',
  calls: 'Qo‘ng‘iroqlar', clock: 'Taymer', levels: 'Ovoz va yorug‘lik', keyboard: 'Klaviatura tili', eyes: 'Ko‘zlar', new_year: 'Yangi yil bezagi',
  pinned_lyrics: 'Matn notch ostida', claude: 'Claude xabari', equalizer: 'Ekvalayzer', login: 'Mac bilan birga ochilish',
}
const SCREENS = { notch: 'Notch’li', pill: 'Notch’siz' }
const $ = (id) => document.getElementById(id)
const percent = (part) => `${Math.round(part * 100)}%`
const nameOf = (person) => person.label ?? person.name ?? `#${person.id.slice(0, 8)}`
const dated = (day) => `${day.slice(8)}.${day.slice(5, 7)}`
const countries = new Intl.DisplayNames(['uz'], { type: 'region' })
const countryOf = (code) => (/^[A-Z]{2}$/.test(code) ? countries.of(code) : 'Noma’lum')

let key = sessionStorage.getItem('islet-key'), data = null, downloads = null, turn = 0

function make(tag, { text, ...rest } = {}, ...children) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  for (const [name, value] of Object.entries(rest)) name.startsWith('on') ? node.addEventListener(name.slice(2), value) : node.setAttribute(name, value)
  node.append(...children)
  return node
}
function draw(tag, attributes, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  node.append(...children)
  return node
}

function explain(node, value, words) {
  const tip = $('tip')
  const show = (x, y) => {
    tip.replaceChildren(make('strong', { text: value }), make('span', { text: words }))
    tip.hidden = false
    tip.style.left = `${Math.min(x + 14, innerWidth - tip.offsetWidth - 8)}px`
    tip.style.top = `${Math.max(8, y - tip.offsetHeight - 12)}px`
  }
  node.addEventListener('pointermove', (event) => show(event.clientX, event.clientY))
  node.addEventListener('focus', () => {
    const box = node.getBoundingClientRect()
    show(box.left + box.width / 2, box.top)
  })
  for (const end of ['pointerleave', 'blur']) node.addEventListener(end, () => { tip.hidden = true })
  node.setAttribute('tabindex', '0')
  node.setAttribute('aria-label', `${words}: ${value}`)
}

function bars(place, rows, most) {
  $(place).replaceChildren(...(rows.length ? rows.map(({ name, people, value, words }) => {
    const fill = make('i')
    fill.style.width = `calc((100% - 60px) * ${most ? people / most : 0})`
    const bar = make('div', { class: 'bar', role: 'img' }, make('span', { text: name }), make('div', { class: 'track' }, fill, make('span', { class: 'value', text: value })))
    explain(bar, words, name)
    return bar
  }) : [make('p', { class: 'note', text: 'Hali ma’lumot yo‘q.' })]))
}

function table(heads, rows) {
  const cell = (tag, value, isNumber) => value instanceof Node
    ? make(tag, {}, value) : make(tag, { text: value, ...(isNumber && { class: 'number' }) })
  return make('table', {},
    make('thead', {}, make('tr', {}, ...heads.map((head, index) => cell('th', head, typeof rows[0]?.[index] === 'number')))),
    make('tbody', {}, ...rows.map((row) => make('tr', {}, ...row.map((value) => cell('td', value, typeof value === 'number'))))))
}

function columns(daily) {
  const width = 1000, height = 220, left = 34, bottom = 26, top = 18
  const most = Math.max(4, ...daily.map((one) => one.people)), step = Math.ceil(most / 4), ceiling = step * 4
  const y = (value) => top + (height - top - bottom) * (1 - value / ceiling)
  const band = (width - left) / daily.length, thick = Math.min(24, band - 2), every = Math.ceil(daily.length / 10)
  const plot = draw('svg', { viewBox: `0 0 ${width} ${height}`, class: 'plot', role: 'group', 'aria-label': 'Kunlik faol odamlar' })
  for (let value = 0; value <= ceiling; value += step) {
    const label = draw('text', { x: left - 8, y: y(value) + 4, 'text-anchor': 'end' })
    label.textContent = value
    plot.append(draw('line', { x1: left, x2: width, y1: y(value), y2: y(value), class: value ? 'rule' : 'base' }), label)
  }
  daily.forEach((one, index) => {
    const x = left + band * index + (band - thick) / 2, up = y(one.people), low = y(0), round = Math.min(4, low - up, thick / 2)
    const group = draw('g', {})
    if (one.people) group.append(draw('path', { class: 'column', d: `M${x} ${low}V${up + round}Q${x} ${up} ${x + round} ${up}H${x + thick - round}Q${x + thick} ${up} ${x + thick} ${up + round}V${low}Z` }))
    group.append(draw('rect', { class: 'hit', x: left + band * index, y: top, width: band, height: height - top - bottom }))
    explain(group, `${one.people} kishi`, one.fresh ? `${dated(one.day)}, ${one.fresh} tasi yangi` : dated(one.day))
    plot.append(group)
    if ((daily.length - 1 - index) % every === 0) {
      const label = draw('text', { x: left + band * (index + 0.5), y: height - 6, 'text-anchor': 'middle' })
      label.textContent = dated(one.day)
      plot.append(label)
    }
  })
  return plot
}

const ADVICE = {
  few: (a) => ['Hali erta', `Bu davrda ${a.people} kishi faol. Xulosa chiqarish uchun kamida 5 kishi kerak, hozircha raqamlarni shunchaki kuzating.`],
  loved: (a) => ['Eng kerakli', `${FEATURES[a.name] ?? a.name}: faol odamlarning ${percent(a.share)} qismi ishlatgan. Shuni birinchi navbatda yaxshilang va buzmang.`],
  fading: (a) => ['Tushib ketdi', `${FEATURES[a.name] ?? a.name}: oldingi davrda ${a.before} kishi ishlatgan, hozir ${a.people}. Oxirgi versiyada buzilmaganini tekshiring.`],
  ignored: (a) => ['Ishlatilmayapti', `${a.names.map((name) => FEATURES[name] ?? name).join(', ')}. Odamlar bilmasligi yoki ularga kerak emasligi mumkin.`],
  outdated: (a) => ['Eski versiya', `${a.of} kishidan ${a.people} tasi ${a.latest} ga o‘tmagan.`],
}

function people(all, days) {
  const opens = new Map(), uses = new Map()
  for (const row of days) {
    opens.set(row.id, (opens.get(row.id) ?? 0) + (row.uses.open ?? 0))
    const mine = uses.get(row.id) ?? {}
    for (const [name, count] of Object.entries(row.uses)) if (name !== 'open') mine[name] = (mine[name] ?? 0) + count
    uses.set(row.id, mine)
  }
  const rename = async (person) => {
    const label = prompt('Bu kim? Bo‘sh qoldirsangiz ism olib tashlanadi.', person.label ?? '')
    if (label !== null) await change(person, { method: 'PUT', body: JSON.stringify({ label }) })
  }
  const single = (person) => {
    $('who').value = person.id
    render()
    scrollTo({ top: 0 })
  }
  const forget = async (person) => {
    if (confirm(`${nameOf(person)} haqidagi hamma ma’lumot o‘chirilsinmi? Qaytarib bo‘lmaydi.`)) await change(person, { method: 'DELETE' })
  }
  return table(['Kim', '', 'Raqami', 'Birinchi marta', 'Oxirgi marta', 'Versiya', 'Mac', 'macOS', 'Ekran', 'Davlat', 'Til', 'Faol kun', 'Ochgan', 'Eng ko‘p ishlatgani'], all.map((person) => {
    const [favourite] = Object.entries(uses.get(person.id) ?? {}).sort((a, b) => b[1] - a[1])
    return [
      person.label ?? person.name ?? 'Ismsiz',
      make('div', {}, make('button', { text: 'Batafsil', onclick: () => single(person) }), make('button', { text: 'Ism berish', onclick: () => rename(person) }), make('button', { text: 'O‘chirish', onclick: () => forget(person) })),
      make('code', { text: person.id.slice(0, 8) }), dated(person.first_seen), dated(person.last_seen), person.version, person.model, person.macos,
      SCREENS[person.notch ? 'notch' : 'pill'], countryOf(person.country), person.language, days.filter((row) => row.id === person.id).length, opens.get(person.id) ?? 0, favourite ? FEATURES[favourite[0]] ?? favourite[0] : 'Yo‘q',
    ]
  }))
}

function render() {
  const span = Number(document.querySelector('[name=span]:checked').value), who = $('who').value
  const isOne = data.people.some((person) => person.id === who), pick = (rows) => (isOne ? rows.filter((row) => row.id === who) : rows)
  $('who').replaceChildren(make('option', { value: '', text: 'Hamma' }), ...data.people.map((person) => make('option', { value: person.id, text: nameOf(person) })))
  $('who').value = isOne ? who : ''
  const summary = summarize({ ...data, people: pick(data.people), days: pick(data.days) }, span), { active } = summary

  const tiles = [
    ['Bugun faol', summary.today], [`${span} kunda faol`, active, `oldingi davrda ${summary.activeBefore}`], ['Yangi odamlar', summary.fresh, `jami ${summary.total}`],
    ['Qaytib kelgan', summary.kept.of ? percent(summary.kept.people / summary.kept.of) : 'Hali erta', summary.kept.of ? `${summary.kept.of} kishidan ${summary.kept.people}` : 'bir hafta o‘tishi kerak'],
    ['DMG yuklangan', downloads ?? 'Noma’lum', 'yangilanishlar ham kiradi'],
  ]
  $('tiles').replaceChildren(...tiles.map(([label, value, note]) => make('div', { class: 'tile' }, make('span', { text: label }), make('strong', { text: value }), make('span', { text: note ?? '' }))))
  $('advice').replaceChildren(...(isOne ? [make('li', {}, make('b', { text: 'Bitta odam' }), make('span', { text: 'Tavsiyalar «Hamma» tanlanganda chiqadi.' }))]
    : advise(summary).map((one) => {
      const [title, words] = ADVICE[one.kind](one)
      return make('li', {}, make('b', { text: title }), make('span', { text: words }))
    })))
  $('daily').replaceChildren(columns(summary.daily))
  $('dailyTable').replaceChildren(table(['Kun', 'Faol', 'Yangi'], summary.daily.toReversed().map((one) => [one.day, one.people, one.fresh])))

  $('featureNote').textContent = isOne ? 'Shu davrda necha marta ishlatgani.' : 'Shu davrda faol odamlarning qancha qismi kamida bir marta ishlatgani.'
  const byCount = summary.features.toSorted((a, b) => b.count - a.count)
  bars('features', (isOne ? byCount : summary.features).map((one) => ({
    name: FEATURES[one.name] ?? one.name, people: isOne ? one.count : one.people, value: isOne ? one.count : percent(one.share),
    words: isOne ? `${one.count} marta` : `${one.people} kishi, ${one.count} marta`,
  })), isOne ? byCount[0]?.count : active)
  $('featureTable').replaceChildren(table(['Funksiya', 'Kishi', 'Oldingi davrda', 'Necha marta'], summary.features.map((one) => [FEATURES[one.name] ?? one.name, one.people, one.before, one.count])))

  const plain = (rows, named = (name) => name) => rows.map((one) => ({ name: named(one.name), people: one.people, value: one.people, words: `${one.people} kishi` }))
  bars('versions', plain(summary.versions), active)
  bars('systems', plain(summary.systems), active)
  bars('screens', plain(summary.screens, (name) => SCREENS[name]), active)
  bars('countries', plain(summary.countries, countryOf), active)
  bars('settings', summary.settings.filter((one) => one.of).map((one) => ({
    name: SETTINGS[one.name] ?? one.name, people: one.people / one.of, value: percent(one.people / one.of), words: `${one.of} kishidan ${one.people} tasida`,
  })), 1)
  $('people').replaceChildren(data.people.length ? people(pick(data.people), summary.daily.length ? pick(data.days).filter((row) => row.day >= summary.daily[0].day) : [])
    : make('p', { class: 'note', text: 'Hali hech kimdan ma’lumot kelmadi.' }))
}

const call = (path, options = {}) => fetch(API + path, { ...options, headers: { authorization: `Bearer ${key}` }, cache: 'no-store' })

async function change(person, options) {
  try {
    const answer = await call(`/v1/people/${person.id}`, options)
    if (!answer.ok) throw new Error(answer.status)
    await load()
  } catch {
    $('status').textContent = 'Saqlanmadi. Qayta urinib ko‘ring.'
  }
}

function show(isIn, words = '') {
  $('door').hidden = isIn
  $('panel').hidden = !isIn
  $('wrong').textContent = words
  if (!isIn) $('key').focus()
}

function leave(words) {
  key = data = null
  sessionStorage.removeItem('islet-key')
  $('key').value = ''
  show(false, words)
}

async function load() {
  const mine = ++turn, span = Number(document.querySelector('[name=span]:checked').value)
  $('panel').classList.add('stale')
  $('status').textContent = 'Yuklanmoqda…'
  let answer
  try {
    answer = await call(`/v1/stats?days=${span * 2}`)
    if (mine !== turn) return
    if (answer.status === 401) return leave('Parol noto‘g‘ri.')
    if (answer.status === 429) return leave('Juda ko‘p urinish bo‘ldi. Bir daqiqadan keyin qayta kiring.')
    if (!answer.ok) throw new Error(answer.status)
    const fresh = await answer.json()
    if (mine !== turn) return
    data = fresh
    sessionStorage.setItem('islet-key', key)
    show(true)
    render()
    $('status').textContent = `Yangilandi: ${new Date().toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}`
  } catch {
    if (mine !== turn) return
    const words = 'Serverga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.'
    if (data) $('status').textContent = words
    else show(false, words)
  } finally {
    if (mine === turn) $('panel').classList.remove('stale')
  }
}

async function countDownloads() {
  try {
    const releases = await (await fetch(RELEASES)).json()
    downloads = releases.flatMap((release) => release.assets).filter((asset) => asset.name.endsWith('.dmg')).reduce((sum, asset) => sum + asset.download_count, 0)
    if (data) render()
  } catch {
    downloads = null
  }
}

$('login').addEventListener('submit', (event) => {
  event.preventDefault()
  key = $('key').value
  $('wrong').textContent = 'Tekshirilmoqda…'
  load()
})
$('leave').addEventListener('click', () => leave())
$('refresh').addEventListener('click', load)
$('span').addEventListener('change', load)
$('who').addEventListener('change', render)
countDownloads()
if (key) load()
else show(false)
