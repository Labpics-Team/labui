import { installWindowOnGlobal } from '@lit-labs/ssr/lib/dom-shim.js';

// Synchronous: element modules imported after an SSR entry must see the registry.
// Preserve a registry already installed by the other ESM/CJS entry.
// The shim also supplies a fetch fallback; it must not replace the host's fetch.
installWindowOnGlobal({
  ...(typeof customElements === 'undefined' ? {} : { customElements }),
  ...(typeof globalThis.fetch === 'function' ? { fetch: globalThis.fetch } : {}),
});
