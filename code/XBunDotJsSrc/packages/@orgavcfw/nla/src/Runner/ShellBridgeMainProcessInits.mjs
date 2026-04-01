
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import assert from "assert"
import { inspect } from "node:util"

import { setTimeout as TO } from "timers/promises"

import { EOL } from "node:os"







// const { app , BrowserWindow } = require("electron")
import { app } from "electron"
import { BrowserWindow } from "electron"
/** @import { BaseWindow } from "electron" */
import { Menu } from "electron/main"

import Path from "path"

import { ipcMain } from "electron/main"

import { toggleDevTools } from "../BrowserWindowUtil.mjs"






/** @import { RunnableApp } from "./AppSpec" */
import {
  APP_IMPLEMENTATION_REQUESTED ,
  APP_RUNTIME_STARTED ,
  APP_RUNTIME_ENDED ,
  APP_RUNTIME_CONSOLELOGCALL,
} from "./ShellBridge.mjs"

/** `whenMainRtReady`. */
const whenMainRtReady = app.whenReady().then(async () => {

  /** we listen for console log calls from the content window and write them to the main process's standard error output, ensuring that all console output from the content window is also visible in the main process's console. */
  ipcMain.on(APP_RUNTIME_CONSOLELOGCALL, (e, /** @type {["error"|"warn"|"info"|"log", ...any[] ]} */ [severity, ...vls]) => (process.stderr.write(vls.join(" ") + EOL ) ) )

  /**
   * we listen for the `APP_IMPLEMENTATION_REQUESTED` IPC message from the content window, which indicates that the content window is requesting the implementation of the main application logic. When we receive this message, we respond with a stringified version of a default `RunnableApp` object, which contains a `run` method that throws an error. This allows the content window to have a default implementation of the main application logic, which can be overridden by user-provided implementations if desired.
   * The content window will evaluate the received string to obtain the actual `RunnableApp` object that it will use as its main application logic.
   */
  ipcMain.on(APP_IMPLEMENTATION_REQUESTED, (e, /** @type {number | string} */ appId) => {
    e.returnValue = /** @satisfies {`${RunnableApp}`} */ (`{ run: () => { throw Error("[user-default main app: ${appId}]") }, }`)
  })

})

/**
 * formats the provided appId as a string and validates that it consists of word characters only. If the appId is valid, it returns the formatted string; otherwise, it throws a TypeError indicating that the appId is malformed. This function is used to ensure that the appId used in the content page URL is properly formatted and does not contain any invalid characters.
 * The formatted appId is then used in the content page URL to identify the specific application instance being launched, allowing for proper routing and handling of the application logic based on the appId.
 * 
 */
import { formatAppId } from "./ShellInits.mjs"











export {
  whenMainRtReady ,
}

