import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createOrderService } from '../src/services/orders.js'

const referenceOrder = JSON.parse(readFileSync(new URL('./fixtures/order.json', import.meta.url), 'utf8'))
const details = JSON.parse(readFileSync(new URL('../data/completeOrderDetails.json', import.meta.url), 'utf8'))
const documents = JSON.parse(readFileSync(new URL('../data/invoices.json', import.meta.url), 'utf8'))
const { getOrder } = createOrderService(referenceOrder, details, documents)

const quantities = [8, 32, 12, 10, 6, 14, 8, 10, 2, 4]
const unknownFields = ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta']

test('new preserves all requested quantities and has no prices or invoice', () => {
  const order = getOrder('853933', 'new')

  assert.equal(order.number, '853933')
  assert.equal(order.currency, 'RUB')
  assert.equal(order.items.length, 10)
  assert.deepEqual(order.items.map((item) => item.quantity), quantities)
  assert.deepEqual(order.summary, { totalCount: 10, matchedCount: 0, pendingCount: 10, totalKopecks: null, isPartial: false })
  assert.equal(order.invoice, null)

  for (const item of order.items) {
    assert.equal(item.status, 'pending')
    assert.equal(item.isDemo, false)

    for (const field of unknownFields) {
      assert.equal(item[field], null, 'Expected unknown ' + field + ' for item ' + item.id)
    }
  }
})

test('pending contains nine priced offers and excludes the unknown tenth position from the total', () => {
  const order = getOrder('853933', 'pending')

  assert.deepEqual(getOrder('853933'), order)
  assert.equal(order.items.length, 10)
  assert.deepEqual(order.items.map((item) => item.quantity), quantities)
  assert.deepEqual(order.summary, { totalCount: 10, matchedCount: 9, pendingCount: 1, totalKopecks: 13178600, isPartial: true })
  assert.deepEqual(order.items.slice(0, 9).map((item) => item.lineTotalKopecks), [1630400, 2896000, 492000, 455000, 588000, 371000, 152000, 4870000, 1724200])

  for (const item of order.items.slice(0, 9)) {
    assert.equal(item.status, 'matched')
    assert.equal(item.isDemo, false)
    assert.equal(item.lineTotalKopecks, item.quantity * item.unitPriceKopecks)
    assert.ok(item.supplierName)
    assert.ok(item.shippingEta)
  }

  const pendingItem = order.items.find((item) => item.id === 10)
  assert.equal(pendingItem.clientName, 'Тройник DN160/110 45°')
  assert.equal(pendingItem.status, 'pending')

  for (const field of unknownFields) {
    assert.equal(pendingItem[field], null)
  }

  assert.equal(order.payer.name, 'ООО Учебный покупатель')
  assert.equal(order.payer.inn, '0000000000')
  assert.equal(order.payer.kpp, '000000000')
})

test('complete preserves the first nine offers and adds only the demonstration offer', () => {
  const pending = getOrder('853933', 'pending')
  const complete = getOrder('853933', 'complete')

  assert.equal(complete.items.length, 10)
  assert.deepEqual(complete.items.map((item) => item.quantity), quantities)
  assert.deepEqual(complete.items.slice(0, 9), pending.items.slice(0, 9))
  assert.deepEqual(complete.items.map((item) => item.clientName), pending.items.map((item) => item.clientName))
  assert.deepEqual(complete.summary, { totalCount: 10, matchedCount: 10, pendingCount: 0, totalKopecks: 13678600, isPartial: false })
  assert.equal(complete.summary.totalKopecks - pending.summary.totalKopecks, 500000)
  assert.ok(complete.items.every((item) => item.status === 'matched'))
  assert.deepEqual(complete.items.filter((item) => item.isDemo).map((item) => item.id), [10])

  const addedItem = complete.items.find((item) => item.id === 10)
  assert.equal(addedItem.supplierName, 'Тройник ПВХ DN160/110, 45°')
  assert.equal(addedItem.supplierSku, 'DEMO-010')
  assert.equal(addedItem.unitPriceKopecks, 125000)
  assert.equal(addedItem.lineTotalKopecks, 500000)
  assert.equal(addedItem.shippingEta, '5-7 рабочих дней после оплаты')
})

test('invoices belong to the correct offer and remain unpaid', () => {
  const pending = getOrder('853933', 'pending')
  const complete = getOrder('853933', 'complete')

  assert.deepEqual(pending.invoice, { number: 'DEMO-853933', paymentStatus: 'unpaid', itemCount: 9, totalKopecks: 13178600, filename: 'invoice-demo.pdf', downloadUrl: '/api/orders/853933/invoices/DEMO-853933', replacesNumber: null, isTraining: true })
  assert.deepEqual(complete.invoice, { number: 'DEMO-853933-02', paymentStatus: 'unpaid', itemCount: 10, totalKopecks: 13678600, filename: 'invoice-demo-full.pdf', downloadUrl: '/api/orders/853933/invoices/DEMO-853933-02', replacesNumber: 'DEMO-853933', isTraining: true })
})

test('changing a returned snapshot cannot alter future snapshots or another scenario', () => {
  const states = ['new', 'pending', 'complete']
  const originals = new Map(states.map((state) => [state, getOrder('853933', state)]))

  for (const state of states) {
    const changed = getOrder('853933', state)
    changed.items[0].quantity = 999
    changed.items[9].supplierName = 'Changed offer'
    changed.payer.name = 'Changed payer'
    changed.summary.totalKopecks = 0

    if (changed.invoice) {
      changed.invoice.paymentStatus = 'paid'
    }
  }

  for (const state of states) {
    assert.deepEqual(getOrder('853933', state), originals.get(state))
  }
})
