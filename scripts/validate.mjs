import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const outfile = path.join(os.tmpdir(), 'nandaimon-validate.mjs');
await build({ entryPoints: ['scripts/validate.ts'], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'warning', define: { 'import.meta.env.MODE': '"node"' } });
execFileSync(process.execPath, [outfile, process.argv[2] ?? 'docs'], { stdio: 'inherit' });
