
// @ts-check


/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import { identity } from "lodash-es"
import assert from "node:assert"
import { inspect } from "node:util"

import { readFileSync } from "node:fs"










import TS from "tsc05p09"



/**
 * transpileTypescriptModule is a helper function that wraps the `TS.transpileModule` method from the TypeScript compiler API. It takes the same arguments as `TS.transpileModule` and simply calls it with those arguments, returning the result. This function serves as a convenient wrapper around the TypeScript transpilation process, allowing us to easily transpile TypeScript code to JavaScript using the specified options and configurations. By using this helper function, we can streamline our code and improve readability when performing TypeScript transpilation in our application.
 * 
 * The `TS.transpileModule` method is a powerful tool for transpiling TypeScript code, and by providing a simple wrapper function, we can easily integrate it into our application logic without having to directly interact with the TypeScript compiler API in multiple places. This promotes code reuse and helps maintain a clean and organized codebase when working with TypeScript transpilation.
 * 
 */
const transpileTypescriptModule = (/** @type {Parameters<typeof TS.transpileModule>} */ ...[...args]) => TS.transpileModule(...args)








export {
  transpileTypescriptModule ,
}

