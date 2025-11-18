import { apiToken } from './config.js'

export function requireAuth(req, res, next) {
  const header = req.headers['authorization'] || ''
  const parts = header.split(' ')
  const token = parts.length === 2 && /^Bearer$/i.test(parts[0]) ? parts[1] : null
  if (!token || token !== apiToken) {
    return res.status(401).json({ error: 'unauthorized' })
  }
  next()
}