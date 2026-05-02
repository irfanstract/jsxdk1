

import assert from "node:assert"
import { inspect } from "node:util"

import { describe, expect, test } from "bun:test"
const log = <T> (x: T) => (console.log((typeof x === "string" ? x : inspect(x, { depth: 3, colors: true })).split(/\r?\n/).slice(0, 30).join("\n") ) , x )





import { TsSourceFile } from "./TsModuleParse.mjs"

/**
 * Tests for parsing TypeScript modules and extracting static imports.
 * - Test 1: Basic import statement
 * - Test 2: Multiple import statements including side-effect imports
 * - Test 3: Import with require syntax and side-effect import
 */
describe(`TsModuleParse`, () => {

  test(`Basic import statement`, () => {

    const r1 = log(TsSourceFile.parseModule(`import { inspect } from "node:util" ;`, { srcFilePathOrUrl: "<repl>", } ))

  } )

  test(`Multiple import statements including side-effect imports`, () => {

    const r1 = log(TsSourceFile.parseModule(`import { inspect } from "node:util" ; import "use-client" ;`, { srcFilePathOrUrl: "<repl>", } ))

    const r2 = log(TsSourceFile.getAllStaticImportsIn(r1))

    expect(r2.length ).toEqual(2)

  } )

  test(`Import with require syntax and side-effect import`, () => {

    const r1 = log(TsSourceFile.parseModule(`import inspect = require("node:util") ; import "use-server" ;`, { srcFilePathOrUrl: "<repl>", } ))

    const r2 = log(TsSourceFile.getAllStaticImportsIn(r1))

    expect(r2.length ).toEqual(2)

  } )

  test(`Import with await import syntax and side-effect import`, () => {

    const r1 = log(TsSourceFile.parseModule(`const inspect = await import("node:util") ; import "use-server" ;`, { srcFilePathOrUrl: "<repl>", } ))

    const r2 = log(TsSourceFile.getAllStaticImportsIn(r1))

    expect(r2.length ).toEqual(2)

  } )

})



