import {railParts} from './keihan-rail-parts.mjs';
import {streetUV} from './kyoto-avenue-prints.mjs';
import {section,waterY} from './kyoto-gojo-kamo-profile.mjs';

// River-facing wall edges of the retained PLATEAU houses in gojo/bldg-6-*.
// Each is [south x,z, north x,z, useful facade height]. The garden and
// excluded houses remain gaps. Open summer fittings are inferred from
// https://www.pref.kyoto.jp/kyotodoboku/documents/1252313130943.pdf
export const pontochoWalls=[
 [-138.49,-4100.68,-135.99,-4119.71,8.9],
 [-134.67,-4126.08,-132.99,-4138.61,8.9],
 [-133.22,-4139.16,-132.74,-4145.59,8],
 [-132.38,-4146.75,-132.11,-4150.29,8.9],
 [-131.62,-4151.61,-131.36,-4158,7.7],
 [-132.08,-4161.91,-131.98,-4167.54,7.5],
 [-130.64,-4167.97,-130.63,-4182.25,7.6],
 [-130.53,-4186.53,-130.6,-4194.97,7.7],
 [-129.74,-4195.06,-129.74,-4203.77,8.9],
 [-129.09,-4203.79,-129.06,-4207.37,7.5],
 [-129.02,-4207.38,-128.98,-4210.88,8],
 [-128.98,-4210.88,-128.92,-4218.02,7.6],
 [-125.98,-4218.15,-125.92,-4225.52,7.6],
 [-126.38,-4226.06,-126.37,-4231.76,7.6],
 [-124.1,-4231.8,-123.18,-4237.72,8.9],
 [-123.96,-4251.12,-123.87,-4256.72,7.3],
 [-123.84,-4256.84,-123.81,-4260.74,7.2],
 [-122.68,-4267.84,-122.64,-4272.73,7.3],
 [-122.57,-4272.8,-122.54,-4276.9,7.4],
 [-122.33,-4277.09,-122.31,-4280.63,8.9],
 [-121.01,-4280.93,-120.85,-4288.69,8.9],
 [-121.62,-4288.92,-121.63,-4294.42,7.7],
 [-121.58,-4294.44,-121.54,-4300.6,7.8],
 [-121.12,-4300.81,-121.13,-4307.42,8.2],
 [-120.54,-4307.55,-120.49,-4314.43,8.4],
 [-121.05,-4314.55,-121.02,-4319.93,8],
 [-122.59,-4319.95,-122.56,-4325.82,8.9],
 [-121.35,-4325.87,-121.32,-4332.15,8.9],
 [-121.23,-4332.22,-121.21,-4336.19,7.6],
 [-121.3,-4336.28,-121.26,-4342.09,7.4],
 [-120.59,-4342.74,-120.54,-4349.32,7.9],
 [-120.33,-4391.9,-120.32,-4400.44,8.7],
 [-119.84,-4400.44,-119.83,-4406.91,8.7],
 [-120.09,-4406.99,-120.08,-4413.37,8.6],
 [-119.37,-4413.58,-119.35,-4417.32,8.2],
 [-119.57,-4417.74,-119.54,-4421.22,7.8],
 [-120.51,-4421.52,-120.5,-4428.64,8.1],
 [-120.04,-4428.64,-120.03,-4437.29,8.1],
 [-119.86,-4437.54,-119.79,-4442.64,7.3],
 [-119.68,-4442.85,-119.66,-4447.5,7.2],
 [-119.33,-4447.63,-119.32,-4452.49,7.5],
 [-119.77,-4452.73,-119.85,-4465.27,7.6],
 [-120.16,-4465.7,-120.19,-4470.38,7.2],
 [-119.26,-4470.48,-119.29,-4475.17,7],
 [-119.96,-4475.27,-120.01,-4483.42,6.7],
 [-119.28,-4483.51,-119.26,-4486.17,6.4],
 [-119.54,-4486.44,-119.43,-4490.01,7],
 [-118.47,-4490.62,-118.37,-4494.19,5.7],
 [-118.56,-4497.64,-118.27,-4507.62,7],
 [-118.5,-4508.19,-118.52,-4515.37,7.9],
 [-116.8,-4515.81,-116.82,-4522.65,5.5],
 [-117.21,-4522.89,-117.24,-4529.17,6.1],
 [-117.41,-4529.99,-117.48,-4542.3,8.9]
];

const wood=['#9f6847','#7b5742','#694d39','#9a714f','#563c2f'];
const plaster=['#d9c8a8','#baa284','#d7c7b4','#a99175','#ddd4c0'];
const slate=['#43494c','#3e3b3a','#50585d','#39393a'];
const cream='#fddda1',black='#362a21';

