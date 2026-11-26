// Tests run in Node (vitest), but the project has no @types/node: just the one call the source-file checks use.
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
}
