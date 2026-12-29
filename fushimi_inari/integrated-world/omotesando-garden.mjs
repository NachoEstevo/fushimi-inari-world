import {plantingMesh} from './omotesando-planting.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';

// iqK2tg-TxbY 01:37 and the March 2026 return shot show a low pale edge,
// clipped shrubs and pruned pine tiers to the right of the stair. OSM calls
// 1133052421 a white privacy wall and gives no height. The link between these
// two observations is an estimate, so require the actual gate and bypass.
export function hasGateGarden(features,ways){
 const p=ways.find(w=>w.id==='way/1133052421')?.points;
 if(p?.length!==2||Math.hypot(p[0][0]+14.979,p[0][1]-6.145,p[1][0]+14.459,p[1][1]-14.739)>.04)return false;
 if(!features.paths?.some(p=>p.id==='way/1133053712')||!features.buildings?.some(b=>b.id==='way/105449733'))return false;
 const excluded=makeOmotesandoShoulderExclusion(features,[-16,-9,6,15]);
 for(let x=-14.5;x<=-10;x+=.5)for(let z=7;z<=14;z+=.5)if(excluded(x,z,.38))return false;
 return true;
}

export function gateGarden(group,surfaces,colliders){
 const bed=plantingMesh('Omotesando pine garden by the south stair');
 const ground=(x,z)=>surfaces.terrainHeight(x,z);
 const at=(x,z,h)=>[x,ground(x,z)+h,z];
 const west=z=>-14.979+.52*(z-6.145)/8.594;
 const start=6.25,step=1.04,rows=8,cap=.16,east=-9.97;
 // An earth bank meets the inside of the mapped edge. The opposite side
 // stops before the previously registered terrace and the adjacent path.
 for(let j=0;j<rows;j++){
  const z=start+j*step,next=z+step,near=v=>at(west(v)+.094,v,.34);
  bed.strip(near(z),near(next),at(east,next,.012),at(east,z,.012),'#554632',.39,.82);
  if(j===0||j===rows-1){
   const v=j===0?z:next;
   const side=j===0?-cap:cap;
   for(let i=0;i<5;i++){
    const x0=west(v)+.068,x1=x0+(east-x0)*i/5,x2=x0+(east-x0)*(i+1)/5-.014;
    const edge=(x,k=1,h=.33)=>at(x,v+side*k,h);
    bed.strip(edge(x1,1,-.18),edge(x2,1,-.18),edge(x2),edge(x1),'#988f85',.34,1.15);
    bed.strip(edge(x1),edge(x2),edge(x2,-.44),edge(x1,-.44),'#b0ada1',1,.65);
    if(i===4)bed.strip(edge(x2,1,-.18),edge(x2,-.44,-.18),edge(x2,-.44),edge(x2),'#84776a',.38,.88);
   }
  }
 }
 const hues=['#73873d','#789253','#5b733f','#82934e','#587736'];
 for(let i=0;i<11;i++){
  const z=6.90+i*.704,x=west(z)+.655;
  bed.shrub(...at(x,z,.25),.462,.61+.071*Math.cos(2*i),.51,hues[i%5],48);
 }
 for(let i=0;i<7;i++){
  const z=7.28+i*1.04;
  if(i!==4)bed.shrub(...at(-12.83,z,.14),.69,.90+.16*Math.sin(i*1.97),.69,hues[(i+1)%5],43);
  bed.shrub(...at(-10.76,z,.04),.72,.88+.22*Math.cos(i*1.2),.70,hues[(i+2)%5],25);
 }
 // The two contrasting upright stones have distinct silhouettes. Their
 // surfaces are left unlettered since their inscriptions are unresolved.
 bed.rock(...at(-13.03,11.27,.10),.70,1.96,.74,'#b99878',.20,9);
 bed.rock(...at(-13.21,10.79,.20),.34,1.16,.47,'#a68263',.22,6);
 bed.rock(...at(-12.44,7.94,.12),.44,.54,.67,'#878576',.02,7);
 const center=at(-12.43,7.94,.34),top=at(-12.39,7.94,2.19);
 bed.stem(center,top,.44,.413,'#b5b09b',4);
 bed.rock(...top,.39,.23,.45,'#969282',0,4);
 const mesh=bed.finish();group.add(mesh);
 const pines=[
  {kind:'pine',root:[-11.67,9.88],height:7.84,spread:.95},
  {kind:'pine',root:[-11.97,12.56],height:6.13,spread:.79}
 ];
 // Both end caps run east-west. Align the blocker to their outer faces,
 // overlapping the separate slanted R87 wall inside its 34 cm stone base.
 const front=start-cap,back=start+rows*step+cap,left=west(back)-.17;
 colliders.push({type:'box',args:[(left+east)/2,(front+back)/2,(east-left)/2,(back-front)/2,0,
  ground(-14.6,10.4)-.24,ground(-10,10.4)+1.13,'omotesando_pine_garden']});
 return {pines,triangles:mesh.geometry.attributes.position.count/3,
  evidence:'iqK2tg-TxbY 01:37, pzqrZKD0eR8 11:50. Gate-side plant forms, wall height, dimensions and association with the mapped lower edge inferred.'};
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
