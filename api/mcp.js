/**
 * Adaptador Vercel para o pluggy-mcp-server, somente leitura.
 * Nenhuma credencial fica neste arquivo: tudo vem das variáveis de ambiente da Vercel.
 */
import { createHash, timingSafeEqual } from 'node:crypto'

import { createMcpHandler } from '@modelcontextprotocol/server'
import { loadConfig } from 'pluggy-mcp-server/dist/config.js'
import { PluggyStore } from 'pluggy-mcp-server/dist/pluggy/store.js'
import { buildServer, createToolContext } from 'pluggy-mcp-server/dist/server.js'

/** Valores padrão que não são segredo. Uma variável de ambiente com o mesmo nome tem prioridade. */
const DEFAULTS = {
  PLUGGY_HISTORY_MONTHS: '12',
  MCP_TIMEZONE: 'America/Sao_Paulo',
}

/** Criado no primeiro pedido e reaproveitado enquanto a instância estiver quente. */
let state

function init() {
  if (!state) {
    const config = loadConfig({ ...DEFAULTS, ...process.env })
    const store = new PluggyStore(config)
    const ctx = createToolContext(config, store)
    state = { config, handler: createMcpHandler(() => buildServer(ctx)) }
  }
  return state
}

/** Comparação em tempo constante: os dois lados viram hashes do mesmo tamanho. */
function tokenMatches(provided, expected) {
  const a = createHash('sha256').update(provided).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })
}

async function handle(request) {
  let s
  try {
    s = init()
  } catch (error) {
    // A mensagem lista só os NOMES das variáveis que faltam, nunca os valores.
    console.error(error instanceof Error ? error.message : error)
    return json(500, { error: 'server not configured' })
  }

  // Aceita "Bearer <token>" ou só "<token>", porque o valor do cabeçalho é digitado à mão.
  const header = (request.headers.get('authorization') ?? '').trim()
  const hasBearerPrefix = /^bearer\s+/i.test(header)
  const provided = hasBearerPrefix ? header.replace(/^bearer\s+/i, '').trim() : header
  const ok = provided.length > 0 && tokenMatches(provided, s.config.bearerToken)

  // Diagnóstico: NUNCA registra o conteúdo do cabeçalho, só booleanos e tamanhos.
  console.log(JSON.stringify({
    method: request.method,
    path: new URL(request.url).pathname,
    authHeader: header ? 'presente' : 'ausente',
    hasBearerPrefix,
    tokenLen: provided.length,
    expectedLen: s.config.bearerToken.length,
    ok,
  }))

  // Sem o cabeçalho WWW-Authenticate: com ele, o Claude acha que o servidor usa
  // login OAuth e não conecta. Este servidor usa token fixo.
  if (!ok) return json(401, { error: 'unauthorized' })

  return s.handler.fetch(request)
}

export const GET = handle
export const POST = handle
export const DELETE = handle
