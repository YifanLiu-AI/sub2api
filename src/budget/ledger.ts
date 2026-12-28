/** One cost unit is 10^-8 USD, matching the precision of UsageView's CSV. */
export const SCALE = 100_000_000n
export const MAX_BYTES = 8 * 1024 * 1024
const MAX_ROWS = 50000

export type Problem = 'empty' | 'columns' | 'quotes' | 'date' | 'amount' | 'model' | 'requests' | 'size' | 'read'

export class InputError extends Error {
  constructor(public code: Problem, public line = 0) {
    super(code)
  }
}

export function amount(raw: string, line = 0): bigint {
  const text = raw.trim()
  if (!/^\d{1,12}(?:\.\d{1,8})?$/.test(text)) throw new InputError('amount', line)
  const [whole, fraction = ''] = text.split('.')
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, '0'))
}

export function money(value: bigint) {
  const abs = value < 0n ? -value : value
  const decimals = (abs % SCALE).toString().padStart(8, '0').replace(/0+$/, '').padEnd(2, '0')
  return (value < 0n ? '-$' : '$') + (abs / SCALE) + '.' + decimals
}

interface RecordRow {
  line: number
  fields: string[]
}

/** Keep physical line numbers even when a field contains a quoted newline. */
function* records(input: string): Generator<RecordRow> {
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  let line = 1
  let start = line
  let fields: string[] = []
  let value = ''
  let quoted = false
  let closed = false
  for (let i = 0; i <= text.length; i++) {
    const char = text[i] ?? '\n'
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          value += '"'
          i++
        } else {
          quoted = false
          closed = true
        }
      } else {
        value += char
        if (char === '\n') line++
      }
    } else if (char === ',' || char === '\n') {
      fields.push(value.trim())
      if (fields.length > 128) throw new InputError('columns', start)
      value = ''
      closed = false
      if (char === '\n') {
        if (fields.length > 1 || fields[0]) yield { line: start, fields }
        fields = []
        start = ++line
      }
    } else if (char === '"' && value === '' && !closed) {
      quoted = true
    } else if (char === '"' || (closed && char !== ' ' && char !== '\t')) {
      throw new InputError('quotes', line)
    } else {
      value += char
    }
    if (value.length > 65536) throw new InputError('size', start)
  }
  if (quoted) throw new InputError('quotes', start)
}

export interface Usage {
  date: string
  model: string
  requests: bigint
  cost: bigint
}

export function daysIn(month: string) {
  const [year, m] = month.split('-').map(Number)
  return new Date(Date.UTC(year, m, 0)).getUTCDate()
}

function validDate(value: string, line: number) {
  const stamp = /^([1-9]\d{3}-(?:0[1-9]|1[0-2])-\d\d)(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/.exec(value)
  if (!stamp) throw new InputError('date', line)
  const date = stamp[1]
  const day = Number(date.slice(8))
  if (day === 0 || day > daysIn(date.slice(0, 7))) throw new InputError('date', line)
  return date
}

/** Accept a compact ledger or the existing dashboard export. Ignore unrelated fields. */
export function readUsage(input: string): Usage[] {
  if (new TextEncoder().encode(input).length > MAX_BYTES) throw new InputError('size')
  const data = records(input)
  const head = data.next()
  if (head.done) throw new InputError('empty')
  const names = head.value.fields.map((field: string) => field.toLowerCase())
  const compact = ['date', 'model', 'requests', 'cost'].every(k => names.includes(k))
  const full = ['time', 'model', 'billed cost'].every(k => names.includes(k))
  if (compact === full || new Set(names).size !== names.length || names.includes('')) {
    throw new InputError('columns', head.value.line)
  }
  const dateIndex = names.indexOf(compact ? 'date' : 'time')
  const costIndex = names.indexOf(compact ? 'cost' : 'billed cost')
  const modelIndex = names.indexOf('model')
  const requestIndex = names.indexOf('requests')
  const rows: Usage[] = []
  for (const { fields, line } of data) {
    if (rows.length >= MAX_ROWS) throw new InputError('size', line)
    if (fields.length !== names.length) throw new InputError('columns', line)
    const model = fields[modelIndex]
    if (!model || model.length > 150 || model.includes('\n')) throw new InputError('model', line)
    const count = compact ? fields[requestIndex] : '1'
    if (!/^\d{1,15}$/.test(count)) throw new InputError('requests', line)
    rows.push({
      date: validDate(fields[dateIndex], line),
      model,
      requests: BigInt(count),
      cost: amount(fields[costIndex], line)
    })
  }
  if (!rows.length) throw new InputError('empty')
  return rows
}

export interface Breakdown {
  name: string
  cost: bigint
  requests: bigint
}

/** Project the month-to-date daily mean without rounding the mean itself. */
export function estimateAt(spent: bigint, through: number, day: number) {
  return (spent * BigInt(day) + BigInt(Math.floor(through / 2))) / BigInt(through)
}

export function summarize(rows: Usage[], month: string, through: number, budget: bigint) {
  const days = daysIn(month)
  if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month) || !Number.isInteger(through)
    || through < 1 || through > days) throw new InputError('date')
  if (budget < 0n) throw new InputError('amount')
  const models = new Map<string, Breakdown>()
  const daily = Array<bigint>(through).fill(0n)
  let spent = 0n
  let requests = 0n
  for (const row of rows) {
    if (row.date.slice(0, 7) !== month) continue
    const day = Number(row.date.slice(8))
    if (day > through) continue
    const model = models.get(row.model) || { name: row.model, cost: 0n, requests: 0n }
    model.cost += row.cost
    model.requests += row.requests
    models.set(row.model, model)
    daily[day - 1] += row.cost
    spent += row.cost
    requests += row.requests
  }
  let total = 0n
  const remaining = budget - spent
  const daysLeft = days - through
  return {
    spent, requests, remaining, days, daysLeft, through,
    cumulative: daily.map(value => (total += value)),
    projection: estimateAt(spent, through, days),
    perDay: daysLeft === 0 ? null : remaining <= 0n ? 0n : remaining / BigInt(daysLeft),
    models: Array.from(models.values()).sort((a, b) => a.cost > b.cost ? -1 : a.cost < b.cost ? 1 : 0)
  }
}
