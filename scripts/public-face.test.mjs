// node scripts/public-face.test.mjs — core step 925 (Roma, Telegram 4442, 4443, 2026-12-07): a native element's public page never signs
// anyone in. Step 988-fin (Roma, Telegram 3035, 2026-12-19): this element's public face carries the header and footer of
// projects.fractera.ai again, with no account; the protected and guest layers keep the full shell.
// Read as text (layouts are server files of Next); a negative control for each rule.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const code = (s) => s.replace(/\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
let n = 0
const t = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`) }

const root = code(read('app/[lang]/layout.tsx'))
const pub = code(read('app/[lang]/(publicLayer)/layout.tsx'))
const prot = code(read('app/[lang]/(protectedLayer)/layout.tsx'))
const guest = code(read('app/[lang]/(guestLayer)/guest/layout.tsx'))
const footer = code(read('components/shell/project-footer.tsx'))

t('the language layout draws neither the header nor the footer', () => {
  assert.doesNotMatch(root, /<TopMenu\b/)
  assert.doesNotMatch(root, /<FooterMenu\b/)
})
const pubData = code(read('lib/shell/public-shell-data.ts'))
t('the public layer: the projects header and footer from publicShellData, no account, no site menu', () => {
  assert.doesNotMatch(pub, /<TopMenu\b|<FooterMenu\b|AccountButton|siteShellData/)
  assert.match(pub, /<ProjectHeader data=\{shell\} \/>/)
  assert.match(pub, /<ProjectFooter data=\{shell\} \/>/)
  assert.match(pub, /publicShellData\(lang\)/)
  assert.match(pubData, /account: null,/)
  assert.doesNotMatch(pubData, /accountLinks|appShellAuthSide/)
})
t('the protected layer and the guest branch keep the full header and footer', () => {
  for (const [name, s] of [['protected', prot], ['guest', guest]]) {
    assert.match(s, /<TopMenu lang=\{lang\} \/>/, name)
    assert.match(s, /<FooterMenu lang=\{lang\} \/>/, name)
  }
})
t('the bare footer is the mark alone; the full footer ends with the same mark', () => {
  assert.match(footer, /if \(bare\) return <footer[^>]*>\{fracteraMark\}<\/footer>/)
  assert.match(footer, /\{fracteraMark\}\n\s*<\/footer>/)
  assert.equal((footer.match(/Powered by Fractera/g) ?? []).length, 1, 'one copy of the mark')
})
console.log(`public-face: ${n} passed`)
