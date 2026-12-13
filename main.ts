// Main entry point for building game dossier
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Resolve repo root from this module's location
const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));

// Output directory from environment variable or default
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create output directory recursively if it doesn't exist
mkdirSync(outputDir, { recursive: true });

// Copy game/ directory into output
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });

// Copy screenshots/ directory if it exists
const screenshotsSrc = join(repoRoot, 'screenshots');
const screenshotsDest = join(outputDir, 'screenshots');
try {
  cpSync(screenshotsSrc, screenshotsDest, { recursive: true });
} catch {
  // screenshots/ may not exist, which is fine
}

// Dossier capacity limits
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Build the dossier
try {
  const dossier = buildDossier(outputDir, dossierCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('TIDELIGHT dossier written');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}