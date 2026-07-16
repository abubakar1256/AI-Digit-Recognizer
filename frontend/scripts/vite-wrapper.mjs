import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const binarySource = join(
  dirname(fileURLToPath(new URL('../node_modules/@esbuild/win32-x64/package.json', import.meta.url))),
  'esbuild.exe',
);
const binaryTarget = join(tmpdir(), 'esbuild.exe');

if (existsSync(binarySource)) {
  try {
    mkdirSync(dirname(binaryTarget), { recursive: true });
    copyFileSync(binarySource, binaryTarget);
    process.env.ESBUILD_BINARY_PATH = binaryTarget;
  } catch {
    process.env.ESBUILD_BINARY_PATH = binarySource;
  }
}

await import('../node_modules/vite/bin/vite.js');
