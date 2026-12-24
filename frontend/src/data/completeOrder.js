import order from './order.json'
import details from './completeOrderDetails.json'

// Отдельный снимок: исходные данные pending остаются неизменными.
export const completeOrderItems = order.items.map((item) => item.id === details.item.id ? { ...item, ...details.item, lineTotalKopecks: item.quantity * details.item.unitPriceKopecks } : { ...item })
export const completeInvoice = { ...order.invoice, ...details.invoice, replacesNumber: order.invoice.number }
