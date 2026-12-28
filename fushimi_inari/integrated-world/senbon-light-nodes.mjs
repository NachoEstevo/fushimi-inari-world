import * as THREE from 'three/webgpu';
import {float,materialColor,mix,texture,uniform,uv,vec3,vec4} from 'three/tsl';

// The atlas is data, not a colour photograph. A missing optional image keeps
// the shared granite and gravel materials, including the pebble bump map.
export async function loadSenbonLight(){
  if(typeof globalThis.document?.createElementNS!=='function')return null;
  const load=async (file,name)=>{
    const path=new URL('../assets/textures/senbon/'+file+'-v1.webp',import.meta.url);
    try{
      const t=await new THREE.TextureLoader().loadAsync(path.href);
      t.name='Senbon · '+name;
      t.flipY=false;t.colorSpace=THREE.NoColorSpace;
      return t;
    }catch{return null;}
  };
  const [paving,wood,timber]=await Promise.all([
    load('paving','twin paths'),load('cedar','painted cedar'),load('timber','light on timber')
  ]);
  if(paving){paving.channel=1;paving.anisotropy=4;}
  if(wood){wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.anisotropy=4;}
  // Each tile has independent edges and never shares a mip with a neighbour.
  if(timber){timber.generateMipmaps=false;timber.minFilter=THREE.LinearFilter;}
  const lamps=uniform(0);
  const washi=new THREE.MeshStandardNodeMaterial({roughness:.91,color:0xe4c9a1});
  // Keep the bars dark with a falloff under the hood and at the corners.
  // The old in-scene lamp pool still illuminates the people and foliage.
  const q=uv().sub(.5),inside=float(1).sub(q.dot(q).mul(2.17)).saturate();
  const glow=inside.mul(inside).mul(1.91).add(.51);
  washi.colorNode=vec4(materialColor.rgb.mul(inside.mul(.43).add(.64)),1);
  washi.emissiveNode=vec3(1,.476,.149).mul(lamps.mul(1.55).add(.067)).mul(glow);
  return {paving,wood,timber,washi,lamps,day:uniform(1),gold:uniform(0)};
}

export function illuminateSenbon(pathGroup,light){
  if(!light)return null;
  const {lamps,day,gold,paving:map}=light;
  const surfaces=new Map();
  function finish(original){
    const mat=new THREE.MeshStandardNodeMaterial();
    THREE.MeshStandardMaterial.prototype.copy.call(mat,original);
    // The paving field already holds the sky seen between the gates.
    mat.userData={...mat.userData,skyCoverBaked:true};
    const field=texture(map,uv(1));
    const spill=field.a.mul(255/127).sub(128/127).max(0);
    // The gravel beneath a sleeve sees little sky. The rest of the shade
    // picks up reflected vermilion, strongest with the low west light.
    const sky=field.r,shade=float(1).sub(sky);
    const red=shade.mul(day.mul(.35).add(gold.mul(.48)));
    // The baked sky channel already follows individual stone courses
    // and the half-staggered edges. Recover those variations in shade
    // without another lookup or a separate per-fragment tile pattern.
    const openness=sky.mul(1.28).sub(.155).saturate();
    const base=mix(vec3(.155,.12,.13),vec3(1),openness).add(vec3(.87,.17,.04).mul(red));
    const streak=vec3(1.78,1.58,1.28).mul(field.g).mul(day)
      .add(vec3(1.12,.43,.138).mul(field.b).mul(gold));
    const pool=vec3(.61,.285,.11).mul(spill).mul(lamps);
    mat.colorNode=vec4(materialColor.rgb.mul(base),materialColor.a);
    mat.emissiveNode=materialColor.rgb.mul(streak.add(pool));
    return mat;
  }
  if(map)pathGroup.traverse(mesh=>{
    const original=mesh.material;
    if(!original?.userData?.senbonFloor||!mesh.geometry?.attributes.uv1)return;
    if(!surfaces.has(original))surfaces.set(original,finish(original));
    mesh.material=surfaces.get(original);
  });
  return {setMode(mode){
    day.value=mode==='day'?1:0;
    gold.value=mode==='gold'?1:0;
    lamps.value=mode==='night'?1:mode==='gold'?.36:0;
  }};
}
