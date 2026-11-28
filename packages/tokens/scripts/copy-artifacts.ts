/**
 * Copy the generated CSS/DTCG and authored component profile into `dist/`
 * after tsup has built the JS/types, so the package's `./tokens.css`,
 * `./components.json`, `./tokens.dtcg.json`, `./motion.css` and
 * `./motion.dtcg.json` exports resolve for consumers.
 */
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const generated = join(here, '..', 'src', 'generated');
const dist = join(here, '..', 'dist');

function main(): void {
  mkdirSync(dist, { recursive: true });
  for (const file of ['tokens.css', 'tokens.dtcg.json', 'motion.css', 'motion.dtcg.json']) {
    copyFileSync(join(generated, file), join(dist, file));
  }
  copyFileSync(join(here, '..', 'src', 'components.json'), join(dist, 'components.json'));
  process.stdout.write('tokens: copied css, dtcg and component profile to dist\n');
}

main();
