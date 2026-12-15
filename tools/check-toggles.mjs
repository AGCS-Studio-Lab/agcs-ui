#!/usr/bin/env node
// Copia este archivo en cada app. Sin dependencias; rutas relativas al cwd.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, posix, resolve, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { Script } from "node:vm";

const defaults = ["**/node_modules/**", "**/agcs-ui/**", "**/*.{test,spec}.{js,jsx,ts,tsx,mjs,cjs,html}",
  "**/{test,tests,__tests__,spec,specs,__mocks__}/**"];
const extensions = /\.(?:js|jsx|ts|tsx|mjs|cjs|html)$/;
const ruleIds = ["aria-expanded", "details-element", "native-select", "radix-toggle-import",
  "shadcn-toggle-import", "cmdk-import", "lucide-chevron", "agcs-exception"];
// Componentes de agcs-ui que existen para cubrir el catálogo de shadcn pero
// van contra las reglas (popups y modales para contenido, select nativo).
// Usarlos pide una entrada en allow con su motivo (decisión de Max, 15.12.2026).
const agcsExceptions = /(?:^|[/@])agcs-ui\/ui\/(?:dialog|sheet|drawer|popover|hover-card|context-menu|menubar|navigation-menu|command|toast|native-select)(?:\.[cm]?[jt]sx?)?$/;
const ruleHints = {
  "agcs-exception": "componente de excepción de agcs-ui; úsalo solo con una entrada en allow y su motivo",
};
const defaultHint = "usa Select, Disclosure o Menu de agcs-ui";
const radixControls = /^@radix-ui\/react-(?:select|popover|dropdown-menu|accordion|collapsible|navigation-menu|menubar|context-menu|hover-card|toggle|toggle-group)(?:\/|$)/;
const legacyControls = /(?:^|\/)components\/ui\/(?:select|popover|dropdown-menu|accordion|collapsible|command|combobox|toggle|toggle-group)(?:\.[cm]?[jt]sx?)?$/;
const chevronExport = /Chevron/;
const rawTextElements = new Set(["style", "title", "textarea", "iframe", "xmp", "noembed", "noframes"]);
// https://mimesniff.spec.whatwg.org/#javascript-mime-type
const javascriptMimeEssences = new Set([
  "application/ecmascript", "application/javascript", "application/x-ecmascript", "application/x-javascript",
  "text/ecmascript", "text/javascript", "text/javascript1.0", "text/javascript1.1", "text/javascript1.2",
  "text/javascript1.3", "text/javascript1.4", "text/javascript1.5", "text/jscript", "text/livescript",
  "text/x-ecmascript", "text/x-javascript",
]);
const scriptAttributeEntities = { Tab: "\t", NewLine: "\n", sol: "/", period: "." };
const jsxOpening = /^<(?:[$_\p{ID_Start}]|>)/u;
const jsxTagName = /^[$\u200c\u200d\p{ID_Continue}.:-]+/u;
const typeTrivia = String.raw`(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*(?:\r?\n|$))*`;
const leadingTypeTrivia = new RegExp(`^${typeTrivia}`);
const typeIdentifierPart = String.raw`[$\u200c\u200d\p{ID_Continue}]`;
const typeIdentifier = String.raw`[$_\p{ID_Start}]${typeIdentifierPart}*`;
const unicodeEscape = String.raw`\\u(?:[0-9a-fA-F]{4}|\{[0-9a-fA-F]+\})`;
const sourceIdentifier = String.raw`(?:[$_\p{ID_Start}]|${unicodeEscape})(?:${typeIdentifierPart}|${unicodeEscape})*`;
const identifierToken = new RegExp(`^${sourceIdentifier}`, "u");
const identifierEscapes = new RegExp(unicodeEscape, "g");
const typeParameterPrefix = new RegExp(String.raw`^<${typeTrivia}(?:const(?!${typeIdentifierPart})${typeTrivia}(?!extends(?!${typeIdentifierPart})))?${typeIdentifier}${typeTrivia}(?:,|=|extends(?!${typeIdentifierPart})${typeTrivia}(?:[^\s=>/:-]|-${typeTrivia}(?:\d|\.\d)))`, "u");
const typeAliasPrefix = new RegExp(String.raw`^${typeTrivia}${typeIdentifier}${typeTrivia}[<=]`, "u");
const interfacePrefix = new RegExp(String.raw`^${typeTrivia}${typeIdentifier}${typeTrivia}(?:[<{]|extends(?!${typeIdentifierPart}))`, "u");
const variableTypePrefix = new RegExp(String.raw`^${typeTrivia}${sourceIdentifier}${typeTrivia}(?:!${typeTrivia})?:`, "u");
const returnTypePrefix = new RegExp(`^${typeTrivia}:`);
const functionPrefix = new RegExp(`^${typeTrivia}(?:[(*<]|${typeIdentifier}|${unicodeEscape})`, "u");
const classPrefix = new RegExp(String.raw`^${typeTrivia}(?:\{|${typeIdentifier})`, "u");
const bindingIdentifier = new RegExp(`^${typeIdentifier}`, "u");
const staticImportPrefix = new RegExp(`^${typeTrivia}(?:["'{*]|${typeIdentifier})`, "u");
const importMetaPrefix = new RegExp(String.raw`^${typeTrivia}\.${typeTrivia}meta(?!${typeIdentifierPart})`, "u");
const exportPrefix = new RegExp(`^${typeTrivia}(?:[{*]|(?:default|const|let|var|function|class|async)(?!${typeIdentifierPart}))`, "u");
const binaryWord = /^(?:in|instanceof)$/;
const comparisonTagPrefix = new RegExp("^<" + typeIdentifier + "(?:\\." + typeIdentifier + ")*" + typeTrivia + ">", "u");
const parameterListPrefix = new RegExp("^" + typeTrivia + "\\(");
const infixWord = /^(?:in|instanceof|as|satisfies)$/;
const prefixWord = /^(?:return|yield|case|throw|void|typeof|delete)$/;
const decimalDigits = String.raw`\d(?:_?\d)*`;
const numericMethodName = new RegExp(String.raw`^(?:(?:0[xX][\da-fA-F](?:_?[\da-fA-F])*|0[oO][0-7](?:_?[0-7])*|0[bB][01](?:_?[01])*)n?|(?:0|[1-9](?:_?\d)*)n|(?:${decimalDigits}(?:\.(?:${decimalDigits})?)?|\.${decimalDigits})(?:[eE][+-]?${decimalDigits})?)(?![\w$.])`);
const lineBreak = /[\r\n\u2028\u2029]/;
const typeOperandExpected = /^(?:[=([<,:?&|!]|=>|const|let|var|type|as|satisfies|extends|infer|keyof|readonly|typeof|unique|asserts|is|new)$/;
const typeWithoutArguments = /^(?:any|bigint|boolean|false|never|null|number|object|string|symbol|true|undefined|unknown|void|const|this)$/;
const typeArgumentToken = /\s+|\/\*[\s\S]*?\*\/|\/\/[^\r\n\u2028\u2029]*|"(?:[^"\\\r\n]|\\[\s\S])*"|'(?:[^'\\\r\n]|\\[\s\S])*'|`(?:[^`\\]|\\[\s\S])*`|=>|[&|](?![&|])|[$\u200c\u200d\p{ID_Continue}]+|[<>(){}\[\].,:;=?-]/uy;

