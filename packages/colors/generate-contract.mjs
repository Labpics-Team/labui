import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { badgePaints } from './authored-paints.mjs';
import { initializeNodeColors } from './engine.mjs';
import { CONTRASTS, THEMES, badgeTintColors, themeProfile } from './profile.mjs';
import { createThemeProgram } from './program.mjs';

export const RETIRED_ROLES = new Set([
  '--lab-fx-shadow-minor',
  '--lab-fx-shadow-ambient',
  '--lab-fx-shadow-penumbra',
  '--lab-fx-shadow-major',
]);

export async function generateBadgeTints() {
  await initializeNodeColors();
  const modes = {};
  for (const theme of THEMES) {
    for (const contrast of CONTRASTS) {
      const colors = await badgeTintColors(theme, contrast);
      try {
        const result = colors.resolve();
        if (!result.ok) {
          throw new Error(
            `Tinted Badge ${theme}/${contrast}: ${JSON.stringify(result.frame.diagnostics)}`,
          );
        }
        modes[`${theme}/${contrast}`] = badgePaints(result.values);
      } finally {
        colors.dispose();
      }
    }
  }
  return modes;
}

export async function generateContract(paints) {
  const tints = paints ?? (await generateBadgeTints());
  const body = (theme, contrast = 'normal') => {
    const program = createThemeProgram(theme, contrast, tints[`${theme}/${contrast}`]);
    try {
      return Object.entries(program.update())
        .map(([name, value]) => `  ${name}: ${value};`)
        .join('\n');
    } finally {
      program.dispose();
    }
  };
  const light = body('light');
  const dark = body('dark');
  const moreLight = body('light', 'more');
  const moreDark = body('dark', 'more');
  return `/* Generated from labui.config.json through @labpics/colors Program API.
   Run pnpm --filter @labpics/ui-colors generate. The same profile drives runtime scopes. */
:root,
[data-theme="light"] {
${light}
}
[data-theme="dark"] {
${dark}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not([data-theme="dark"]) {
${dark}
  }
}
:root[data-contrast="more"],
[data-theme="light"][data-contrast="more"] {
${moreLight}
}
[data-theme="dark"][data-contrast="more"] {
${moreDark}
}
@media (prefers-color-scheme: dark) {
  :root[data-contrast="more"]:not([data-theme="light"]):not([data-theme="dark"]) {
${moreDark}
  }
}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tints = await generateBadgeTints();
  const css = await generateContract(tints);
  const json = Object.entries(tints)
    .map(([mode, entries]) => {
      const paints = Object.entries(entries)
        .map(([name, paint]) => `    ${JSON.stringify(name)}: ${JSON.stringify(paint)}`)
        .join(',\n');
      return `  ${JSON.stringify(mode)}: {\n${paints}\n  }`;
    })
    .join(',\n');
  await writeFile(new URL('./badge-tints.generated.json', import.meta.url), `{\n${json}\n}\n`);
  await writeFile(new URL('./contract.css', import.meta.url), css);
  const path = new URL('./roles.json', import.meta.url);
  const taxonomy = JSON.parse(await readFile(path, 'utf8'));
  const existing = new Set(
    Object.entries(taxonomy.groups)
      .filter(
        ([name]) =>
          ![
            'AuthoredBadge',
            'AuthoredAvatar',
            'AuthoredCharts',
            'AuthoredChat',
            'ReadableText',
          ].includes(name),
      )
      .flatMap(([, roles]) => roles),
  );
  const roles = Object.keys(
    themeProfile('light', 'normal', undefined, tints['light/normal']).roles,
  );
  taxonomy.groups.AuthoredBadge = roles
    .filter((role) => role.startsWith('badge-'))
    .map((role) => `--lab-${role}`)
    .filter((role) => !existing.has(role));
  taxonomy.groups.AuthoredAvatar = roles
    .filter((role) => role.startsWith('avatar-'))
    .map((role) => `--lab-${role}`)
    .filter((role) => !existing.has(role));
  taxonomy.groups.AuthoredCharts = roles
    .filter((role) => role.startsWith('chart-series-'))
    .map((role) => `--lab-${role}`)
    .filter((role) => !existing.has(role));
  taxonomy.groups.AuthoredChat = roles
    .filter((role) => role.startsWith('chat-'))
    .map((role) => `--lab-${role}`)
    .filter((role) => !existing.has(role));
  taxonomy.groups.ReadableText = roles
    .filter((role) => role.endsWith('-readable'))
    .map((role) => `--lab-${role}`)
    .filter((role) => !existing.has(role));
  await writeFile(path, `${JSON.stringify(taxonomy, null, 2)}\n`);
}
