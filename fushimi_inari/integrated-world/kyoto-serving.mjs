import * as THREE from 'three';
import {ekibenMenu,fillEkiben} from './kyoto-ekiben.mjs';
import {railParts} from './keihan-rail-parts.mjs';

// Pottery in metres. Only servings at a nearby counter and a portion in
// the player's hands need these buffers. No image or model downloads.
const glazes={usucha:['#416668','#96b953'],sencha:['#e5ece0','#b6aa55'],roast:['#5e4140','#a06632']};
const rice='#fff0d3',navy='#293f57',red='#973822';
function rim(p,x,y,z,r,u,h,tint,n=36,depth=1){
 function at(i,a,b){
  const t=2*Math.PI*i/n;
  return [x+Math.cos(t)*a,b,z+Math.sin(t)*a*depth];
 }
 for(let i=0;i<n;i++){
  if(!u)p.tri(at(i+1,r,y),at(i,r,y),[x,h,z],tint);
  else if(!r)p.tri([x,y,z],at(i,u,h),at(i+1,u,h),tint);
  else p.quad(at(i,r,y),at(i,u,h),at(i+1,u,h),at(i+1,r,y),tint,'paper',.94,1);
 }
}
function pottery(p,profile){
 for(let j=1;j<profile.length;j++){
  const [r,y]=profile[j-1],[u,h,ink]=profile[j];
  rim(p,0,y,0,r,u,h,ink);
 }
}
// Slip decoration follows the taper of the vessel. Use the same turn
// count as the clay so that the painted lines never sink into a facet.
function brush(p,y,h,r,u,inks){
 const at=(i,R,Y)=>[Math.cos(i*Math.PI/18)*R,Y,Math.sin(i*Math.PI/18)*R];
 for(let i=0;i<36;i++){
  const c=inks[i%inks.length];
  if(c)p.quad(at(i,r,y),at(i,u,h),at(i+1,u,h),at(i+1,r,y),c);
 }
}

function tea(p,top,id){
 const [color,drink]=glazes[id];
 pottery(p,[[0,0],[.028,0,navy],[.029,.009,navy],[.044,.017,color],[.059,.045,color],
  [.061,.064,color],[.061,.068,rice],[.057,.069,navy],[.055,.047,rice],[.042,.02,rice],[0,.019,rice]]);
 brush(p,.05,.052,.05985,.06006,id==='usucha'?['#85a49b','#c0bb8d',null]:[navy]);
 brush(p,.022,.024,.047,.04808,[rice]);
 brush(p,.025,.033,.04859,.05286,[null,null,id==='sencha'?navy:'#d3ac79',null,null,null]);
 rim(top,0,.059,0,.056,.052,.0597,id==='usucha'?'#bfd57c':'#dec970');
 rim(top,0,.0597,0,.052,0,.06,drink);
 if(id!=='usucha'){
  rim(top,-.011,.06025,-.034,.021,0,.06025,'#f3d889',14,.08);
  rim(top,.018,.06025,-.031,.005,0,.06025,'#fff4bc',10,.26);
 }
 if(id==='usucha')for(let i=0;i<61;i++){
  const a=i*2.399,r=Math.sqrt((i+1)/61)*.051;
  rim(top,Math.cos(a)*r,.0601,Math.sin(a)*r,.00051+i%5*.00034,0,.06046,i%3?'#d6e29b':'#608432',5);
 }
}

