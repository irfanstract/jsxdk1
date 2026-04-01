// @ts-check

import assert from "node:assert"
import { inspect } from "node:util"
import { expect, test } from "bun:test"
import { compileTsViaEsbuild } from "../src/Compiler/Esb.mjs"

test(`01`, () => {

  expect(compileTsViaEsbuild('import { identity } from "lodash-es" ; import assert from "node:assert" ; import { inspect } from "node:util" ; import { expect, test } from "bun:test" ; console.log([identity]) ; export { identity, assert, inspect, expect, est } ;', { cjs: true } ).stdout ).toEqual('import { identity } from "lodash-es" ; import assert from "node:assert" ; import { inspect } from "node:util" ; import { expect, test } from "bun:test" ; console.log([identity]) ; export { identity, assert, inspect, expect, est } ;')

})

