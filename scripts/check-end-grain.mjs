// Compare positions, not numeric vertex IDs. Each primitive owns its accessor.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
for (const tier of ['light','std','high','complete']) {
  const file=gunzipSync(fs.readFileSync('public/photo/nandaimon_'+tier+'.glb.gz'));
  const end=20+file.readUInt32LE(12);
  const doc=JSON.parse(file.subarray(20,end));
  const binary=file.subarray(end+8);
  const buffers=new Map();
  function data(id) {
    const a=doc.accessors[id], v=doc.bufferViews[a.bufferView];
    const ext=v.extensions?.EXT_meshopt_compression;
    let bytes=buffers.get(v);
    if (!bytes) {
      if (ext) {
        const {byteOffset=0,byteLength,count,byteStride,mode,filter}=ext;
        bytes=new Uint8Array(count*byteStride);
        MeshoptDecoder.decodeGltfBuffer(bytes,count,byteStride,binary.subarray(byteOffset,byteOffset+byteLength),mode,filter);
      } else bytes=binary.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
      buffers.set(v,bytes);
    }
    const Type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];
    const dim=a.type==='VEC3'?3:1;
    if(!Type || v.byteStride && v.byteStride!==dim*Type.BYTES_PER_ELEMENT) throw Error('Unexpected accessor layout');
    return new Type(bytes.buffer,bytes.byteOffset+(a.byteOffset||0),a.count*dim);
  }
  function keys(p) {
    const pos=data(p.attributes.POSITION), idx=data(p.indices), vertex=[], list=[];
    for(let i=0;i<pos.length;i+=3)vertex.push([pos[i],pos[i+1],pos[i+2]].map(x=>Math.round(x*1e5)).join(','));
    for(let j=0;j<idx.length;j+=3)list.push([vertex[idx[j]],vertex[idx[j+1]],vertex[idx[j+2]]].sort().join('/'));
    return list;
  }
  let triangles=0, duplicates=0;
  for(const {primitives} of doc.meshes) {
    const caps=primitives.filter(p=>doc.materials[p.material].name==='M_木部_木口');
    if(!caps.length)continue;
    const body=new Set(primitives.filter(p=>!caps.includes(p)).flatMap(keys));
    for(const face of caps.flatMap(keys)) {
      triangles++;
      if(body.has(face))duplicates++;
    }
  }
  console.log({tier,triangles,duplicates});
  if(!triangles || duplicates)process.exitCode=1;
}
