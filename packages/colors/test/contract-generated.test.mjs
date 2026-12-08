// Гейт регенерационной дисциплины: contract.css на диске обязан быть
// байт-в-байт тем, что генерирует движок СЕЙЧАС (опубликованный пакет +
// паспорт + Figma-якорь). Дрейф любого из трёх источников без регенерации —
// красный тест, а не тихое расхождение файла с движком.
//
// Независимость истины не теряется: золотая сверка (golden-parity) меряет
// движок против ЗАМОРОЖЕННОГО якоря; здесь меряется только дисциплина
// артефакта.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import tints from '../badge-tints.generated.json' with { type: 'json' };
import { RETIRED_ROLES, generateBadgeTints, generateContract } from '../generate-contract.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const contractPath = join(here, '..', 'contract.css');
const referencePath = join(here, '..', 'figma-reference.css');

describe('сгенерированный контракт', () => {
  it('снимок Badge и CSS-контракт совпадают со свежим решением', async () => {
    const freshTints = await generateBadgeTints();
    expect(tints).toEqual(freshTints);
    const disk = (await readFile(contractPath, 'utf8')).replace(/\r\n/g, '\n');
    const fresh = (await generateContract(freshTints)).replace(/\r\n/g, '\n');
    expect(disk).toBe(fresh);
  });

  it('покрытие якоря полное: ни одна переменная не потеряна', async () => {
    const names = (css) => new Set([...css.matchAll(/(--lab-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    const anchor = names(await readFile(referencePath, 'utf8'));
    const contract = names(await readFile(contractPath, 'utf8'));
    const lost = [...anchor].filter((n) => !contract.has(n) && !RETIRED_ROLES.has(n)); // снятые с контракта роли (ADR-0007) легально отсутствуют
    expect(lost, 'переменные якоря, потерянные генерацией').toEqual([]);
  });
});
