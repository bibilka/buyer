import { demoStates } from '../config/demoStates'

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isMoney(value) {
  return value === null || (Number.isSafeInteger(value) && value >= 0)
}

function isItem(item) {
  return isObject(item) && Number.isSafeInteger(item.id) && typeof item.clientName === 'string' && Number.isSafeInteger(item.quantity) && item.quantity > 0 && typeof item.unit === 'string' && ['matched', 'pending'].includes(item.status) && typeof item.isDemo === 'boolean' && ['supplierName', 'supplierSku', 'shippingEta'].every((field) => item[field] === null || typeof item[field] === 'string') && isMoney(item.unitPriceKopecks) && isMoney(item.lineTotalKopecks)
}

function isInvoice(invoice) {
  return invoice === null || (isObject(invoice) && typeof invoice.number === 'string' && typeof invoice.paymentStatus === 'string' && Number.isSafeInteger(invoice.itemCount) && Number.isSafeInteger(invoice.totalKopecks) && invoice.totalKopecks >= 0 && typeof invoice.filename === 'string' && typeof invoice.downloadUrl === 'string' && invoice.downloadUrl.startsWith('/api/') && (invoice.replacesNumber === null || typeof invoice.replacesNumber === 'string') && typeof invoice.isTraining === 'boolean')
}

function isOrder(order, number) {
  return isObject(order) && order.number === number && demoStates.some((state) => state.id === order.state) && order.currency === 'RUB' && isObject(order.payer) && ['name', 'inn', 'kpp', 'address', 'email'].every((field) => typeof order.payer[field] === 'string') && Array.isArray(order.items) && order.items.every(isItem) && isObject(order.summary) && ['totalCount', 'matchedCount', 'pendingCount'].every((field) => Number.isSafeInteger(order.summary[field]) && order.summary[field] >= 0) && isMoney(order.summary.totalKopecks) && typeof order.summary.isPartial === 'boolean' && isInvoice(order.invoice)
}

export async function getOrder(number, scenario, signal) {
  const query = new URLSearchParams({ scenario })
  let response

  try {
    response = await fetch('/api/orders/' + encodeURIComponent(number) + '?' + query, { headers: { Accept: 'application/json' }, cache: 'no-store', signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Не удалось связаться с сервером. Проверьте соединение и повторите попытку.')
  }

  if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    throw new Error('Сервис заявки временно недоступен. Повторите попытку.')
  }

  let order

  try {
    order = await response.json()
  } catch {
    throw new Error('Сервер вернул некорректный ответ. Повторите попытку.')
  }

  if (!response.ok) {
    throw new Error(typeof order?.error?.message === 'string' ? order.error.message : 'Не удалось получить заявку. Повторите попытку.')
  }

  if (!isOrder(order, number)) {
    throw new Error('Данные заявки имеют неподдерживаемый формат. Повторите попытку.')
  }

  return order
}
