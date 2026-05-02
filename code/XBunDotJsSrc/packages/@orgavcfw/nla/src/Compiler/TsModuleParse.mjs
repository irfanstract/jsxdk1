
// @ts-check


/** @import { ArgsWithOptions } from "../ArgsWithOptions" */

import { identity } from "lodash-es"
import assert from "node:assert"
import { inspect } from "node:util"

import { readFileSync } from "node:fs"










import TS from "tsc05p09"



const TsSourceFile = {}

/**
 * TsSourceFile.parse is a helper function that wraps the `TS.createSourceFile` method from the TypeScript compiler API. It takes a string of TypeScript code, a file path or URL, and optional language version and script kind parameters, and it returns a `TS.SourceFile` object representing the parsed TypeScript source code. This function provides a convenient way to parse TypeScript code into a structured format that can be further analyzed or transformed using the TypeScript compiler API. By using this helper function, we can easily create `TS.SourceFile` objects from TypeScript code, allowing us to perform various operations such as type checking, code analysis, or code transformation within our application.
 * 
 * The `TS.createSourceFile` method is a fundamental part of the TypeScript compiler API, and by providing a simple wrapper function, we can abstract away some of the complexity involved in creating `TS.SourceFile` objects, making it easier to work with TypeScript code in our application. This promotes code reuse and helps maintain a clean and organized codebase when dealing with TypeScript source files.
 */
TsSourceFile.parse =
  (/** @type {ArgsWithOptions<[TS.ScriptKind, string], { srcFilePathOrUrl: string, langVer?: TS.ScriptTarget, }>} */ ...[level, srcTxt, { srcFilePathOrUrl, langVer = TS.ScriptTarget.ES2024, } ]) => TS.createSourceFile(srcFilePathOrUrl, srcTxt, { languageVersion: langVer, }, true, level)

/**
 * TsSourceFile.parseModule is a helper function that wraps the `TsSourceFile.parse` method, specifically for parsing TypeScript modules. It takes a string of TypeScript code and an object containing the source file path or URL and optional language version, and it returns a `TS.SourceFile` object representing the parsed TypeScript module. This function simplifies the process of parsing TypeScript modules by providing a convenient interface that abstracts away the details of specifying the script kind and other parameters. By using this helper function, we can easily parse TypeScript modules into structured `TS.SourceFile` objects, enabling us to perform various operations such as type checking, code analysis, or code transformation on TypeScript modules within our application.
 * 
 * The `TsSourceFile.parseModule` function is specifically designed for parsing TypeScript modules, which are a common way to organize and structure TypeScript code. By providing this specialized function, we can streamline our code and improve readability when working with TypeScript modules, allowing us to focus on the logic of our application rather than the details of parsing TypeScript source files.
 */
TsSourceFile.parseModule =
  (/** @type {ArgsWithOptions<[string], { srcFilePathOrUrl: string, langVer?: TS.ScriptTarget, accountedSrcFilePathOrUrl?: string, }>} */ ...[srcTxt, { srcFilePathOrUrl, langVer, accountedSrcFilePathOrUrl = srcFilePathOrUrl } ]) => {
    /**
     * we determine whether {@link accountedSrcFilePathOrUrl} ends with a non-JSX file extension (e.g., `.cjs`, `.js`, `.ts`, `.mts`, but not `.jsx`, `.tsx`). If it does, we set the `noJsx` variable to true, indicating that we should not expect JSX syntax in the source code. This information is then used to determine the appropriate script kind for parsing the TypeScript code, ensuring that we correctly handle JavaScript files without expecting JSX syntax while still allowing for proper parsing of TypeScript modules that may contain JSX syntax when the file extension indicates it is a TypeScript file.
     * 
     * By checking the file extension of {@link accountedSrcFilePathOrUrl}, we can make informed decisions about how to parse the TypeScript code, allowing for more accurate handling of different types of source files and ensuring that we correctly interpret the syntax and structure of the code based on its intended usage. This approach helps to improve the robustness and reliability of our TypeScript parsing logic, enabling us to effectively work with a variety of source files in our application.
     */
    const noJsx = !!accountedSrcFilePathOrUrl.match(/\.(m|c|)[jtc]s$/)
    /**
     * we determine whether {@link accountedSrcFilePathOrUrl} ends with a JavaScript file extension (e.g., `.cjs`, `.js`, but not `.ts`, `.tsx`). If it does, we set the `noTypeAnnots` variable to true, indicating that we should not expect TypeScript type annotations in the source code. This information is then used to determine the appropriate script kind for parsing the TypeScript code, ensuring that we correctly handle JavaScript files without expecting TypeScript syntax while still allowing for proper parsing of TypeScript modules that may contain TypeScript syntax when the file extension indicates it is a TypeScript file.
     * 
     * By checking the file extension of {@link accountedSrcFilePathOrUrl}, we can make informed decisions about how to parse the TypeScript code, allowing for more accurate handling of different types of source files and ensuring that we correctly interpret the syntax and structure of the code based on its intended usage. This approach helps to improve the robustness and reliability of our TypeScript parsing logic, enabling us to effectively work with a variety of source files in our application.
     */
    const noTypeAnnots = !!accountedSrcFilePathOrUrl.match(/\.(m|c|)[j]s(x|)$/)
    /**
     * we determine the appropriate script kind for parsing the TypeScript code based on the file extension of {@link accountedSrcFilePathOrUrl}. If the file extension indicates a JavaScript file (e.g., .js, .jsx), we use `TS.ScriptKind.JS` to parse it as JavaScript. If the file extension indicates a TypeScript file (e.g., .ts, .tsx), we use `TS.ScriptKind.TS` to parse it as TypeScript. If the file extension does not match any known JavaScript or TypeScript extensions, we default to using `TS.ScriptKind.TSX`, which allows for parsing of both JavaScript and TypeScript syntax. This approach ensures that we correctly handle different types of source files and parse them appropriately based on their content and intended usage.
     */
    const dialect = (
      noTypeAnnots ?
      (noJsx ? TS.ScriptKind.JS : TS.ScriptKind.JSX) :
      (noJsx ? TS.ScriptKind.TS : TS.ScriptKind.TSX)
    )
    return (
      TsSourceFile.parse(dialect, srcTxt, { srcFilePathOrUrl, langVer, })
    )
  }

