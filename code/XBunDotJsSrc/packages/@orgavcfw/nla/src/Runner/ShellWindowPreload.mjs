
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import { setTimeout as TO } from "timers/promises"





/** @type {{ run: () => void }} */
const mainApp = { run: () => { throw new Error(`error fallback app; no app were specified`) } }





// import { app } from "electron"
import { ipcRenderer } from "electron/renderer"
import { contextBridge } from "electron/renderer"

contextBridge.executeInMainWorld({
  func: (newConsole) => {
      void 0, globalThis.console = newConsole
      console.log(`[ShellWindowPreload] [console redirect init] done`)
  } ,
  args: [{
    error: (/** @type {any[]} */ ...a) => console.error(...a) ,
    warn : (/** @type {any[]} */ ...a) => console.warn (...a) ,
    info : (/** @type {any[]} */ ...a) => console.info (...a) ,
    log  : (/** @type {any[]} */ ...a) => console.log  (...a) ,
    debug: (/** @type {any[]} */ ...a) => console.debug(...a) ,
  }],
})




const onlaNmspc = {

  mainRun: () => {
    ipcRenderer.send(`main-app-started`)
    try {
      mainApp.run()
    } finally { ipcRenderer.send(`main-app-ended`) }
  },

}

contextBridge.executeInMainWorld({
  func: (c) => {
      void 0, (/** @type {any} */ (globalThis.navigator)).orgavcfwNlaApp = c
      console.log(`[ShellWindowPreload] [orgavcfwNlaApp init] done`)
  } ,
  args: [onlaNmspc],
})