function noodles(p,soup,egg,meat){
 pottery(p,[[0,0],[.045,0,navy],[.046,.009,rice],[.066,.018,rice],[.083,.034,rice],
  [.095,.061,red],[.097,.063,rice],[.101,.075,red],[.102,.082,rice],[.103,.085,navy],
  [.098,.086,rice],[.095,.076,red],[.093,.069,rice],[.071,.031,rice],[0,.017,rice]]);
 brush(p,.064,.074,.0977,.101,[rice,red,'#ed8445',red]);
 brush(p,.039,.041,.08565,.08654,['#e8b36e']);
 rim(soup,0,.071,0,.093,.087,.0714,'#6e3320');
 rim(soup,0,.0714,0,.087,0,.0714,'#ac6131');
 for(let i=0;i<45;i++){
  const a=i*2.399,r=.047+(.5+.5*Math.sin(41*i))*.039;
  rim(soup,Math.cos(a)*r,.0717,Math.sin(a)*r,.0007+(i%5)*.00084,0,.07184,i%4?'#d59144':'#e8bd6a',7);
 }
 for(let k=-5;k<=5;k++){
  let last;
  for(let j=0;j<=9;j++){
   const v=[-.054+j*.014+.007*Math.cos(k+j),.072+.002*Math.sin(k+j),k*.009+.006*Math.sin(j*1.7+k)];
   if(last)soup.beam(last,v,.0025,k%2?'#ecbd72':'#ffd585');
   last=v;
  }
 }
 for(let i=0;i<16;i++){
  const x=-.037+.021*Math.sin(i*7),z=.04+.019*Math.cos(i*9);
  const h=.078+i%2*.005;
  rim(soup,x,.072,z,.004,.004,h,i%3?'#44863d':'#79ad43',7);
  rim(soup,x,h,z,.004,.0027,h+.0003,'#b9db6e',7);
 }
 for(const [x,z] of [[-.046,-.033],[-.031,-.007]]){
  rim(meat,x,.075,z,.028,0,.08,'#cc8d6a',14,.78);
  rim(meat,x,.08,z,.022,.018,.081,'#f7cd9b',14,.78);
  rim(meat,x,.081,z,.013,.009,.082,'#a86647',12,.74);
 }
 rim(egg,.034,.073,.036,.019,.026,.084,'#f7eedb',14,.81);
 rim(egg,.034,.084,.036,.026,0,.085,'#fff2d1',14,.81);
 rim(egg,.034,.085,.036,.014,.012,.087,'#e59b2c',18,.84);
 rim(egg,.034,.087,.036,.012,0,.09,'#ffac2f',18,.84);
 rim(egg,.039,.089,.034,.003,0,.0893,'#fff6b2',7,.51);
 egg.box(.043,.102,-.052,.057,.068,.003,'#273832',-.44);
 for(let i=-4;i<=4;i++)egg.box(.042+i*.0054,.105,-.050+i*.00255,.0012,.054,.0006,
  i%3?'#394937':'#556045',-.44);
}
// Ribbed half-moon wrappers. Crimp just the far edge and carry each
// fold down the steamed face toward a flat, pan-browned sole.
function dumpling(p,x,turn){
 const flank=['#aa541d','#dd913c','#e8ad64','#f3ca87','#ffe1a7','#ffecc6',
  '#ecc088','#ffe5ad','#fff1c7','#f8d796','#deb16e','#c88836'];
 function slice(i){
  const a=i/18,b=2*a-1,w=Math.sqrt(1-b*b)*.96+.04;
  const pleat=Math.sin(Math.PI*i*2/3+turn),q=.005*pleat*w;
  const z=.041*b,u=x+.012*b*b+turn*z;
  return [[-.011,.014],[.012,.014],[.018,.017],[.019,.022],[.015,.029],
   [.008+q,.035],[.004+q,.04],[.005+q,.045+q*.36],[-.002+q,.044+q*.22],
   [-.007,.036],[-.016,.028],[-.017,.019]].map(([dx,y])=>[u+dx*w,.014+(y-.014)*w,z]);
 }
 let last=slice(0);
 for(let i=1;i<=18;i++){
  const row=slice(i);
  for(let j=0;j<row.length;j++){
   const k=(j+1)%row.length;
   const shade=j<3&&i%4===1?'#ab5822':flank[j];
   p.quad(last[j],row[j],row[k],last[k],shade,'paper',j===6?.63:.91,1);
  }
  if(i===1||i===18){
   const cap=i===1?last:row;
   for(let j=1;j<cap.length-1;j++)p.tri(cap[0],cap[j],cap[j+1],rice);
  }
  last=row;
 }
}
// A cut through the roll shows the layers of egg. The three portions
// are separate batches, so each bite actually leaves the blue plate.
function omelette(parts,negi){
 for(const [i,p]of parts.entries()){
  const x=(i-1)*.042,z=(i-1)*.014,y=.036;
  function edge(j,d,r=1){
   const a=j*Math.PI/8;
   const soft=v=>Math.sign(v)*Math.pow(Math.abs(v),.61);
   return [x+.019*r*soft(Math.cos(a)),y+.021*r*soft(Math.sin(a)),z+d];
  }
  for(let j=0;j<16;j++){
   const color=j===2||j===6?0xdd8f32:j===4?0xffc952:0xf5b73b;
   p.quad(edge(j,-.029),edge(j+1,-.029),edge(j+1,.029),edge(j,.029),color);
   p.tri(edge(j,-.029),[x,y,z-.029],edge(j+1,-.029),0xffdc72);
   p.tri(edge(j,.029),edge(j+1,.029),[x,y,z+.029],0xffdc81);
   for(const r of [.84,.56,.28])p.quad(edge(j,.0292,r),edge(j+1,.0292,r),
    edge(j+1,.0292,r-.085),edge(j,.0292,r-.085),0xd69039);
  }
  for(let j=0;j<6;j++){
   const a=x+Math.sin(i*4+j*2)*.011,b=z+(j-2.5)*.008;
   p.box(a,.0567,b,.007,.002,.004,negi?(j%2?0x688446:0x45824a):0xad6326,j*2.41);
  }
 }
}
function dumplings(p,parts,egg){
 if(egg)omelette(parts,egg==='negi');
 else for(let i=0;i<3;i++){
  const x=(i-1)*.049-.004;
  const d=parts[i];
  rim(d,x,.01424,0,.022,0,.0142,'#cbb58d',16,1.77);
  dumpling(d,x,(i-1)*.09-.15);
 }
 pottery(p,[[0,0],[.069,0,navy],[.072,.006,navy],[.102,.024,rice],
  [.102,.027,navy],[.094,.025,rice],[.077,.014,rice],[0,.014,rice]]);
 brush(p,.022,.023,.089,.09057,[navy,navy,'#ad583d']);
 brush(p,.024,.02441,.09224,.09286,[navy]);
}

