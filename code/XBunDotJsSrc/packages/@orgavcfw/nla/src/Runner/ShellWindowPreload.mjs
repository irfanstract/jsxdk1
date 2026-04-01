
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import { setTimeout as TO } from "timers/promises"





/** @import { RunnableApp } from "./AppSpec" */

import {
  APP_IMPLEMENTATION_REQUESTED ,
  APP_RUNTIME_STARTED ,
  APP_RUNTIME_ENDED ,
  APP_RUNTIME_CONSOLELOGCALL,
} from "./ShellBridge.mjs"
import { stringifyAllForStdOut } from "./ShellBridge.mjs"





// import { app } from "electron"
import { ipcRenderer } from "electron/renderer"
import { contextBridge } from "electron/renderer"

/**
 * makes sure that
 * console output also show-up in the main-process' `stdErr`.
 * note that
 * we must still call the original console methods to have the output show up in the DevTools console of the content window.
 * 
 * the main process can then listen for the `APP_RUNTIME_CONSOLELOGCALL` IPC message and log the received messages to its own console, ensuring that all console output from the content window is also visible in the main process's standard error output.
 * 
 * TODO support for all other methods present on native `console`
 * 
 */
contextBridge.executeInMainWorld({
  func: (newConsole) => {
      void 0, globalThis.console = newConsole
      console.log(`[ShellWindowPreload] [console redirect init] done`)
  } ,
  args: [{
    error: (/** @type {any[]} */ ...a) => (console.error(...a), ipcRenderer.send(APP_RUNTIME_CONSOLELOGCALL, ["error", ...stringifyAllForStdOut(a) ] )) ,
    warn : (/** @type {any[]} */ ...a) => (console.warn (...a), ipcRenderer.send(APP_RUNTIME_CONSOLELOGCALL, ["warn" , ...stringifyAllForStdOut(a) ] )) ,
    info : (/** @type {any[]} */ ...a) => (console.info (...a), ipcRenderer.send(APP_RUNTIME_CONSOLELOGCALL, ["info" , ...stringifyAllForStdOut(a) ] )) ,
    log  : (/** @type {any[]} */ ...a) => (console.log  (...a), ipcRenderer.send(APP_RUNTIME_CONSOLELOGCALL, ["log"  , ...stringifyAllForStdOut(a) ] )) ,
    debug: (/** @type {any[]} */ ...a) => (console.debug(...a), ipcRenderer.send(APP_RUNTIME_CONSOLELOGCALL, ["debug", ...stringifyAllForStdOut(a) ] )) ,
  }],
})




/**
 * the namespace that we will expose to the content window as `navigator.orgavcfwNlaApp`.
 * via `contextBridge`.
 * 
 * it currently only contains a `runById` method that the content window can call to start the main application logic defined in `mainApp.run()`.
 * the `run` method also sends IPC messages to the main process to indicate when the main application runtime has started and ended, allowing the main process to perform any necessary setup or teardown actions around the execution of the main application logic.
 * 
 * the content window can call `navigator.orgavcfwNlaApp.Runner.clientSide.runById(mainAppId)` to start the main application logic defined in `mainApp.run()`, where `mainAppId` is an identifier that can be used to retrieve the appropriate implementation of the main application logic from the main process via IPC. The main process listens for the `APP_IMPLEMENTATION_REQUESTED` IPC message and responds with a stringified version of a default `RunnableApp` object, which can be overridden by user-provided implementations if desired. The content window evaluates the received string to obtain the actual `RunnableApp` object that it will use as its main application logic.
 * 
 * TODO we might want to support passing arguments to the `runById` method in the future, allowing for more flexible and dynamic execution of the main application logic based on different input parameters or configurations. This would involve modifying the IPC communication between the content window and the main process to allow for passing additional data along with the `mainAppId` when requesting the implementation of the main application logic, and then ensuring that this data is properly handled and utilized within the `run` method of the `RunnableApp` object that is returned from the main process.
 * 
 */
const onlaClientSideNmspc = {

  runById: (/** @type {string} */ mainAppId) => {

    /** @type {RunnableApp} */
    const mainApp = (
      (/** @type {<T>(c: `${NoInfer<T>}` | null, d: NoInfer<T>) => T } */ (c, d) => ((c && !c.match(/^\s*$/) ) ? (eval("0 || " + c)) : d ) )(ipcRenderer.sendSync(APP_IMPLEMENTATION_REQUESTED, mainAppId ) , {
        run: () => { throw Error("[default main app]") },
      } )
    )

    {
      ipcRenderer.send(APP_RUNTIME_STARTED)
      try {
        mainApp.run()
      } finally { ipcRenderer.send(APP_RUNTIME_ENDED) }
    }
  },

}

/**
 * we expose the `onlaClientSideNmspc` namespace to the content window as `navigator.orgavcfwNlaApp` using Electron's `contextBridge`. This allows the content window to access the `runById` method defined in the `onlaClientSideNmspc` namespace, enabling it to start the main application logic defined in `mainApp.run()` by calling `navigator.orgavcfwNlaApp.Runner.clientSide.runById(mainAppId)`.
 * 
 * The `mainAppId` is an identifier that can be used to retrieve the appropriate implementation of the main application logic from the main process via IPC. The main process listens for the `APP_IMPLEMENTATION_REQUESTED` IPC message and responds with a stringified version of a default `RunnableApp` object, which can be overridden by user-provided implementations if desired. The content window evaluates the received string to obtain the actual `RunnableApp` object that it will use as its main application logic.
 * 
 * By exposing this namespace to the content window, we enable seamless communication and interaction between the content window and the main process, allowing for dynamic execution of application logic based on user interactions or other events within the content window. This setup provides a flexible and extensible architecture for building applications that can leverage both the capabilities of the main process and the interactivity of the content window.
 */
contextBridge.executeInMainWorld({
  func: (c) => {
      void 0, (/** @type {any} */ (globalThis.navigator)).orgavcfwNlaModule = c
      console.log(`[ShellWindowPreload] [orgavcfwNlaModule init] done`, Date() )
  } ,
  args: [{ Runner: { clientSide: onlaClientSideNmspc, }, }],
})






