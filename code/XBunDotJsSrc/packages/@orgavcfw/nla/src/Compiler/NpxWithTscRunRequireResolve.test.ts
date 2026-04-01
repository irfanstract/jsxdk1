



import assert from "node:assert"
import { inspect } from "node:util"

import { test, expect, } from "bun:test"


import { spawnSync } from "node:child_process"





test(`basic programmatic NPX run`, () => {

  const r = spawnSync("npx", ["--package=typescript@~5.9", "--", "tsc", "--help"], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf-8" })

  expect(r.status).toBe(0)

  console.info(`Output:`)
  console.info(r.stdout)

}, { timeout: 40 * 1000, })

test(`under NPX, Pre 2`, () => {

  const r = spawnSync("npx", ["--package=typescript@~5.9", "--", "node", "-e", "console.log(process.argv )"], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf-8" })

  expect(r.status).toBe(0)

  console.info(`Output:`)
  console.info(r.stdout)

}, { timeout: 40 * 1000, })

/**
 * see https://www.npmjs.com/package/which .
 */
test(`under NPX, run 'node-which' against 'typescript'`, () => {

  const r = spawnSync("npx", ["--package=which@~6.0.1","--package=typescript@~5.9", "--", "node-which", "tsc" ], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf-8" })

  expect(r.status).toBe(0)

  console.info(`Output:`)
  console.info(r.stdout)

}, { timeout: 30 * 1000, })

test(`under NPX, run 'require.resolve' against 'typescript'`, () => {

  const r = spawnSync("npx", ["--package=typescript@~5.9", "--", "node", "-e", "console.log(require.resolve('typescript'))"], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf-8" })

  expect(r.status).toBe(0)

  console.info(`Output:`)
  console.info(r.stdout)

}, { timeout: 40 * 1000, })




