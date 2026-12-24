import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { ApiError } from '../errors/ApiError.js'

const order = JSON.parse(readFileSync(new URL('../../data/order.json', import.meta.url), 'utf8'))
const completeDetails = JSON.parse(readFileSync(new URL('../../data/completeOrderDetails.json', import.meta.url), 'utf8'))
const invoices = JSON.parse(readFileSync(new URL('../../data/invoices.json', import.meta.url), 'utf8'))
const states = ['new', 'pending', 'complete']
const unknownFields = ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta']

function requireData(condition, message) {
  if (!condition) {
    throw new Error('Invalid order fixtures: ' + message)
  }
}

function validateItems(items) {
  requireData(new Set(items.map((item) => item.id)).size === items.length, 'duplicate item IDs')

  for (const item of items) {
    requireData(Number.isSafeInteger(item.id) && item.id > 0, 'invalid item ID')
    requireData(Number.isSafeInteger(item.quantity) && item.quantity > 0, 'invalid quantity for item ' + item.id)
    requireData(typeof item.clientName === 'string' && item.clientName.length > 0, 'missing client name for item ' + item.id)
    requireData(typeof item.unit === 'string' && item.unit.length > 0, 'missing unit for item ' + item.id)

    if (item.status === 'pending') {
      requireData(unknownFields.every((field) => item[field] === null), 'pending item has offer values: ' + item.id)
      continue
    }

    requireData(item.status === 'matched', 'unknown item status: ' + item.id)
    requireData(['supplierName', 'supplierSku', 'shippingEta'].every((field) => typeof item[field] === 'string' && item[field].length > 0), 'incomplete offer for item ' + item.id)
    requireData(Number.isSafeInteger(item.unitPriceKopecks) && item.unitPriceKopecks >= 0, 'invalid price for item ' + item.id)
    requireData(Number.isSafeInteger(item.lineTotalKopecks) && item.lineTotalKopecks >= 0, 'invalid line total for item ' + item.id)
    requireData(item.lineTotalKopecks === item.quantity * item.unitPriceKopecks, 'line total mismatch for item ' + item.id)
  }
}

function buildItems(state) {
  return order.items.map((sourceItem) => {
    const item = { ...sourceItem, isDemo: false }

    if (state === 'new') {
      return { ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: 'pending' }
    }

    if (state === 'complete' && item.id === completeDetails.item.id) {
      return { ...item, ...completeDetails.item, lineTotalKopecks: item.quantity * completeDetails.item.unitPriceKopecks }
    }

    return item
  })
}

function buildSnapshot(state) {
  const items = buildItems(state)
  validateItems(items)

  const matchedItems = items.filter((item) => item.status === 'matched')
  const totalKopecks = state === 'new' ? null : matchedItems.reduce((total, item) => total + item.lineTotalKopecks, 0)
  const summary = { totalCount: items.length, matchedCount: matchedItems.length, pendingCount: items.length - matchedItems.length, totalKopecks, isPartial: matchedItems.length > 0 && matchedItems.length < items.length }
  requireData(totalKopecks === null || Number.isSafeInteger(totalKopecks), 'invalid order total')

  const document = invoices.find((invoice) => invoice.state === state)
  let invoice = null

  if (state !== 'new') {
    requireData(Boolean(document), 'missing invoice metadata for ' + state)
    requireData(JSON.stringify(document.itemIds) === JSON.stringify(matchedItems.map((item) => item.id)), 'invoice positions mismatch for ' + state)
    requireData(document.totalKopecks === totalKopecks, 'invoice total mismatch for ' + state)
    const sourceInvoice = state === 'pending' ? order.invoice : completeDetails.invoice
    requireData(document.number === sourceInvoice.number && document.filename === sourceInvoice.filename, 'invoice identity mismatch for ' + state)

    invoice = { number: document.number, paymentStatus: document.paymentStatus, itemCount: document.itemIds.length, totalKopecks: document.totalKopecks, filename: document.filename, downloadUrl: '/api/orders/' + encodeURIComponent(order.number) + '/invoices/' + encodeURIComponent(document.number), replacesNumber: document.replacesNumber, isTraining: document.isTraining }
  } else {
    requireData(!document, 'new state must not have an invoice')
  }

  return { number: order.number, state, currency: order.currency, payer: structuredClone(order.payer), items, summary, invoice }
}

requireData(typeof order.number === 'string' && order.number.length > 0, 'missing order number')
requireData(order.currency === 'RUB', 'unsupported currency')
requireData(typeof order.payer.inn === 'string' && typeof order.payer.kpp === 'string', 'payer IDs must be strings')
validateItems(order.items)
requireData(order.totalCount === order.items.length, 'source position count mismatch')
requireData(order.processedCount === order.items.filter((item) => item.status === 'matched').length, 'source matched count mismatch')
requireData(order.totalKopecks === order.items.filter((item) => item.status === 'matched').reduce((total, item) => total + item.lineTotalKopecks, 0), 'source total mismatch')
requireData(order.items.filter((item) => item.id === completeDetails.item.id && item.status === 'pending').length === 1, 'complete offer must extend one pending item')
requireData(completeDetails.item.status === 'matched' && completeDetails.item.isDemo === true, 'complete offer must be marked as demonstration')
requireData(invoices.length === 2 && new Set(invoices.map((invoice) => invoice.state)).size === 2 && invoices.every((invoice) => ['pending', 'complete'].includes(invoice.state)), 'invalid invoice states')
requireData(new Set(invoices.map((invoice) => invoice.number)).size === invoices.length, 'duplicate invoice numbers')
requireData(invoices.every((invoice) => /^[a-z0-9-]+\.pdf$/.test(invoice.filename) && invoice.paymentStatus === 'unpaid' && invoice.isTraining === true), 'invalid document metadata')
requireData(invoices.find((invoice) => invoice.state === 'pending').replacesNumber === null && invoices.find((invoice) => invoice.state === 'complete').replacesNumber === order.invoice.number, 'invalid replacement invoice')

const snapshots = new Map(states.map((state) => [state, buildSnapshot(state)]))

function requireOrder(number) {
  if (number !== order.number) {
    throw new ApiError(404, 'ORDER_NOT_FOUND', 'Заявка не найдена.')
  }
}

export function getOrder(number, scenario = 'pending') {
  requireOrder(number)

  if (typeof scenario !== 'string' || !snapshots.has(scenario)) {
    throw new ApiError(400, 'INVALID_SCENARIO', 'Неизвестный демосценарий. Допустимы new, pending и complete.')
  }

  return structuredClone(snapshots.get(scenario))
}

export function getInvoiceDocument(number, invoiceNumber) {
  requireOrder(number)
  const invoice = invoices.find((document) => document.number === invoiceNumber)

  if (!invoice) {
    throw new ApiError(404, 'INVOICE_NOT_FOUND', 'Счёт для этой заявки не найден.')
  }

  return { filename: invoice.filename, filePath: fileURLToPath(new URL('../../documents/' + invoice.filename, import.meta.url)) }
}
