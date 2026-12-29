import {precinctPanels} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';

// The two PLATEAU 2025 solids in 52353662 split 清明舎 along points
// 0–8 of its OSM outline. Their LoD1 roof elevations give the step in
// silhouette. Their usage and storey counts are unknown. The north faces
// follow the April 2024 walk at https://ameblo.jp/pyonkichi0905/entry-12847190891.html
const low='bldg_54f73d03-2bab-447b-ae15-9d993d741487';
const high='bldg_3536fea8-4710-4f23-9d92-bfc09f4c9be7';
const wood=0x694c3e,beam=0x46372f,shade=0x342e27,wall=0xeae2d5;

function foundation(face,at,panel,width,base,sill,detail){
 panel(0,width,base,sill,0,0x524f44);
 if(!detail)return;
 const rows=Math.ceil((sill-base)/.438),height=(sill-base)/rows;
 for(let i=0;i<rows;i++){
  const y=base+height*i,step=.79+.17*Math.cos(2.4*i);
  for(let k=0;k*step<width+.5;k++){
   const u=k*step-(i%2)*.44;
   const a=Math.max(u,0),b=Math.min(u+step-.026,width);
   if(b-a<.084)continue;
   const grain=Math.cos(k*5.1+i*13.2),out=.04+.018*grain;
   const bottom=y+.018,top=y+height-.024;
   const c=grain>.37?0x828164:0x958d7a;
   const r=Math.min(.098,(b-a)/5);
   face([at(a,bottom+r,out),at(b-r,bottom,out),at(b,top-r*.5,out),at(a+r,top,out)],c,.78+.21*grain);
   face([at(a+r,top,out),at(b,top-r*.5,out),at(b,top+.003,.002),at(a+.7*r,top+.019,.002)],
    grain<-.29?0x79824e:0x898875);
  }
 }
}

function windows(panel,a,b,sill,head,kind,detail){
 panel(a,b,sill-.09,head+.139,.055,beam);
 const glass=kind==='glass';
 panel(a+.056,b-.056,sill,head,.071,glass?0xb4b9b5:shade,.89+.092*Math.cos(a*6.8));
 const n=glass?3:detail?Math.ceil((b-a)/.149):4;
 for(let j=1;j<n;j++){
  const u=a+(b-a)*j/n;
  panel(u-.026,u+.026,sill,head,.087,wood);
 }
 if(glass){
  for(let j=0;j<3;j++){
   const l=a+(b-a)*j/3+.048,r=l+(b-a)/3-.096;
   panel(l,r,head-.358,head,.076,0x8f9da1,.72+.15*Math.sin(j*3.71+a));
   if(head-sill>1.11)panel(l+.055,l+.112,sill+.44,head-.398,.075,0xc1c6c3);
  }
  panel(a,b,head-.398,head-.358,.103,wood);
  panel(a,b,sill,sill+.44,.094,0x977c63);
  for(let j=1;j<10;j++){
   const u=a+(b-a)*j/10;
   panel(u-.012,u+.012,sill,sill+.44,.102,wood);
  }
  panel(a,b,sill+.41,sill+.46,.124,beam);
 }else if(detail)panel(a,b,sill-.084,sill-.038,.13,wood);
}

