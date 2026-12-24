import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { ApiError } from '../errors/ApiError.js'

const states = ['new', 'pending', 'complete']
const payerFields = ['name', 'inn', 'kpp', 'address', 'email']
const itemFields = ['id', 'clientName', 'supplierName', 'supplierSku', 'quantity', 'unit', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta', 'status', 'isDemo']

function requireData(condition, message) {
  if (!condition) {
    throw new ApiError(500, 'INVALID_ORDER_DATA', 'Некорректные данные заявки: ' + message)
  }
}

function normalizeItem(source) {
  requireData(source !== null && typeof source === 'object', 'ожидалась товарная позиция.')
  requireData(Number.isSafeInteger(source.id) && source.id > 0, 'некорректный ID позиции.')
  requireData(Number.isSafeInteger(source.quantity) && source.quantity > 0, 'некорректное количество позиции ' + source.id + '.')
  requireData(typeof source.clientName === 'string' && source.clientName.length > 0 && typeof source.unit === 'string' && source.unit.length > 0, 'не заполнены название или единица позиции ' + source.id + '.')
  requireData(['matched', 'pending'].includes(source.status), 'неизвестный статус позиции ' + source.id + '.')

  const item = { id: source.id, clientName: source.clientName, supplierName: source.supplierName ?? null, supplierSku: source.supplierSku ?? null, quantity: source.quantity, unit: source.unit, unitPriceKopecks: source.unitPriceKopecks ?? null, lineTotalKopecks: null, shippingEta: source.shippingEta ?? null, status: source.status, isDemo: source.isDemo === true }

  if (item.status === 'pending') {
    return { ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null, shippingEta: null }
  }

  requireData(typeof item.supplierName === 'string' && item.supplierName.length > 0, 'не заполнено предложение позиции ' + item.id + '.')
  requireData(Number.isSafeInteger(item.unitPriceKopecks) && item.unitPriceKopecks >= 0, 'некорректная цена позиции ' + item.id + '.')
  requireData(['supplierSku', 'shippingEta'].every((field) => item[field] === null || typeof item[field] === 'string'), 'некорректные артикул или срок позиции ' + item.id + '.')
  item.lineTotalKopecks = item.quantity * item.unitPriceKopecks
  requireData(Number.isSafeInteger(item.lineTotalKopecks), 'слишком большая сумма позиции ' + item.id + '.')
  return item
}

function invoiceMatches(document, order, items, totalKopecks) {
  const snapshot = document.snapshot
  if (!snapshot || snapshot.number !== order.number || snapshot.currency !== order.currency || document.totalKopecks !== totalKopecks) return false
  if (!snapshot.payer || !payerFields.every((field) => snapshot.payer[field] === order.payer[field])) return false
  if (!Array.isArray(snapshot.items) || snapshot.items.length !== items.length) return false

  const expectedItems = new Map(snapshot.items.map((item) => [item.id, item]))
  return expectedItems.size === items.length && items.every((item) => {
    const expected = expectedItems.get(item.id)
    return expected && itemFields.every((field) => item[field] === expected[field])
  })
}

export function createOrderService(sourceOrder, completeDetails = {}, invoiceRecords = []) {
  const order = structuredClone(sourceOrder)
  const details = structuredClone(completeDetails)
  const documents = structuredClone(invoiceRecords)

  function requireOrder(number) {
    requireData(typeof order?.number === 'string' && order.number.length > 0, 'не указан номер заявки.')
    if (number !== order.number) throw new ApiError(404, 'ORDER_NOT_FOUND', 'Заявка не найдена.')
  }

  function getOrder(number, scenario = 'pending') {
    requireOrder(number)
    if (typeof scenario !== 'string' || !states.includes(scenario)) {
      throw new ApiError(400, 'INVALID_SCENARIO', 'Неизвестный демосценарий. Допустимы new, pending и complete.')
    }

    requireData(order.currency === 'RUB', 'неподдерживаемая валюта.')
    requireData(order.payer && payerFields.every((field) => typeof order.payer[field] === 'string'), 'не заполнены реквизиты плательщика.')
    requireData(Array.isArray(order.items), 'ожидался список товаров.')
    requireData(new Set(order.items.map((item) => item?.id)).size === order.items.length, 'повторяются ID позиций.')

    const offers = Array.isArray(details.items) ? details.items : details.item ? [details.item] : []
    const items = order.items.map((sourceItem) => {
      const item = normalizeItem(sourceItem)

      if (scenario === 'new') {
        return { ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: 'pending', isDemo: false }
      }

      const offer = scenario === 'complete' && item.status === 'pending' ? offers.find((candidate) => candidate.id === item.id) : null
      if (!offer) return item
      return normalizeItem({ ...item, supplierName: offer.supplierName, supplierSku: offer.supplierSku, unitPriceKopecks: offer.unitPriceKopecks, shippingEta: offer.shippingEta, status: 'matched', isDemo: true })
    })

    const matchedItems = items.filter((item) => item.status === 'matched')
    const pendingCount = items.length - matchedItems.length
    const totalKopecks = matchedItems.length === 0 ? null : matchedItems.reduce((total, item) => total + item.lineTotalKopecks, 0)
    requireData(totalKopecks === null || Number.isSafeInteger(totalKopecks), 'слишком большая сумма заявки.')
    const state = scenario === 'complete' && pendingCount > 0 ? 'pending' : scenario
    const summary = { totalCount: items.length, matchedCount: matchedItems.length, pendingCount, totalKopecks, isPartial: matchedItems.length > 0 && pendingCount > 0 }
    const document = state === 'new' ? null : documents.find((candidate) => candidate.state === state && /^[a-z0-9-]+\.pdf$/.test(candidate.filename) && invoiceMatches(candidate, order, items, totalKopecks))
    const invoice = document ? { number: document.number, paymentStatus: document.paymentStatus, itemCount: matchedItems.length, totalKopecks: document.totalKopecks, filename: document.filename, downloadUrl: '/api/orders/' + encodeURIComponent(order.number) + '/invoices/' + encodeURIComponent(document.number), replacesNumber: document.replacesNumber, isTraining: document.isTraining } : null

    return { number: order.number, state, currency: order.currency, payer: structuredClone(order.payer), items, summary, invoice, invoiceUnavailableReason: !invoice && matchedItems.length > 0 ? 'NO_MATCHING_DOCUMENT' : null }
  }

  function getInvoiceDocument(number, invoiceNumber) {
    requireOrder(number)
    const invoice = documents.find((document) => document.number === invoiceNumber && document.snapshot?.number === number && /^[a-z0-9-]+\.pdf$/.test(document.filename))
    if (!invoice) throw new ApiError(404, 'INVOICE_NOT_FOUND', 'Счёт для этой заявки не найден.')
    return { filename: invoice.filename, filePath: fileURLToPath(new URL('../../documents/' + invoice.filename, import.meta.url)) }
  }

  return { getOrder, getInvoiceDocument }
}

const sourceOrder = JSON.parse(readFileSync(new URL('../../data/order.json', import.meta.url), 'utf8'))
const completeDetails = JSON.parse(readFileSync(new URL('../../data/completeOrderDetails.json', import.meta.url), 'utf8'))
const invoiceRecords = JSON.parse(readFileSync(new URL('../../data/invoices.json', import.meta.url), 'utf8'))

export const { getOrder, getInvoiceDocument } = createOrderService(sourceOrder, completeDetails, invoiceRecords)
