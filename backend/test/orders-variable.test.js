import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createOrderService } from '../src/services/orders.js'

const original = JSON.parse(readFileSync(new URL('./fixtures/order.json', import.meta.url), 'utf8'))
const details = JSON.parse(readFileSync(new URL('../data/completeOrderDetails.json', import.meta.url), 'utf8'))
const documents = JSON.parse(readFileSync(new URL('../data/invoices.json', import.meta.url), 'utf8'))

function serviceWith(items) {
  return createOrderService({ ...original, items, totalCount: 999, processedCount: 999, totalKopecks: 999 }, details, documents)
}

test('two positions work despite stale source counters and do not expose an unrelated PDF', () => {
  const service = serviceWith(original.items.filter((item) => [9, 10].includes(item.id)))
  const pending = service.getOrder(original.number)
  const complete = service.getOrder(original.number, 'complete')
  assert.deepEqual(pending.summary, { totalCount: 2, matchedCount: 1, pendingCount: 1, totalKopecks: 1724200, isPartial: true })
  assert.deepEqual(complete.summary, { totalCount: 2, matchedCount: 2, pendingCount: 0, totalKopecks: 2224200, isPartial: false })
  assert.equal(complete.state, 'complete')
  assert.equal(pending.invoice, null)
  assert.equal(complete.invoice, null)
  assert.equal(pending.invoiceUnavailableReason, 'NO_MATCHING_DOCUMENT')
})

test('an empty order works in every demo scenario', () => {
  const service = serviceWith([])
  for (const state of ['new', 'pending', 'complete']) {
    const order = service.getOrder(original.number, state)
    assert.deepEqual(order.items, [])
    assert.deepEqual(order.summary, { totalCount: 0, matchedCount: 0, pendingCount: 0, totalKopecks: null, isPartial: false })
    assert.equal(order.invoice, null)
  }
})

test('a different item ID works without the configured demonstration position', () => {
  const service = serviceWith([{ ...original.items[0], id: 101, quantity: 3, unitPriceKopecks: 100, lineTotalKopecks: 999999, supplierSku: null, shippingEta: null }])
  const order = service.getOrder(original.number, 'complete')
  assert.equal(order.state, 'complete')
  assert.equal(order.items[0].lineTotalKopecks, 300)
  assert.equal(order.summary.totalKopecks, 300)
  assert.equal(order.summary.matchedCount, 1)
  assert.equal(order.items[0].shippingEta, null)
  assert.equal(order.invoice, null)
})

test('more than ten positions work and unmatched positions cannot be reported as complete', () => {
  const pendingItem = original.items.find((item) => item.status === 'pending')
  const service = serviceWith([...original.items, { ...pendingItem, id: 11 }, { ...pendingItem, id: 12 }])
  const order = service.getOrder(original.number, 'complete')
  assert.equal(order.items.length, 12)
  assert.equal(order.summary.matchedCount, 10)
  assert.equal(order.summary.pendingCount, 2)
  assert.equal(order.summary.totalKopecks, 13678600)
  assert.equal(order.state, 'pending')
  assert.equal(order.invoice, null)
})

test('an all-pending set has unknown cost and cannot become complete without offers', () => {
  const pendingItem = original.items.find((item) => item.status === 'pending')
  const order = serviceWith([{ ...pendingItem, id: 101 }]).getOrder(original.number, 'complete')
  assert.equal(order.state, 'pending')
  assert.equal(order.summary.totalKopecks, null)
  assert.equal(order.items[0].unitPriceKopecks, null)
  assert.equal(order.items[0].lineTotalKopecks, null)
  assert.equal(order.invoice, null)
})

test('changing offer content invalidates its PDF even if IDs and the total stay the same', () => {
  const items = structuredClone(original.items)
  items[0].supplierName = 'Изменённое предложение'
  const order = serviceWith(items).getOrder(original.number)
  assert.equal(order.summary.totalKopecks, 13178600)
  assert.equal(order.invoice, null)
})

test('a zero-priced position is distinct from an unknown price', () => {
  const order = serviceWith([{ ...original.items[0], quantity: 1, unitPriceKopecks: 0 }]).getOrder(original.number)
  assert.equal(order.summary.totalKopecks, 0)
  assert.equal(order.items[0].lineTotalKopecks, 0)
  assert.equal(order.summary.matchedCount, 1)
})

test('duplicate position IDs are rejected as invalid data rather than accepted', () => {
  const service = serviceWith([original.items[0], original.items[0]])
  assert.throws(() => service.getOrder(original.number), (error) => error.status === 500 && error.code === 'INVALID_ORDER_DATA')
})
