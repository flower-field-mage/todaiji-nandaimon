import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
const base = import.meta.env.BASE_URL + 'photo/';
type SplitAsset = { size: number; gzip?: string; parts?: string[] };
let index: Promise<Record<string, SplitAsset>> | undefined;

async function read(name: string, signal?: AbortSignal) {
  const response = await fetch(base + name, { signal });
  if (!response.ok) throw new Error(name + ' (' + response.status + ')');
  return response;
}
export async function assetBytes(name: string, signal?: AbortSignal): Promise<ArrayBuffer> {
  if (!index) index = read('asset-index.json').then(r => r.json()).catch(() => ({}));
  const entry = (await index)[name];
  if (!entry) return (await read(name, signal)).arrayBuffer();
  if (entry.gzip) {
    const bytes = new Uint8Array(await (await read(entry.gzip, signal)).arrayBuffer());
    if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
      if(bytes.byteLength === entry.size) return bytes.buffer;
      throw new Error('Invalid compressed asset: ' + name);
    }
    const stream = new Blob([bytes]).stream();
    const result = typeof DecompressionStream === 'function'
      ? await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : Uint8Array.from(gunzipSync(bytes)).buffer;
    if(result.byteLength!==entry.size) throw new Error('Incomplete asset: ' + name);
    return result;
  }
  const result = new Uint8Array(entry.size);
  let offset = 0;
  for (const part of entry.parts || []) {
    const bytes = new Uint8Array(await (await read(part, signal)).arrayBuffer());
    result.set(bytes, offset); offset += bytes.byteLength;
  }
  if (offset !== result.byteLength) throw new Error('Incomplete asset: ' + name);
  return result.buffer;
}
export async function downloadAsset(name: string) {
  const a = document.createElement('a');
  if (name.endsWith('.glb')) {
    const blob = new Blob([await assetBytes(name)], { type: 'model/gltf-binary' });
    a.href = URL.createObjectURL(blob);
    window.setTimeout(() => URL.revokeObjectURL(a.href), 90000);
  } else {
    a.href = base + name;
  }
  a.download = name; a.click();
}
