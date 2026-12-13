// Rasterise actual transformed component surfaces, not their bounding boxes.
// The photographic model is static only when completely assembled.
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
const root='public/photo/';
const bytes=gunzipSync(fs.readFileSync(root+'nandaimon_high.glb.gz'));
const end=20+bytes.readUInt32LE(12);
const doc=JSON.parse(bytes.subarray(20,end));
const bin=bytes.subarray(end+8), buffers=new Map();
function read(id){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];
  let data=buffers.get(v);
  if(!data){
    const ext=v.extensions?.EXT_meshopt_compression;
    if(ext){
      const {byteOffset=0,byteLength,count,byteStride,mode,filter}=ext;
      data=new Uint8Array(count*byteStride);
      MeshoptDecoder.decodeGltfBuffer(data,count,byteStride,bin.subarray(byteOffset,byteOffset+byteLength),mode,filter);
    }else data=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
    buffers.set(v,data);
  }
  const C=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];
  const n=a.type==='VEC3'?3:1;
  if(!C || v.byteStride && v.byteStride!==n*C.BYTES_PER_ELEMENT) throw Error('Incompatible buffer');
  return new C(data.buffer,data.byteOffset+(a.byteOffset||0),a.count*n);
}
const W=480,H=288,D=288, pitch=3/32;
const field=new Uint8Array(W*H*D);
let count=0, meshes=0;
function dot(x,y,z){
  x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);
  if(x>=0&&x<W&&y>=0&&y<H&&z>=0&&z<D)field[(z*H+y)*W+x]=255;
}
function triangle(a,b,c){
  const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))*1.45));
  for(let i=0;i<=n;i++){
    const t=i/n,x=a.x+t*(b.x-a.x),y=a.y+t*(b.y-a.y),z=a.z+t*(b.z-a.z);
    for(let j=0;j<=n-i;j++)dot(x+(c.x-a.x)*j/n,y+(c.y-a.y)*j/n,z+(c.z-a.z)*j/n);
  }
  count++;
}
const offset=new Vector3(W/2,12,D/2);
function walk(i,parent){
  const obj=doc.nodes[i];
  if(obj.name?.startsWith('南面提灯_') || obj.name==='地盤'||obj.name?.startsWith('原型_')||obj.extras?.prototype)return;
  const m=new Matrix4();
  if(obj.matrix)m.fromArray(obj.matrix);
  else m.compose(new Vector3(...obj.translation||[0,0,0]),new Quaternion(...obj.rotation||[0,0,0,1]),new Vector3(...obj.scale||[1,1,1]));
  m.premultiply(parent);
  if(obj.mesh!=null){
    meshes++;
    for(const p of doc.meshes[obj.mesh].primitives){
      if(doc.materials[p.material].name==='M_金網')continue;
      const positions=read(p.attributes.POSITION),indices=read(p.indices),v=[];
      for(let k=0;k<positions.length;k+=3)v.push(new Vector3().fromArray(positions,k).applyMatrix4(m).divideScalar(pitch).add(offset));
      for(let k=0;k<indices.length;k+=3)triangle(v[indices[k]],v[indices[k+1]],v[indices[k+2]]);
    }
  }
  for(const kid of obj.children||[])walk(kid,m);
}
for(const i of doc.scenes[doc.scene||0].nodes)walk(i,new Matrix4());
const occupied=field.reduce((a,b)=>a+Number(b>0),0);
console.log({meshes,triangles:count,occupied});
if(meshes<10000||occupied<180000||occupied>4000000)throw Error('Check model orientation');
const file='joinery.bin',index=JSON.parse(fs.readFileSync(root+'asset-index.json'));
const zipped=gzipSync(field,{level:7});
fs.writeFileSync(root+file+'.gz',zipped);
index[file]={size:field.length,gzip:file+'.gz'};
fs.writeFileSync(root+'asset-index.json',JSON.stringify(index));
console.log(zipped.length+' compressed bytes');
