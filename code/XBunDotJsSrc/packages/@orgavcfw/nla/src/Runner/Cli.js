
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import assert from "assert"
import { inspect } from "node:util"
import { randomUUID, randomBytes } from "node:crypto"

import { setTimeout as TO } from "timers/promises"

import { EOL } from "node:os"







// const { app , BrowserWindow } = require("electron")
import { app } from "electron"
import { BrowserWindow } from "electron"
/** @import { BaseWindow } from "electron" */
import { Menu } from "electron/main"

import Path from "path"

import { ipcMain } from "electron/main"

import {
  toggleDevTools ,
  runContentWindowCloseAction ,
  terminateAppWindow ,
} from "../BrowserWindowUtil.mjs"






import { RunnableApp } from "./ShellInits.mjs"

import {
  APP_IMPLEMENTATION_REQUESTED ,
  APP_RUNTIME_STARTED ,
  APP_RUNTIME_ENDED ,
  APP_RUNTIME_CONSOLELOGCALL,
} from "./ShellBridge.mjs"
import { AppId } from "./ShellInits.mjs"

const args = process.argv.slice(2)
console.log({ args, "process.argv": process.argv })
const appAddr = args[0] ?? (
  "https://example.com"
)

/**
 * NOTE:
 * the body of module `./ShellWindowMgmt.mjs` performs side-effect(s).
 * there might presently be more `import`s from the module.
 * we should take care to avoid the situation they call "Dual Package Hazard" where the module got duplicated and therefore the side-effect(s) run twice.
 * ideally,
 * we should merge all these `import`-statement(s) into one
 */
import { whenMainRtReady } from "./ShellWindowMgmt.mjs"

app.whenReady().then(async () => {

  await whenMainRtReady

  /** get rid of the default menu-bar in favour of our own */
  Menu.setApplicationMenu((
    Menu.buildFromTemplate([
      { label: `File`, submenu: [{ label: `Exit`, click: (e, w) => w && terminateAppWindow(w) } , ] } ,
      { label: `Help`, submenu: [
        { label: `Help Centre`, click: (e, w) => { }   } ,
        { type: "separator" } ,
        { label: `(UNSAFE) Debug This Window`, click: (e, w) => { w && toggleDevTools(/** @type {BrowserWindow} */ (w)) } , accelerator: "CmdOrCtrl+Shift+I" } ,
      ] } ,
    ])
  ))

  await startAppWindow(AppId.generate() , { show: true })

})

import { startAppWindow } from "./ShellWindowMgmt.mjs"








