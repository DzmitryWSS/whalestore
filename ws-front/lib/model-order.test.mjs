// run: node --test lib/model-order.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { compareModels } from './model-order.js'

test('iPhone models first, newest generation first, Pro Max before Pro before regular; then Samsung; then the rest', () => {
  const sorted = ['Galaxy S25 FE', 'iPhone 17', 'Google Pixel 11', 'iPhone 17 Pro Max', 'Galaxy S26 Ultra', 'iPhone 16 Pro', 'iPhone 17 Pro', 'iPhone 16e', 'iPhone 18 Pro Max', 'iPhone 17 Air', 'iPhone 16 Plus', 'iPhone 16'].sort(compareModels)
  assert.deepEqual(sorted, ['iPhone 18 Pro Max', 'iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone 17 Air', 'iPhone 17', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16', 'iPhone 16e', 'Galaxy S26 Ultra', 'Galaxy S25 FE', 'Google Pixel 11'])
})

test('Samsung: S family first, then Z (foldables), then A; newest generation first, Ultra → + → regular → FE', () => {
  const sorted = ['Galaxy A57', 'Galaxy Z Flip7 FE', 'Galaxy S25 FE', 'Galaxy S26', 'Galaxy S26 Ultra', 'Galaxy S26 +', 'Galaxy Z Fold 8', 'Galaxy A37 5G'].sort(compareModels)
  assert.deepEqual(sorted, ['Galaxy S26 Ultra', 'Galaxy S26 +', 'Galaxy S26', 'Galaxy S25 FE', 'Galaxy Z Fold 8', 'Galaxy Z Flip7 FE', 'Galaxy A57', 'Galaxy A37 5G'])
})
