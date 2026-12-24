import express from 'express'
import { ApiError } from './errors/ApiError.js'
import { ordersRouter } from './routes/orders.js'

export const app = express()

app.disable('x-powered-by')
app.set('query parser', 'simple')

app.get('/api/health', (request, response) => {
  response.set('Cache-Control', 'no-store')
  response.json({ status: 'ok' })
})

app.use('/api/orders', ordersRouter)

app.use((request, response) => {
  response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Маршрут не найден.' } })
})

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  if (error instanceof ApiError) {
    if (error.status >= 500) console.error(error)
    return response.status(error.status).json({ error: { code: error.code, message: error.message } })
  }

  if (error instanceof URIError) {
    return response.status(400).json({ error: { code: 'INVALID_URL', message: 'Некорректный адрес запроса.' } })
  }

  console.error(error)
  response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера.' } })
})
