import * as T from 'three';

// Linear data, shared across batches. Mipmaps filter the fibres on distant eaves.
function noiseField() {
  const pixels = new Uint8Array(256 * 256 * 4);
  let state = 1729;
  for (let i = 0; i < pixels.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    pixels[i] = state >>> 24;
  }
  const tex = new T.DataTexture(pixels, 256, 256);
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const common = `
varying vec3 localPoint, worldP, worldNormal;
varying float variation;
varying vec3 faceNormal;
`;
const vertex = `
// Draw ID maps to the stable instance slot, even when visibility or sorting changes.
float slot = 0.0;
#ifdef USE_BATCHING
  slot = getIndirectIndex(gl_DrawID);
#elif defined(USE_INSTANCING)
  slot = float(gl_InstanceID);
#endif
variation = fract(0.313 + slot * 0.618034);
localPoint = position;
faceNormal = normal;
`;
const functions = `
uniform sampler2D fibres;
vec4 field(vec2 p) { return texture2D(fibres, p/256.0); }
`;
function timber(board:boolean) {
  return `
  vec2 p = vMapUv * vec2(2.,1.) + vec2(31.9,9.73)*variation;
  float shelter = smoothstep(-.25,.85,-worldNormal.y);
  // Knot centres are in member coordinates, one sparse cell per ~1.8 m.
  vec2 parcel = p/vec2(1.8,.31);
  vec4 knotNoise = field(floor(parcel)+.5);
  vec2 eye = (fract(parcel)-.5-.42*(knotNoise.xy-.5))*vec2(1.8,.31);
  float kDist = length(eye*vec2(.54,1.));
  float knot = smoothstep(.38,.8,knotNoise.w)*exp(-kDist*21.);
  p.y -= eye.y*knot*1.82;
  vec4 grainMask = field(p * vec2(2.9,9.));
  // Drift of the growth lines, punctuated by checks and soft silvered fibres.
  p.y += .020*grainMask.b + .006*field(p*vec2(5.,17.)).r;
  vec4 wide = field(p*vec2(1.8,42.));
  vec4 narrow = field(p*vec2(6.,208.));
  vec4 strand = field(p*vec2(23.,675.));
  // Broken longitudinal splits and lighter latewood. Fade at subpixel scale.
  float phase = 112.*p.y + wide.a*.34 + .72*grainMask.g;
  float line = abs(sin(phase+2.6*knot));
  float crisp = (1.-smoothstep(.10,.80,fwidth(phase)));
  float checks = smoothstep(.58,.81,narrow.b*.45 + wide.r*.55)
    *(1.-smoothstep(.03,.24,line))*crisp;
  float groove = (1.-smoothstep(.02,.22,line))*crisp;
  float flecks = field(p*vec2(170.,270.)).a;
  float wear = .40*wide.g + .22*grainMask.g + .23*narrow.g + .15*strand.g;
  float silver = smoothstep(.30,.87,wear);
  vec3 heart = mix(vec3(.083,.048,.032),vec3(.322,.269,.222),silver);
  float stain = .44*grainMask.r + .29*wide.b + .16*narrow.r + .11*flecks;
  float abrasion = field(p*vec2(47.,89.)).r;
  float pigment = smoothstep(.628,.778,stain+.052*shelter+.27*(abrasion-.5)+.07*(variation-.5));
  vec3 wood = mix(heart,vec3(.294,.075,.042),pigment*.77);
  wood *= (.63 + .16*wide.a + .28*strand.a + .30*flecks - .45*checks - .15*groove);
  wood *= .79+.34*variation;
  wood *= 1.-.72*knot-.43*checks;
  float edgeLight = .8*(1.-smoothstep(.02,.31,abs(worldNormal.y)))+.2;
  wood += vec3(.068,.061,.052)*edgeLight*smoothstep(.65,.86,wear);
  // Preserve only a faint luminance trace of the photographic albedo.
  float detail = dot(diffuseColor.rgb, vec3(.30,.59,.11));
  diffuseColor.rgb = wood * (.84 + 1.36*min(detail,.30));
  ${board ? 'diffuseColor.rgb = mix(heart*.43,vec3(detail)*vec3(1.22,.93,.78),.33)*(.71+.42*variation-.32*checks-.13*groove+.22*flecks-.45*knot);' : ''}
  `;
}
const endGrain = `
  vec2 q = vMapUv-.5 + vec2(.14,-.08)+.12*(variation-.5);
  vec4 n = field(q*9.);
  float r = length(q * vec2(.95,1.04))+.018*(n.b-.5);
  float ring = sin(164.*r+2.5*n.r)*(1.-smoothstep(.004,.025,fwidth(r)));
  float angle = atan(q.y,q.x);
  float split = smoothstep(.964,.999,cos(7.*angle+variation*12.+.25*n.g))*smoothstep(.23,.48,r)
    *(1.-smoothstep(.003,.018,fwidth(r)));
  float old = dot(diffuseColor.rgb,vec3(.3,.59,.11));
  diffuseColor.rgb = vec3(.162,.121,.095)*(.73+.18*n.g+.11*ring-.35*split+.21*variation)
    + min(.23,old)*vec3(.23,.20,.18);
`;
const plaster = `
  vec2 st = vec2(abs(worldNormal.x)>.6?worldP.z:worldP.x,worldP.y);
  float streak = field(st*vec2(49.,2.9)).r;
  float wash = field(st*1.27).g;
  float dust = field(st*11.).b;
  float lime = field(st*81.).a;
  float patina = .70+.19*wash+.12*streak+.11*variation+.11*lime;
  vec3 mud = mix(vec3(.334,.245,.158),vec3(.66,.574,.434),wash*.58+dust*.42);
  diffuseColor.rgb = mix(diffuseColor.rgb,mud,.72)*patina;
`;
const paper = `
  float h = abs(localPoint.y);
  float rim = smoothstep(.669,.681,h);
  float rib = sin(localPoint.y*162.)*(1.-smoothstep(.009,.034,fwidth(localPoint.y)));
  diffuseColor.rgb = mix(diffuseColor.rgb*mix(vec3(1.14,1.10,1.02),vec3(.70,.51,.33),.72*smoothstep(.32,.65,h))*(.99+.078*rib),vec3(.026,.020,.016),rim);
`;


// World coordinates in metres. Use the geometric normal for visibility,
// keeping the sampled point independent of the material's normal map.
const contact = `
uniform highp sampler3D joinery;
uniform float occlude;
float density(vec3 p, float level){
  return textureLod(joinery,(p+vec3(22.5,1.125,13.5))/vec3(45.,27.,27.),level).r;
}
float cavity(vec3 p,vec3 n){
  if(occlude<.5) return 1.;
  float closeUp=density(p+n*.145,1.18);
  float medium=density(p+n*.30,2.24);
  float broad=density(p+n*.67,3.38);
  float overhang=density(p+n*.62+vec3(0.,.82,0.),4.1);
  return max(.31,exp(-1.30*max(0.,closeUp-.038)-1.05*medium-.94*broad-.87*overhang));
}
`;

const column = `
  vec2 v=vec2(vMapUv.y,vMapUv.x*2.);
  vec4 bleached=field(v*vec2(7.,1.27));
  vec4 streaks=field(v*vec2(54.,2.3));
  vec4 fibre=field(v*vec2(241.,10.5));
  float thins=field(v*vec2(443.,86.)).r;
  float shade=dot(diffuseColor.rgb,vec3(.33,.56,.11));
  float fade=bleached.y*.29+streaks.x*.39+fibre.z*.32;
  // Weathering in C07/C09: a lighter contact band above the darker foot.
  float foot=worldP.y+.58*(streaks.g-.50)+.33*(fibre.b-.5)+.67*(bleached.r-.5);
  float polish=smoothstep(.16,.75,foot)*(1.-smoothstep(1.28,2.05,foot));
  float silver=smoothstep(5.6,7.75,foot)*smoothstep(.46,.84,fade);
  float check=smoothstep(.75,.95,streaks.a*.46+fibre.r*.54);
  vec3 base=mix(vec3(.049,.031,.023),vec3(.156,.120,.096),fade);
  base=mix(base,vec3(.373,.201,.100)*(.72+.65*fade),.88*polish);
  base=mix(base,vec3(.316,.283,.24),silver*.86);
  diffuseColor.rgb=(base*(.58+.24*bleached.g+.24*fibre.b+.19*thins-.52*check)+
    .33*min(.32,shade)*vec3(1.03,.91,.78))*mix(.49,1.,smoothstep(.08,.48,worldP.y));
`;

const tile = `
  vec4 minerals=field(worldP.xz*vec2(2.,4.)+worldP.y);
  vec4 pores=field(vMapUv*57.);
  float oldTile=dot(diffuseColor.rgb,vec3(.33,.56,.11));
  float luma=.044+.58*min(oldTile,.16)+.024*minerals.g+.018*pores.r;
  float ash=smoothstep(.51,.82,.56*minerals.a+.23*minerals.b+.21*pores.r);
  diffuseColor.rgb=luma*mix(vec3(.79,.87,.96),vec3(1.17,1.17,1.10),ash)*
    (.77+.39*variation+.10*pores.a);
`;

const stone = `
  vec3 n=abs(faceNormal);
  vec2 st=n.y>.55?worldP.xz:vec2(n.x>.6?worldP.z:worldP.x,worldP.y);
  vec4 aggregate=field(st*132.), scales=field(st*13.7);
  float runoff=field(st*vec2(11.,.67)).g;
  float mottling=field(st*1.7).a;
  float lum=dot(diffuseColor.rgb,vec3(.33,.56,.11));
  vec3 ashlar=mix(vec3(.297,.242,.184),vec3(.52,.478,.413),mottling);
  float age=smoothstep(.25,.79,scales.g*.30+runoff*.38+aggregate.b*.32);
  diffuseColor.rgb=mix(ashlar,vec3(lum)*vec3(1.18,1.07,.92),.28)
    *(.70+.26*aggregate.a+.18*scales.r+.12*variation+.14*mottling-.23*age);
  float course=step(.002,abs(worldP.y))*step(worldP.y,.065);
  diffuseColor.rgb*=1.-course*(.21+.18*runoff+.10*age);
  if(n.y>.91 && abs(worldP.y)<.004){
    vec2 paving=st/vec2(1.49,.861);
    paving.x+=mod(floor(paving.y),2.)*.5;
    vec2 edge=abs(fract(paving+.0009*(scales.xy-.5))-.5);
    float gap=smoothstep(.495-min(.10,fwidth(paving.y)*.42),.50,max(edge.x,edge.y));
    float block=field(floor(paving)+.5).r;
    diffuseColor.rgb*=(.80+.21*block)*(1.-gap*.32*(1.-smoothstep(.02,.12,fwidth(paving.y))));
    vec2 columnDist=vec2(min(abs(abs(st.x)-3.),min(abs(abs(st.x)-9.),abs(abs(st.x)-14.394))),
      min(abs(st.y),abs(abs(st.y)-5.394)));
    diffuseColor.rgb*=mix(.48,1.,smoothstep(.41,1.12,length(columnDist)));
  }
`;

const approach = `
  vec2 groundP=worldP.xz;
  vec4 gravel=field(groundP*136.);
  vec4 fine=field(groundP*23.);
  vec4 stain=field(groundP*1.85);
  vec4 drift=field(groundP*.36);
  vec2 cell=groundP/vec2(1.15,.65);
  cell.x+=mod(floor(cell.y),2.)*.5;
  vec2 rim=abs(fract(cell+.004*(fine.xy-.5))-.5);
  float widthCell=fwidth(groundP.y);
  float joint=smoothstep(.488-min(.064,.39*widthCell),.50,max(rim.x,rim.y))*(1.-smoothstep(.04,.22,widthCell));
  vec4 stoneTone=field(floor(cell)+.5);
  vec3 slab=mix(vec3(.34,.292,.233),vec3(.59,.542,.464),stoneTone.r*.5+stain.g*.23+drift.b*.27);
  slab*=.80+.23*gravel.a+.16*fine.b-.32*joint;
  float loose=smoothstep(9.55,10.15,abs(groundP.x)+.33*stain.a);
  float yard=smoothstep(15.,20.,abs(groundP.y));
  vec3 sand=mix(vec3(.28,.222,.152),vec3(.54,.48,.392),.24*stain.g+.28*drift.r+.30*gravel.g+.18*fine.r);
  vec3 path=mix(slab,sand,loose*(.57+.41*yard));
  diffuseColor.rgb=mix(diffuseColor.rgb*.72,path,.9);
  vec2 off=abs(groundP)-vec2(19.9,10.4);
  float edgeDistance=min(length(max(off,vec2(0.))),length(max(abs(groundP)-vec2(10.,12.38),vec2(0.))));
  diffuseColor.rgb*=1.-.57*exp(-edgeDistance*1.7);
`;
export function finishSurfaces(materials:Set<T.Material>, occupancy?:ArrayBuffer) {
  const noise=noiseField(), horizon=new T.Color('#d0c9bb'), occlude={value:1};
  const grid=occupancy?.byteLength===480*288*288 ?
    new T.Data3DTexture(new Uint8Array(occupancy),480,288,288) : undefined;
  if(grid){
    grid.format=T.RedFormat;
    grid.minFilter=T.LinearMipmapLinearFilter;
    grid.magFilter=T.LinearFilter;
    grid.generateMipmaps=true;
    grid.needsUpdate=true;
  }
  for(const m of materials) {
    if (!(m instanceof T.MeshStandardMaterial)) continue;
    const name=m.name;
    const ground=name.includes('地面_砂利');
    const board=name.includes('木部_板');
    const wood=board || name.includes('丹残り');
    const end=name.includes('木口');
    const wall=name.includes('漆喰');
    const lamp=name.includes('提灯');
    const post=name.includes('木部_柱');
    const clay=name==='M_瓦';
    const granite=name.includes('花崗岩');
    const old=name.includes('木部_古色');
    if (!(ground||wood||end||wall||lamp||post||clay||granite||old))continue;
    const recipe=ground ? approach : wood ? timber(board) : end ? endGrain : wall ? plaster :
      post ? column : lamp ? paper : clay ? tile : granite ? stone : '';
    const contacts=!!grid && !ground && !clay && !lamp;
    m.normalScale.setScalar(ground?.27:clay?.39:end?.23:.40);
    m.aoMapIntensity=.66;
    if (m instanceof T.MeshPhysicalMaterial) m.specularIntensity=wall?.20:clay?.69:.32;
    m.customProgramCacheKey=()=> 'nara-2/'+name+'/'+contacts;
    m.onBeforeCompile=shader=>{
      shader.uniforms.fibres={value:noise};
      shader.uniforms.horizonTint={value:horizon};
      if(contacts) {
        shader.uniforms.joinery={value:grid};
        shader.uniforms.occlude=occlude;
      }
      shader.vertexShader=common+shader.vertexShader
        .replace('#include <batching_vertex>', '#include <batching_vertex>\n'+vertex)
        .replace('#include <project_vertex>', `
          #include <project_vertex>
          worldP=(vec4(mvPosition.xyz-viewMatrix[3].xyz,0.)*viewMatrix).xyz;
          worldNormal=normalize(transformedNormal*mat3(viewMatrix));
        `);
      shader.fragmentShader=common+functions+(contacts?contact:'')+'uniform vec3 horizonTint;\n'+shader.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n'+recipe)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n'+
          (wood?'roughnessFactor=.78+.13*wide.r;':clay?'roughnessFactor=.54+.18*minerals.g;':
            end||wall||granite||ground?'roughnessFactor=.91;':''));
      if(contacts)shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        float occ=cavity(worldP,normalize(worldNormal));
        reflectedLight.indirectDiffuse*=occ;
        reflectedLight.indirectSpecular*=occ;
      `);
      if(lamp)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 crest=vec2(fract(vMapUv.x*2.)*.5+.25,vMapUv.y);
        crest=(crest-vec2(.5,.44))*vec2(1.15,1.14)+vec2(.5,.44);
        diffuseColor*=texture2D(map,clamp(crest,vec2(.01),vec2(.99)));
      `);
      if(wood||post)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        #if defined(USE_NORMALMAP_TANGENTSPACE)
          normal=normalize(normal+tbn[1]*(${post?'.19*(fibre.x-.5)-.12*check':'.19*(strand.r-.5)+.09*groove-.13*checks'}));
        #endif
      `);
      if(ground) shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',`
        gl_FragColor.rgb=mix(gl_FragColor.rgb,horizonTint,smoothstep(19.,69.,length(worldP.xz)));
        #include <colorspace_fragment>
      `);
    };
  }
  return {noise,horizon,grid,occlude};
}
