import { type Options, defineConfig } from 'tsup';
import { writeCommonJSFacades } from './scripts/packages/dual-entry.js';

/**
 * Shared tsup preset for LabUI library packages.
 *
 * One ESM implementation, with CJS facades and matching type declarations.
 * Each package re-exports this with its own entry if it needs to override.
 *
 * Perf (extreme): minify + treeshake + esbuild opts (legal none) to push published
 * JS as small as possible (target 15%+ smaller react entry etc). sideEffects audit
 * in packages complements (pure JS reexports shakeable).
 * Consumers' bundlers further minify; this cuts install/parse.
 */
export function libraryPreset(overrides: Options = {}): Options {
  const afterBuild = overrides.onSuccess;
  return {
    entry: ['src/index.ts'],
    dts: true,
    sourcemap: true,
    clean: true,
    treeshake: true,
    minify: true,
    target: 'es2022',
    esbuildOptions(options) {
      options.legalComments = 'none';
      options.treeShaking = true;
    },
    ...overrides,
    format: ['esm'],
    async onSuccess() {
      await writeCommonJSFacades();
      if (typeof afterBuild === 'function') return afterBuild();
      if (afterBuild) throw new Error('SDK after-build hooks must use the callback API');
    },
  };
}

export default defineConfig(libraryPreset());
