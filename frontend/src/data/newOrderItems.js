import order from './order.json'

// Ранний снимок заявки: исходные запросы сохраняются, подбор ещё не начат.
export const newOrderItems = order.items.map((item) => ({ ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: 'pending' }))
