
// @ts-check




/** @import { ArgsWithOptions } from "./ArgsWithOptions" */

import assert from "node:assert"

import Immutable from "immutable"




import { fileURLToPath, pathToFileURL } from "node:url"

import { readFileSync, constants as FSC, accessSync, statSync, existsSync } from "node:fs"

const EXIST_TXTFILE = /** @satisfies {(...args: ArgsWithOptions<[string], { }>) => any } */ (function* (...[url]) {
  // try {
  //   return readFileSync(fileURLToPath(url) )
  // } catch (e) {
  //   if ((/** @type {Error} */ (e) ).st )
  // }
  if (existsSync(fileURLToPath(url) ) ) {
    yield readFileSync(fileURLToPath(url) , { encoding: "utf-8" } )
  }
})






/** @import { CallingUrlOptions, OptionalCallingUrlOptions, ModuleSpecifier, CallingModuleTypeOptions } from "./node2-resolution-modes-ts" */

/** @type {(x: string) => string} */
function getDirnameUrl(x) { return new URL("..", x).href }

// import { findPackageJSON, read as readPackageJSONFromPath } from "./node-internal-modules-package_json_reader"

/** @type {(x: string) => string | null} */
function getEnclosingPackageUrl(x) { return null }

const FOR_ERROR = /** @param {ArgsWithOptions<[string | Error], OptionalCallingUrlOptions>} a */ function* (...a) {}

const FOR_ILLEGAL_SPECIFIER = /** @param {ArgsWithOptions<[ModuleSpecifier], OptionalCallingUrlOptions>} a */ function* (...a) {}

;

// const REQUIRE = (/** @param {ArgsWithOptions<[ModuleSpecifier], CallingUrlOptions>} args */ function* (...[dst, { callingUrl: callerUrl }]) {
//   if (dst.match(/^(?:\.?\.?)\//g) ) {
//     if (dst.startsWith("/")) {
//       return yield* FOR_ERROR(new Error(`illegal absolute path`) )
//     }
//     {
//     const dstAbs = new URL(dst, callerUrl).href
//     yield* LOAD_FILE(dstAbs, { })
//     yield* LOAD_DIRECTORY(dstAbs, { })
//     }
//   }
//   if (dst.match(/^(?:#)/g) ) {
//     yield* LOAD_PACKAGEIMPORTS(dst, getDirnameUrl(callerUrl) )
//   }
//   yield* LOAD_PACKAGE_SELF(dst, getDirnameUrl(callerUrl) )
//   yield* LOAD_NODE_MODULES(dst, getDirnameUrl(callerUrl) )
// })

const MAYBE_DETECT_AND_LOAD = (/** @param {ArgsWithOptions<[url: string], { }>} args */ (...[dest, {} = {}]) => [dest])

// const LOAD_FILE = (/** @param {ArgsWithOptions<[url: string], Partial<CallingModuleTypeOptions> >} a */ function* (...[sAbs, { callingModuleType } = {}]) {
//   if (statSync(sAbs , { throwIfNoEntry: false } )?.isFile() ) { }

//   if (statSync(`${sAbs}.js` , { throwIfNoEntry: false } )?.isFile() )
//   {
//     const enclosingPkgUrl = getEnclosingPackageUrl(sAbs)
//     if (enclosingPkgUrl === null) {
//       yield* MAYBE_DETECT_AND_LOAD(sAbs, { } )
//     }
//     if (enclosingPkgUrl) {
//       const enclosingPkgMan = readPackageJSONFromPath(fileURLToPath(enclosingPkgUrl) )
//       switch (enclosingPkgMan.type) {
//         case "module"   : return yield* LOAD_AS_CJS(sAbs, "esm" , { })
//         case "commonjs" : return yield* LOAD_AS_CJS(sAbs, "cjs" , { })
//       }
//     }
//     yield* MAYBE_DETECT_AND_LOAD(sAbs, { } )
//   }
//   if (statSync(`${sAbs}.json` , { throwIfNoEntry: false } )?.isFile() ) { return yield* LOAD_AS_CJS(sAbs, "json", { }) }
// })

const LOAD_DIRECTORY = /** @satisfies {(...args: ArgsWithOptions<[url: string], { }>) => any } */ (function* (...a) {})

const LOAD_AS_CJS = /** @satisfies {(...args: ArgsWithOptions<[mAbsUrl: string, md: "json" | "cjs" | "esm" ], Partial<CallingModuleTypeOptions>>) => any } */ (function* (...a) {})

const LOAD_PACKAGEIMPORTS = (/** @param {ArgsWithOptions<[x: ModuleSpecifier, dir: string], OptionalCallingUrlOptions>} a */ function* (...a) {})
const LOAD_PACKAGEEXPORTS = (/** @param {ArgsWithOptions<[x: ModuleSpecifier, dir: string], OptionalCallingUrlOptions>} a */ function* (...a) {})
const LOAD_PACKAGE_SELF   = (/** @param {ArgsWithOptions<[x: ModuleSpecifier, dir: string], OptionalCallingUrlOptions>} a */ function* (...a) {})

const LOAD_NODE_MODULES   = (/** @param {ArgsWithOptions<[x: ModuleSpecifier, s: string], OptionalCallingUrlOptions>} a */ function* (...a) {})










