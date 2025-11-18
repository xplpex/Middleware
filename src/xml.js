import { XMLBuilder, XMLParser } from 'fast-xml-parser'

const builder = new XMLBuilder({ ignoreAttributes: false, format: true })
const parser = new XMLParser({ ignoreAttributes: false })

export function buildClienteCadastroXML({ nome, email, cpfEnc }) {
  const obj = {
    ClienteCadastro: {
      Nome: nome,
      Email: email,
      CPF: {
        '@_encrypted': 'true',
        Ciphertext: cpfEnc.ciphertext,
        Iv: cpfEnc.iv,
        Tag: cpfEnc.tag
      }
    }
  }
  return builder.build(obj)
}

export function buildClienteConsultaXML({ id }) {
  const obj = {
    ClienteConsulta: {
      Id: String(id)
    }
  }
  return builder.build(obj)
}

export function parseClienteRespostaXML(xml) {
  const data = parser.parse(xml)
  const raiz = data.ClienteResposta
  const cpfNode = raiz.CPF
  return {
    id: raiz.Id,
    nome: raiz.Nome,
    email: raiz.Email,
    cpfEnc: {
      ciphertext: cpfNode.Ciphertext,
      iv: cpfNode.Iv,
      tag: cpfNode.Tag
    },
    status: raiz.Status
  }
}

export function parseCadastroXML(xml) {
  const data = parser.parse(xml)
  const raiz = data.ClienteCadastro
  return {
    nome: raiz.Nome,
    email: raiz.Email,
    cpfEnc: {
      ciphertext: raiz.CPF.Ciphertext,
      iv: raiz.CPF.Iv,
      tag: raiz.CPF.Tag
    }
  }
}

export function parseConsultaXML(xml) {
  const data = parser.parse(xml)
  return { id: data.ClienteConsulta.Id }
}