/**
 * TsSourceFile.loadAndParseModule is a helper function that combines the functionality of reading a TypeScript source file from the file system and parsing it into a `TS.SourceFile` object. It takes a file path or URL and an optional language version as arguments, reads the content of the specified file, and then uses the `TsSourceFile.parseModule` method to parse the content as a TypeScript module. This function provides a convenient way to load and parse TypeScript modules from files, allowing us to easily work with TypeScript source files in our application. By using this helper function, we can streamline our code and improve readability when dealing with TypeScript modules stored in files, enabling us to focus on the logic of our application rather than the details of file I/O and parsing.
 * 
 * The `TsSourceFile.loadAndParseModule` function is particularly useful when we want to work with TypeScript modules that are stored in files, as it abstracts away the process of reading the file and parsing its content into a structured format. This promotes code reuse and helps maintain a clean and organized codebase when working with TypeScript source files in our application.
 */
TsSourceFile.loadAndParseModule
  = (/** @type {ArgsWithOptions<[filePathOrUrl: string], { langVer?: TS.ScriptTarget, }>} */ ...[srcPath, { langVer } = { }]) => TsSourceFile.parseModule(readFileSync(srcPath, { encoding: "utf-8", } ), { srcFilePathOrUrl: srcPath, langVer, } )



TsSourceFile.getAllStaticImportsInAll = /** @type {(nds: TS.NodeArray<TS.Node>) => NamedModuleReference[]} */ (s) => (
  s.flatMap(nd => TsSourceFile.getAllStaticImportsIn(nd) )
)

/** @type {(nd: TS.Node) => NamedModuleReference[] } */
TsSourceFile.getAllStaticImportsIn = function getAllStaticImportsIn( s) {

  if (TS.isSourceFile(s)    ) { return TsSourceFile.getAllStaticImportsInAll(s.statements) }
  if (TS.isBlock(s)         ) { return TsSourceFile.getAllStaticImportsInAll(s.statements) }

  if (TS.isImportDeclaration(s) ) { return processImportDeclaration(s) }
  if (TS.isImportEqualsDeclaration(s) ) { return processImportEqualsDeclaration(s) }
  if (TS.isCallExpression(s) && isImportKeyword(s.expression) ) { return processDynamicImport(s) }

  if (TS.isVariableStatement(s) ) {
    // TODO
    return (
      // processDynamicImport(s.declarationList.declarations)
      s.declarationList.declarations
      .flatMap(d => getAllStaticImportsIn(d) )
    )
  }
  if (TS.isVariableDeclaration(s) ) { return s.initializer ? getAllStaticImportsIn(s.initializer) : [] }

  if (TS.isPrefixUnaryExpression(s) || TS.isPostfixUnaryExpression(s) ) { return getAllStaticImportsIn(s.operand) }

  return []
}








/** @returns {NamedModuleReference[] } */
function processImportDeclaration(/** @type {TS.ImportDeclaration} */ nd) { return [{ specifier: nd.moduleSpecifier, }] }

/** @returns {NamedModuleReference[] } */
function processImportEqualsDeclaration(/** @type {TS.ImportEqualsDeclaration} */ nd) { return processTSModuleReference(nd.moduleReference) }

/** @returns {NamedModuleReference[] } */
function processDynamicImport(/** @type {TS.CallExpression} */ nd) {
  return [{ specifier: nd.arguments.at(0) || assert.fail(new TypeError(`malformed DynamicImportExpression: ${nd.getText()}`) ) }]
}

/** @returns {NamedModuleReference[] } */
function processTSModuleReference(/** @type {TS.ModuleReference} */ nd) {
  if (TS.isExternalModuleReference(nd)) { return [{ specifier: nd.expression }] }
  if (TS.isEntityName(nd)) { return [] }
  assert.fail()
}

/** @type {(nd: TS.Expression) => nd is typeof nd & { kind: typeof TS.SyntaxKind.ImportKeyword } } */
function isImportKeyword(nd) { return nd.kind === TS.SyntaxKind.ImportKeyword }

class NamedModuleReference {
  /** @type {TS.Expression} */ /* @ts-ignore */
  specifier;
}








export {
  TsSourceFile ,
}

