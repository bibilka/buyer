const rubleFormatter = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2 })

export function formatMoney(kopecks) {
  return Number.isInteger(kopecks) ? rubleFormatter.format(kopecks / 100) : '—'
}
