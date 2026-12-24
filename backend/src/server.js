import { app } from './app.js'

const server = app.listen(3000, '0.0.0.0', () => {
  console.log('Buyer API is listening on port 3000')
})

function shutdown() {
  console.log('Stopping Buyer API')
  server.close((error) => {
    process.exit(error ? 1 : 0)
  })
}

process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)