function startsExpression(token) {
  return !token || prefixWord.test(token)
    || /^(?:control\)|block}|else|do|export-default|await-prefix|new-prefix|loop-operand|less-than|=>)$/.test(token)
    || /^[=([{,:;!?&|>+*/%~^-]$/.test(token);
}

function canFollowTypeArguments(token, text, newline) {
  if (newline && /^(?:\+\+|--)/.test(text)) return true;
  if (/^[<>+-]$/.test(token)) return false;
  return newline || token === "(" || text[0] === "`" || text.startsWith("!=") || infixWord.test(token)
    || !bindingIdentifier.test(token) && !/^(?:[\[!{\d"']|\+\+|--)/.test(text);
}

// Fuera de una firma o anotación, < puede ser una comparación. El sondeo se
// limita al grupo léxico y tiene un presupuesto fijo para entradas ambiguas.
function typeArgumentListEnd(source, start) {
  const text = source.slice(start + 1, start + 4097);
  const delimiters = [">"];
  typeArgumentToken.lastIndex = 0;
  for (let match; (match = typeArgumentToken.exec(text));) {
    const [token] = match;
    if (token === ";" && delimiters.at(-1) !== "}") return -1;
    const open = "<({[".indexOf(token);
    if (open !== -1) delimiters.push(">)}]"[open]);
    else if (token === delimiters.at(-1)) {
      delimiters.pop();
      if (!delimiters.length) return start + 1 + typeArgumentToken.lastIndex;
    } else if (">)}]".includes(token)) return -1;
  }
  return -1;
}

function acceptsScript(source, replacements) {
  let end = 0;
  let text = "";
  for (const part of replacements.sort((left, right) => left.start - right.start)) {
    if (part.start < end) continue; // El JSX exterior ya reemplaza sus expresiones.
    text += source.slice(end, part.start) + (part.replacement ?? "(0)");
    end = part.end;
  }
  try {
    new Script(text + source.slice(end));
    return true;
  } catch (error) {
    if (error instanceof SyntaxError) return false;
    throw error;
  }
}

// Los defaults de la destructuración también pueden contener argumentos de
// tipo. Trabajamos sobre el texto enmascarado que ya produjo el lexer.
function defaultTypeEnd(text, start) {
  let groups = 0;
  let angles = 1;
  for (let at = start + 1; at < text.length; at++) {
    const ch = text[at];
    if ("([{".includes(ch)) groups++;
    else if (")]}".includes(ch)) groups--;
    else if (!groups && ch === "<") angles++;
    else if (!groups && ch === ">" && text[at - 1] !== "=") {
      if (--angles) continue;
      const after = text.slice(at + 1);
      const suffix = after.trimStart();
      const token = bindingIdentifier.exec(suffix)?.[0] ?? suffix[0] ?? "";
      return canFollowTypeArguments(token, suffix, lineBreak.test(after.slice(0, after.length - suffix.length))) ? at : -1;
    } else if (!groups && angles === 1 && ch === "=" && text[at + 1] !== ">") return -1;
  }
  return -1;
}

function bindingNames(text, typescript) {
  const binding = text.trimStart().replace(/^\.\.\.\s*/, "");
  if (binding[0] !== "{" && binding[0] !== "[") {
    const name = identifierToken.exec(binding)?.[0];
    if (!name) return [];
    return [name.replace(identifierEscapes, (escape) => {
      const hex = escape[2] === "{" ? escape.slice(3, -1) : escape.slice(2);
      const codePoint = Number.parseInt(hex, 16);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : escape;
    })];
  }
  let depth = 1;
  let close = 1;
  while (close < binding.length && depth) {
    const ch = binding[close++];
    if ("{[(".includes(ch)) depth++;
    else if ("}])".includes(ch)) depth--;
  }
  return parameterNames(binding.slice(1, close - 1), binding[0] === "{", typescript);
}

/** Extrae nombres ligados sin tratar claves de objetos o tipos como variables. */
function parameterNames(text, object = false, typescript = false) {
  const names = [];
  let start = 0;
  let nesting = 0;
  let property = -1;
  let defaultValue = false;
  let typeAnnotation = false;
  let typeArguments = 0;
  const collect = (end) => names.push(...bindingNames(text.slice(property === -1 ? start : property + 1, end), typescript));
  for (let at = 0; at < text.length; at++) {
    const ch = text[at];
    if ("{[(".includes(ch)) nesting++;
    else if ("}])".includes(ch)) nesting--;
    else if (!nesting) {
      if (ch === "=" && text[at + 1] !== ">" && !typeArguments) defaultValue = true;
      else if (ch === ":" && !defaultValue && property === -1) {
        if (object) property = at;
        else typeAnnotation = true;
      } else if (ch === "<" && typeAnnotation && !defaultValue) typeArguments++;
      else if (ch === "<" && defaultValue && typescript) at = Math.max(at, defaultTypeEnd(text, at));
      else if (ch === ">" && typeArguments && text[at - 1] !== "=") typeArguments--;
      else if (ch === "," && !typeArguments) {
        collect(at);
        start = at + 1;
        property = -1;
        defaultValue = false;
        typeAnnotation = false;
      }
    }
  }
  collect(text.length);
  return names;
}

function declarationNames(code, { kind, parts, loopHead, iterationBindingEnd }, typescript) {
  const names = [];
  const allowsBareBinding = kind !== "const" || iterationBindingEnd !== undefined;
  const angles = new Map();
  const open = [];
  if (typescript) {
    // Los grupos (), [] y {} ya vienen del lexer como una sola apertura.
    for (const [index, { token }] of parts.entries()) {
      if (token === "<") open.push({ index, assigned: false });
      else if (token === "=" && open.length) open.at(-1).assigned = true;
      else if (token === ">" && open.length) {
        const argument = open.pop();
        const functionType = parts[index + 1]?.token === "(" && parts[index + 2]?.token === "=>";
        if (!argument.assigned || functionType) angles.set(argument.index, index);
        else open.length = 0;
      }
    }
  }
  let head = 0;
  let annotation = false;
  let initialized = false;
  let completedType = false;
  const collect = (index, end) => {
    const binding = parts[head]?.token;
    const simple = binding && bindingIdentifier.exec(binding)?.[0] === binding;
    const definite = typescript && simple && parts[head + 1]?.token === "!";
    if ((simple || binding === "{" || binding === "[") && index === head + (definite ? 2 : 1)) {
      names.push(...bindingNames(code.slice(parts[head].start, end), typescript));
    }
  };
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    const { token, start, previous, newline } = part;
    const bare = allowsBareBinding && !annotation && !initialized;
    const statementStart = bindingIdentifier.test(code.slice(start, part.end)) && !binaryWord.test(token)
      || /^["'\d]/.test(code[start]) || /^(?:\+\+|--|~)$/.test(token)
      || bare && (token === "(" || token === "[");
    const unfinished = startsExpression(previous) || previous === "<" || /^(?:function|class)$/.test(previous)
      || (typescript ? infixWord : binaryWord).test(previous);
    if (!loopHead && newline && statementStart && index > head && (completedType || annotation && previous === "void" || !unfinished)) {
      if (bare) collect(index, start);
      return names;
    }
    // Un cierre de genéricos puede terminar un valor antes de ASI.
    completedType = false;
    if (token === "<" && (annotation || initialized) && angles.has(index)) {
      const end = angles.get(index);
      const after = parts[end + 1];
      // TS prefiere una comparación si después de > viene otro operando
      // en la misma línea. Una llamada sí confirma los argumentos de tipo.
      if (annotation || !after || canFollowTypeArguments(after.token, code.slice(after.start, after.start + 2), after.newline)) {
        index = end;
        completedType = true;
        continue;
      }
    }
    if (token === ",") {
      if (allowsBareBinding && !annotation && !initialized) collect(index, start);
      head = index + 1;
      annotation = false;
      initialized = false;
    } else if (token === ":" && typescript && !annotation && !initialized) {
      collect(index, start);
      annotation = true;
    } else if (token === "=" && !initialized) {
      if (!annotation) collect(index, start);
      initialized = true;
    }
  }
  if (allowsBareBinding && !annotation && !initialized) collect(parts.length, iterationBindingEnd ?? parts.at(-1)?.end);
  return names;
}

// Solo se necesitan límites de sentencias: el lexer ya agrupó los operandos.
function closeLoopScopes(parts, loops, end) {
  const statementEnds = new Map();
  const afterGroup = (at, open) => parts[at]?.token === open ? parts[at].after ?? at : at;
  const endStatement = (at) => {
    if (statementEnds.has(at)) return statementEnds.get(at);
    const end = readStatement(at);
    statementEnds.set(at, end);
    return end;
  };
  const readStatement = (at) => {
    const first = parts[at]?.token;
    if (!first) return at;
    if (first === "{") return afterGroup(at, "{");
    if (first === ";") return at + 1;
    if (parts[at].identifier && parts[at + 1]?.token === ":") return endStatement(at + 2);
    if (/^(?:if|while|for|with|switch)$/.test(first)) {
      const head = first === "for" && parts[at + 1]?.token === "for-await" ? at + 2 : at + 1;
      const headEnd = afterGroup(head, "(");
      const bodyEnd = endStatement(headEnd);
      return first === "if" && parts[bodyEnd]?.token === "else" ? endStatement(bodyEnd + 1) : bodyEnd;
    }
    if (first === "do") {
      const bodyEnd = endStatement(at + 1);
      const testEnd = parts[bodyEnd]?.token === "while" ? afterGroup(bodyEnd + 1, "(") : bodyEnd;
      return parts[testEnd]?.token === ";" ? testEnd + 1 : testEnd;
    }
    if (first === "try") {
      let end = afterGroup(at + 1, "{");
      if (parts[end]?.token === "catch") end = afterGroup(afterGroup(end + 1, "("), "{");
      if (parts[end]?.token === "finally") end = afterGroup(end + 1, "{");
      return end;
    }
    if (/^(?:break|continue|debugger)$/.test(first)) {
      const label = parts[at + 1];
      const hasLabel = first !== "debugger" && label?.identifier && !label.newline;
      const end = at + (hasLabel ? 2 : 1);
      return parts[end]?.token === ";" ? end + 1 : end;
    }
    let previous;
    let next = at + 1;
    for (let cursor = at; cursor < parts.length; cursor = next) {
      const part = parts[cursor];
      if (part.token === ";") return cursor + 1;
      if (/^(?:}|\]|\)|block}|control\)|case|default|else)$/.test(part.token)) return cursor;
      if (cursor > at && (part.asi || part.newline && (previous === "yield"
        || first === "return" && cursor === at + 1))) return cursor;
      previous = part.token;
      next = part.after ?? cursor + 1;
    }
    return next;
  };
  for (const loop of loops) loop.end = parts[endStatement(loop.body)]?.start ?? end;
}

/** Glob pequeño: *, **, ?, y alternativas {a,b}; siempre con /. */
function glob(pattern) {
  let source = "";
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === "*" && pattern[i + 1] === "*") {
      i++;
      if (pattern[i + 1] === "/") { i++; source += "(?:.*/)?"; }
      else source += ".*";
    } else if (ch === "*") source += "[^/]*";
    else if (ch === "?") source += "[^/]";
    else if (ch === "{") source += "(?:";
    else if (ch === "}") source += ")";
    else if (ch === ",") source += "|";
    else source += ch.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${source}$`);
}

function decodeScriptAttribute(value) {
  // Solo las referencias que pueden contribuir a un tipo JavaScript o su espaciado.
  return value.replace(/&(?:#([xX][\da-fA-F]+|\d+);?|(Tab|NewLine|sol|period);)/g, (reference, number, name) => {
    if (name) return scriptAttributeEntities[name];
    const code = /^[xX]/.test(number) ? Number.parseInt(number.slice(1), 16) : Number(number);
    return code < 128 ? String.fromCharCode(code) : reference;
  });
}

function htmlScriptType({ type, language }) {
  const value = (type === undefined && language ? `text/${language}` : type ?? "").toLowerCase();
  if (value === "module") return "module";
  // HTML solo quita espacios ASCII al comparar un atributo type con las esencias MIME.
  const essence = type === undefined ? value : value.replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, "");
  return value === "" || javascriptMimeEssences.has(essence) ? "classic" : "non-javascript";
}

function htmlScriptDataEnd(source, start) {
  const transition = /[<-]/g;
  const scriptName = /(\/?)script(?=[\t\n\f\r />])/iy;
  transition.lastIndex = start;
  let state = "data";
  for (let match; (match = transition.exec(source));) {
    const at = match.index;
    if (match[0] === "-") {
      if (source.startsWith("-->", at)) {
        state = "data";
        transition.lastIndex = at + 3;
      }
      continue;
    }
    if (source.startsWith("<!--", at)) {
      if (state === "data") state = "escaped";
      transition.lastIndex = at + 2; // Los guiones también pueden iniciar el cierre en <!-->.
      continue;
    }
    scriptName.lastIndex = at + 1;
    const tag = scriptName.exec(source);
    if (!tag) continue;
    transition.lastIndex = scriptName.lastIndex;
    if (tag[1] === "/") {
      if (state !== "double-escaped") return at;
      state = "escaped";
    } else if (state === "escaped") state = "double-escaped";
  }
  return source.length;
}

/** Máscara léxica: conserva posiciones y código, no texto.
 * Las aperturas JSX/HTML y los literales JS se guardan aparte.
 * No analiza tipos ni resuelve imports construidos dinámicamente.
 */
function executableSource(source, path, moduleMode, scriptReplacements) {
  const chars = source.split("");
  const literals = [];
  const markup = [];
  const parameterScopes = [];
  const localBindings = [];
  const typescript = /\.tsx?$/.test(path);
  const tsx = path.endsWith(".tsx");
  const jsxFile = tsx || path.endsWith(".jsx");
  const tryModule = moduleMode === "detect";
  const trackModule = tryModule || scriptReplacements !== undefined;
  let moduleSyntax = false;
  let awaitBeforeModule = false;
  let ambiguousJsxAwait = false;
  let i = 0;
  const mask = (start, end) => {
    for (let at = start; at < end; at++) if (!/[\r\n]/.test(chars[at])) chars[at] = " ";
  };
  const comment = (end, width) => {
    const start = i;
    const at = source.indexOf(end, i + width);
    i = at === -1 ? source.length : at + end.length;
    mask(start, i);
  };
  const quoted = (js) => {
    const start = i++;
    const quote = source[start];
    while (i < source.length) {
      // JS escapes quotes; HTML/JSX attribute strings use entities instead.
      if (js && source[i] === "\\") i += 2;
      else if (source[i++] === quote) break;
    }
    if (js) literals.push({ start, end: i, text: source.slice(start + 1, i - 1) });
    mask(start, i);
    // Conserva el límite del token: dos strings no forman un solo import.
    if (js) { chars[start] = quote; chars[i - 1] = quote; }
  };
  const template = (awaitAllowed) => {
    // El backtick inicial distingue una plantilla etiquetada tras argumentos de tipo.
    i++;
    while (i < source.length) {
      if (source[i] === "\\") { mask(i, i + 2); i += 2; }
      else if (source[i] === "`") { mask(i, ++i); return; }
      else if (source.startsWith("${", i)) {
        mask(i, i + 2); i += 2;
        js(true, false, awaitAllowed);
      } else { mask(i, i + 1); i++; }
    }
  };
  const tag = (typeOnly = false, html = false, awaitAllowed = false) => {
    const start = i;
    const closing = source[i + 1] === "/";
    i += closing ? 2 : 1;
    const name = (html ? /^[^\t\n\f\r />]+/ : jsxTagName).exec(source.slice(i))?.[0] ?? "";
    const tagName = html ? name.toLowerCase() : name;
    const opening = !typeOnly && !closing;
    const expanded = [];
    const scriptAttributes = html && opening && tagName === "script" ? {} : undefined;
    i += name.length;
    while (i < source.length) {
      if (typeOnly && source.startsWith("//", i)) comment("\n", 2);
      else if (typeOnly && source.startsWith("/*", i)) comment("*/", 2);
      else if ((!html || tagName.startsWith("!")) && (source[i] === '"' || source[i] === "'")) quoted(false);
      else if (!html && source[i] === "{") { i++; js(true, false, awaitAllowed); }
      else if (source[i] === ">") {
        // El cierre de comentario de una assertion TS no es un delimitador JSX />.
        const selfClosing = source[i - 1] === "/" && source[i - 2] !== "*";
        i++;
        if (opening) {
          if (tagName === "details") markup.push({ rule: "details-element", start });
          if (tagName === "select") markup.push({ rule: "native-select", start });
          for (const at of expanded) markup.push({ rule: "aria-expanded", start: at });
        }
        if (html || closing) mask(start, i - 1);
        return { name: tagName, closing, selfClosing, scriptType: scriptAttributes && htmlScriptType(scriptAttributes) };
      } else if (opening || html) {
        // En HTML, un "=" al empezar el nombre se conserva como parte del atributo.
        const attribute = (html ? /^=?[^\t\n\f\r =/>]*/ : /^[^\s"'{}=/>]+/).exec(source.slice(i))?.[0];
        if (!attribute) { i++; continue; }
        const attrName = html ? attribute.toLowerCase() : attribute;
        if (opening && attrName === "aria-expanded") expanded.push(i);
        mask(i, i + attribute.length);
        i += attribute.length;
        const assignment = (html ? /^[\t\n\f\r ]*=[\t\n\f\r ]*/ : /^\s*=\s*/).exec(source.slice(i));
        let value = "";
        if (assignment) {
          i += assignment[0].length;
          if (html) {
            if (source[i] === '"' || source[i] === "'") {
              const start = i;
              quoted(false);
              value = source.slice(start + 1, i - 1);
            } else {
              value = /^[^\t\n\f\r >]+/.exec(source.slice(i))?.[0] ?? "";
              i += value.length;
            }
          }
        }
        if (scriptAttributes && (attrName === "type" || attrName === "language")) {
          scriptAttributes[attrName] ??= decodeScriptAttribute(value);
        }
      } else i++;
    }
    return { name: tagName, closing, selfClosing: true };
  };
  const jsx = (nested = false, awaitAllowed = false) => {
    // .ts admite assertions, no JSX; en .tsx la coma/extends/default desambigua
    // parámetros de tipo, con const y comentarios opcionales antes del separador.
    // Los hijos de un elemento ya son JSX, incluso con un atributo extends-1.
    const text = source.slice(i);
    const typeOnly = /\.ts$/.test(path)
      || (!nested && /\.tsx$/.test(path) && typeParameterPrefix.test(text));
    const opened = tag(typeOnly, false, awaitAllowed);
    if (typeOnly) return false;
    if (opened.selfClosing || opened.closing) return true;
    while (i < source.length) {
      if (source.startsWith("<!--", i)) comment("-->", 4);
      else if (source.startsWith("</", i)) { tag(); return true; }
      else if (source[i] === "<" && jsxOpening.test(source.slice(i))) jsx(true, awaitAllowed);
      else if (source[i] === "{") { i++; js(true, false, awaitAllowed); }
      else { mask(i, i + 1); i++; }
    }
  };
  const regexp = () => {
    const start = i++;
    let characterClass = false;
    while (i < source.length) {
      const ch = source[i++];
      if (ch === "\\") i++;
      else if (ch === "[") characterClass = true;
      else if (ch === "]") characterClass = false;
      else if (ch === "/" && !characterClass) break;
    }
    while (/[a-z]/i.test(source[i] ?? "")) i++;
    mask(start, i);
    chars[start] = "0"; // Un literal sigue siendo un token, no espacio vacío.
  };
  function js(braced = false, script = false,
    inheritedAwait = moduleMode !== "script" || /\.(?:mjs|ts)$/.test(path) ? "top-level" : false) {
    let depth = 0;
    let brackets = 0;
    let token = "";
    let tokenEnd = i;
    let asyncEnd = -1;
    let asyncNameEnd = -1;
    let asyncMemberEnd = -1;
    let numericMemberEnd = -1;
    let ambiguousGeneratorEnd = -1;
    let statementColonEnd = -1;
    let statementLabelEnd = -1;
    let assertionOperatorEnd = -1;
    let prefixUpdateEnd = -1;
    let postfixNonNullEnd = -1;
    let typeArgumentsEnd = -1;
    let typeAlias;
    let variableType;
    let fragment;
    let closedParameters;
    let arrowParameters;
    const parens = [];
    const blocks = [];
    const declarations = [];
    const variables = [];
    const expressionScopes = [];
    const conditionalPositions = [];
    const computedAsyncNames = [];
    const loops = [];
    const statementParts = [];
    const statementGroups = [];
    const position = (kind) => ({ kind, depth, parenDepth: parens.length });
    const typePosition = (kind) => ({ ...position(kind), brackets, angles: 0 });
    const sameExpression = (entry) => entry?.depth === depth && entry.brackets === brackets
      && entry.parenDepth === parens.length;
    const atDeclaration = (kind) => {
      const current = declarations.at(-1);
      return current?.kind === kind && current.depth === depth && current.parenDepth === parens.length;
    };
    const startsStatement = (before = token) => (before === "" && !braced) || before === "block}" || before === "control)"
      || (before === ";" && parens.length === (blocks.at(-1)?.parenDepth ?? 0))
      || (before === "{" && blocks.at(-1)?.statements);
    const startsOperand = (before) => tokenEnd === prefixUpdateEnd
      || tokenEnd !== postfixNonNullEnd && startsExpression(before);
    const expectsOperand = (before) => startsOperand(before) || before === "<" || before === "." || binaryWord.test(before)
      || tokenEnd === assertionOperatorEnd;
    const endVariableType = () => {
      if (scriptReplacements && tokenEnd >= variableType.start) {
        const start = variableType.start - 1;
        const replacement = source.slice(start, tokenEnd).replace(/[^\r\n\u2028\u2029]/g, " ");
        scriptReplacements.push({ start, end: tokenEnd, replacement });
      }
      variableType = undefined;
    };
    const awaitAllowed = () => {
      const body = blocks.findLast((block) => block.functionBody);
      const arrow = expressionScopes.at(-1)?.scope;
      return arrow && (!body || arrow.start > body.start) ? arrow.async
        : body ? body.scope.async : inheritedAwait;
    };
    while (i < source.length) {
      if (script && /^<\/script(?=[\s/>])/i.test(source.slice(i))) break;
      if (source.startsWith("//", i)) { comment("\n", 2); continue; }
      if (source.startsWith("/*", i)) { comment("*/", 2); continue; }
      if (source.startsWith("<!--", i)) { comment("-->", 4); continue; }
      if (/\s/.test(source[i])) { i++; continue; }
      const start = i;
      const ch = source[i];
      const numberStart = /\d/.test(ch) || ch === "." && /\d/.test(source[i + 1] ?? "");
      const literalStart = numberStart || ch === '"' || ch === "'";
      const unaryStart = ch === "~" || ch === "!" && source[i + 1] !== "="
        || (ch === "+" || ch === "-") && source[i + 1] === ch;
      const expressionStatementStart = literalStart || unaryStart;
      let previous = token;
      const newline = lineBreak.test(source.slice(tokenEnd, i));
      const identifier = identifierToken.exec(source.slice(i))?.[0];
      const escapedName = identifier?.includes("\\") ? identifier : undefined;
      const word = escapedName ? undefined : identifier;
      const pair = parens.at(-1);
      const loopHead = sameExpression(pair?.loopHead) ? pair.loopHead : undefined;
      const block = blocks.at(-1);
      const blockLevel = block && block.parenDepth === parens.length && block.brackets === brackets;
      const memberLevel = blockLevel && !block.statements;
      const statementList = block ? blockLevel && block.statementList : !braced && !parens.length && !brackets;
      const classHeader = atDeclaration("class") || atDeclaration("class-expression");
      const afterField = newline && !expectsOperand(previous) && !infixWord.test(previous);
      const memberStart = memberLevel && (previous === "{" || previous === "," || block.classBody
        && (afterField || /^(?:;|}|block}|static|public|protected|private|override)$/.test(previous)));
      const typeContinues = typeOperandExpected.test(previous) || /^(?:extends|is)$/.test(word);
      const typeASI = !loopHead && newline && (identifier || "{([".includes(ch)) && !typeContinues;
      let afterTypeAlias = false;
      let afterVariableType = false;
      if (sameExpression(typeAlias) || sameExpression(variableType)) {
        const endsType = ch === ";" || ch === "}" || typeASI;
        const literal = literalStart || ch === "`";
        const signedNumber = previous === "-" && numberStart;
        if (sameExpression(typeAlias)) {
          // Tras <T> que inicia un tipo de función, todavía falta su lista de parámetros.
          const parameters = typeAlias.parameters && previous === ">" && ch === "(";
          const expressionStart = newline && !typeContinues && !signedNumber && (literal || /[<+!~\/-]/.test(ch));
          if (!typeAlias.angles && !parameters && (endsType || expressionStart)) {
            typeAlias = undefined;
            if (newline) {
              afterTypeAlias = true;
              token = ";";
            }
          } else if (ch === "<") {
            if (!typeAlias.angles) typeAlias.parameters = typeOperandExpected.test(previous);
            typeAlias.angles++;
          } else if (ch === ">" && typeAlias.angles) typeAlias.angles--;
        }
        if (sameExpression(variableType)) {
          // Si falta un operando, is es un nombre de tipo y no el operador de un predicado.
          if (word === "is") variableType.namedIs = /^(?:[:|&]|=>|keyof|typeof)$/.test(previous);
          const namedTypeBeforeLiteral = literal && (/^(?:type|let|unique|asserts)$/.test(previous)
            || previous === "is" && variableType.namedIs);
          const namedType = /^(?:as|satisfies|type|let|asserts)$/.test(previous) || tokenEnd === variableType.typeNameEnd;
          const expectsTypeOperand = typeOperandExpected.test(previous) && !namedType;
          if (word) {
            // Una palabra contextual también puede ser el sujeto de un predicado de retorno.
            const predicateIs = word === "is" && tokenEnd === variableType.predicateSubjectEnd && previous !== "typeof";
            if (!predicateIs && !namedType && (/^(?:typeof|infer)$/.test(previous)
              || word === "is" && (variableType.namedIs || /^(?:\?|extends|readonly|unique)$/.test(previous)))) {
              variableType.typeNameEnd = start + word.length;
            }
            if (previous === "=>") variableType.predicateSubjectEnd = start + word.length;
            if (previous === "asserts" && !newline) variableType.assertionSubjectEnd = start + word.length;
          }
          const parameters = variableType.parameters && previous === ">" && ch === "(";
          // Los accesos y argumentos de tipo requieren que su apertura esté en la misma línea.
          const groupedStatement = "([<".includes(ch) && !expectsTypeOperand && !parameters;
          // Solo en asserts el is del predicado puede ir en otra línea.
          const isStatement = word === "is" && !expectsTypeOperand && tokenEnd !== variableType.assertionSubjectEnd;
          const wordStatement = isStatement || identifier && namedType && !/^(?:extends|is)$/.test(word);
          const typeDelimiter = /^[,);}]$/.test(ch) || ch === "=" && source[i + 1] !== ">";
          const typeBeforeStatement = !loopHead && newline && !signedNumber && (identifier || literal || "{+-!~/".includes(ch))
            && (!typeContinues || previous === "as" || previous === "satisfies" || namedTypeBeforeLiteral);
          if (!loopHead && tsx && start >= variableType.start && newline && !variableType.angles && (groupedStatement || wordStatement)) {
            endVariableType();
            afterVariableType = true;
            token = previous = ";";
            if (sameExpression(variables.at(-1))) variables.pop();
          } else if (ch === "<") {
            if (!variableType.angles) variableType.parameters = expectsTypeOperand;
            variableType.angles++;
          } else if (ch === ">" && variableType.angles) variableType.angles--;
          else if (!variableType.angles && (typeDelimiter || typeBeforeStatement)) {
            endVariableType();
            afterVariableType = !typeDelimiter;
            if (ch === "/") {
              token = ";";
              if (sameExpression(variables.at(-1))) variables.pop();
            }
          }
        }
      }
      const afterAsync = !newline && tokenEnd === asyncEnd;
      const afterAsyncMember = tokenEnd === asyncMemberEnd && (!newline || previous === "*");
      // Un método de clase también puede seguir a un decorador o un campo sin punto y coma.
      const asyncClassName = memberLevel && block.classBody && (afterAsync || previous === "*" && tokenEnd === asyncEnd);
      const afterAsyncMethodModifier = afterAsyncMember || asyncClassName;
      const numericName = numberStart && (afterAsyncMethodModifier || typescript && memberLevel)
        && numericMethodName.exec(source.slice(i))?.[0];
      const numericSignature = typescript && memberLevel && numericName
        && parameterListPrefix.test(source.slice(i + numericName.length));
      const asyncMemberName = afterAsyncMethodModifier && (numericName || escapedName);
      // Estos fragmentos comparten los límites de los grupos del lexer. Al
      // leer await en uno de ellos, < es puntuación de tipos aunque más
      // adelante aparezca un cierre JSX del mismo nombre.
      // Una referencia de tipo puede tomar argumentos en la misma línea.
      // El sondeo de expresiones podría truncar una lista válida.
      const assertionComparison = ch === "<" && fragment?.kind === "assertion" && sameExpression(fragment)
        && !fragment.angles && (source[i + 1] === "=" || (!typeOperandExpected.test(previous) || previous === "const")
          && (newline || fragment.typeReferenceEnd !== tokenEnd));
      let assertionBeforeBlock = false;
      let assertionBeforeExpression = false;
      let assertionASI = false;
      if (assertionComparison) {
        fragment = undefined;
        token = "value";
      } else if (sameExpression(fragment)) {
        if (ch === "<") {
          if (!fragment.angles) fragment.parameters = typeOperandExpected.test(previous);
          fragment.angles++;
        } else if (ch === ">" && fragment.angles) {
          if (--fragment.angles === 0 && fragment.kind === "type-parameters") fragment = undefined;
        } else if (!fragment.angles) {
          const parameters = fragment.parameters && previous === ">" && ch === "(";
          const typeBranches = fragment.typeBranches;
          if (typeBranches && word === "extends") typeBranches.push("?");
          const typeSeparator = typeBranches?.at(-1) === ch;
          if (typeSeparator && ch === "?") typeBranches[typeBranches.length - 1] = ":";
          else if (typeSeparator) typeBranches.pop();
          const endsAssertion = fragment.kind === "assertion" && !typeSeparator && (!typeContinues && ch === "("
            || binaryWord.test(word) && previous !== "."
            || /^[+*/%~^?!:-]|^[&|][&|]/.test(source.slice(i, i + 2)));
          assertionBeforeBlock = fragment.kind === "assertion" && newline && ch === "{"
            && (typeASI || previous === "const" || (previous === "as" || previous === "satisfies")
              && fragment.typeReferenceEnd === tokenEnd && tokenEnd !== assertionOperatorEnd);
          const arrow = expressionScopes.at(-1);
          const completeAssertion = fragment.kind === "assertion" && newline && statementList && !typeBranches?.length
            && (previous === "const" || tokenEnd === fragment.namedTypeEnd
              || !typeOperandExpected.test(previous) && previous !== "-");
          assertionBeforeExpression = completeAssertion && expressionStatementStart && sameExpression(arrow) && !arrow.conditionals;
          assertionASI = loops.length && completeAssertion && !parameters
            && (expressionStatementStart || "{([`".includes(ch) || (identifier && !/^(?:extends|is|in|instanceof)$/.test(word)));
          if (!parameters && (typeASI || assertionBeforeBlock || assertionBeforeExpression || assertionASI || endsAssertion
            || ",;)]}>".includes(ch) || ch === "=" && source[i + 1] !== ">")) {
            if (endsAssertion && ch === "/") token = "value";
            fragment = undefined;
          }
        }
      } else if (!fragment && typescript && ch === "<" && (!startsExpression(previous) || previous === "*")
        && (atDeclaration("function") || atDeclaration("function-expression") || atDeclaration("class")
          || atDeclaration("class-expression") || atDeclaration("interface"))) {
        fragment = { ...typePosition("type-parameters"), angles: 1 };
      }
      let variable = variables.at(-1);
      if (!sameExpression(variable)) variable = undefined;
      else if (";)}]".includes(ch)) { variables.pop(); variable = undefined; }
      // Tras un var sin tipo ni inicializador, < puede empezar JSX por ASI.
      // Reconocer ese límite antes de sondear argumentos de tipo o comparaciones.
      const afterBareVar = newline && tokenEnd === variable?.bareBindingEnd && !"=,:".includes(ch);
      if (afterBareVar) {
        variables.pop();
        variable = undefined;
        token = previous = ";";
      }
      const bindingStart = variable?.declaratorStart;
      const iteration = variable?.loopHead && variable.parts?.length === 1 && /^(?:in|of)$/.test(word);
      if (iteration) {
        variable.iterationBindingEnd = start;
        variables.pop();
        variable = undefined;
      }
      const bindingColon = ch === ":" && variable?.bindingClose === previous;
      if (bindingColon) {
        variableType = { ...typePosition(variable.kind), start: i + 1 };
      } else if (typescript && variable?.declaratorStart && !variableType && identifier) {
        const prefix = variableTypePrefix.exec(source.slice(i));
        if (prefix) variableType = { ...typePosition(variable.kind), start: i + prefix[0].length };
      }
      const signatureType = typeAlias || variableType || fragment || block?.typeOnly
        || atDeclaration("interface") || atDeclaration("return-type");
      if (typescript && ch === "<" && !signatureType && !assertionComparison && i >= typeArgumentsEnd
        && (afterAsync || !startsOperand(previous) && previous !== "<")) {
        const end = typeArgumentListEnd(source, i);
        if (end !== -1) {
          const suffix = source.slice(end);
          const trivia = leadingTypeTrivia.exec(suffix)[0];
          const next = suffix.slice(trivia.length);
          const nextToken = bindingIdentifier.exec(next)?.[0] ?? next[0] ?? "";
          if (canFollowTypeArguments(nextToken, next, lineBreak.test(trivia))) {
            typeArgumentsEnd = end;
            if (afterAsync) asyncEnd = end;
            if (memberLevel && tokenEnd === asyncNameEnd) {
              if (tokenEnd === ambiguousGeneratorEnd) ambiguousGeneratorEnd = end;
              asyncNameEnd = end;
            }
          }
        }
      }
      const inType = signatureType || i < typeArgumentsEnd;
      let typeHead = false;
      if (variable) {
        if (bindingStart && variable.kind === "var" && !loopHead && !inType && identifier) {
          variable.bareBindingEnd = start + identifier.length;
        }
        if (typescript) variable.bindingClose = bindingStart && (ch === "{" ? "}" : ch === "[" ? "]" : undefined);
        variable.declaratorStart = ch === "," && !inType;
      }
      const conditionalQuestion = ch === "?" && source[i - 1] !== "?" && !/[?.]/.test(source[i + 1] ?? "")
        && !returnTypePrefix.test(source.slice(i + 1));
      const typeColon = bindingColon || ch === ":" && declarations.at(-1)?.colon === i;
      const conditionalColon = ch === ":" && !typeColon && sameExpression(conditionalPositions.at(-1));
      // Distinguir etiquetas y ramas de switch de los separadores de un ternario.
      const statementColon = ch === ":" && !conditionalColon && !typeColon && !inType && statementList
        && (tokenEnd === statementLabelEnd || block?.caseClause);
      if (statementColon) {
        statementColonEnd = i + 1;
        if (block) block.caseClause = false;
      }
      if (conditionalQuestion) conditionalPositions.push({ ...position("conditional"), brackets });
      if (conditionalColon) conditionalPositions.pop();
      // El sondeo de argumentos de tipo también puede abarcar comparaciones.
      const endsExpression = ";)]}".includes(ch) || ch === "," && !signatureType;
      while (endsExpression && sameExpression(conditionalPositions.at(-1))) conditionalPositions.pop();
      // Un tipo de retorno de un arrow interno no tipa su grupo contenedor.
      if (typescript && ch === ":" && !conditionalColon && !typeColon && !statementColon) {
        const parameter = pair?.depth === depth && pair.brackets === brackets;
        if (parameter) pair.typed = true;
        if (!inType && (parameter || memberLevel && block.classBody)) fragment = typePosition("annotation");
      }
      if (arrowParameters && source[i] !== "{") {
        const scope = { ...arrowParameters, end: source.length };
        parameterScopes.push(scope);
        expressionScopes.push({ scope, depth, brackets, parenDepth: parens.length, conditionals: 0 });
        arrowParameters = undefined;
      }
      let blockAfterArrow = false;
      const statementBoundary = newline && statementList && !inType && !classHeader;
      const completedOperand = statementBoundary && (ch === "{" || expressionStatementStart)
        && !expectsOperand(previous);
      // Tras un operando completo, la llave puede abrir otra sentencia por ASI.
      const nextBlock = ch === "{" && statementBoundary
        && (previous !== ")" || !closedParameters?.functionSignature)
        && (assertionBeforeBlock || tokenEnd === typeArgumentsEnd || completedOperand);
      // Una comilla invertida puede continuar el operando como plantilla etiquetada.
      // Un > sondeado como argumento de tipo también puede ser una comparación.
      const nextExpression = expressionStatementStart && statementBoundary && (assertionBeforeExpression || completedOperand);
      const independentIdentifier = identifier && !binaryWord.test(word);
      const nextWord = independentIdentifier && statementBoundary && !expectsOperand(previous);
      while (expressionScopes.length) {
        const scope = expressionScopes.at(-1);
        if (!sameExpression(scope)) break;
        // Una palabra después de un valor y un salto de línea comienza otra
        // sentencia, salvo los operadores escritos con palabras.
        const nextStatement = independentIdentifier && newline && !classHeader && !inType && !expectsOperand(token);
        const independentBlock = nextBlock && !scope.conditionals;
        if (endsExpression || nextStatement || (nextExpression || independentBlock || conditionalColon) && !scope.conditionals) {
          expressionScopes.pop().scope.end = i;
          if (independentBlock) blockAfterArrow = true;
          continue;
        }
        if (conditionalQuestion) scope.conditionals++;
        if (conditionalColon) scope.conditionals--;
        break;
      }
      const member = token === "." || token === "#";
      if (identifier && !asyncMemberName && !member && !inType && statementList
        && (startsStatement(previous) || tokenEnd === statementColonEnd || previous === "{"
          || previous === "else" || previous === "do" || newline && !expectsOperand(previous))) {
        statementLabelEnd = start + identifier.length;
        if (block && word === "case") block.caseClause = true;
      }
      if (identifier && fragment?.kind === "assertion" && !fragment.angles && sameExpression(fragment)
        && (member || previous === "typeof" || !typeWithoutArguments.test(identifier))) {
        fragment.typeReferenceEnd = start + identifier.length;
        if (tokenEnd === assertionOperatorEnd && /^(?:as|satisfies|type|let|is)$/.test(word)) {
          fragment.namedTypeEnd = fragment.typeReferenceEnd;
        }
      }
      if (source[i] === "/" && startsOperand(token)) { regexp(); token = "value"; }
      else if (source[i] === '"' || source[i] === "'") { quoted(true); token = "value"; }
      else if (source[i] === "`") { template(!inType && !atDeclaration("arrow-type") && awaitAllowed()); token = "value"; }
      else if (source[i] === "<" && !inType && !atDeclaration("arrow-type")
        && jsxOpening.test(source.slice(i)) && startsOperand(token)) {
        const context = awaitAllowed();
        if (tryModule && jsxFile && !moduleSyntax && token === "await-prefix" && context === "top-level"
          && comparisonTagPrefix.test(source.slice(i))) ambiguousJsxAwait = true;
        typeHead = !jsx(false, context);
        token = typeHead ? ">" : "value";
        if (!typeHead) scriptReplacements?.push({ start, end: i });
      }
      else if (source.startsWith("++", i) || source.startsWith("--", i)) {
        token = afterTypeAlias ? ch : source.slice(i, i + 2);
        i += 2;
        if (newline || expectsOperand(previous)) prefixUpdateEnd = i;
      }
      else if (source.startsWith("=>", i)) {
        if (inType) arrowParameters = undefined;
        else if (atDeclaration("arrow-type")) arrowParameters = declarations.pop().parameters;
        else if (token === ")") arrowParameters = closedParameters;
        else if (identifierToken.exec(token)?.[0] === token) {
          arrowParameters = { start: tokenEnd - token.length, parameterEnd: tokenEnd, async: tokenEnd === asyncNameEnd };
        }
        if (arrowParameters?.asyncArrow) arrowParameters = { ...arrowParameters, async: true };
        token = "=>";
        i += 2;
      }
      else if (asyncMemberName || escapedName || numericSignature) {
        i += (asyncMemberName || escapedName || numericName).length;
        if (numericSignature) numericMemberEnd = i;
        if (asyncMemberName) {
          asyncNameEnd = i;
          if (previous === "*" && block?.statementList) ambiguousGeneratorEnd = i;
        } else if (escapedName && afterAsync) asyncNameEnd = i;
        token = asyncMemberName ? "value" : escapedName || numericName;
      } else if (word) {
        i += word.length;
        if (previous !== "@" && word === "async") {
          if (!member) asyncEnd = i;
          if (memberStart) asyncMemberEnd = i;
        }
        if (afterAsync || afterAsyncMember) asyncNameEnd = i;
        token = iteration ? "loop-operand" : member ? "value" : word;
        if (!member && !inType && !atDeclaration("arrow-type")) {
          if (word === "await" && awaitAllowed()) {
            token = previous === "for" ? "for-await" : "await-prefix";
            if (tryModule && !moduleSyntax) awaitBeforeModule = true;
          } else if (word === "new") token = "new-prefix";
          else if (typescript && !newline && !bindingStart && /^(?:as|satisfies)$/.test(word) && !expectsOperand(previous)) {
            fragment = typePosition("assertion");
            fragment.typeBranches = [];
            assertionOperatorEnd = i;
          }
        }
        if (trackModule && !moduleSyntax && !member && (word === "import" || word === "export")) {
          const statement = !braced && !depth && !brackets && !parens.length && (startsStatement(previous) || newline);
          const suffix = source.slice(i);
          if (word === "import") moduleSyntax = importMetaPrefix.test(suffix) || statement && staticImportPrefix.test(suffix);
          else moduleSyntax = statement && exportPrefix.test(suffix);
        }
        if (/^(?:function|class|export|default|async|const|let|var|type|interface)$/.test(word)) {
          const statementLevel = block ? block.statements && parens.length === block.parenDepth : !braced && !parens.length;
          const afterLineBreak = statementLevel && newline && (previous === ">" || !expectsOperand(previous));
          const superclass = previous === "extends" && classHeader;
          const loopBodyVar = word === "var" && loops.length && statementList;
          const statement = !superclass && (startsStatement(previous) || afterLineBreak
            || previous === "declaration-prefix" || previous === "export-default"
            || loopBodyVar && (tokenEnd === statementColonEnd || previous === "else" || previous === "do"));
          const loopDeclaration = loopHead && tokenEnd === pair.start && /^(?:const|let|var)$/.test(word);
          if ((statement || loopDeclaration) && !member) {
            if (word === "type") {
              if (typescript && typeAliasPrefix.test(source.slice(i))) typeAlias = typePosition(word);
            } else if (word === "interface") {
              if (typescript && interfacePrefix.test(source.slice(i))) declarations.push(position(word));
            } else if (word === "function" || word === "class") declarations.push({ ...position(word), async: afterAsync });
            else if (word === "const" || word === "let" || word === "var") {
              const prefix = typescript && variableTypePrefix.exec(source.slice(i));
              if (prefix) variableType = { ...typePosition(word), start: i + prefix[0].length };
              if (statementLevel || loopDeclaration || loopBodyVar) {
                const owner = word === "var" ? blocks.findLast((entry) => entry.scope && !entry.catchBlock)
                  : loopDeclaration ? loopHead : block;
                if (owner || typescript || loopBodyVar) {
                  if (variable) variables.pop();
                  const entry = { ...position(word), owner, brackets, parts: owner ? [] : undefined,
                    loopHead: Boolean(loopDeclaration), declaratorStart: true };
                  variables.push(entry);
                  if (owner) localBindings.push(entry);
                  if (loopDeclaration && word !== "var") loopHead.lexical = true;
                }
              }
            } else token = word === "default" ? "export-default" : "declaration-prefix";
          } else if (!member && word === "function" && (afterAsync || superclass || startsExpression(previous))
            && functionPrefix.test(source.slice(i))) {
            declarations.push({ ...position("function-expression"), async: afterAsync });
          } else if (!member && word === "class" && (superclass || startsExpression(previous)) && classPrefix.test(source.slice(i))) {
            declarations.push(position("class-expression"));
          }
        }
      } else if (/\d/.test(source[i])) {
        const number = i++;
        while (/[\w$]/.test(source[i] ?? "")) i++;
        token = source.slice(number, i);
      } else if (source[i] === "(") {
        // El cierre de if/while/for permite una sentencia con regex; una
        // llamada o un grupo entre paréntesis permite división.
        let close = ")";
        const functionExpression = atDeclaration("function-expression");
        let async = tokenEnd === asyncNameEnd;
        const control = /^(?:if|while|for|for-await|with|switch|catch)$/.test(token);
        const method = memberLevel && !(control && statementList)
          && (bindingIdentifier.test(token) || token === "]" || tokenEnd === typeArgumentsEnd);
        if (atDeclaration("function")) { async = declarations.pop().async; close = "declaration)"; }
        else if (functionExpression) async = declarations.pop().async;
        else if (control && !method) close = "control)";
        const loopHead = statementList && !inType && /^(?:for|for-await)$/.test(token)
          ? { start: i, end: source.length, depth, brackets, parenDepth: parens.length + 1 } : undefined;
        parens.push({ close, before: token, catchBinding: !method && token === "catch", start: i + 1, depth, brackets, loopHead,
          async, ambiguousGenerator: tokenEnd === ambiguousGeneratorEnd, asyncArrow: afterAsync && !afterAsyncMember,
          functionExpression, functionSignature: functionExpression || method, numericMember: memberLevel && tokenEnd === numericMemberEnd });
        token = "("; i++;
      } else if (source[i] === ")") {
        const pair = parens.pop();
        if (pair?.loopHead?.lexical) {
          pair.loopHead.body = statementParts.length + 1;
          loops.push(pair.loopHead);
        }
        if (fragment?.kind === "assertion" && pair?.before === "import" && sameExpression(fragment)) {
          fragment.typeReferenceEnd = i + 1;
        }
        closedParameters = pair ? { start: pair.start, parameterEnd: i, async: pair.async, functionSignature: pair.functionSignature,
          functionExpression: pair.functionExpression, ambiguousGenerator: pair.ambiguousGenerator, asyncArrow: pair.asyncArrow } : undefined;
        token = pair?.close ?? ")";
        if (pair?.catchBinding) token = "catch)";
        const returnType = pair && typescript && returnTypePrefix.exec(source.slice(i + 1));
        if (returnType) {
          const colon = i + returnType[0].length;
          if (token === "declaration)" || (token === ")" && (pair.functionSignature || pair.numericMember) && !pair.asyncArrow
            && (pair.functionExpression || !sameExpression(conditionalPositions.at(-1))))) {
            declarations.push({ ...position("return-type"), parameters: closedParameters, colon, endsStatement: token === "declaration)" });
          } else if (token === ")" && (pair.asyncArrow || /^(?:[=(,?]|async|return|export-default)$/.test(pair.before))
            && (pair.typed || pair.asyncArrow || !sameExpression(conditionalPositions.at(-1)))) {
            declarations.push({ ...position("arrow-type"), parameters: closedParameters, colon });
          }
        }
        i++;
      }
      else if (source[i] === "{") {
        // Una llave en un tipo literal pertenece a la firma. El cuerpo sigue después.
        const typeLiteral = /^(?:[<\[,:?&|]|=>|is)$/.test(token);
        const signature = !typeLiteral && atDeclaration("return-type") ? declarations.at(-1) : undefined;
        const functionExpression = signature?.parameters?.functionExpression || token === ")" && closedParameters?.functionExpression;
        const classDeclaration = !typeLiteral && !functionExpression && atDeclaration("class");
        const classBody = classDeclaration || !typeLiteral && !functionExpression && atDeclaration("class-expression");
        const interfaceBody = !typeLiteral && atDeclaration("interface");
        const parameters = blockAfterArrow ? undefined : signature ? signature.parameters
          : token === "=>" ? arrowParameters : /^(?:declaration|catch)?\)$/.test(token) ? closedParameters : undefined;
        arrowParameters = undefined;
        if (classBody || interfaceBody || signature) declarations.pop();
        const asiBlock = newline && statementList && !inType && !classBody && previous !== ")"
          && (previous === "return" || previous === "yield" || tokenEnd === typeArgumentsEnd
            || !expectsOperand(previous));
        // Las expresiones de función y los métodos tienen sentencias dentro,
        // pero el cierre de una expresión permite división.
        const endsStatement = blockAfterArrow || classDeclaration || interfaceBody || signature?.endsStatement || token === "declaration)" || token === "catch)"
          || startsStatement() || /^(?:else|do|try|finally)$/.test(token);
        const typeOnly = interfaceBody || blocks.at(-1)?.typeOnly;
        const statements = !classBody && !typeOnly && (endsStatement || Boolean(signature) || token === ")" || token === "=>");
        // En una lista de sentencias, async * 1(...) y un bloque en otra línea pueden ser independientes.
        const separatedBlock = parameters?.ambiguousGenerator && newline && !signature;
        const scope = parameters ? { ...parameters, async: parameters.async && !separatedBlock, end: source.length } : undefined;
        if (scope) parameterScopes.push(scope);
        const blockStatementList = statements || tokenEnd === statementColonEnd || asiBlock || token === "catch";
        blocks.push({ statements, statementList: blockStatementList, endsStatement, parenDepth: parens.length, brackets, scope, typeOnly, classBody,
          start: i, end: source.length, catchBlock: token === "catch)", functionBody: scope && token !== "catch)" });
        depth++; token = "{"; i++;
      }
      else if (source[i] === "}") {
        i++;
        if (braced && depth === 0) break;
        const block = blocks.pop();
        if (block) {
          block.end = i;
          if (block.scope) block.scope.end = i;
        }
        // Una firma de un miembro sin separador termina al cerrar su tipo literal.
        while (declarations.at(-1)?.depth === depth) declarations.pop();
        depth--; token = block?.endsStatement ? "block}" : "}";
      } else {
        token = assertionComparison ? "less-than" : ch;
        i++;
        if (typescript && ch === "!" && !inType && !newline && source[i] !== "=" && !expectsOperand(previous)) {
          postfixNonNullEnd = i;
        }
        if (token === "[") {
          if (afterAsyncMethodModifier) computedAsyncNames.push({ ...position("method-name"), brackets });
          brackets++;
        } else if (token === "]") {
          brackets--;
          if (sameExpression(computedAsyncNames.at(-1))) {
            computedAsyncNames.pop();
            asyncNameEnd = i;
          }
        }
        if (token === ";" && (atDeclaration("return-type") || atDeclaration("arrow-type"))) declarations.pop();
      }
      if (afterAsyncMember && (token === "*" || token === "#")) asyncMemberEnd = i;
      if (afterAsyncMethodModifier && (ch === '"' || ch === "'")) asyncNameEnd = i;
      if (afterAsync && token === "*" || asyncClassName && token === "#") asyncEnd = i;
      variable?.parts?.push({ token: typeHead ? "type-head" : token, start, end: i, previous, newline });
      if (loops.length) {
        const asi = afterBareVar || afterVariableType || assertionASI || nextBlock || nextExpression
          || nextWord && !/^(?:function|class)$/.test(previous)
          || statementBoundary && tokenEnd === typeArgumentsEnd && (independentIdentifier || expressionStatementStart);
        const part = { token, start, newline, asi, identifier };
        statementParts.push(part);
        if (/^[([{]$/.test(token)) statementGroups.push({ part, close: { "(": ")", "[": "]", "{": "}" }[token] });
        else if (statementGroups.at(-1)?.close === ch) statementGroups.pop().part.after = statementParts.length;
      }
      tokenEnd = i;
    }
    if (loops.length) closeLoopScopes(statementParts, loops, i);
  }
  if (/\.html$/.test(path)) {
    while (i < source.length) {
      if (source.startsWith("<!--", i)) {
        const start = i;
        i += 4;
        // > y -> solo cierran un comentario vacío justo después de la apertura.
        if (source[i] === ">") i++;
        else if (source.startsWith("->", i)) i += 2;
        else {
          const close = /--!?>/g;
          close.lastIndex = i;
          i = close.test(source) ? close.lastIndex : source.length;
        }
        mask(start, i);
      } else if (source[i] === "<" && /[a-zA-Z/!]/.test(source[i + 1] ?? "")) {
        const opened = tag(false, true);
        if (opened.scriptType === "classic" || opened.scriptType === "module") js(false, true);
        else if (opened.scriptType === "non-javascript") {
          const end = htmlScriptDataEnd(source, i);
          mask(i, end);
          i = end;
        } else if (!opened.closing && (rawTextElements.has(opened.name) || opened.name === "plaintext")) {
          const close = new RegExp(`</${opened.name}(?=[\\t\\n\\f\\r />])`, "ig");
          close.lastIndex = i;
          const end = opened.name === "plaintext" ? source.length : close.exec(source)?.index ?? source.length;
          mask(i, end);
          i = end;
        }
      } else { mask(i, i + 1); i++; }
    }
  } else js();
  if (tryModule && !jsxFile && !moduleSyntax) return executableSource(source, path, "script");
  // En JSX/TSX un bundler también admite await sin un import/export explícito.
  // En la lectura ambigua, el script conserva los identificadores await.
  if (tryModule && (jsxFile ? ambiguousJsxAwait : awaitBeforeModule)) {
    const replacements = [];
    const script = executableSource(source, path, "script", replacements);
    // Reemplazar JSX para vm.Script también oculta un import.meta en sus expresiones.
    if (!script.moduleSyntax && acceptsScript(source, replacements)) return script;
  }
  return { code: chars.join(""), literals, markup, parameterScopes, localBindings, moduleSyntax };
}

export function scan(source, path, moduleMode = /\.(?:js|jsx|tsx)$/.test(path) && /\bawait\b/.test(source) ? "detect" : "script") {
  const { code, literals, markup, parameterScopes, localBindings } = executableSource(source, path, moduleMode);
  const typescript = /\.tsx?$/.test(path);
  const findings = [];
  const lucideNamespaces = new Set();
  const add = (rule, at) => {
    const line = code.slice(0, at).split("\n").length;
    if (!findings.some((row) => row.line === line && row.rule === rule)) findings.push({ path, line, rule });
  };
  for (const { rule, start } of markup) add(rule, start);
  for (const literal of literals) {
    const after = code.slice(literal.end);
    const before = code.slice(0, literal.start);
    if (literal.text === "aria-expanded" && /[,{]\s*$/.test(before) && /^\s*:/.test(after)) add("aria-expanded", literal.start);
    // Las palabras import/require dentro de texto ya están enmascaradas. Solo
    // un literal en posición de módulo puede producir un hallazgo de import.
    const declaration = /\b(?:import|export)\s+(?:(?:(?!\b(?:import|export)\b)[\w$*,{}\s])*?\bfrom\s*)?$/.exec(before);
    const call = /\b(?:import|require)\s*\(\s*$/.exec(before);
    const match = declaration ?? (/^\s*\)/.test(after) ? call : null);
    if (!match) continue;
    const module = literal.text;
    const componentPath = /^\.{1,2}\//.test(module) ? posix.join(posix.dirname(path), module) : module;
    if (radixControls.test(module)) add("radix-toggle-import", match.index);
    if (legacyControls.test(componentPath)) add("shadcn-toggle-import", match.index);
    if (/^cmdk(?:\/|$)/.test(module)) add("cmdk-import", match.index);
    if (agcsExceptions.test(module) || agcsExceptions.test(componentPath)) add("agcs-exception", match.index);
    if (module !== "lucide-react" || !declaration || /^(?:import|export)\s+type\b/.test(declaration[0])) continue;
    const names = /\{([^}]*)\}/.exec(declaration[0])?.[1] ?? "";
    const exports = names.split(",").map((name) => /^[\w$]+/.exec(name.trim())?.[0] ?? "");
    if (exports.some((name) => chevronExport.test(name))) add("lucide-chevron", match.index);
    const namespace = /^import\s+(?:[\w$]+\s*,\s*)?\*\s*as\s+([\w$]+)/.exec(declaration[0])?.[1];
    if (namespace) lucideNamespaces.add(namespace);
  }
  if (lucideNamespaces.size) {
    const shadows = parameterScopes.map(({ start, parameterEnd, end }) => ({
      start, end, names: parameterNames(code.slice(start, parameterEnd), false, typescript),
    }));
    for (const declaration of localBindings) {
      const { owner } = declaration;
      shadows.push({ start: owner.start, end: owner.end, names: declarationNames(code, declaration, typescript) });
    }
    const namespaceShadows = shadows.filter(({ names }) => names.some((name) => lucideNamespaces.has(name)));
    for (const member of code.matchAll(/(?<![\w$.])([\w$]+)\s*\??\.\s*([\w$]+)/g)) {
      const [, namespace, icon] = member;
      if (!lucideNamespaces.has(namespace) || !chevronExport.test(icon)) continue;
      if (!namespaceShadows.some(({ start, end, names }) => start <= member.index && member.index < end && names.includes(namespace))) {
        add("lucide-chevron", member.index);
      }
    }
  }
  return findings;
}

export function run(args = process.argv.slice(2), cwd = process.cwd()) {
  let configPath = "agcs-toggles.json";
  let explicit = false;
  let baseline = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--config" && args[i + 1]) { configPath = args[++i]; explicit = true; }
    else if (args[i] === "--write-baseline") baseline = true;
    else throw new Error(`Argumento desconocido: ${args[i]}`);
  }
  const target = resolve(cwd, configPath);
  if (explicit && !existsSync(target)) throw new Error(`No existe ${configPath}`);
  const config = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
  const { roots = ["src"], ignore = [], allow = [] } = config;
  if (!Array.isArray(roots) || !roots.length || !roots.every((p) => typeof p === "string" && p.trim()) ||
      !Array.isArray(ignore) || !ignore.every((p) => typeof p === "string") || !Array.isArray(allow)) throw new Error("Config inválida: revisa roots, ignore y allow");
  if (!baseline) for (const entry of allow) {
    if (!entry || typeof entry.path !== "string" || !entry.path.trim() || typeof entry.reason !== "string" || !entry.reason.trim() ||
        !ruleIds.includes(entry.rule)) throw new Error("Cada excepción necesita path, rule válido y reason no vacío");
  }
  const ignored = [...defaults, ...ignore].map(glob);
  const packageTypes = new Map();
  const seen = new Set();
  const findings = [];
  function isIgnored(path, directory) {
    return ignored.some((pattern) => pattern.test(path) || (directory && pattern.test(`${path}/_`)));
  }
  function usesModulePackage(dir) {
    if (basename(dir) === "node_modules") return false;
    if (packageTypes.has(dir)) return packageTypes.get(dir);
    const manifest = resolve(dir, "package.json");
    const parent = dirname(dir);
    const module = existsSync(manifest)
      ? JSON.parse(readFileSync(manifest, "utf8").replace(/^\uFEFF/, ""))?.type === "module"
      : parent !== dir && usesModulePackage(parent);
    packageTypes.set(dir, module);
    return module;
  }
  function visit(file, entry) {
    const path = relative(cwd, file).split(sep).join("/");
    if (isIgnored(path, entry.isDirectory())) return;
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && extensions.test(path) && !seen.has(path)) {
      seen.add(path);
      const moduleMode = path.endsWith(".js") && usesModulePackage(dirname(file)) ? "module" : undefined;
      findings.push(...scan(readFileSync(file, "utf8"), path, moduleMode));
    }
  }
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      visit(resolve(dir, entry.name), entry);
    }
  }
  for (const root of roots) {
    const file = resolve(cwd, root);
    const entry = statSync(file);
    if (!entry.isFile()) {
      walk(file);
      continue;
    }
    // El archivo ya se compara con el glob completo. Aquí basta probar cada ancestro.
    let parent = posix.dirname(relative(cwd, file).split(sep).join("/"));
    while (parent !== "." && !isIgnored(parent, false)) parent = posix.dirname(parent);
    if (parent === ".") visit(file, entry);
  }
  if (baseline) {
    const unique = new Map(findings.map(({ path, rule }) => [`${path}:${rule}`, { path, rule, reason: "baseline: migrar" }]));
    writeFileSync(target, `${JSON.stringify({ ...config, roots, ignore, allow: [...unique.values()] }, null, 2)}\n`);
    console.log(`${configPath}: ${unique.size} excepciones baseline: migrar`);
    return 0;
  }
  const entries = allow.map((entry) => ({ ...entry, pattern: glob(entry.path), used: false }));
  let failed = false;
  for (const finding of findings) {
    const matches = entries.filter((entry) => entry.rule === finding.rule && entry.pattern.test(finding.path));
    for (const entry of matches) entry.used = true;
    if (matches.length) continue;
    console.error(`${finding.path}:${finding.line} ${finding.rule}: ${ruleHints[finding.rule] ?? defaultHint}`);
    failed = true;
  }
  for (const entry of entries.filter((entry) => !entry.used)) {
    console.error(`${entry.path}: excepción obsoleta (${entry.rule}); elimina la entrada de allow`);
    failed = true;
  }
  if (!failed) console.log("Toggles: sin hallazgos pendientes ni excepciones obsoletas");
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exitCode = run(); }
  catch (error) { console.error(`check-toggles: ${error.message}`); process.exitCode = 1; }
}
