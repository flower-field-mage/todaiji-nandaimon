import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// C10 estimate for the two movable fittings only. Never applied to surveyed members.
export const lanternLift=.36;
// All additional geometry is illustrative. Keep a separate group so sections,
// measurements and assembly paths can always operate on the source model alone.
export function facadeDetails(shadows:boolean, noise:T.Texture) {
  const root=new T.Group();
  root.name='C10 · 写真による推定補足';
  const groups=new Map<string,T.BufferGeometry[]>();
  function add(g:T.BufferGeometry, kind:string, color:string, x:number,y:number,z:number,rotation=0) {
    const geo=g.index ? g.toNonIndexed() : g;
    geo.rotateZ(rotation);
    geo.translate(x,y,z);
    const n=geo.attributes.position.count;
    const c=new T.Color(color),rgb=new Float32Array(n*3);
    for(let i=0;i<n;i++)c.toArray(rgb,3*i);
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind)!.push(geo);
    if(geo!==g)g.dispose();
  }
  function box(kind:string,color:string,x:number,y:number,z:number,w:number,h:number,d:number,bevel=.005,rot=0) {
    add(bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d),kind,color,x,y,z,rot);
  }
  const cap='#4f3a2a',dark='#382e26', patina='#6e6050', iron='#312c26';
  for(const sign of [-1,1]){
    const bay=sign*11.69696;
    // The cill in C10 is thicker than the board below it. Slats sit in front
    // of a recessed dark chamber, with a fine screen behind the timber.
    box('wood',dark,bay,5.745,5.394,4.46,.228,.243,.008);
    box('wood','#594538',bay,5.86,5.406,4.49,.056,.278,.006);
    for(const edge of [-1,1]){
      box('wood',dark,bay+edge*2.182,6.82,5.39,.094,1.91,.158,.006);
    }
    box('interior','#171512',bay,6.834,4.83,4.51,1.924,.026,0);
    for(let j=-7;j<=7;j++)box('metal',iron,bay+j*.279,6.834,5.214,.009,1.91,.008,0);
    for(let j=-3;j<=3;j++)box('metal',iron,bay,6.834+j*.246,5.21,4.45,.009,.01,0);
    // Deep, worn sill and staggered fasteners on the boarded enclosure.
    box('wood','#46372a',bay,.146,5.393,4.456,.154,.219);
    for(let j=0;j<11;j++)for(const edge of [-1,1]) {
      add(new T.CylinderGeometry(.016,.015,.014,8).rotateX(Math.PI/2),'metal',iron,
        bay+edge*2.08,.32+j*.50673,5.435);
    }
    const x=sign*12.40756, z=6.51393, lift=lanternLift;
    const ring=(y:number,r:number,thickness:number,colour:string)=>{
      add(new T.TorusGeometry(r,thickness,6,56).rotateX(Math.PI/2),'metal',colour,x,y+lift,z);
    };
    // C07 / C10 / C18. Vary the radius at each paper rib along the actual
    // section of the original lantern mesh, not along a cylindrical surrogate.
    const profile=[[-.715,.079],[-.6793,.229],[-.5935,.356],[-.4719,.418],[-.2288,.44],[.2717,.44],[.4862,.427],[.6435,.387],[.715,.286]];
    for(let j=-14;j<=14;j++){
      const y=j*.0415;
      const i=profile.findIndex(p=>p[0]>y);
      const [u,r]=profile[i-1],[v,s]=profile[i];
      ring(3.275+y,r+(s-r)*(y-u)/(v-u),.0036,j%6===0?'#a98a5f':'#c8b088');
    }
    ring(3.908,.389,.016,iron);
    ring(2.622,.276,.021,iron);
    add(new T.CylinderGeometry(.329,.293,.041,48),'metal',iron,x,3.976+lift,z);
    add(new T.CylinderGeometry(.152,.109,.054,36),'metal',iron,x,2.551+lift,z);
    add(new T.CylinderGeometry(.046,.054,.144,24),'metal',patina,x,2.47+lift,z);
    box('wood',dark,x,2.363+lift,6.261,.149,.119,1.02,.009);
    box('metal',iron,x,2.363+lift,6.768,.158,.126,.077,.008);
    box('stone','#887b66',x,.028,5.96,.283,.056,.688,.011);
    box('wood',cap,x,4.94+lift,z,.112,.123,1.593);
    box('wood',dark,x,4.262+lift,z,1.62,.106,1.026,.007);
    box('wood','#815e41',x,4.88+lift,7.29,.121,.18,.113,.012);
    for(const edge of [-1,1]){
      const tilt=-edge*Math.atan2(.82,1.53);
      box('metal',patina,x+.765*edge,4.63+lift,z,1.765,.041,1.545,.006,tilt);
      for(let j=0;j<7;j++){
        const t=.201+.205*j;
        box('wood',j%2?cap:'#654a33',x+t*edge,4.908-.536*t+lift,z,.066,.095,1.436,.004,tilt);
      }
      box('wood',cap,x+.743*edge,4.514+lift,6.038,1.616,.095,.111,.005,tilt);
      box('wood',cap,x+.743*edge,4.514+lift,7.02,1.616,.095,.111,.005,tilt);
    }
    // Beneath the four upper, 160 mm-deep tread slabs the original mesh is hollow.
    // Fill only the missing volume, without raising or extending the treads.
    for(let i=1;i<5;i++){
      const height=i*.16;
      box('stone','#847761',0,-.80+height*.5,sign*(12.19393-i*.40),19.185,height,.4,.002);
    }
    for(const side of [-1,1]){
      // C09/C10: plinth has dressed front panels between vertical stones.
      const start=10.078, end=19.89392;
      for(let i=0;i<3;i++){
        const x=side*(start+(end-start)*(i+.5)/3);
        box('stone',i===1?'#a59075':'#98856e',x,-.4,sign*10.411,
          (end-start)/3-.01,.671,.049,.01);
        box('stone','#ae9b80',x,-.735,sign*10.455,(end-start)/3-.012,.124,.178,.009);
        box('stone','#ac9b82',x,-.068,sign*10.461,(end-start)/3-.009,.09,.178,.007);
      }
      for(const x of [10.236,14.9,19.62])
        box('stone','#b5a48b',x*side,-.394,10.46*sign,.47,.566,.123,.012);
    }
  }
  const resources:T.Mesh[]=[];
  for(const [kind,list] of groups){
    const geo=mergeGeometries(list);
    list.forEach(g=>g.dispose());
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:kind==='metal'?.66:.91,metalness:kind==='metal'?.13:0});
    mat.name='C10_'+kind;
    mat.onBeforeCompile=(s)=>{
      s.uniforms.mottle={value:noise};
      s.vertexShader='varying vec3 siteP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=position;');
      s.fragmentShader='uniform sampler2D mottle; varying vec3 siteP;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 planeP=siteP.xy+siteP.z*vec2(.67,.32);
          vec4 grit=texture2D(mottle,planeP*.47);
          float stain=texture2D(mottle,planeP*vec2(${kind==='wood'?'.018,.23':'.041,.009'})).x;
          diffuseColor.rgb*=.56+.41*grit.r+.42*stain;
        `);
    };
    mat.customProgramCacheKey=()=>mat.name;
    const mesh=new T.Mesh(geo,mat);
    mesh.name=mat.name;
    mesh.castShadow=shadows&&kind!=='interior'; mesh.receiveShadow=true;
    mesh.raycast=()=>{};
    root.add(mesh); resources.push(mesh);
  }
  return {root,dispose:()=>resources.forEach(m=>{m.geometry.dispose();(m.material as T.Material).dispose();})};
}