function walls(face,ring,levels){
 // Include the internal 0–8 return above the lower roof, which the
 // single OSM polygon omits. Its upper wall faces the approach.
 for(let i=0;i<=ring.length;i++){
  const start=i%ring.length,end=i===ring.length?8:(i+1)%ring.length;
  const [x,z]=ring[start],[u,v]=ring[end],dx=u-x,dz=v-z,width=Math.hypot(dx,dz);
  const at=(t,y,out)=>[x+(t*dx+out*dz)/width,y,z+(t*dz-out*dx)/width];
  const panel=(l,r,p,q,out,c,gain=1)=>face([at(l,p,out),at(r,p,out),at(r,q,out),at(l,q,out)],c,gain);
  const tall=i>=8,front=i===3||i===4,detail=i>=3&&i<=8;
  const sill=tall?142.74:142.012,top=tall?152.03:145.064;
  const base=Math.min(levels[start],levels[end])-.41;
  foundation(face,at,panel,width,Math.min(base,sill-.12),sill,detail);
  panel(0,width,sill,top,0,wall);
  for(const h of [sill,top-.186])panel(0,width,h,h+.172,.036,beam);
  const n=Math.ceil(width/2.38),span=width/n;
  for(let j=0;j<=n;j++){
   const a=j*span,b=a+span;
   panel(a-.065,a+.065,sill,top,.052,wood);
   // Close the visible returns on the timber edges and the vent heads.
   if(detail)for(const t of [a-.065,a+.065])face([at(t,sill,0),at(t,sill,.052),at(t,top,.052),at(t,top,0)],beam);
   if(j===n)continue;
   if(front){
    windows(panel,a+.072,b-.072,sill+.276,top-.73,'glass',true);
    if(i===3&&j===1)windows(panel,a+.072,b-.072,top-.64,top-.309,'vent',true);
   }else if(!tall){
    windows(panel,a+.069,b-.069,sill+1.61,sill+2.15,'vent',detail);
   }else{
    if(detail&&j<5)windows(panel,a+.12,b-.12,sill+2.34,sill+3.54,'glass',true);
    if(detail&&j>0&&j<6)windows(panel,a+.16,b-.16,sill+5.21,sill+6.19,'vent',true);
    windows(panel,a+.088,b-.088,top-1.25,top-.282,'vent',detail);
   }
  }
  if(i===4||i===6||i===8){
   const u=width-.141;
   // Copper rainwater pipes against the two stair-facing corners.
   panel(u-.041,u+.041,sill-.086,top,.161,0x866953);
   panel(u-.039,u-.004,sill-.086,top,.165,0x705540);
   for(let h=sill+.2;h<top-.101;h+=1.31)panel(u-.053,u+.053,h,h+.058,.173,beam);
   face([at(u-.05,top-.021,.13),at(u+.05,top-.021,.13),
    at(u+.05,top-.121,.568),at(u-.05,top-.121,.568)],wood);
  }
  if(!tall||i===9)continue;
  for(const y of [sill+3.925,sill+6.615]){
   panel(0,width,y-.07,y+.107,.088,beam);
   face([at(0,y+.107,.07),at(width,y+.107,.07),at(width,y-.125,.794),at(0,y-.125,.794)],0x666864);
   panel(0,width,y-.207,y-.125,.794,beam);
   if(detail)for(let j=0;j<=n;j++){
    const u=j*span;
    face([at(u,y-.642,.052),at(u,y-.524,.052),at(u,y-.124,.693),at(u,y-.214,.693)],wood);
   }
  }
 }
}

export function buildSeimeisha(root,buildings,materials,ground){
 const feature=buildings?.find(b=>b.id==='way/626313706');
 if(feature?.tags?.name!=='清明舎'||feature.tags.building!=='yes'||feature.points.length!==12)return null;
 const ring=feature.points.slice(0,-1).map(([x,,z])=>[x,z]);
 for(const [i,x,z]of [[0,1135.413,-292.403],[3,1127.631,-302.344],[6,1138.688,-308.956],
  [8,1141.288,-304.425],[9,1159.241,-295.642],[10,1153.366,-283.631]]){
  if(Math.hypot(ring[i][0]-x,ring[i][1]-z)>.02)return null;
 }
 const levels=ring.map(([x,z])=>ground(x,z));
 if(!levels.every(Number.isFinite)||Math.max(...levels.slice(0,8))>144||Math.max(...levels)>151.45)return null;
 const {face,finish}=precinctPanels();
 walls(face,ring,levels);
 // The low T has a glazed projecting room and a short return with slot
 // windows. Keep its gables clear of the taller wing behind.
 ochayaRoof(face,142.012,[1132.256,-303.84,8.23,8.388,.472,3.148,1.134,'gable']);
 ochayaRoof(face,142.012,[1136.876,-300.825,17.635,5.486,-1.099,3.146,1.02,'gable']);
 // Projecting rafters and the raised hip on the upper hall, seen at
 // the last bend above the forest bridge.
 ochayaRoof(face,142.74,[1147.264,-294.023,22.108,15.469,.455,9.414,2.904,'hip']);
 const name='Seimeisha · upper and lower wings';
 const triangles=finish(root,materials,name);
 root.children.at(-1).userData.sourceFeature=feature.id;
 return {id:feature.id,sources:[low,high],triangles};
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
