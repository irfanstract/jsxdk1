// @ts-check

import assert from 'node:assert'
import { test } from "bun:test"
import { compileTsViaEsbuild } from '../src/Compiler/Esb.mjs'

const cases = [
  {
    name: 'plain-ts',
    code: 'export const a = 1;\n',
    expectSuccess: true,
  },
  {
    name: 'simple-jsx-no-directive',
    code: 'const x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'jsxImportSource-top',
    code: '// @jsxImportSource react\nconst x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'jsxRuntime-automatic',
    code: '// @jsxRuntime automatic\nconst x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'both-directives',
    code: '// @jsxRuntime automatic\n// @jsxImportSource preact\nconst x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'jsx-pragma-comment',
    code: '/* @jsx h */\nconst x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'tsx-like-file-content',
    code: 'export {}\nconst App = () => <span />\n',
    expectSuccess: true,
  },
  {
    name: 'createElement-call',
    code: 'const React = { createElement: (t, p, ...c) => null }\nconst x = React.createElement("div", null)\n',
    expectSuccess: true,
  },
  {
    name: 'jsx-with-leading-ts-directive',
    code: '/* @ts-nocheck */\n// @jsxRuntime automatic\nconst x = <div />;\n',
    expectSuccess: true,
  },
  {
    name: 'jsx-with-ts-ignore-and-importsource',
    code: '// @ts-ignore\n// @jsxImportSource preact\nconst x = <div />;\n',
    expectSuccess: true,
  },
]

for (const c of cases) {
  test(c.name, () => {
    const res = compileTsViaEsbuild(c.code, { includeSrcMap: false, } )
    const ok = res && res.status === 0
    assert.strictEqual(ok, c.expectSuccess, `${c.name} expected ${c.expectSuccess} but got ${ok}\nstdout:\n${String(res && res.stdout)}\nstderr:\n${String(res && res.stderr)}`)
    if (ok) {
      console.log({ stdout: res.stdout })
      assert.ok(typeof res.stdout === 'string' && res.stdout.length > 0, `${c.name} produced empty stdout`)
    }
  })
}

// A tiny smoke test to ensure the test file itself ran
test('compileTsViaEsbuild-cases-count', () => {
  assert.strictEqual(cases.length >= 8, true)
})
