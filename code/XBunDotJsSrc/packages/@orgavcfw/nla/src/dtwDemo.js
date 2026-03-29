
// @ts-check

import { setTimeout as TO } from "timers/promises"
// const { app , BrowserWindow } = require("electron")
import { app } from "electron"
import { BrowserWindow } from "electron"
/** @import { BaseWindow } from "electron" */
import { Menu } from "electron/main"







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
  const w =
    new BrowserWindow({
      // show: false,
      show: true ,
    })
  w.on("close", e => (e.preventDefault() , runContentWindowCloseAction(w) ) )
  w.loadURL("https://example.com")
})

async function runContentWindowCloseAction(/** @type {BrowserWindow} */ w) {
  w.loadURL(`about:blank`)
  await TO(800)
  w.destroy()
}

async function terminateAppWindow(/** @type {BaseWindow} */ w) {
  w.destroy()
}

async function toggleDevTools(/** @type {BrowserWindow} */ w) {
  w.webContents.toggleDevTools()
}







