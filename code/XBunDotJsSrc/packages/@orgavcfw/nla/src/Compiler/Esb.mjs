
// @ts-check


/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import assert from "node:assert"
import { inspect } from "node:util"


import { spawnSync } from "node:child_process"

import { fetchAndLocateCommand } from "./FetchAndLocateTsc.mjs"









/**
 * compileTsViaEsbuild is a helper function that uses the `esbuild` command-line tool to compile TypeScript code. It takes a string of TypeScript code as input and executes the `esbuild` command with the appropriate options to compile the code. The function uses `spawnSync` to run the `esbuild` command, passing the TypeScript code as input through standard input (stdin) and capturing the output through standard output (stdout). The result of the `spawnSync` call includes information about the execution status and output of the command, which can be used to determine if the compilation was successful and to access the compiled JavaScript code. This function provides a convenient way to programmatically compile TypeScript code using `esbuild` within our application, allowing for dynamic compilation of TypeScript code as needed.
 * 
 * By using `esbuild` for TypeScript compilation, we can take advantage of its fast and efficient compilation capabilities, enabling us to quickly compile TypeScript code on the fly without the need for a separate build step. This can be particularly useful in scenarios where we want to allow users to input or modify TypeScript code dynamically and see the results immediately, such as in a code editor or interactive development environment. The `compileTsViaEsbuild` function provides a simple interface for performing this compilation, making it easy to integrate TypeScript compilation into our application workflow.
 * 
 */
const compileTsViaEsbuild = (/** @type {string} */ code, /** @type {ArgsWithOptions<[], { ignoreNonzeroExit?: boolean, cjs?: boolean, srcFilePath?: string | null, includeSrcMap?: boolean, }>} */ ...[{ ignoreNonzeroExit = false, cjs: asCjs = false, srcFilePath = null, includeSrcMap = true, } = {}]) => {
  const located = fetchAndLocateCommand("esbuild", { packages: ["esbuild"], ignoreNonzeroExit, })
  const cmd = (located && typeof located.stdout === 'string') ? located.stdout.trim() : located && located.stdout
  if (!cmd) {
    throw new TypeError(`[compileTsViaEsbuild] Could not locate 'esbuild' command: ${inspect(located, { colors: true })}`)
  }
  const needsJsx = /<\s*[A-Za-z]|\/\/\s*@jsx|\/\/\s*@jsxImportSource|\/\/\s*@jsxRuntime|\/\*\s*@jsx/.test(code)
  const loader = needsJsx ? 'tsx' : 'ts'
  const result = spawnSync(cmd, [`--loader=${loader}`, ...(asCjs ? ["--format=cjs"] : [] ), ...(srcFilePath ? ["--sourcefile=" + srcFilePath ] : [] ) , ...(includeSrcMap ? ["--sourcemap=inline"] : []) ], { input: code, stdio: ["pipe", "pipe", "inherit"], encoding: "utf-8" })
  ignoreNonzeroExit === true || assert(result && result.status === 0, new TypeError(`[compileTsViaEsbuild] Failed: ${inspect(result, { colors: true }) }`))
  return result
}









export { compileTsViaEsbuild }

