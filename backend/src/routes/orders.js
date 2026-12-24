import { Router } from 'express'
import { ApiError } from '../errors/ApiError.js'
import { getOrder, getInvoiceDocument } from '../services/orders.js'

export const ordersRouter = Router()

// ordersRouter.get('/:number', (request, response) => {
//   response.set('Cache-Control', 'no-store')
//   response.json(getOrder(request.params.number, request.query.scenario))
// })

// timeout test

ordersRouter.get('/:number', async (request, response) => {
  response.set('Cache-Control', 'no-store')
  const order = getOrder(request.params.number, request.query.scenario)
  await new Promise((resolve) => setTimeout(resolve, 750))
  response.json(order)
})

// error test

// ordersRouter.get('/:number', (request, response) => {
//   response.status(500).json({ error: { code: 'TEST_ERROR', message: 'Тестовая ошибка получения заявки.' } })
// })

ordersRouter.get('/:number/invoices/:invoiceNumber', (request, response, next) => {
  const document = getInvoiceDocument(request.params.number, request.params.invoiceNumber)
  response.set('Cache-Control', 'no-store')
  response.download(document.filePath, document.filename, { headers: { 'Content-Type': 'application/pdf' }, cacheControl: false }, (error) => {
    if (!error) return

    if (!response.headersSent && (error.code === 'ENOENT' || error.status === 404)) {
      return next(new ApiError(500, 'INVOICE_FILE_MISSING', 'Файл счёта отсутствует на сервере.'))
    }

    next(error)
  })
})
