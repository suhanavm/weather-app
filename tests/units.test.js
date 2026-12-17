import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_UNITS,
  TEMPERATURE_UNITS,
  WIND_UNITS,
  celsiusToFahrenheit,
  convertTemperature,
  convertWindSpeed,
  metersPerSecondToKmh,
  metersPerSecondToMph,
} from '../src/utils/units.js'

test('default units and supported unit lists are stable', () => {
  assert.deepEqual(DEFAULT_UNITS, { temperature: 'C', wind: 'kmh' })
  assert.deepEqual(TEMPERATURE_UNITS, ['C', 'F'])
  assert.deepEqual(WIND_UNITS, ['kmh', 'mph'])
})

test('celsiusToFahrenheit converts freezing, boiling, and negative values', () => {
  assert.equal(celsiusToFahrenheit(0), 32)
  assert.equal(celsiusToFahrenheit(100), 212)
  assert.equal(celsiusToFahrenheit(-40), -40)
})

test('convertTemperature returns Celsius by default and Fahrenheit on request', () => {
  assert.equal(convertTemperature(20), 20)
  assert.equal(convertTemperature(20, 'C'), 20)
  assert.equal(convertTemperature(20, 'F'), 68)
  assert.ok(Math.abs(convertTemperature(-12.5, 'F') - 9.5) < 1e-9)
})

test('convertTemperature rejects non-finite input', () => {
  assert.equal(convertTemperature(Number.NaN), null)
  assert.equal(convertTemperature(Number.POSITIVE_INFINITY, 'F'), null)
  assert.equal(convertTemperature(undefined), null)
  assert.equal(convertTemperature('20', 'C'), null)
})

test('wind conversions use km/h and mph factors', () => {
  assert.equal(metersPerSecondToKmh(10), 36)
  assert.ok(Math.abs(metersPerSecondToMph(10) - 22.369362920544) < 1e-9)
  assert.equal(convertWindSpeed(10), 36)
  assert.equal(convertWindSpeed(10, 'kmh'), 36)
  assert.ok(Math.abs(convertWindSpeed(10, 'mph') - 22.369362920544) < 1e-9)
})

test('convertWindSpeed rejects non-finite input', () => {
  assert.equal(convertWindSpeed(Number.NaN), null)
  assert.equal(convertWindSpeed(Number.NEGATIVE_INFINITY, 'mph'), null)
  assert.equal(convertWindSpeed(null, 'kmh'), null)
})
