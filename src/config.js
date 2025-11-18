import crypto from 'crypto'

export const apiToken = process.env.API_TOKEN || 'test-token-123'

const cryptoKeyHex = process.env.CRYPTO_KEY_HEX || null
const passphrase = process.env.CRYPTO_PASSPHRASE || 'dev-passphrase'

export const cryptoKey = cryptoKeyHex
  ? Buffer.from(cryptoKeyHex, 'hex')
  : crypto.scryptSync(passphrase, 'middleware-salt', 32)

export const algorithm = 'aes-256-gcm'

export const serverPort = Number(process.env.PORT || 3000)