import {meals} from './kyoto-passage-food.mjs';

// Millimetres, matching the 228 × 160 mm sample trays in the station case.
// Keep the lacquer and cedar even as each of three portions disappears.
const lacquer='#362320',cedar='#d0a770',straw='#e1b57b';
const rice='#fff2d7';
export const ekibenMenu=meals.map(([id,,name])=>({id,name}));

function tray(p,edge,split){
 const box=(x,y,z,w,h,d,ink)=>p.box(x/1000,y/1000,z/1000,w/1000,h/1000,d/1000,ink);
 box(0,3,0,224,6,156,lacquer);
 box(0,7,0,218,2,152,cedar);
 for(let i=-4;i<=4;i++)box(i*22,8,0,14,1,148,straw);
 for(const s of [-1,1]){
  box(0,23,78*s,220,40,4,lacquer);
  box(112*s,23,0,4,40,160,lacquer);
  box(0,44,78*s,220,4,4,edge);
  box(112*s,44,0,4,4,160,edge);
 }
 if(split){
  box(-4,24,0,4,32,152,edge);
  box(54,24,10,112,32,4,edge);
  box(54,24,44,4,32,64,edge);
 }
}

function morsel(p,x,y,z,w,d,h,ink,yaw=0,n=7){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const top=[x*.001,(y+h)*.001,z*.001];
 function point(i){
  const t=i*Math.PI*2/n,a=w*Math.cos(t)/2,b=d*Math.sin(t)/2;
  return [(x+c*a+s*b)*.001,y*.001,(z+c*b-s*a)*.001];
 }
 for(let j=0;j<n;j++){
  const a=point(j),b=point(j+1);
  p.tri(a,top,b,ink);
  p.tri(a,b,[top[0],(y-3)*.001,top[2]],ink);
 }
}
function herb(p,x,z,y){
 for(let i=0;i<5;i++){
  const a=i*1.257;
  morsel(p,x+5*Math.cos(a),y,z-5*Math.sin(a),19,9,3,i%2?'#588731':'#659a44',a,5);
 }
 morsel(p,x,y+2,z,6,7,4,'#93bd58');
}
function bed(p,x,z,w,d,top,seed){
 p.box(x*.001,(top+9)*.0005,z*.001,w*.001,(top-9)*.001,d*.001,rice);
 for(let i=0;i<26;i++){
  const u=x+((83*i+seed)%97/97-.5)*(w-9),v=z+((9*i*i+seed)%67/67-.5)*(d-8);
  morsel(p,u,top+.2,v,5,2,1.5,i%3?'#fffbe9':'#e9d8b3',i,4);
 }
}
function makunouchi([,p,q,r]){
 bed(p,-58,0,100,149,38,31);
 for(let i=0;i<17;i++)morsel(p,-98+(i*23)%81,39,-58+i*63%118,4.4,2,1.5,'#45322a',i,4);
 morsel(p,-58,43,0,31,31,11,'#b9321b',0,12);
 bed(q,53,-34,108,81,23,79);
 herb(q,22,-54,25);herb(q,89,-15,26);
 morsel(q,53,32,-34,100,39,8,'#773825',.29,12);
 morsel(q,53,38,-34,96,38,9,'#ef8650',.29,12);
 for(let i=-3;i<=3;i++){
  const a=i*11,top=.046-Math.abs(i)*.0018;
  q.beam([.05+a/1000,top,-.045-a*.00029],[.056+a/1000,top,-.023-a*.00029],.0013,'#ffe0b7',4);
 }
 for(let i=0;i<3;i++){
  r.box(.025,.025,.024+i*.019,.044,.03,.018,'#efac2f');
  r.box(.025,.04,.024+i*.019,.044,.004,.016,'#ffe067');
 }
 bed(r,83,44,50,60,28,37);
 herb(r,84,28,31);
 morsel(r,71,35,54,23,25,11,'#e96625');
 morsel(r,95,34,55,22,24,10,'#d49a50');
}
function gyumeshi(p,x,j){
 for(let i=0;i<12;i++){
  const u=x+(i%2?15:-15),v=-61+24*Math.floor(i/2),a=.31+.14*((i+j)%6);
  morsel(p,u,34,v,42,28,5,'#67351f',a);
  morsel(p,u,38,v,39,24,5,i%2?'#aa572e':'#904022',a);
  morsel(p,u-1,42,v-2,29,5,2,'#dc965f',a-.17,5);
  if(i%3)morsel(p,u+5,44,v,5,2,1,'#f5d693',i,4);
 }
 if(j!==2)return;
 for(let i=0;i<12;i++)morsel(p,54+(i*17)%40,46,43+i*7%19,26,6,2,i%2?'#e4453d':'#ef8276',i,5);
 herb(p,91,38,47);
}
function chirashi(p,x,j){
 for(let i=0;i<33;i++)morsel(p,x+(i*17)%55-27,32,-65+i*47%135,16,5,3,i%3?'#f3ba3f':'#ffda52',i,5);
 const a=[-.45,.77,.24][j],z=[0,26,-28][j];
 const at=(d,v)=>[x+d*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-d*Math.sin(a)];
 for(let i=-2;i<=2;i++){
  const [u,v]=at(i*10,1.22*i*i);
  morsel(p,u,36,v,17,29-Math.abs(i)*3,10,'#fff3d5',a-.19*i);
  morsel(p,u,43,v,6,22-Math.abs(i)*3,4,'#eb663e',a-.19*i);
 }
 for(const s of [-1,1]){
  const [u,v]=at(28,10+s*5);
  morsel(p,u,38,v,16,11,4,'#d84e2b',a-.47*s);
 }
 herb(p,x-8,j===2?21:-43,36);
 for(let i=0;i<7;i++)morsel(p,x-18+i*13%32,36,53+i*5%14,8,8,5,'#ed7925',i,6);
}
export function fillEkiben(parts,id){
 const edge=meals.find(row=>row[0]===id)[3];
 tray(parts[0],edge,id==='makunouchi');
 if(id==='makunouchi')return makunouchi(parts);
 for(let j=0;j<3;j++){
  const p=parts[j+1],x=(j-1)*72;
  bed(p,x,0,71.8,149,31,27+j*7);
  if(id==='gyumeshi')gyumeshi(p,x,j);
  else chirashi(p,x,j);
 }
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
