import { describe, expect, it } from 'vitest'
import { clockDate, clockTime } from '../../src/lib/clock'

const at = (hours: number, minutes: number) => new Date(2026, 11, 28, hours, minutes)

describe('the lock screen clock', () => {
  it.each([
    [0, 5, '00:05', '12:05'],
    [9, 41, '09:41', '9:41'],
    [12, 0, '12:00', '12:00'],
    [21, 41, '21:41', '9:41'],
  ])('shows %i:%i in both styles', (hours, minutes, full, twelve) => {
    expect(clockTime(at(hours, minutes), false)).toBe(full)
    expect(clockTime(at(hours, minutes), true)).toBe(twelve)
  })
  it('writes the date in full', () => {
    expect(clockDate(at(9, 41))).toBe('Monday 28 December')
  })
})
