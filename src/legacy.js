import { parseCadastroXML, parseConsultaXML } from './xml.js'

const store = new Map()
let seqId = 1

export async function legadoCadastrar(xml) {
  const req = parseCadastroXML(xml)
  const id = String(seqId++)
  store.set(id, {
    id,
    nome: req.nome,
    email: req.email,
    cpfEnc: req.cpfEnc
  })
  const resposta = {
    ClienteResposta: {
      Id: id,
      Nome: req.nome,
      Email: req.email,
      CPF: {
        '@_encrypted': 'true',
        Ciphertext: req.cpfEnc.ciphertext,
        Iv: req.cpfEnc.iv,
        Tag: req.cpfEnc.tag
      },
      Status: 'OK'
    }
  }
  return buildXML(resposta)
}

export async function legadoConsultar(xml) {
  const req = parseConsultaXML(xml)
  const cliente = store.get(String(req.id))
  const resposta = cliente
    ? {
        ClienteResposta: {
          Id: cliente.id,
          Nome: cliente.nome,
          Email: cliente.email,
          CPF: {
            '@_encrypted': 'true',
            Ciphertext: cliente.cpfEnc.ciphertext,
            Iv: cliente.cpfEnc.iv,
            Tag: cliente.cpfEnc.tag
          },
          Status: 'OK'
        }
      }
    : {
        ClienteResposta: {
          Id: String(req.id),
          Nome: '',
          Email: '',
          CPF: {
            '@_encrypted': 'true',
            Ciphertext: '',
            Iv: '',
            Tag: ''
          },
          Status: 'NOT_FOUND'
        }
      }
  return buildXML(resposta)
}

import { XMLBuilder } from 'fast-xml-parser'
const builder = new XMLBuilder({ ignoreAttributes: false, format: true })
function buildXML(obj) {
  return builder.build(obj)
}