export function createServing(id){
 const meal=ekibenMenu.some(choice=>choice.id===id);
 const egg=id==='tamago'||id==='negi';
 if(!glazes[id]&&id!=='shoyu'&&id!=='gyoza'&&!egg&&!meal)return;
 const bowl=id==='shoyu',plate=meal||egg||id==='gyoza',drink=!bowl&&!plate;
 const group=new THREE.Group(),material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
 group.name='Kyoto · '+id;
 const parts=Array.from({length:4},()=>railParts());
 const [base,top]=parts;
 if(meal)fillEkiben(parts,id);
 else if(drink)tea(base,top,id);
 else if(bowl)noodles(...parts);
 else dumplings(base,parts.slice(1),egg?id:undefined);
 const layers=parts.map((p,i)=>{
  const mesh=p.flush(group,material,'Portion '+i);
  if(mesh)mesh.castShadow=mesh.receiveShadow=false;
  return mesh;
 });
 group.userData={verb:drink?'Sip':'Eat',bowl:true,tray:meal,bites:3,radius:drink?.061:meal?.114:.104,
  grip:{width:drink?.115:meal?.15:.142,height:plate?.055:.078},
  setBitesRemaining(n){
   for(let i=1;i<=3;i++)if(layers[i])layers[i].visible=i<=n;
   if(!plate){
    const t=Math.max(0,3-n);
    layers[1].position.y=-t*.011;
    layers[1].scale.set(1-t*.066,1,1-t*.066);
    if(bowl)layers[2].position.y=layers[1].position.y;
   }
  },
  dispose(){
   for(const mesh of layers)mesh?.geometry.dispose();
   material.dispose();group.clear();
  }};
 return group;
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
