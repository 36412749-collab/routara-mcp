// Node 22+. Default: run the published stdio server against a loopback fixture.
// --live-list opts in to one authenticated GET /models. Never logs tokens or raw errors.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const opts = process.argv.slice(2)
const live = opts.length === 1 && opts[0] === '--live-list'
if (opts.length && !live) throw new Error('Usage: node check.mjs [--live-list]')
const key = live ? process.env.ROUTARA_API_KEY?.trim() : 'local-fixture-only'
if (!key) throw new Error('Set ROUTARA_API_KEY locally before --live-list')
const pkg = new URL('./node_modules/routara-mcp/', import.meta.url)
assert.equal(JSON.parse(readFileSync(new URL('package.json', pkg), 'utf8').trim()).version, '1.0.2',
  'Use npm ci in examples/cline')
const sample = 'Free delivery starts at 50. Which input exposes the bug in total > 50?'
const calls = []
const mock = createServer(async (req, res) => {
  const path = req.method + ' ' + req.url
  calls.push(path)
  res.setHeader('content-type', 'application/json')
  const send = data => res.end(JSON.stringify(data))
  try {
    assert.equal(req.headers.authorization, 'Bearer local-fixture-only')
    if (path === 'GET /v1/models') {
      return send({ data: Array.from({ length: 201 }, (_, i) => ({ id: 'fixture-' + i })) })
    }
    assert.equal(path, 'POST /v1/chat/completions')
    let text = ''
    for await (const data of req) text += data
    const body = JSON.parse(text)
    assert.deepEqual(body.messages, [{ role: 'user', content: sample }])
    assert.equal(body.model, 'fixture-0')
    assert.equal(body.max_tokens, 64)
    assert.equal(body.stream, false)
    send({ model: body.model, choices: [{ message: { content: 'fixture: 50' } }] })
  } catch {
    res.statusCode = 400
    send({ error: { message: 'Unexpected fixture request' } })
  }
})
if (!live) {
  mock.listen(0, '127.0.0.1')
  await once(mock, 'listening')
}
const base = live ? 'https://api.routara.ai/v1' : 'http://127.0.0.1:' + mock.address().port + '/v1'
const env = { ROUTARA_API_BASE: base, ROUTARA_API_KEY: key }
for (const k of ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR', 'LANG',
  ...(live ? ['NODE_EXTRA_CA_CERTS', 'NODE_USE_ENV_PROXY', 'HTTPS_PROXY', 'NO_PROXY'] : [])]) {
  if (process.env[k]) env[k] = process.env[k]
}
const proc = spawn(process.execPath, [fileURLToPath(new URL('dist/index.js', pkg))], {
  stdio: ['pipe', 'pipe', 'ignore'], shell: false, env
})
const input = createInterface({ input: proc.stdout })
const lines = input[Symbol.asyncIterator]()
let next = 0
async function rpc(method, params, notify = false) {
  const id = notify ? undefined : ++next
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  if (notify) return
  while (true) {
    const { value, done } = await lines.next()
    if (done) throw new Error('Server stopped during ' + method)
    const reply = JSON.parse(value)
    if (reply.id !== id) continue
    if (reply.error || reply.result?.isError) throw new Error('Failed: ' + (params.name ?? method))
    return reply.result
  }
}
async function call(name, args) {
  const data = await rpc('tools/call', { name, arguments: args })
  return JSON.parse(data.content[0].text)
}
const timeout = setTimeout(() => proc.kill(), 30000)
try {
  await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {},
    clientInfo: { name: 'cline-example', version: '1.0.0' } })
  await rpc('notifications/initialized', {}, true)
  const { tools } = await rpc('tools/list', {})
  assert.deepEqual(tools.map(t => t.name).sort(), [
    'routara_chat', 'routara_generate_image', 'routara_generate_video',
    'routara_get_video_status', 'routara_list_models'
  ])
  console.log('tools/list: 5 tools')
  const { count, models, truncated } = await call('routara_list_models', {})
  assert.equal(count, models.length)
  assert(count > 0 && count <= 200 && models.every(id => typeof id === 'string' && id.length > 0))
  assert.equal(typeof truncated, 'boolean')
  console.log((live ? 'live' : 'fixture') + ': count=' + count + ' truncated=' + truncated)
  if (!live) {
    assert.equal(count, 200)
    assert.equal(truncated, true)
    assert.equal(models.at(-1), 'fixture-199')
    const reply = await call('routara_chat', { model: models[0], message: sample, max_tokens: 64 })
    assert.equal(reply.content, 'fixture: 50')
    assert.deepEqual(calls, ['GET /v1/models', 'POST /v1/chat/completions'])
    console.log('fixture: 201 in, 200 out. Chat payload OK (loopback only).')
  }
} catch {
  console.error('Check failed. Verify the pinned install' + (live ? ', local key and network.' : ' and loopback access.'))
  process.exitCode = 1
} finally {
  clearTimeout(timeout)
  proc.kill()
  input.close()
  if (mock.listening) mock.close()
}
