








type LowercaseEngLetter = "q"|"w"|"e"|"r"|"t"|"y"|"u"|"i"|"o"|"p"|"a"|"s"|"d"|"f"|"g"|"h"|"j"|"k"|"l"|"z"|"x"|"c"|"v"|"b"|"n"|"m"

type UppercaseEngLetter = Uppercase<LowercaseEngLetter>

type EngLetter = UppercaseEngLetter | LowercaseEngLetter

type ToEngUpperCaseDict = { [L in LowercaseEngLetter]: Uppercase<L> }

/**
 * uppercases the first letter --
 * "TO HEAD UPPER CASE COMPUTED INVOLVING A DICTIONARY"
 * 
 * ```
 * "globalThis"    -> "GlobalThis"
 *  "camelCase"    ->  "CamelCase"
 *  "firstLettter" ->  "FirstLettter"
 * ```
 * 
 * @see ToHeadUpperCaseComputedInvolvingSomeDictionary
 */
type THUD<v extends string> = (
  v extends `${infer firstLettter extends EngLetter}${infer strTail}` ?
  `${Uppercase<firstLettter>}${strTail}`
  : v
)

{
  [("null" as string) as THUD<"globalThis">] as const
  [("null" as string) as THUD< "camelCase">] as const
}







export { type EngLetter, type LowercaseEngLetter, type UppercaseEngLetter }

export { type ToEngUpperCaseDict }

export { type THUD }

