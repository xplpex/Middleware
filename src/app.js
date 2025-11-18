import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { serverPort } from './config.js'
import { requireAuth } from './auth.js'
import { encryptString, decryptString } from './crypto.js'
import { buildClienteCadastroXML, buildClienteConsultaXML, parseClienteRespostaXML } from './xml.js'
import { legadoCadastrar, legadoConsultar } from './legacy.js'

const app = express()
app.use(helmet())
app.use(express.json())
app.use(morgan('dev'))

function validateCadastro(body) {
  const nome = String(body?.nome || '').trim()
  const email = String(body?.email || '').trim()
  const cpf = String(body?.cpf || '').replace(/\D/g, '')
  const emailOk = /.+@.+\..+/.test(email)
  const cpfOk = cpf.length === 11
  if (!nome || !emailOk || !cpfOk) {
    return { ok: false, message: 'dados inválidos: nome, email, cpf(11 dígitos)' }
  }
  return { ok: true, nome, email, cpf }
}

app.post('/api/clientes', requireAuth, async (req, res) => {
  const v = validateCadastro(req.body)
  if (!v.ok) return res.status(400).json({ error: v.message })

  const cpfEnc = encryptString(v.cpf)
  const xml = buildClienteCadastroXML({ nome: v.nome, email: v.email, cpfEnc })

  const respostaXML = await legadoCadastrar(xml)
  const data = parseClienteRespostaXML(respostaXML)
  const cpf = data.cpfEnc.ciphertext ? decryptString(data.cpfEnc) : ''

  return res.status(201).json({ id: data.id, status: data.status, nome: data.nome, email: data.email, cpf })
})

app.get('/api/clientes/:id', requireAuth, async (req, res) => {
  const id = String(req.params.id).trim()
  if (!id) return res.status(400).json({ error: 'id inválido' })

  const xml = buildClienteConsultaXML({ id })
  const respostaXML = await legadoConsultar(xml)
  const data = parseClienteRespostaXML(respostaXML)
  if (data.status !== 'OK') return res.status(404).json({ error: 'cliente não encontrado', id })

  const cpf = decryptString(data.cpfEnc)
  return res.json({ id: data.id, nome: data.nome, email: data.email, cpf })
})

app.get('/health', (_req, res) => res.json({ ok: true }))

app.listen(serverPort, () => {
  console.log(`Middleware iniciado em http://localhost:${serverPort}`)
})