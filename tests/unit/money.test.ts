import { describe, it, expect } from 'vitest'
import {
  centsToDisplay,
  displayToCents,
  convertCurrency,
  formatMoney,
} from '@/lib/money'

describe('money utilities', () => {
  describe('centsToDisplay', () => {
    it('converts cents to display value', () => {
      expect(centsToDisplay(1050)).toBe(10.5)
      expect(centsToDisplay(0)).toBe(0)
      expect(centsToDisplay(1)).toBe(0.01)
    })
  })

  describe('displayToCents', () => {
    it('converts display value to cents', () => {
      expect(displayToCents(10.5)).toBe(1050)
      expect(displayToCents(0.01)).toBe(1)
      expect(displayToCents(0)).toBe(0)
    })

    it('rounds to nearest cent', () => {
      expect(displayToCents(10.555)).toBe(1056)
      expect(displayToCents(10.554)).toBe(1055)
    })
  })

  describe('convertCurrency', () => {
    it('converts USD cents to KHR cents at given rate', () => {
      expect(convertCurrency(1000, 4100)).toBe(4100000)
    })

    it('handles zero', () => {
      expect(convertCurrency(0, 4100)).toBe(0)
    })
  })

  describe('formatMoney', () => {
    it('formats USD', () => {
      expect(formatMoney(1050, 'USD')).toBe('$10.50')
    })

    it('formats KHR', () => {
      expect(formatMoney(410000, 'KHR')).toBe('៛4,100')
    })

    it('formats zero', () => {
      expect(formatMoney(0, 'USD')).toBe('$0.00')
    })

    it('formats large KHR amounts without overflow', () => {
      expect(formatMoney(4100000000, 'KHR')).toBe('៛41,000,000')
    })
  })
})
