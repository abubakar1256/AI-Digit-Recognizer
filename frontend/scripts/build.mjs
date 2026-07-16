import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distDir = join(root, 'dist');
const distAssetsDir = join(distDir, 'assets');
const tailwindCli = join(root, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
const esbuildBinary = join(root, 'node_modules', '@esbuild', 'win32-x64', 'esbuild.exe');

mkdirSync(distAssetsDir, { recursive: true });

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Digit Recognizer</title>
    <meta
      name="description"
      content="Draw handwritten digits and recognize them with a CNN-powered AI model."
    />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body class="bg-surface-950 text-slate-100 antialiased">
    <div id="root"></div>
    <script type="module" src="/assets/main.js"></script>
  </body>
</html>`;

const tailwindResult = spawnSync(
  process.execPath,
  [
    tailwindCli,
    '-i',
    join(root, 'src', 'styles.css'),
    '-o',
    join(distDir, 'styles.css'),
    '--minify',
  ],
  {
    stdio: 'inherit',
  },
);

if (tailwindResult.status !== 0) {
  process.exit(tailwindResult.status ?? 1);
}

const esbuildResult = spawnSync(esbuildBinary, [
  join(root, 'src', 'main.tsx'),
  '--bundle',
  '--format=esm',
  '--platform=browser',
  '--target=es2020',
  '--outfile=' + join(distAssetsDir, 'main.js'),
  '--loader:.png=file',
  '--loader:.jpg=file',
  '--loader:.jpeg=file',
  '--loader:.svg=file',
], { stdio: 'inherit' });

if (esbuildResult.status !== 0) {
  process.exit(esbuildResult.status ?? 1);
}

writeFileSync(join(distDir, 'index.html'), html, 'utf8');
