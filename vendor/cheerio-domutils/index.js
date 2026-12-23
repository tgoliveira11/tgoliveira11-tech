// Cheerio 1.2 and its selector adapter expect the node guards re-exported by
// domutils 3. Remove this bridge once both support domutils 4 directly.
export * from "domutils-patched";
export { isTag, isCDATA, isText, isComment, isDocument, isDirective, hasChildren } from "domhandler";
