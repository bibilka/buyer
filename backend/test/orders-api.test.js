import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { app } from '../src/app.js'

const sourceOrder = JSON.parse(await readFile(new URL('../data/order.json', import.meta.url), 'utf8'))
let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = 'http://127.0.0.1:' + server.address().port
})

after(async () => {
  if (!server?.listening) return

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
    server.closeAllConnections()
  })
})

async function request(path) {
  return fetch(baseUrl + path, { signal: AbortSignal.timeout(5000) })
}

async function getJson(path, expectedStatus = 200) {
  const response = await request(path)
  const body = await response.json()
  assert.equal(response.status, expectedStatus, path)
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/)
  return body
}

test('request without a scenario returns pending', async () => {
  const order = await getJson('/api/orders/853933')
  assert.equal(order.state, 'pending')
  const matched = sourceOrder.items.filter((item) => item.status === 'matched')
  const expectedTotal = matched.length ? matched.reduce((sum, item) => sum + item.quantity * item.unitPriceKopecks, 0) : null
  assert.equal(order.summary.totalKopecks, expectedTotal)
  assert.equal(order.summary.totalCount, sourceOrder.items.length)
})

for (const state of ['new', 'pending', 'complete']) {
  test('API returns the requested ' + state + ' snapshot', async () => {
    const order = await getJson('/api/orders/853933?scenario=' + state)
    if (state === 'complete') {
      assert.equal(order.state, order.summary.pendingCount > 0 ? 'pending' : 'complete')
    } else {
      assert.equal(order.state, state)
    }
    assert.equal(order.items.length, sourceOrder.items.length)
    assert.equal(order.number, '853933')

    if (state === 'new') {
      assert.equal(order.invoice, null)
      assert.equal(order.summary.totalKopecks, null)
    } else if (order.invoice) {
      assert.equal(order.invoice.itemCount, order.summary.matchedCount)
      assert.equal(order.invoice.totalKopecks, order.summary.totalKopecks)
      assert.equal(order.invoice.paymentStatus, 'unpaid')
      assert.match(order.invoice.downloadUrl, /^\/api\/orders\/853933\/invoices\//)
    }
  })
}

const errors = [
  { path: '/api/orders/unknown', status: 404, code: 'ORDER_NOT_FOUND' },
  { path: '/api/orders/853933/invoices/unknown', status: 404, code: 'INVOICE_NOT_FOUND' },
  { path: '/api/orders/unknown/invoices/DEMO-853933', status: 404, code: 'ORDER_NOT_FOUND' },
  { path: '/api/orders/853933?scenario=unknown', status: 400, code: 'INVALID_SCENARIO' },
  { path: '/api/orders/853933?scenario=', status: 400, code: 'INVALID_SCENARIO' },
  { path: '/api/orders/853933?scenario=new&scenario=complete', status: 400, code: 'INVALID_SCENARIO' },
  { path: '/api/unknown', status: 404, code: 'NOT_FOUND' },
]

for (const expected of errors) {
  test('API returns ' + expected.code + ' for ' + expected.path, async () => {
    const body = await getJson(expected.path, expected.status)
    assert.equal(body.error.code, expected.code)
    assert.equal(typeof body.error.message, 'string')
    assert.ok(body.error.message.length > 0)
    assert.equal(body.error.stack, undefined)
  })
}

const documents = [
  { state: 'pending', number: 'DEMO-853933', filename: 'invoice-demo.pdf' },
  { state: 'complete', number: 'DEMO-853933-02', filename: 'invoice-demo-full.pdf' },
]

for (const document of documents) {
  test('registered invoice ' + document.number + ' returns its fixed PDF without changing the order', async () => {
    const path = '/api/orders/853933?scenario=' + document.state
    const beforeDownload = await getJson(path)
    const downloadUrl = beforeDownload.invoice?.number === document.number ? beforeDownload.invoice.downloadUrl : '/api/orders/853933/invoices/' + document.number

    const response = await request(downloadUrl)
    const actualFile = Buffer.from(await response.arrayBuffer())
    const expectedFile = await readFile(new URL('../documents/' + document.filename, import.meta.url))
    const disposition = response.headers.get('content-disposition') ?? ''

    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type') ?? '', /^application\/pdf\b/)
    assert.match(disposition, /^attachment;/)
    const filename = disposition.match(/;\s*filename\s*=\s*(?:"([^"]+)"|([^;\s]+))\s*(?:;|$)/i)
    assert.equal(filename?.[1] ?? filename?.[2], document.filename, 'Unexpected Content-Disposition: ' + disposition)
    assert.equal(actualFile.subarray(0, 5).toString('ascii'), '%PDF-')
    assert.deepEqual(actualFile, expectedFile)
    assert.deepEqual(await getJson(path), beforeDownload)
  })
}
