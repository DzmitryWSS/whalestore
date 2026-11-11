// run: node --test lib/format-spec.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { formatMemory, memoryGb, sortedMemoryNames } from './format-spec.js'

test('every spelling in the catalog becomes «N ГБ» / «N ТБ»', () => {
  const cases = { '256 гб': '256 ГБ', '256 ГБ': '256 ГБ', '256ГБ': '256 ГБ', '1 Тб': '1 ТБ', '1ТБ': '1 ТБ', '2 Тб': '2 ТБ', '128 GB': '128 ГБ', '1 tb': '1 ТБ', '16/1Тб': '16/1 ТБ', '16/1 ТБ': '16/1 ТБ', '8/128': '8/128', '12/512': '12/512', ' 512 гб ': '512 ГБ', '0,5 Тб': '0.5 ТБ' }
  for (const [raw, want] of Object.entries(cases)) assert.equal(formatMemory(raw), want, raw)
})

test('unreadable or empty values are not invented', () => {
  assert.equal(formatMemory(''), '')
  assert.equal(formatMemory(null), '')
  assert.equal(formatMemory(undefined), '')
  assert.equal(formatMemory('Wi-Fi'), 'Wi-Fi')
})

test('memory is ordered by real size: 256 < 512 < 1 ТБ < 2 ТБ (not the order the variants were typed in)', () => {
  assert.deepEqual(sortedMemoryNames(['256 гб', '512 гб', '2 Тб', '2 Тб', '2 Тб', '1 Тб', '512 гб', '1 Тб', '256 гб']), ['256 ГБ', '512 ГБ', '1 ТБ', '2 ТБ'])
  assert.deepEqual(sortedMemoryNames(['16/1Тб', '8/128', '12/256', '24/1Тб', '16/512']), ['8/128', '12/256', '16/512', '16/1 ТБ', '24/1 ТБ'])
  assert.ok(memoryGb('1 Тб') === 1024 && memoryGb('16/1Тб') === 1024 && memoryGb('8/128') === 128 && memoryGb('x') === Infinity)
})

test('the same size written twice is one entry', () => {
  assert.deepEqual(sortedMemoryNames(['1 Тб', '1 ТБ', '1ТБ', '1 tb']), ['1 ТБ'])
  assert.deepEqual(sortedMemoryNames(['', null, undefined]), [])
})
