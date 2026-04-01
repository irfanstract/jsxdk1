// @ts-check

import { test, expect } from "bun:test"

import fetchAndLocateTsc from "../src/Compiler/FetchAndLocateTsc.mjs"

// This test verifies the function returns the expected spawnSync result shape.
// It is intentionally lightweight — it does not assert on stdout contents because
// that can vary by environment and whether `npx` can fetch packages.
test("fetchAndLocateTsc returns spawn result object", () => {
  const result = fetchAndLocateTsc("5.9")
  expect(result).toBeTruthy()
  expect(typeof result).toBe("object")
  // spawnSync typically returns an object containing either `status` (exit code)
  // or an `error` property when the spawn fails. Accept either.
  expect(("status" in result) || ("error" in result)).toBe(true)
})

test("fetchAndLocateTsc succeeds (status 0) and prints stdout", () => {
  const result = fetchAndLocateTsc("5.9")
  expect(result).toBeTruthy()
  expect(typeof result).toBe("object")
  // Require a status property for this test and expect success (0).
  expect("status" in result).toBe(true)
  expect(result.status).toBe(0)
  // Print the command stdout so test output shows the located `tsc` path.
  console.log("fetchAndLocateTsc stdout:\n", result.stdout)
})