function facade(p,wall,width,height,seed){
 const post=wood[seed%5],tile=slate[seed%4];
 const face=(a,b,h,k,d,ink,print)=>p.quad(wall(a,h,d),wall(b,h,d),wall(b,k,d),wall(a,k,d),ink,print);
 const n=Math.max(2,Math.round(width/1.54));
 const top=Math.min(height-.79,5.987+(seed%5)*.215),sill=top-1.773;
 face(0,width,-.33,top,.126,plaster[seed%5]);
 for(let i=0;i<n;i++){
  const a=i*width/n,b=(i+1)*width/n;
  const door=(i+seed)%3===0?'window':'lattice';
  face(a+.027,b-.027,.014,2.337,.186,'#ffead1',door);
  face(a+.047,b-.047,sill,top-.216,.17,seed%3?'#ecd9bd':'#f7e8d5',seed%4===1?'wood':'lattice');
  face(a,a+.089,-.076,top,.21,post);
 }
 face(width-.103,width,-.076,top,.21,post);
 for(const [y,d] of [[2.669,.782],[top,.618]]){
  if(top-y>0&&sill<2.91)continue;
  const h=y-d*.327;
  p.quad(wall(0,h,d),wall(width,h,d),wall(width,y,-.045),wall(0,y,-.045),tile);
  face(0,width,h-.103,h,d,'#312725');
  p.quad(wall(0,h-.103,.13),wall(width,h-.103,.13),wall(width,h-.103,d),wall(0,h-.103,d),'#443529');
 }
 face(0,width,sill-.118,sill+.016,.234,post);
 face(0,width,2.334,2.452,.245,post);
 // Roll-up reed blinds and short projecting lattice balconies.
 if(seed%5<2){
  for(let i=0;i<n;i++)if((i+seed)%3){
   const a=i*width/n,b=(i+1)*width/n;
   face(a,b,top-.922-(i%2)*.43,top-.177,.409,'#d9c399','wood');
  }
 }else{
  for(const h of [.044,.261,.564])face(0,width,sill+h,sill+h+.067,.439,post);
  for(let i=0;i<=n*2;i++){
   const x=i*(width-.064)/(n*2);face(x,x+.064,sill-.036,sill+.633,.443,post);
  }
  p.quad(wall(0,sill,.172),wall(width,sill,.172),wall(width,sill,.455),wall(0,sill,.455),black);
 }
}

function lamp(p,at,h){
 const foot=at(h),end=at(h+.306);
 p.beam(at(h-.043),foot,.106,black,5);
 p.beam(end,at(h+.349),.105,black,5);
 for(let i=0;i<6;i++){
  const q=(j,y)=>[foot[0]+.135*Math.sin(j*Math.PI/3),y,foot[2]+.135*Math.cos(j*Math.PI/3)];
  p.quad(q(i,foot[1]),q(i+1,foot[1]),q(i+1,end[1]),q(i,end[1]),cream,'lamp');
 }
}

function deck(p,rows,ground,[x,z,u,v,h],seed){
 const [lo,hi]=[seed===0?2.52:.119,z-v-.119],width=hi-lo;
 const z0=z-lo,k=(u-x)/(z-v);
 // Align the outer edge of the decks with the stream and set it back
 // 1.5 metres from the east lip. The floor meets the raised outer sill.
 const lip=s=>section(rows,z0-s).channel-.253;
 const left=lip(0),right=lip(width);
 const y=ground((x+u)*.5,(z0+v)*.5)+.346;
 const wall=(s,a,d)=>[x+(s+lo)*k+d,y+a,z0-s];
 const end=(s,a,d=0)=>[left+(right-left)*s/width-d,y+a,z0-s];
 const post=wood[(seed+1)%wood.length],board=wood[seed%wood.length];
 const band=(a,b,d,ink,print)=>p.quad(end(0,a,d),end(width,a,d),end(width,b,d),end(0,b,d),ink,print);
 const side=(s,a,b,c,d,ink,print)=>p.quad(wall(s,a,c),end(s,a,d),end(s,b,d),wall(s,b,c),ink,print);
 facade(p,wall,width,h,seed);
 p.quad(wall(0,0,-.034),wall(width,0,-.034),end(width,0),end(0,0),'#dfbe91','wood');
 band(-.24,.004,0,board);band(-.34,-.237,.075,black);
 for(const [a,b]of [[.07,.139],[.414,.494],[.796,.886]])band(a,b,.02,post);
 const n=Math.max(1,Math.ceil(width/2.761));
 for(let j=0;j<=n;j++){
  const s=.065+(width-.13)*j/n;
  const bottom=waterY(z0-s)-y-.09;
  p.beam(end(s,bottom,.177),end(s,-.22,.177),.117,post,4);
  p.beam(end(s,-.12,.041),end(s,.887,.041),.076,board,4);
  p.beam(end(s,-.21,.22),wall(s,-.21,.054),.111,board,4);
  if(j>0){
   const prev=.065+(width-.13)*(j-1)/n;
   p.beam(end(prev,bottom+.51,.174),end(s,-.417,.174),.051,post,3);
   p.beam(end(prev,-.417,.186),end(s,bottom+.51,.186),.052,post,3);
  }
 }
 for(const s of [0,width]){
  side(s,-.241,.003,.029,0,board);
  side(s,.79,.885,.2,.015,post);
  if(seed%3!==0)side(s,.089,1.24,.27,.069,'#ffedcd','wood');
  else side(s,.28,.37,.21,.023,board);
 }
 for(let i=0;i<n;i++){
  const s=(i+.5)*width/n;
  const a=end(s,.413,1.11);
  p.box(...a,.659,.062,.952,post);
  p.box(a[0],y+.216,a[2],.391,.392,.56,black);
  p.beam(end(s,0,.107),end(s,.998,.107),.042,post,4);
  lamp(p,a=>end(s,a,.107),.979);
 }
}

// One opaque batch per riverside block. All the windows, lanterns and
// wooden screens sample the street atlas already used for Karasuma.
export function terraces(root,rows,ground,material,parts){
 for(let i=0;i<pontochoWalls.length;i+=10){
  const list=pontochoWalls.slice(i,i+10),start=list[0][1],stop=list.at(-1)[3];
  parts.push({x:-126,z:(start+stop)/2,w:15,d:(start-stop)/2,r:157,build(){
   const p=railParts(streetUV);
   for(let j=0;j<list.length;j++)deck(p,rows,ground,list[j],i+j);
   const mesh=p.flush(root,material,'Ponto-chō · summer dining decks '+i);
   mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
   return mesh;
  }});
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
