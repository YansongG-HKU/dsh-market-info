#!/usr/bin/env node
/**
 * 发布门禁：校验版本三处一致。
 *
 * 为什么需要：PLE M1 基线发现 6 个仓库有 CI，只有 1 个校验版本；版本漂移
 * （package.json 改了、运行时常量没改、CHANGELOG 没写）在人工 review 里很容易漏。
 * 这个脚本零依赖，可以直接在 workflow 里跑，也可以本地 npm run verify:release。
 *
 * 校验：
 *   1. package.json 的 version
 *   2. 入口里的运行时版本常量（SERVICE_VERSION / CLIENT_VERSION / VERSION）
 *   3. CHANGELOG 最新条目标题
 * 三者必须完全相同。
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const problems = []
const fail = (msg) => problems.push(msg)

let pkg
try {
  pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
} catch (e) {
  console.error('FAIL cannot read package.json: ' + e.message)
  process.exit(1)
}
const version = pkg.version
if (!version) fail('package.json has no version')

// 1) runtime version constant
const CANDIDATES = [
  'index.js', 'index.mjs',
  'lib/service.js', 'lib/service.mjs',
  'client.js', 'src/client/00-head.js',
]
const CONST_RE = /(?:SERVICE_VERSION|CLIENT_VERSION|VERSION)\s*=\s*['"]([^'"]+)['"]/g
const constants = []
for (const rel of CANDIDATES) {
  const p = path.join(root, rel)
  if (!fs.existsSync(p)) continue
  const txt = fs.readFileSync(p, 'utf8')
  CONST_RE.lastIndex = 0
  let m
  while ((m = CONST_RE.exec(txt))) constants.push({ file: rel, value: m[1] })
}
if (!constants.length) fail('no runtime version constant found (scanned: ' + CANDIDATES.join(', ') + ')')
for (const c of constants) {
  if (c.value !== version) fail(c.file + ' declares ' + c.value + ' but package.json says ' + version)
}

// 2) changelog
const clPath = ['CHANGELOG.md', 'CHANGELOG.en.md']
  .map((f) => path.join(root, f))
  .find((p) => fs.existsSync(p))
if (!clPath) fail('CHANGELOG.md is missing')
else {
  const cl = fs.readFileSync(clPath, 'utf8')
  const m = /^##\s*\[?v?([0-9]+\.[0-9]+\.[0-9]+)/m.exec(cl)
  if (!m) fail('CHANGELOG has no version heading (## [x.y.z])')
  else if (m[1] !== version) fail('CHANGELOG latest is ' + m[1] + ' but package.json says ' + version)
}

// 3) report
if (problems.length) {
  console.error('release-gate FAIL (' + version + ')')
  for (const p of problems) console.error('  - ' + p)
  process.exit(1)
}
console.log('release-gate OK ' + pkg.name + '@' + version + ' (' + constants.length + ' constant site(s) checked)')
