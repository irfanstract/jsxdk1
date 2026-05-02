
// @ts-check


/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import assert from "node:assert"
import { inspect } from "node:util"


import { spawnSync } from "node:child_process"










/**
 * fetchAndLocateTsc is a function that uses the `npx` command to fetch and locate the TypeScript compiler (`tsc`) for a specified version. It runs the `npx` command with the `--package` option to specify the desired version of TypeScript, and then uses `node-which` to locate the `tsc` executable. The function returns the result of the `spawnSync` call, which includes information about the execution status and output of the command. This allows us to programmatically determine the location of the `tsc` executable for a given version of TypeScript, which can be useful for various tasks such as compiling TypeScript code or performing type checking in our application.
 * 
 * By using `npx` to fetch and locate the `tsc` executable, we can ensure that we are using the correct version of TypeScript for our application, and we can easily manage different versions of TypeScript without having to manually install or configure them. This approach provides a convenient and efficient way to access the TypeScript compiler for our development needs.
 * 
 */
const fetchAndLocateTsc = (/** @type {string} */ ver = "5.9") => (
  fetchAndLocateCommand("tsc", { packages: ["typescript@~" + ver] } )
)

/**
 * fetchAndLocateCommand is a helper function that constructs and executes the `npx` command to fetch and locate a specified command (e.g., `tsc`) for given package references. It takes a command name and an object containing an array of package names as arguments, and it uses `spawnSync` to run the `npx` command with the appropriate options to fetch the specified packages and locate the command. The function returns the result of the `spawnSync` call, which includes information about the execution status and output of the command. This allows us to programmatically determine the location of any specified command for given package references, providing flexibility in managing dependencies and accessing executables in our application.
 * 
 * By using this helper function, we can easily fetch and locate any command for different package versions or configurations, allowing for dynamic and efficient management of dependencies and executables in our development workflow. This approach provides a convenient way to access the necessary tools and commands for our application without having to manually install or configure them, streamlining our development process.
 * 
 * TODO we might want to enhance this function in the future to support additional options or configurations for the `npx` command, such as specifying a custom registry, handling different output formats, or providing more detailed error handling and logging for better debugging and visibility of the command execution process.
 * 
 */
const fetchAndLocateCommand = (/** @type {string} */ c, /** @type {ArgsWithOptions<[], { packages: readonly string[], ignoreNonzeroExit?: boolean }>} */ ...[{ packages: referencePkgNames, ignoreNonzeroExit = false }]) => {
  const result = spawnSync("npx", ["--yes", "--package=which@~6.0.1", ...referencePkgNames.map(p => "--package=" + p.toString() ), "--", "node-which", c ], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf-8" })
  ignoreNonzeroExit === true || assert(result.status == 0, new TypeError(`failed to fetch and locate '${c}' for packages [${referencePkgNames.join(", ")}]: ${inspect(result, { colors: true })}` , { cause: result.error, } ) )
  return result
}










export { fetchAndLocateCommand }

export { fetchAndLocateTsc }

export default fetchAndLocateTsc

