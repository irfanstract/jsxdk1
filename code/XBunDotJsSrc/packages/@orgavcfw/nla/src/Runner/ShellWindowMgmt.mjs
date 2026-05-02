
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
import { whenMainRtReady } from "./ShellBridgeMainProcessInits.mjs"

/**
 * formats the provided appId as a string and validates that it consists of word characters only. If the appId is valid, it returns the formatted string; otherwise, it throws a TypeError indicating that the appId is malformed. This function is used to ensure that the appId used in the content page URL is properly formatted and does not contain any invalid characters.
 * The formatted appId is then used in the content page URL to identify the specific application instance being launched, allowing for proper routing and handling of the application logic based on the appId.
 * 
 */
import { formatAppId } from "./ShellInits.mjs"

/**
 * starts the app window.
 * 
 * @param {ArgsWithOptions<[appId: number | string], { show?: boolean }>} args
 */
async function startAppWindow(...[appId, { show: shallShowAppWindow = true } = {}] ) {

  /**
   * we construct the URL for the content page that will be loaded into the app window. The URL is based on the `Shell.html` file located in the same directory as this module, and it includes a query parameter `q` that contains the formatted appId. This allows the content page to access the appId and use it to determine which application to run based on the provided appId. The content page can then use the appId to route to the appropriate application or display relevant information based on the specific application instance being launched. 
   * By including the appId in the URL, we enable dynamic behaviour in the content page based on the provided appId,
   * 
   * allowing for a more flexible and customisable application experience.
   */
  const contentPageUrl = (
    new URL("./Shell.html?q=<app-ident>".replace("<app-ident>", formatAppId(appId) ), import.meta.url ).href
  )

  const w =
    new BrowserWindow({
      show: shallShowAppWindow,
      paintWhenInitiallyHidden: true ,
      webPreferences: {
        // offscreen: true,
        /**
         * IMPORTANT https://github.com/electron/electron/issues/48668 https://www.electronjs.org/docs/latest/tutorial/esm https://www.electronjs.org/docs/latest/tutorial/sandbox .
         * we need to set `sandbox: false` in order to have the preload script run in the same context as the content page, which allows us to expose the necessary APIs and functionality to the content page. Setting `sandbox: true` would isolate the preload script from access to modules, hindering our ability to implement the desired application logic and features. By setting `sandbox: false`, we ensure that the preload script can import modules, interact with the content page and provide the necessary functionality for our application to work as intended.
         */
        sandbox: false ,
        preload: Path.join(import.meta.dirname, "ShellWindowPreload.mjs") ,
        // /**
        //  * NOTE:
        //  * we enable `nodeIntegration` in the content window to allow the use of Node.js APIs within the content page. This is necessary for our application logic, which relies on Node.js functionality to perform various tasks and operations (for example, `node:util`, `node:crypto`, `node:buffer`, and `node:timers/promises`).
        //  * Enabling `nodeIntegration` allows us to leverage the full capabilities of Node.js within the content page, enabling us to implement features that require access to the file system, network, or other Node.js modules. However, it is important to note that enabling `nodeIntegration` can introduce security risks if not used carefully, as it allows for potentially unsafe code execution within the content page. Therefore, we should ensure that we properly validate and sanitize any user input or data that is processed within the content page to mitigate potential security vulnerabilities associated with enabling `nodeIntegration`.
        //  */
        // nodeIntegration: true ,
      } ,
    })
  w.on("close", e => (e.preventDefault() , runContentWindowCloseAction(w) ) )
  if (shallShowAppWindow) {
    w.webContents.openDevTools()
  }
  w.loadURL(contentPageUrl)

  ipcMain.addListener(APP_RUNTIME_ENDED, (e) => {
    if ((e.frameId === w.webContents.id) && shallShowAppWindow === false ) {
      console.log(`headless app ended`)
      w.close()
    }
  })

}

import { runContentWindowCloseAction } from "../BrowserWindowUtil.mjs"

import { terminateAppWindow } from "../BrowserWindowUtil.mjs"






export {
  whenMainRtReady ,
  startAppWindow ,
}
