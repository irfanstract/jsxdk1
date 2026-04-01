
// @ts-check

/** @import { ArgsWithOptions } from "./ArgsWithOptions" */

import assert from "assert"

import { setTimeout as TO } from "timers/promises"







import { app } from "electron"
import { BrowserWindow } from "electron"
/** @import { BaseWindow } from "electron" */
import { Menu } from "electron/main"

import { ipcMain } from "electron/main"

/**
 * closes the given application window
 * 
 * ... by calling its `destroy` method, which immediately destroys the window and frees up any associated system resources.
 * This is a more forceful way to close the window compared to calling `close`, which allows for any cleanup operations to be performed before the window is destroyed.
 * By using `destroy`, we ensure that the window is closed even if there are any issues with the content or if the window is unresponsive, providing a reliable way to terminate the application window when needed.
 * 
 */
async function terminateAppWindow(/** @type {[BaseWindow]} */ ...[w]) {
  w?.destroy()
}

/**
 * called when the content window is being closed.
 * 
 * we first set the background color of the window to black to provide a visual indication that the window is closing, and then we close any open DevTools windows to ensure that they are not left open after the content window is closed. After that, we load a blank page (`about:blank`) into the content window to clear any existing content and free up resources. Finally, we wait for a short period (800 milliseconds) to allow any pending operations to complete before calling `terminateAppWindow` to destroy the window and free up system resources.
 * 
 */
async function runContentWindowCloseAction(/** @type {BrowserWindow} */ w) {
  w.setBackgroundColor("#000")
  w.webContents.closeDevTools()
  w.webContents.loadURL(`about:blank`)
  await TO(800)
  terminateAppWindow(w)
}

async function toggleDevTools(/** @type {BrowserWindow} */ w) {
  w.webContents.openDevTools()
}







export {
  runContentWindowCloseAction ,
  terminateAppWindow ,
  toggleDevTools ,
}
