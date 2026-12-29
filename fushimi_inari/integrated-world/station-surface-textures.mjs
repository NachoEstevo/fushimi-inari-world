import * as THREE from 'three';
import {platformRows,platformSeats} from './keihan-station-platform.mjs';

// Original, tileable PBR fields. The dated platform photo informs scale and
// restrained concrete wear, never supplies photo pixels or baked sunlight:
// https://ameblo.jp/kaze-no-fukumamani/entry-12964772013.html
const clamp=THREE.MathUtils.clamp;
const hash=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
function noise(u,v,cells){
 const x=u*cells,y=v*cells,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),h=(a,b)=>hash((a+cells)%cells,(b+cells)%cells);
 return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(ix,iy),h(ix+1,iy),sx),THREE.MathUtils.lerp(h(ix,iy+1),h(ix+1,iy+1),sx),sy);
}
function texture(data,width,height,name,colorSpace=THREE.NoColorSpace){
 const map=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);map.name=name;map.colorSpace=colorSpace;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=8;map.needsUpdate=true;return map;
}
// The balanced study packs colour and grain into one linear field per surface.
// High repeats the same setting-out with separate relief and roughness.
// Stone courses and staining at the chair wall: fushimiinari-guide.com/fushimiinari-station/
// Dado setting-out (interpretive): four courses of unequal height, stones of
// unequal length and tone, pencil-round arrises and recessed pale mortar, so the
// wall reads as dressed stone rather than a uniform block grid.
const WALL_METRES=[3.2,3.1],DADO_TOP=1.08;
export const STATION_DADO_COURSES=Object.freeze([.25,.53,.79,DADO_TOP]);
const UPPER_PANEL=.8,UPPER_RAIL=2.04;
function dadoStones(){
 const rows=[];
 for(let c=0;c<STATION_DADO_COURSES.length;c++){
  const cuts=[];let at=.05+hash(c,7)*.4;
  // Lengths between 0.38 and 0.86 m, wrapped so the 3.2 m tile stays seamless.
  while(at<WALL_METRES[0]&&cuts.length<12){cuts.push(at);at+=.38+hash(c+11,cuts.length+3)*.48;}
  const first=cuts[0],last=cuts.at(-1);
  if(WALL_METRES[0]-last+first<.3)cuts.pop();
  rows.push(cuts);
 }
 return rows;
}
const DADO=dadoStones();
function dadoSample(z,h){
 // z, h in metres inside the 3.2 x 3.1 tile. Returns joint distance and stone id.
 let course=0;while(course<STATION_DADO_COURSES.length-1&&h>STATION_DADO_COURSES[course])course++;
 const lo=course?STATION_DADO_COURSES[course-1]:0,hi=STATION_DADO_COURSES[course],cuts=DADO[course];
 let index=cuts.length-1,left=cuts.at(-1)-WALL_METRES[0],right=cuts[0];
 for(let i=0;i<cuts.length;i++){
  const next=i+1<cuts.length?cuts[i+1]:cuts[0]+WALL_METRES[0];
  if(z>=cuts[i]&&z<next){index=i;left=cuts[i];right=next;break;}
 }
 const vertical=Math.min(z-left,right-z),horizontal=course===0?hi-h:Math.min(h-lo,hi-h);
 return {course,stone:course*31+index,edge:Math.min(vertical,horizontal),across:(z-left)/(right-left),up:(h-lo)/(hi-lo)};
}
function surface(kind,floor,high=true){
 const deck=kind==='deck',wall=!deck;
 // The wall's 6 mm joints alias at 256 px across 3.2 m, so both tiers use 512.
 const size=high||wall?512:256,count=size*size;
 const color=new Uint8ClampedArray(count*4);
 const relief=high||wall,packed=high&&new Uint8Array(count*4),heights=relief&&new Float32Array(count);
 const metres=deck?[3,3]:WALL_METRES;
 const seam=(x,width)=>1-THREE.MathUtils.smoothstep(Math.abs(x-Math.round(x)),0,width);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,n=hash(x+61,y+31)-.5,i=(y*size+x)*4;
  const macro=noise(u,v,5)-.5,medium=noise(u,v,32)-.5;
  let shade,height,rough,ao,warmth;
  if(deck){
   // 1.5 m concrete pours. Keep the same grit locations in both tiers and
   // a footprint wide enough to retain the contraction joints in Normal.
   const du=u*2,dv=v*2,tone=hash(Math.floor(du)+13,Math.floor(dv)+7)-.5;
   const edge=1.5*Math.min(Math.abs(du-Math.round(du)),Math.abs(dv-Math.round(dv)));
   const chip=high?hash(x>>1,y>>1):hash(x,y),grit=chip-.5;
   const wear=THREE.MathUtils.smoothstep(macro+medium*.56,.06,.47);
   const joint=1-THREE.MathUtils.smoothstep(edge,.002,.011+grit*.004);
   const shoulder=1-THREE.MathUtils.smoothstep(edge,.006,.047+medium*.034+grit*.018);
   const fleck=(chip>.935?.1:chip<.08?-.116:0)*(1-.43*wear);
   const polish=wear*(1-shoulder);
   shade=.885+tone*.059+macro*.11+medium*.094+n*.13+fleck-joint*.23-shoulder*.051+polish*.064;
   height=n*(.0011-.00035*polish)+medium*.001+fleck*.002-joint*.0032-shoulder*.0009;
   rough=.898+medium*.14+n*.095-polish*.156+shoulder*.036;ao=1-joint*.17-shoulder*.055;
   warmth=.031+tone*.021+macro*.042+n*.032+polish*.025+shoulder*.013;
  }else{
   const z=metres[0]*u,h=metres[1]*v;
   // Uneven splashback above the skirting. Do not streak the full wall.
   const wet=1-THREE.MathUtils.smoothstep(h,.105,.38+macro*.29+medium*.15);
   if(h<DADO_TOP){
    const s=dadoSample(z,h),tone=hash(s.stone,5)-.5,warm=hash(s.stone,9)-.5;
    // Joints 6 mm wide, recessed 4 mm; 9 mm pencil-round arris on every stone.
    const joint=1-THREE.MathUtils.smoothstep(s.edge,.0026,.0036);
    const arris=THREE.MathUtils.smoothstep(s.edge,.003,.012);
    // Fine sawn grain: low-contrast speckle plus one soft cloud per face.
    const face=noise(u+tone*.37,v+warm*.21,24)-.5,grain=(hash(x>>1,y>>1)-.5)*.6+n*.4;
    // Bedding planes run along the stone; a faint cloud keeps faces unequal.
    const bed=Math.sin((s.up*2.3+tone*5+face*.8)*Math.PI)*.5;
    const grit=wet*(.16+medium*.1+n*.05);
    const stoneShade=.9+tone*.15+bed*.018+face*.05+grain*.03+macro*.035-(1-arris)*.06;
    shade=THREE.MathUtils.lerp(stoneShade,.82+n*.02,joint)-grit;
    height=joint?-.004*joint:(arris-1)*.0025+face*.0006+grain*.00012;
    rough=.84+face*.06+n*.04+joint*.1-tone*.04;ao=1-joint*.32-(1-arris)*.06;
    warmth=.03+warm*.07+tone*.02+grit*.24+joint*.012;
   }else{
    // Painted panels with fine butt joints and a mid-height rail.
    const panel=seam(z/UPPER_PANEL,.0035/UPPER_PANEL),rail=Math.exp(-(((h-UPPER_RAIL)/.004)**2));
    const cap=Math.exp(-(((h-DADO_TOP-.012)/.01)**2));
    const orange=noise(u,v,90,60)-.5,shift=hash(Math.floor(z/UPPER_PANEL),17)-.5;
    shade=.958+macro*.028+orange*.018+n*.014+shift*.025-panel*.24-rail*.17+cap*.04;
    height=orange*.00009-panel*.0012-rail*.0008+cap*.0006;
    rough=.66+orange*.06+n*.03+panel*.15;ao=1-panel*.22-rail*.12;warmth=.006;
   }
  }
  // Linear approximation to the sRGB tile, also used as roughness in Balanced.
  const value=high?shade:shade*shade,cast=high?warmth:2*warmth*shade;
  color[i]=255*value;color[i+1]=255*(value-cast*.31);color[i+2]=255*(value-cast);color[i+3]=255;
  if(relief)heights[y*size+x]=height;
  if(!high)continue;
  packed[i]=Math.round(ao*255);
  packed[i+1]=Math.round(clamp(rough,0,1)*255);packed[i+3]=255;
 }
 const maps={map:texture(new Uint8Array(color.buffer),size,size,'Station '+kind+' albedo',high?THREE.SRGBColorSpace:THREE.NoColorSpace)};
 if(relief){
  const normal=new Uint8Array(count*4);
  const h=(a,b)=>heights[((b+size)%size)*size+(a+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const dx=(h(x+1,y)-h(x-1,y))*size/(2*metres[0]),dy=(h(x,y+1)-h(x,y-1))*size/(2*metres[1]);
   const length=Math.hypot(dx,dy,1),i=(y*size+x)*4;
   normal[i]=Math.round((-.5*dx/length+.5)*255);normal[i+1]=Math.round((-.5*dy/length+.5)*255);
   normal[i+2]=Math.round((.5/length+.5)*255);normal[i+3]=255;
  }
  maps.normalMap=texture(normal,size,size,'Station '+kind+' physical normal');
 }
 if(high)maps.roughnessMap=texture(packed,size,size,'Station '+kind+' occlusion / roughness');
 for(const map of Object.values(maps)){
  map.repeat.set(1.5/metres[0],1.5/metres[1]);
  // The 3.2 m wall bays start at z=-200. Keep top and bottom texels separate.
  if(!deck){map.offset.set(.5,-floor/metres[1]);map.wrapT=THREE.ClampToEdgeWrapping;}
 }
 return maps;
}

