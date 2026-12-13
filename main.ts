import { readFileSync, readdirSync, rmdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyGame() {
  const src = resolve('./game');
  const dest = resolve(outputDir, 'game');
  
  if (existsSync(dest)) {
    const cleanup = (dir) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (existsSync(path)) {
          if (readdirSync(path, { withFileTypes: true }).some(e => e.isDirectory())) {
            cleanup(path);
          }
        }
        if (existsSync(path) && readdirSync(path, { withFileTypes: true }).length === 0) {
          rmdirSync(path, { recursive: true });
        }
      }
    };
    cleanup(dest);
  }
  
  mkdirSync(dest, { recursive: true });
  
  const walk = (srcDir, destDir) => {
    for (const entry of readdirSync(srcDir)) {
      const srcPath = join(srcDir, entry);
      const destPath = join(destDir, entry);
      const stat = existsSync(srcPath) ? require('node:fs').statSync(srcPath) : null;
      if (stat?.isDirectory()) {
        mkdirSync(destPath, { recursive: true });
        walk(srcPath, destPath);
      } else {
        writeFileSync(destPath, readFileSync(srcPath));
      }
    }
  };
  
  walk(src, dest);
}

function writeDossier() {
  mkdirSync(outputDir, { recursive: true });
  
  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648
  };
  
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

copyGame();
writeDossier();
console.log('Build complete');