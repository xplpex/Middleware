# Middleware XML/REST com Criptografia

Projeto de Middleware que expõe uma API REST para clientes externos e integra com um sistema legado que consome/produz XML. O middleware converte JSON↔XML, aplica criptografia em dados sensíveis e devolve respostas organizadas em JSON.

## Tecnologias
- Node.js + Express
- fast-xml-parser (montagem e parsing de XML)
- Crypto (AES-256-GCM)
- Helmet e Morgan (segurança básica e logs)

## Como executar
1. Requisitos: Node.js 18+.
2. Instalar dependências: `npm install`
3. Executar: `npm start`
4. Variáveis de ambiente opcionais:
   - `API_TOKEN`: token para autenticação Bearer (default `test-token-123`).
   - `CRYPTO_KEY_HEX`: chave AES-256 em hex (32 bytes). Se não definido, a chave é derivada via `scrypt` a partir de `CRYPTO_PASSPHRASE` (default `dev-passphrase`).
   - `PORT`: porta do servidor (default `3000`).

## Endpoints
- `POST /api/clientes`
  - Entrada JSON: `{ "nome": "...", "email": "...", "cpf": "12345678901" }`
  - Cabeçalho: `Authorization: Bearer <API_TOKEN>`
  - Valida dados, monta XML, criptografa o CPF, envia ao legado simulado e retorna JSON com `id` e dados.

- `GET /api/clientes/{id}`
  - Cabeçalho: `Authorization: Bearer <API_TOKEN>`
  - Gera XML de consulta, recebe XML criptografado, descriptografa CPF e retorna JSON.

## Exemplo de chamadas (PowerShell)
```powershell
$headers = @{ Authorization = 'Bearer test-token-123' }
$body = @{ nome = 'João Silva'; email = 'joao.silva@example.com'; cpf = '12345678901' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3000/api/clientes' -Method Post -Headers $headers -ContentType 'application/json' -Body $body
Invoke-RestMethod -Uri 'http://localhost:3000/api/clientes/1' -Method Get -Headers $headers
```

## Estruturas XML

### XML de requisição de cadastro
```xml
<ClienteCadastro>
  <Nome>João Silva</Nome>
  <Email>joao.silva@example.com</Email>
  <CPF encrypted="true">
    <Ciphertext>BASE64_CIPHERTEXT</Ciphertext>
    <Iv>BASE64_IV</Iv>
    <Tag>BASE64_TAG</Tag>
  </CPF>
  
</ClienteCadastro>
```

### XML de resposta de consulta
```xml
<ClienteResposta>
  <Id>1</Id>
  <Nome>João Silva</Nome>
  <Email>joao.silva@example.com</Email>
  <CPF encrypted="true">
    <Ciphertext>BASE64_CIPHERTEXT</Ciphertext>
    <Iv>BASE64_IV</Iv>
    <Tag>BASE64_TAG</Tag>
  </CPF>
  <Status>OK</Status>
</ClienteResposta>
```

## Criptografia
- Algoritmo: AES-256-GCM (confidencialidade e integridade via Auth Tag).
- Chave: obtida de `CRYPTO_KEY_HEX` (32 bytes em hex) ou derivada com `scrypt` (`CRYPTO_PASSPHRASE` + salt `middleware-salt`).
- Dados criptografados: campo `CPF` no XML (ciphertext + IV + tag em Base64).

## Segurança da Comunicação
- HTTPS em produção: configurar certificado válido (ACME/Let's Encrypt ou provedor) e executar o Express atrás de um reverse proxy (Nginx/Apache) com TLS 1.2+.
- Ambiente local: gerar certificado autoassinado e subir via Node `https.createServer` ou Proxy local.
  - Passos resumidos:
    1. Gerar chave/cert: `openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes`
    2. No app, criar server HTTPS com `https.createServer({ key, cert }, app).listen(3443)`.
    3. Usar `https://localhost:3443` nas chamadas.
- Autenticação: Bearer Token via cabeçalho `Authorization` comparado com `API_TOKEN`.

## Organização do código
- `src/app.js`: API Express, validações e fluxo JSON↔XML.
- `src/crypto.js`: funções `encryptString` e `decryptString` (AES-256-GCM).
- `src/xml.js`: montagem e parsing das estruturas XML.
- `src/legacy.js`: sistema legado simulado (armazenamento em memória).
- `src/auth.js`: middleware de autenticação Bearer.
- `src/config.js`: configuração (porta, chave, token, algoritmo).

## Observações
- O sistema legado aqui é simulado como módulo interno (sem rede), mantendo a exigência de produzir/consumir XML.
- Em produção, o middleware deve comunicar-se com o legado via rede interna, usando HTTPS/TLS e controle de acesso.