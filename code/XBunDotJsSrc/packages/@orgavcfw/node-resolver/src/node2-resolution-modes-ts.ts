
// @ts-check









/**
 * 
 * @see i wanted this `A | B | C` to be `interface` instead, but TSC didn't let us do that.
 */
type ModuleSpecifier = string & { ["i ModuleSpecifier"]?: any }







/**
 * 
 * @see i wanted this `A | B | C` to be `interface` instead, but TSC didn't let us do that.
 */
type CallingModuleType = keyof typeof callingModuleTypeReg
namespace callingModuleTypeReg {
  // @ts-ignore
  export const BULK
  // @ts-ignore
  export const ESM
}

interface CallingModuleTypeOptions extends Readonly<{ callingModuleType: CallingModuleType }> { }

interface CallingUrlOptions extends Readonly<{ callingUrl: string }> { }

interface OptionalCallingUrlOptions extends Partial<CallingUrlOptions> { }







export { type ModuleSpecifier }

export { type         CallingModuleType }
export { type         CallingModuleTypeOptions }

export { type         CallingUrlOptions }
export { type OptionalCallingUrlOptions }