export function stationBaseSurfaces(floor=31){
 const wall=surface('wall',floor,false);
 return {mineral:surface('deck',floor,false).map,wall:wall.map,wallNormal:wall.normalMap};
}

export const STATION_CONTACT_BOUNDS=Object.freeze({minX:-323,maxX:-296,minZ:-305,maxZ:-148});
const segmentDistance=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
};
function contact(){
 const width=512,height=1024,data=new Uint8Array(width*height*4),b=STATION_CONTACT_BOUNDS;
 const edge=[[-299.854,-152.040],[-298.340,-201.255],[-303.129,-201.611],[-305.136,-203.503],[-301.979,-303.891]];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const wx=b.minX+x/(width-1)*(b.maxX-b.minX),wz=b.minZ+y/(height-1)*(b.maxZ-b.minZ);
  let amount=1;
  // Static shelter visibility: strongest beside the closed wall, open at rail edge.
  if(wz< -152&&wz> -201&&wx> -306&&wx< -298)amount-=.22*THREE.MathUtils.smoothstep(wx,-306,-301);
  if(wz< -154&&wz> -301&&wx> -321&&wx< -317)amount-=.12;
  for(let i=1;i<edge.length;i++)amount-=.30*Math.exp(-segmentDistance(wx,wz,edge[i-1],edge[i])/.28);
  if(wx>-303&&wx<-299&&wz>-195&&wz<-183){
   for(const [z]of platformRows)for(const px of platformSeats)amount-=.29*Math.exp(-((wx-px)**2/.22+(wz-z)**2/.18));
  }
  for(const px of [-305,-303.4,-301.8]){
   const dx=Math.max(0,Math.abs(wx-px)-.2),dz=Math.max(0,Math.abs(wz+151.45)-.725);
   amount-=.32*Math.exp(-(dx*dx+dz*dz)/.05);
  }
  const border=Math.min(x/(width-1),1-x/(width-1),y/(height-1),1-y/(height-1));
  amount=THREE.MathUtils.lerp(1,clamp(amount,.38,1),THREE.MathUtils.smoothstep(border,0,.01));
  const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(amount*255);data[i+3]=255;
 }
 const map=texture(data,width,height,'Station static shelter and contact occlusion');map.channel=1;map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;return map;
}
export function createStationSurfaceTextures(floor=31,withContact=true){
 return {deck:surface('deck',floor),wall:surface('wall',floor),contact:withContact?contact():null};
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
