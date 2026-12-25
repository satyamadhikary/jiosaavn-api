import app from '../dist/server.js'

export default (req: Request) => app.fetch(req)
