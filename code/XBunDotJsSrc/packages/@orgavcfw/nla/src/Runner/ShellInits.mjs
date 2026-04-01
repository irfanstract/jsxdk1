
// @ts-check

/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import assert from "node:assert"
import { inspect } from "node:util"
import { randomUUID, randomBytes } from "node:crypto"















const AppId = {}

/**
 * generates a unique identifier for the application instance. This function uses the `randomBytes` method from the `crypto` module to generate a random sequence of bytes, which is then converted to a hexadecimal string to create a unique identifier. This identifier can be used to distinguish between different instances of the application, allowing for proper routing and handling of application logic based on the specific instance being launched. The generated appId is typically used in the content page URL to identify the specific application instance, enabling the main process and content window to coordinate and manage the application logic accordingly.
 * 
 * By generating a unique appId for each application instance, we can ensure that multiple instances of the application can run simultaneously without conflicts, allowing for a more flexible and dynamic user experience. This is particularly useful in scenarios where users may want to open multiple windows or tabs of the application, each with its own distinct state and functionality. The appId serves as a key identifier that can be used to manage and differentiate between these instances, enabling features such as session management, state persistence, and inter-instance communication if needed.
 * 
 * The use of `randomBytes` ensures that the generated appId is sufficiently random and unique, reducing the likelihood of collisions and ensuring that each application instance can be reliably identified. This approach provides a robust mechanism for managing multiple instances of the application while maintaining clear identification and separation between them.
 */
AppId.generate = () => randomBytes(16).toHex()

/** @typedef {import("./AppSpec").RunnableApp } */
const RunnableApp = {}





/**
 * formats the provided appId as a string and validates that it consists of word characters only. If the appId is valid, it returns the formatted string; otherwise, it throws a TypeError indicating that the appId is malformed. This function is used to ensure that the appId used in the content page URL is properly formatted and does not contain any invalid characters.
 * The formatted appId is then used in the content page URL to identify the specific application instance being launched, allowing for proper routing and handling of the application logic based on the appId.
 * 
 */
const formatAppId = (/** @type {number | string} */ appId) => (
  appId.toString().match(/^\w+$/)?.[0]
  || assert.fail(new TypeError(`malformed app-id: ${inspect(appId, { colors: true })}`) )
)





;









export {
  AppId ,
  formatAppId ,
  RunnableApp ,
}



