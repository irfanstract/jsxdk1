
// @ts-check

import { inspect } from "node:util"







/**
 * calls {@link stringifyForStdOut} on every element of the provided array and returns a new array containing the resulting stringified values.
 * This is useful for preparing an array of values to be sent as console log messages from the content window to the main process, ensuring that all values are properly stringified for display in the main process's console output.
 * The resulting array can then be joined into a single string if needed before being logged to the console in the main process.
 * 
 * 
 * @returns {readonly string[]}
 */
function stringifyAllForStdOut(/** @type {readonly unknown[]} */ vs )
{
  return (
    vs
    .map(v => stringifyForStdOut(v) )
    // .join(" ")
  )
}

/**
 * 
 * @returns {string}
 */
function stringifyForStdOut(/** @type {unknown} */ v )
{
  return (
      typeof v === "string" ? v :
      (typeof v === "number") ? v.toString() :
      (typeof v === "boolean") ? v.toString() :
      inspect(v, { depth: 3, colors: true, } )
  )
}

export {
  stringifyAllForStdOut,
  stringifyForStdOut,
}






