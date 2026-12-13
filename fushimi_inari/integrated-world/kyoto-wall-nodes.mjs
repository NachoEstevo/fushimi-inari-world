import * as THREE from 'three/webgpu';
import {attribute,dFdx,dFdy,texture,uniform,uv,vec2,vec3,vec4} from 'three/tsl';

export async function loadKyotoWalls(){
 try{
  const url=new URL('../assets/textures/streets/facades-v1.webp',import.meta.url);
  const map=await new THREE.TextureLoader().loadAsync(url.href);
  map.name='Kyoto · distant elevations';
  map.flipY=false;map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
 }catch{return null;}
}

export function kyotoWallMaterial(map){
 const material=new THREE.MeshLambertNodeMaterial({flatShading:true,side:THREE.DoubleSide});
 material.name='Kyoto · surrounding buildings';
 const lamps=uniform(0);
 const meta=attribute('wallFinish','vec4'),raw=meta.w.mul(255).round();
 const tile=raw.mod(16);
 if(map){
  const local=uv().mul(32);
  // Differentiate before wrapping. The last texel on a window sill should
  // see the same mip as the next bay. Clamp below grade at visible corners.
  const origin=vec2(tile.mod(4),tile.div(4).floor()).mul(.25);
  const coord=vec2(local.x.fract(),tile.greaterThanEqual(12).select(local.y.fract(),local.y.min(1)));
  const scale=239/1024;
  const sample=texture(map,origin.add(8.5/1024).add(coord.mul(scale)))
   .grad(dFdx(local).mul(scale),dFdy(local).mul(scale));
  const warm=sample.a.oneMinus().mul(lamps).mul(raw.greaterThanEqual(16).select(1,0));
  material.colorNode=vec4(sample.rgb.mul(meta.xyz),1);
  material.emissiveNode=vec3(1.15,.61,.283).mul(warm);
 }else{
  const roof=tile.greaterThanEqual(14).select(.165,.46);
  material.colorNode=vec4(meta.xyz.mul(roof),1);
 }
 return {material,setMode(mode){lamps.value=mode==='night'?1:mode==='gold'?.24:0;}};
}
