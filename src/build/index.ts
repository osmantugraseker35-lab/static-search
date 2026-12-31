import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

import { assemble, type Built, type Source } from './assemble.ts';

export type { Source } from './assemble.ts';

/** Diske yazılacak dizin: dosyalar sıkıştırılmış, adları içeriklerinden türer. */
export function buildIndex(sources: Source[]): Built {
  return assemble(sources, {
    name: (prefix, data) => `${prefix}-${createHash('sha256').update(data).digest('hex').slice(0, 10)}.gz`,
    pack: (data) => gzipSync(data, { level: 9 }),
  });
}
