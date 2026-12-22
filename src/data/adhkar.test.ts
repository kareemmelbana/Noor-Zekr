import { describe, expect, it } from 'vitest'
import { adhkar, categories, getCategoryCount } from './adhkar'

describe('adhkar catalog', () => {
  it('keeps every entry sourced and non-empty', () => {
    expect(adhkar).toHaveLength(267)
    adhkar.forEach((item) => {
      expect(item.text.trim().length).toBeGreaterThan(10)
      expect(item.source.trim().length).toBeGreaterThan(5)
      expect(item.repeat === undefined || item.repeat > 0).toBe(true)
    })
  })

  it('keeps category chips aligned with the catalog', () => {
    expect(categories).toHaveLength(132)
    categories.forEach((category) => {
      expect(getCategoryCount(category.value)).toBeGreaterThan(0)
    })
    expect(adhkar.every((item) => categories.some((category) => category.value === item.category))).toBe(true)
  })
})
