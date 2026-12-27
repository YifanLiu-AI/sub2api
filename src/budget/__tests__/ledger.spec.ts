import { describe, it, expect } from 'vitest'
import csv from '../../../examples/usage.csv?raw'
import { amount, daysIn, InputError, money, readUsage, summarize } from '../ledger'

const header = 'date,model,requests,cost\n'
const rows = readUsage(csv)
const sample = (value: string, day = 15) => summarize(rows, '2026-04', day, amount(value))

describe('usage ledger', () => {
  it('reproduces the README example and reacts to the budget', () => {
    const result = sample('20')
    expect(money(result.spent)).toBe('$12.00')
    expect(money(result.remaining)).toBe('$8.00')
    expect(money(result.projection)).toBe('$24.00')
    expect(money(result.perDay!)).toBe('$0.53333333')
    expect(result.models[0].name).toBe('Tutor')
    expect(result.cumulative.at(-1)).toBe(result.spent)
    expect(result.models.reduce((s,x) => s + x.requests,0n)).toBe(result.requests)
    expect(money(sample('30').perDay!)).toBe('$1.20')
    expect(sample('30').projection).toBe(result.projection)
  })

  it('accepts a dashboard export and selects billed cost regardless of column order', () => {
    const data = readUsage('\ufeffTime,Model,Original Cost,Note,Billed Cost\r\n'
      + '2026-01-31T23:59:59.123456+08:00,"A, ""small""",3,"multi\nline",0.12345678\r\n'
      + '2026-02-01 00:01:00,Mini,100,unrelated,0')
    expect(data).toEqual([
      { date:'2026-01-31', model:'A, "small"', requests:1n, cost:12345678n },
      { date:'2026-02-01', model:'Mini', requests:1n, cost:0n }
    ])
    expect(summarize(data, '2026-02', 1, 0n).requests).toBe(1n)
  })

  it('works with reordered columns and Unicode', () => {
    const data = readUsage('requests,date,cost,model\n3,2024-02-29,0.00000001,模型🍊')
    expect(data[0]).toEqual({model:'模型🍊', date:'2024-02-29',cost:1n,requests:3n})
  })

  it.each([
    ['', 'empty', 0],
    [header, 'empty', 0],
    ['date,model,cost\n1,2,3', 'columns', 1],
    [header.trim() + ',cost\n', 'columns', 1],
    [header + '2025-02-29,Tutor,1,3', 'date', 2],
    [header + '2025-12-00,Tutor,1,3', 'date', 2],
    [header + '2026-01-01T45:07:04Z,Tutor,1,3', 'date', 2],
    [header + '2026-01-23, ,1,3', 'model', 2],
    [header + '2026-01-23,mini,1.5,3', 'requests', 2],
    [header + '2026-01-23,mini,1,', 'amount', 2],
    [header + '2026-01-23,mini,1,-3', 'amount', 2],
    [header + '2026-01-23,"mini,1,3', 'quotes', 2],
    [header + '2026-01-23,"a"x,1,3', 'quotes', 2],
    ['Time,Model,Billed Cost,Note\n2026-04-04,a,1,"ok\nok"\n2026-04-05,b,,bad', 'amount', 4]
  ] as const)('reports physical line and field for invalid CSV %#', (input, code, line) => {
    expect(() => readUsage(input)).toThrow(InputError)
    try { readUsage(input) } catch (e) { expect(e).toMatchObject({ code, line }) }
  })

  it('limits large inputs and detects overlong fields', () => {
    expect(() => readUsage('x'.repeat(8*1024*1024+1))).toThrow('size')
    expect(() => readUsage(header + 'a'.repeat(65537))).toThrow('size')
  })
})

describe('calendar and arithmetic', () => {
  it('handles leap years, missing days, a cutoff and several months', () => {
    expect(daysIn('2024-02')).toBe(29)
    expect(daysIn('2100-02')).toBe(28)
    const data = readUsage(header + '2024-02-04,Tutor,10,2\n2024-02-28,Mini,2,0.3\n2024-03-01,Mini,2,3')
    const result = summarize(data, '2024-02', 5, amount('10'))
    expect(result.cumulative).toEqual([0n,0n,0n,amount('2'),amount('2')])
    expect(result.projection).toBe(amount('11.60'))
    expect(result.requests).toBe(10n)
    expect(summarize(data,'2024-02',29,amount('3')).perDay).toBeNull()
  })

  it('zero budget, exact budget and month-end never divide by zero', () => {
    expect(sample('0').perDay).toBe(0n)
    expect(money(sample('0').remaining)).toBe('-$12.00')
    expect(sample('12').perDay).toBe(0n)
    expect(sample('20',1).projection).toBe(amount('12'))
    expect(sample('20',30).projection).toBe(amount('12'))
    expect(sample('20',30).perDay).toBeNull()
    expect(() => sample('20',31)).toThrow('date')
    expect(() => sample('20',0)).toThrow('date')
  })

  it('keeps 8 decimals, handles large integers and never rounds the daily cap up', () => {
    expect(amount('0.1') + amount('0.2')).toBe(amount('0.3'))
    expect(money(amount('999999999999.99999999'))).toBe('$999999999999.99999999')
    expect(money(1n)).toBe('$0.00000001')
    const { perDay, daysLeft, remaining } = sample('23.12345678')
    expect(perDay! * BigInt(daysLeft) <= remaining).toBe(true)
    expect((perDay!+1n) * BigInt(daysLeft) > remaining).toBe(true)
  })

  it.each(['','3.000000001','-1','1e3','Infinity','1,4','33.'])('rejects invalid amount %j', value => {
    expect(() => amount(value)).toThrow('amount')
  })
})
