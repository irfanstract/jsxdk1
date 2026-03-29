
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import { setTimeout as TO } from "timers/promises"







// const { app , BrowserWindow } = require("electron")
import { app } from "electron"
import { BrowserWindow } from "electron"
/** @import { BaseWindow } from "electron" */
import { Menu } from "electron/main"

import Path from "path"

import { ipcMain } from "electron/main"

async function toggleDevTools(/** @type {BrowserWindow} */ w) {
  w.webContents.openDevTools()
}






const args = process.argv.slice(2)
console.log({ args, "process.argv": process.argv })
const appAddr = args[0] ?? (
  "https://example.com"
)

app.whenReady().then(async () => {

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

  await startAppWindow({ show: false })

})

/**
 * 
 * @param {ArgsWithOptions<[], { show?: boolean }>} args
 */
async function startAppWindow(...[{ show: shallShowAppWindow = true } = {}] ) {

  const w =
    new BrowserWindow({
      show: shallShowAppWindow,
      paintWhenInitiallyHidden: true ,
      webPreferences: {
        // offscreen: true,
        /* IMPORTANT https://github.com/electron/electron/issues/48668 https://www.electronjs.org/docs/latest/tutorial/esm https://www.electronjs.org/docs/latest/tutorial/sandbox */
        sandbox: false ,
        preload: Path.join(import.meta.dirname, "ShellWindowPreload.mjs") ,
      } ,
    })
  w.on("close", e => (e.preventDefault() , runContentWindowCloseAction(w) ) )
  if (shallShowAppWindow) {
    w.webContents.openDevTools()
  }
  w.loadURL(new URL("./Shell.html", import.meta.url ).href)

  ipcMain.addListener("main-app-ended", (e) => {
    if ((e.frameId === w.webContents.id) && shallShowAppWindow === false ) {
      console.log(`headless app ended`)
      w.close()
    }
  })

}

async function runContentWindowCloseAction(/** @type {BrowserWindow} */ w) {
  w.webContents.loadURL(`about:blank`)
  await TO(800)
  terminateAppWindow(w)
}

async function terminateAppWindow(/** @type {[BaseWindow]} */ ...[w]) {
  w?.destroy()
}








