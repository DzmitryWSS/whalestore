import test from 'node:test'
import assert from 'node:assert/strict'
import { storeConfig } from './store-config.mjs'
import { HOURS_TEXT } from './site-hours.js'

test('both stores are available before the first save', () => {
    const config = storeConfig('')
    assert.equal(config.count, 2)
    assert.equal(config.commonHours, HOURS_TEXT)
    assert.equal(config.points[1].address, 'Невский проспект, д. 150')
})
test('independent schedules, closed stores and hidden announcement', () => {
    const points = storeConfig().points.reverse()
    Object.assign(points[0], { active: false, hours: 'По выходным' })
    const config = storeConfig({ banner: false, points })
    assert.equal(config.banner, false)
    assert.equal(config.commonHours, '')
    assert.equal(config.points[1].active, false)
    assert.equal(config.count, 1)
    points[1].active = false
    assert.equal(storeConfig({ points }).count, 0)
})
test('changed address replaces original map and uses encoded query', () => {
    const config = storeConfig({ points: [{ id: 'nevsky', address: 'Тест & 1', map: 'unsafe' }] })
    assert.equal(config.points[1].original, false)
    for (const url of [config.points[1].map, config.points[1].widget]) {
        assert.equal(new URL(url).searchParams.get('text'), 'Санкт-Петербург, Тест & 1')
    }
})
