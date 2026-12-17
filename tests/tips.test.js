import assert from 'node:assert/strict'
import test from 'node:test'
import { getClothingTip, getUmbrellaTip } from '../src/utils/tips.js'

function weatherWithFeelsLike(feelsLike) {
  return { main: { feels_like: feelsLike } }
}

function umbrellaCase(conditionId, forecast = []) {
  return getUmbrellaTip(
    { weather: [{ id: conditionId }] },
    forecast,
  )
}

test('clothing tip returns the expected band for each feels-like boundary', () => {
  const cases = [
    [35, 'Light and breathable'],
    [30, 'Light and breathable'],
    [29.9, 'Warm-weather clothes'],
    [23, 'Warm-weather clothes'],
    [22.9, 'A light layer'],
    [15, 'A light layer'],
    [14.9, 'Warm layers'],
    [7, 'Warm layers'],
    [6.9, 'Bundle up'],
    [0, 'Bundle up'],
    [-0.1, 'Cold-weather gear'],
    [-20, 'Cold-weather gear'],
  ]

  for (const [temperature, expectedTitle] of cases) {
    const tip = getClothingTip(weatherWithFeelsLike(temperature))
    assert.equal(tip.title, expectedTitle, `feels like ${temperature}`)
    assert.equal(typeof tip.detail, 'string')
    assert.ok(tip.detail.length > 0)
  }
})

test('clothing tip returns null without a finite feels-like temperature', () => {
  assert.equal(getClothingTip(null), null)
  assert.equal(getClothingTip({}), null)
  assert.equal(getClothingTip(weatherWithFeelsLike('20')), null)
  assert.equal(getClothingTip(weatherWithFeelsLike(Number.NaN)), null)
})

test('umbrella tip is required when it is raining now', () => {
  for (const id of [300, 321, 500, 531]) {
    const tip = umbrellaCase(id, [{ pop: 0 }])
    assert.equal(tip.title, 'Umbrella needed', `condition ${id}`)
    assert.match(tip.detail, /raining now/i)
  }
})

test('umbrella tip follows the highest forecast rain probability', () => {
  const likely = umbrellaCase(800, [{ pop: 10 }, { pop: 50 }, { pop: 20 }])
  assert.equal(likely.title, 'Umbrella needed')
  assert.match(likely.detail, /50%/)

  const maybe = umbrellaCase(800, [{ pop: 0 }, { pop: 25 }])
  assert.equal(maybe.title, 'Maybe pack an umbrella')
  assert.match(maybe.detail, /25%/)

  const none = umbrellaCase(800, [{ pop: 0 }, { pop: 24.9 }])
  assert.equal(none.title, 'No umbrella needed')
})

test('umbrella tip ignores missing, non-numeric, or non-array forecast values', () => {
  assert.equal(
    umbrellaCase(800, [{ pop: null }, { pop: '80' }, {}]).title,
    'No umbrella needed',
  )
  assert.equal(
    getUmbrellaTip({ weather: [{ id: 800 }] }, null).title,
    'No umbrella needed',
  )
  assert.equal(getUmbrellaTip(null, undefined).title, 'No umbrella needed')
})
