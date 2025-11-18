import crypto from 'crypto'
import { algorithm, cryptoKey } from './config.js'

export function encryptString(plaintext) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(algorithm, cryptoKey, iv)
  const ciphertext = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    tag: tag.toString('base64')
  }
}

export function decryptString({ ciphertext, iv, tag }) {
  const ivBuf = Buffer.from(iv, 'base64')
  const tagBuf = Buffer.from(tag, 'base64')
  const decipher = crypto.createDecipheriv(algorithm, cryptoKey, ivBuf)
  decipher.setAuthTag(tagBuf)
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64')),
    decipher.final()
  ])
  return plaintext.toString('utf8')
}