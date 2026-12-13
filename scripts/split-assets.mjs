// Private static hosts may cap a single response. Preserve the exact GLB bytes.
import { mkdir, readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
const dir = path.resolve(process.argv[2] || 'dist/photo');
await mkdir(dir, {recursive:true});
const limit = 20 * 1024 * 1024, chunkSize = 12 * 1024 * 1024;
const index = JSON.parse(await readFile(path.join(dir,'asset-index.json'),'utf8').catch(()=>'{}'));
for (const name of await readdir(dir)) {
  if (!name.endsWith('.glb')) continue;
  const bytes = await readFile(path.join(dir, name));
  if (bytes.length < 1024 * 1024) continue;
  const gzip = gzipSync(bytes, {level:6});
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (gzip.length < limit) {
    const file = name + '.gz';
    await writeFile(path.join(dir, file), gzip);
    index[name] = {size:bytes.length, sha256, gzip:file};
    await unlink(path.join(dir, name));
    continue;
  }
  const parts = [];
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const filename = name + '.part' + String(parts.length + 1).padStart(2, '0');
    await writeFile(path.join(dir, filename), bytes.subarray(offset, offset + chunkSize));
    parts.push(filename);
  }
  index[name] = {size:bytes.length, sha256, parts};
  await unlink(path.join(dir, name));
}
await writeFile(path.join(dir, 'asset-index.json'), JSON.stringify(index));
