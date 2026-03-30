import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { builtinModules } from "module";

type ResolveResult = { url: string; format?: "module" | "commonjs" | "json" | "addon" | undefined; data?: Buffer; text?: string };

/**
 * 
 * @see
 * i wanted this `type Mode = A | B | C` to be `interface Mode extends A | B | C` instead, but
 * `typescript` failed on that.
 */
type ImportCondition = (
  | (string & { ["  ImportCondition"] ?: any })
  | "node"
  | "import"
  | "bun"
)

/**
 * the default conditions used for conditional exports resolution when no custom conditions are provided.
 * This includes "node" and "import", which are the standard conditions for Node.js environments and ESM imports, respectively.
 * By using these default conditions, the resolver will prioritize exports that match the "node" and "import" conditions when resolving package exports, allowing for environment-specific module resolution based on the package.json configuration.
 * 
 * **implementation note:**
 * The `satisfies ImportCondition[]` assertion ensures that the array of default conditions conforms to the expected type of an array of ImportCondition, providing type safety and clarity in the code.
 */
const DEFAULT_CONDITIONS = ["node", "import"] satisfies ImportCondition[];

function isFileSync(p: string) {
  try {
    return fs.statSync(p, { throwIfNoEntry: true }).isFile();
  } catch {
    return false;
  }
}
function isDirectorySync(p: string) {
  try {
    return fs.statSync(p, { throwIfNoEntry: true }).isDirectory();
  } catch {
    return false;
  }
}
function fileExistsSync(p: string) {
  try {
    fs.accessSync(p, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}
function readJsonSync(p: string) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}
/**
 * converts a filesystem path to a file: URL, ensuring that directories have a trailing slash.
 * This is important for correct resolution of package scopes and exports in the resolver, as well as for consistent URL handling.
 * The function resolves the path to an absolute path, converts it to a file URL, and checks if it is a directory to append a trailing slash if necessary.
 * 
 */
function toFileUrl(p: string) {
  const resolved = path.resolve(p);
  const u = pathToFileURL(resolved);
  try {
    if (p.endsWith(path.sep) || isDirectorySync(resolved)) {
      if (!u.pathname.endsWith("/")) u.pathname = u.pathname + "/";
    }
  } catch {}
  return u.href;
}
/**
 * Joins a base URL with a relative path and returns the resulting URL as a string.
 * This is used for resolving package exports and imports targets relative to the package URL.
 * It uses the URL constructor to handle URL resolution according to standard URL resolution rules, ensuring correct handling of relative paths and edge cases.
 * 
 */
function joinUrl(baseUrl: string, rel: string) {
  return new URL(rel, baseUrl).href;
}

/**
 * isValidURL checks if a given string is a valid URL by attempting to construct a URL object.
 * It returns true if the construction succeeds, indicating that the string is a valid URL, and false if it throws an error, indicating that the string is not a valid URL.
 * 
 * This function is used in the resolver to determine if a specifier is an absolute URL that can be resolved directly without further processing.
 * 
 */
function isValidURL(s: string) {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

function pathSplitParts(p: string) {
  return p.split(path.sep).filter(Boolean);
}

function nodeModulesPaths(start: string) {
  // Build node_modules lookup paths by walking up the directory tree from `start`.
  // This avoids constructing platform-specific absolute paths with a leading
  // path.sep which caused issues on Windows.
  let cur = path.resolve(start);
  const dirs: string[] = [];
  while (true) {
    if (path.basename(cur) === "node_modules") {
      // skip if already inside a node_modules folder
      cur = path.dirname(cur);
      continue;
    }
    dirs.push(path.join(cur, "node_modules"));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return dirs;
}

function patternKeyCompare(a: string, b: string) {
  const aStar = a.indexOf("*");
  const bStar = b.indexOf("*");
  if (aStar > bStar) return -1;
  if (bStar > aStar) return 1;
  if (a.length > b.length) return -1;
  if (b.length > a.length) return 1;
  return 0;
}

function findPackageScope(startPathFs: string): string | null {
  let cur = path.resolve(startPathFs);
  while (true) {
    const pjson = path.join(cur, "package.json");
    if (fileExistsSync(pjson)) return toFileUrl(cur + path.sep);
    const parent = path.dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

function readPackageJSON(packageUrl: string): any | null {
  try {
    const pkgPath = fileURLToPath(new URL("./package.json", packageUrl));
    if (!fs.existsSync(pkgPath)) return null;
    return readJsonSync(pkgPath);
  } catch {
    return null;
  }
}

function throwInvalidSpecifier(msg = "Invalid Module Specifier"): never {
  throw new Error(msg);
}
function throwModuleNotFound(msg = "Module Not Found"): never {
  throw new Error(msg);
}
function throwPackagePathNotExported(msg = "Package Path Not Exported"): never {
  throw new Error(msg);
}
function throwPackageImportNotDefined(msg = "Package Import Not Defined"): never {
  throw new Error(msg);
}
function throwInvalidPackageTarget(msg = "Invalid Package Target"): never {
  throw new Error(msg);
}

/**
 * NodeResolver implements module specifier resolution according to the Node.js ESM specification, including support for package exports, imports, extensionless resolution, and data URLs. It provides a `resolve` method that takes a module specifier and an optional parent URL and returns the resolved URL along with format information.
 * The resolver handles various types of specifiers, including absolute URLs, relative paths, package imports (starting with #), and package names. It also implements the Node.js package resolution algorithm, including node_modules lookup and package scope detection.
 * The resolver also includes logic for determining the module format based on file extensions and package.json "type" field, as well as support for data URLs with content-type based format detection and optional base64 decoding.
 * The implementation includes error handling for various invalid cases, such as invalid specifiers, module not found, package paths not exported, and invalid package targets. It also provides a helper method `loadAsFileOrDirectory` for implementing extensionless resolution and directory index resolution.
 * 
 * The resolver is designed to be used in a Node.js environment and relies on the built-in `fs`, `path`, and `url` modules for file system operations and URL handling. It also uses the `module` module to access the list of built-in modules for resolving node: specifiers.
 * 
 */
class NodeResolver {

  resolve(specifier: string, parentUrl: string | undefined, conditions: ImportCondition[] = DEFAULT_CONDITIONS): ResolveResult {
    let resolved: string | undefined;

    if (isValidURL(specifier)) {
      resolved = new URL(specifier).href;
    } else if (specifier.startsWith("/") || specifier.startsWith("./") || specifier.startsWith("../")) {
      if (!parentUrl) throwInvalidSpecifier("parent URL required for relative resolution");
      resolved = new URL(specifier, parentUrl).href;
    } else if (specifier.startsWith("#")) {
      if (!parentUrl) throwInvalidSpecifier("parent URL required for package imports");
      resolved = this.packageImportsResolve(specifier, parentUrl, conditions);
      if (!resolved) throwPackageImportNotDefined();
    } else {
      if (!parentUrl) throwInvalidSpecifier("parent URL required for package resolution");
      resolved = this.packageResolve(specifier, parentUrl, conditions);
    }

    let format: ResolveResult["format"] = undefined;
    // handle data: URL content-type based format detection and optional base64 decoding
    if (resolved && resolved.startsWith("data:")) {
      try {
        const comma = resolved.indexOf(",");
        const header = comma === -1 ? resolved.slice(5) : resolved.slice(5, comma); // after 'data:'
        const body = comma === -1 ? "" : resolved.slice(comma + 1);
        const parts = header.split(";");
        const mime = parts[0] || "text/plain";
        const isBase64 = parts.includes("base64");
        const mimeLower = mime.toLowerCase();
        if (mimeLower === "application/json" || mimeLower === "text/json" || mimeLower.endsWith("+json")) {
          format = "json";
        } else if (mimeLower.includes("javascript") || mimeLower.includes("ecmascript")) {
          // treat JavaScript data URLs as modules by default
          format = "module";
        } else {
          format = undefined;
        }
        let dataBuf: Buffer;
        if (isBase64) {
          // decode base64 payload
          dataBuf = Buffer.from(body, "base64");
        } else {
          // percent-decoded text data
          try {
            dataBuf = Buffer.from(decodeURIComponent(body), "utf8");
          } catch {
            // fallback: raw bytes
            dataBuf = Buffer.from(body, "utf8");
          }
        }
        // derive text using charset if declared, default to utf-8
        let charset = "utf8";
        for (const p of parts) {
          const low = p.toLowerCase().trim();
          if (low.startsWith("charset=")) {
            const val = low.slice(8).replace(/"/g, "").trim();
            if (val === "utf-8" || val === "utf8") charset = "utf8";
          }
        }
        let text: string | undefined;
        try {
          text = dataBuf.toString(charset as BufferEncoding);
        } catch {
          text = dataBuf.toString("utf8");
        }
        return { url: resolved, format, data: dataBuf, text };
      } catch {
        return { url: resolved, format: undefined, text: undefined };
      }
    }

    if (resolved && resolved.startsWith("file:")) {
      let fsPath = fileURLToPath(resolved);
      if (isDirectorySync(fsPath)) throw new Error("Unsupported Directory Import");
      if (!fileExistsSync(fsPath)) {
        // Try extensionless resolution (e.g., ./file -> ./file.js, ./file.json, index.js)
        try {
          const alt = this.loadAsFileOrDirectory(fsPath, conditions);
          if (alt) {
            fsPath = fileURLToPath(alt);
            resolved = alt;
          } else {
            throwModuleNotFound();
          }
        } catch {
          throwModuleNotFound();
        }
      }
      const ext = path.extname(fsPath).toLowerCase();
      if (ext === ".json") format = "json";
      else if (ext === ".node") format = "addon";
      else if (ext === ".mjs") format = "module";
      else if (ext === ".cjs") format = "commonjs";
      else {
        const pScopeUrl = findPackageScope(path.dirname(fsPath));
        if (!pScopeUrl) format = "commonjs";
        else {
          const pjson = readPackageJSON(pScopeUrl);
          if (pjson && pjson.type === "module") format = "module";
          else format = "commonjs";
        }
      }
      try {
        const real = fs.realpathSync(fsPath);
        resolved = pathToFileURL(real).href;
      } catch {}
    }

    return { url: resolved!, format };
  }

  private packageResolve(packageSpecifier: string, parentURL: string, conditions: ImportCondition[]): string {
    if (packageSpecifier.length === 0) throwInvalidSpecifier();
    // support explicit node: prefix and resolve builtins (e.g. util -> node:util)
    if (packageSpecifier.startsWith("node:")) return packageSpecifier;
    if (builtinModules.includes(packageSpecifier)) return `node:${packageSpecifier}`;
    let packageName = "";
    if (!packageSpecifier.startsWith("@")) {
      const idx = packageSpecifier.indexOf("/");
      packageName = idx === -1 ? packageSpecifier : packageSpecifier.slice(0, idx);
    } else {
      const firstSlash = packageSpecifier.indexOf("/", 1);
      if (firstSlash === -1) throwInvalidSpecifier();
      const secondSlash = packageSpecifier.indexOf("/", firstSlash + 1);
      packageName = secondSlash === -1 ? packageSpecifier : packageSpecifier.slice(0, secondSlash);
    }
    if (packageName.startsWith(".") || packageName.includes("\\") || packageName.includes("%")) throwInvalidSpecifier();
    const packageSubpath = "." + packageSpecifier.slice(packageName.length);
    const selfUrl = this.packageSelfResolve(packageName, packageSubpath, parentURL, conditions);
    if (selfUrl) return selfUrl;
    let parentFs = fileURLToPath(parentURL);
    parentFs = isDirectorySync(parentFs) ? parentFs : path.dirname(parentFs);
    const dirs = nodeModulesPaths(parentFs);
    for (const dir of dirs) {
      const pkgDir = path.join(dir, packageName);
      if (!isDirectorySync(pkgDir)) continue;
      const pkgUrl = toFileUrl(pkgDir + path.sep);
      const pjson = readJsonSync(path.join(pkgDir, "package.json"));
      if (pjson && pjson.exports != null) {
        const res = this.packageExportsResolve(pkgUrl, packageSubpath, pjson.exports, conditions);
        if (res) return res;
      } else {
        if (packageSubpath === ".") {
          if (typeof pjson?.main === "string") {
            return joinUrl(pkgUrl, pjson.main);
          }
        } else {
            // Attempt extensionless resolution (file.js, file.json, index.js, etc.)
            const candidateFs = path.join(pkgDir, packageSubpath.slice(2));
            const resolved = this.loadAsFileOrDirectory(candidateFs, conditions);
            if (resolved) return resolved;
            continue;
          }
      }
    }
    throwModuleNotFound();
  }

  private packageSelfResolve(packageName: string, packageSubpath: string, parentURL: string, conditions: ImportCondition[]): string | undefined {
    const packageScope = findPackageScope(fileURLToPath(parentURL));
    if (!packageScope) return undefined;
    const pjson = readPackageJSON(packageScope);
    // temporary debug: log packageScope and package.json summary to diagnose failures
    if (!pjson) return undefined;
    // If exports exists, follow the exports-based resolution
    if (pjson.exports != null) {
      if (pjson.name === packageName) {
        return this.packageExportsResolve(packageScope, packageSubpath, pjson.exports, conditions);
      }
      return undefined;
    }
    // No exports: allow package self resolution for packageSubpath and main fallback
    if (pjson.name === packageName) {
      if (packageSubpath === ".") {
        if (typeof pjson.main === "string") return joinUrl(packageScope, pjson.main);
        // fallback to index resolution
        return joinUrl(packageScope, "index.js");
      }
      // resolve subpath inside package — attempt extensionless resolution
      try {
        const pkgFs = fileURLToPath(packageScope);
        const candidateFs = path.join(pkgFs, packageSubpath.slice(2));
        const resolved = this.loadAsFileOrDirectory(candidateFs, conditions);
        if (resolved) return resolved;
      } catch {}
      return undefined;
    }
    return undefined;
  }

  private packageExportsResolve(packageUrl: string, subpath: string, exportsField: any, conditions: ImportCondition[]): string {
    if (typeof exportsField === "object" && exportsField !== null) {
      const keys = Object.keys(exportsField);
      const hasDot = keys.some(k => k.startsWith("."));
      const hasNonDot = keys.some(k => !k.startsWith("."));
      if (hasDot && hasNonDot) throw new Error("Invalid Package Configuration");
    }

    if (subpath === ".") {
      let mainExport: any = undefined;
      if (typeof exportsField === "string" || Array.isArray(exportsField) || (typeof exportsField === "object" && !Object.keys(exportsField).some(k => k.startsWith(".")))) {
        mainExport = exportsField;
      } else if (typeof exportsField === "object" && exportsField !== null && Object.prototype.hasOwnProperty.call(exportsField, ".")) {
        mainExport = exportsField["."];
      }
      if (mainExport !== undefined) {
        const resolved = this.packageTargetResolve(packageUrl, mainExport, null, false, conditions);
        if (resolved != null) return resolved;
      }
    } else if (typeof exportsField === "object" && Object.keys(exportsField).every(k => k.startsWith("."))) {
      if (!subpath.startsWith("./")) throwInvalidSpecifier();
      const res = this.packageImportsExportsResolve(subpath, exportsField, packageUrl, false, conditions);
      if (res != null) return res;
    }
    throwPackagePathNotExported();
  }

  private packageImportsResolve(specifier: string, parentURL: string, conditions: ImportCondition[]): string {
    if (!specifier.startsWith("#")) throwInvalidSpecifier();
    const packageUrl = findPackageScope(fileURLToPath(parentURL));
    if (!packageUrl) throwPackageImportNotDefined();
    const pjson = readPackageJSON(packageUrl);
    if (pjson?.imports && typeof pjson.imports === "object") {
      const resolved = this.packageImportsExportsResolve(specifier, pjson.imports, packageUrl, true, conditions);
      if (resolved != null) return resolved;
    }
    throwPackageImportNotDefined();
  }

  private packageImportsExportsResolve(matchKey: string, matchObj: any, packageUrl: string, isImports: boolean, conditions: ImportCondition[]): string | null {
    if (matchKey.endsWith("/")) throwInvalidSpecifier();
    if (Object.prototype.hasOwnProperty.call(matchObj, matchKey) && !matchKey.includes("*")) {
      const target = matchObj[matchKey];
      return this.packageTargetResolve(packageUrl, target, null, isImports, conditions) || null;
    }
    const expansionKeys = Object.keys(matchObj).filter(k => (k.match(/\*/g) || []).length === 1).sort(patternKeyCompare);
    for (const expansionKey of expansionKeys) {
      const starIndex = expansionKey.indexOf("*");
      const patternBase = expansionKey.slice(0, starIndex);
      if (!matchKey.startsWith(patternBase) || matchKey === patternBase) {
        continue;
      }
      const patternTrailer = expansionKey.slice(starIndex + 1);
      if (patternTrailer.length === 0 || (matchKey.endsWith(patternTrailer) && matchKey.length >= expansionKey.length)) {
        const target = matchObj[expansionKey];
        const patternMatch = matchKey.slice(patternBase.length, matchKey.length - patternTrailer.length);
        const resolved = this.packageTargetResolve(packageUrl, target, patternMatch, isImports, conditions);
        if (resolved != null) return resolved;
      }
    }
    return null;
  }

  private packageTargetResolve(packageUrl: string, target: any, patternMatch: string | null, isImports: boolean, conditions: ImportCondition[]): string | undefined | null {
    if (typeof target === "string") {
      if (!target.startsWith("./")) {
        if (!isImports || target.startsWith("../") || target.startsWith("/") || isValidURL(target)) {
          throwInvalidPackageTarget();
        }
        if (patternMatch !== null && patternMatch !== null) {
          const replaced = target.replace(/\*/g, patternMatch);
          return this.packageResolve(replaced, packageUrl, conditions);
        }
        return this.packageResolve(target, packageUrl, conditions);
      }
      const afterDot = target.slice(2);
      const segs = afterDot.split(/\/|\\/);
      for (const s of segs) {
        if (s === "" || s === "." || s === ".." || s.toLowerCase() === "node_modules") throwInvalidPackageTarget();
      }
      const resolvedTarget = new URL(target, packageUrl).href;
      if (!resolvedTarget.startsWith(packageUrl)) throwInvalidPackageTarget();
      if (patternMatch === null) {
        // Only accept the target if the file actually exists; otherwise indicate
        // that this candidate does not resolve so callers (e.g. arrays) can try
        // the next alternative.
        try {
          const fsPath = fileURLToPath(resolvedTarget);
          if (!fileExistsSync(fsPath)) return undefined;
        } catch {
          return undefined;
        }
        return resolvedTarget;
      }
      const badSegs = patternMatch.split(/\/|\\/).filter(Boolean);
      if (badSegs.some(s => s === "" || s === "." || s === ".." || s.toLowerCase() === "node_modules")) throwInvalidSpecifier();
      const replaced = resolvedTarget.replace(/\*/g, patternMatch);
      try {
        const fsPath = fileURLToPath(replaced);
        if (!fileExistsSync(fsPath)) return undefined;
      } catch {
        return undefined;
      }
      return replaced;
    } else if (target && typeof target === "object" && !Array.isArray(target)) {
      const entries = Object.entries(target);
      for (const [p, val] of entries) {
        if (p === "default" || conditions.includes(p)) {
          const resolved = this.packageTargetResolve(packageUrl, val, patternMatch, isImports, conditions);
          if (resolved === undefined) continue;
          return resolved;
        }
      }
      return undefined;
    } else if (Array.isArray(target)) {
      if (target.length === 0) return null;
      for (const v of target) {
        try {
          const resolved = this.packageTargetResolve(packageUrl, v, patternMatch, isImports, conditions);
          if (resolved !== undefined) return resolved;
        } catch (e) {
          continue;
        }
      }
      return null;
    } else {
      throwInvalidPackageTarget();
    }
  }

  /**
   * Implements extensionless resolution and directory index resolution for a given filesystem path. It checks if the path exists as a file, then tries appending .js, .json, and .node extensions. If the path is a directory, it looks for a package.json with a main field or falls back to index.js/json/node. Returns the resolved file URL if found, or null if no resolution is possible.
   * This method is used to implement the Node.js resolution algorithm for cases where a specifier does not include an extension or points to a directory, allowing for flexible module resolution based on the presence of files and package.json configuration.
   * 
   */
  public loadAsFileOrDirectory(specifierFsPath: string, conditions: ImportCondition[]) : string | null {
    if (isFileSync(specifierFsPath)) return toFileUrl(specifierFsPath);
    if (isFileSync(specifierFsPath + ".js")) return toFileUrl(specifierFsPath + ".js");
    if (doesConditionsWantJsxFiles(conditions) ) {
      if (isFileSync(specifierFsPath + ".ts" )) return toFileUrl(specifierFsPath + ".ts" );
      if (isFileSync(specifierFsPath + ".tsx")) return toFileUrl(specifierFsPath + ".tsx");
      if (isFileSync(specifierFsPath + ".jsx")) return toFileUrl(specifierFsPath + ".jsx");
    }
    if (isFileSync(specifierFsPath + ".json")) return toFileUrl(specifierFsPath + ".json");
    if (isFileSync(specifierFsPath + ".node")) return toFileUrl(specifierFsPath + ".node");
    if (isDirectorySync(specifierFsPath)) {
      const pkgJson = path.join(specifierFsPath, "package.json");
      if (isFileSync(pkgJson)) {
        const pjson = readJsonSync(pkgJson);
        if (pjson?.main && typeof pjson.main === "string") {
          const mainCandidate = path.join(specifierFsPath, pjson.main);
          const resolved = this.loadAsFileOrDirectory(mainCandidate, conditions);
          if (resolved) return resolved;
        }
      }
      if (isFileSync(path.join(specifierFsPath, "index.js"))) return toFileUrl(path.join(specifierFsPath, "index.js"));
      if (isFileSync(path.join(specifierFsPath, "index.json"))) return toFileUrl(path.join(specifierFsPath, "index.json"));
      if (isFileSync(path.join(specifierFsPath, "index.node"))) return toFileUrl(path.join(specifierFsPath, "index.node"));
    }
    return null;
  }
}

/**
 * doesConditionsWantJsxFiles checks if the provided array of import conditions includes the "bun" condition, which indicates that the resolver should consider .jsx and .tsx files during extensionless resolution. This allows for environment-specific resolution behavior based on the presence of certain conditions, enabling support for JSX files in environments that declare the "bun" condition.
 * The function simply checks if the "bun" string is included in the conditions array and returns a boolean result, which is then used in the loadAsFileOrDirectory method to determine whether to attempt resolution of .jsx and .tsx files.
 */
function doesConditionsWantJsxFiles(conditions: ImportCondition[]) {
  return conditions.includes("bun");
} // conditions.includes("bun")

export default NodeResolver;
