// Lantern Tide — make.fun entry hand-in (Node 22, standard library only, deterministic).
// Copies game/ and screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryDeterministic(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true, force: true });
}

mkdirSync(outDir, { recursive: true });
copyDirectoryDeterministic(join(rootDir, 'game'), join(outDir, 'game'));
copyDirectoryDeterministic(join(rootDir, 'screenshots'), join(outDir, 'screenshots'));

try {
  const dossierBytes = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Lantern Tide dossier error: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
