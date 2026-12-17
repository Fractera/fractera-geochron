// Samples of the key check of every door (`lib/node-key.ts` nodeCaller, and POST /api/a2a through it) — 2026-12-01, found live on a
// native born from a bought starter: a neighbour's pair key was refused (401 bad_key). Run: npm run test:node-key — exit code 1 on a miss.
import { createJiti } from 'jiti'
import { resolve } from 'node:path'
import { elementKeyOf, pairKeyOf } from './element-key.mjs'

const dir = resolve(import.meta.dirname, '..')
const jiti = createJiti(import.meta.url, { alias: { '@': dir }, moduleCache: false, fsCache: false })
let bad = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}`}`); if (!ok) bad += 1 }

const DATA = 'data-secret-of-a-test-node-0123456789'
const OWN = 'own-key-of-this-element-0123456789abcdef'
const { nodeCaller } = await jiti.import(resolve(dir, 'lib/node-key.ts'))
const run = (env, given) => { const keep = { s: process.env.SETTINGS_SECRET, d: process.env.DATA_SECRET }; process.env.SETTINGS_SECRET = env.s; process.env.DATA_SECRET = env.d ?? ''; try { return nodeCaller(given) } finally { process.env.SETTINGS_SECRET = keep.s; process.env.DATA_SECRET = keep.d } }

// A native born from a bought starter: its own key in SETTINGS_SECRET, no DATA_SECRET.
const born = { s: OWN }
check('a neighbour\'s pair key for this element names the neighbour', JSON.stringify(run(born, pairKeyOf('zkya7', OWN))) === JSON.stringify({ kind: 'element', id: 'zkya7' }), run(born, pairKeyOf('zkya7', OWN)))
check('negative: a pair key made for another element is refused', run(born, pairKeyOf('zkya7', 'another-elements-key-000000000000')) === null)
check('negative: a pair key with a swapped id is refused', run(born, `root.${pairKeyOf('zkya7', OWN).split('.')[1]}`) === null)
check('negative: no key, an empty key and a bare id are refused', run(born, null) === null && run(born, '') === null && run(born, 'zkya7') === null)
check('the core (this element\'s own key) is still the node', run(born, OWN)?.kind === 'node')
// A preinstalled native: the node key and the node's data key.
const pre = { s: 'the-node-key-0123456789abcdefghij', d: DATA }
check('a preinstalled native: the node key → node', run(pre, pre.s)?.kind === 'node')
check('a preinstalled native: a custom element\'s own key → that element', run(pre, elementKeyOf('shop', DATA))?.id === 'shop')
const route = (await import('node:fs')).readFileSync(resolve(dir, 'app/api/a2a/route.ts'), 'utf8')
check('POST /api/a2a checks the key through nodeKeyOk, not a node-key-only check of its own', route.includes('nodeKeyOk(req.headers.get("x-node-key"))') && !/function keyOk\(/.test(route))
console.log(bad ? `===NODE_KEY_TEST_FAIL=== ${bad}` : '===NODE_KEY_TEST_OK===')
process.exit(bad ? 1 : 0)
