import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {limePlaster,plinthStone} from './omotesando-finishes.mjs';
import {entranceGuardhouseId,guardhousePines,guardhouseGarden} from './omotesando-guardhouse-garden.mjs';
export {entranceGuardhouseId};

// TOTO case study 1723, IMG_7599 and the gate-side pictogram photograph.
// The service wing projects in front of the clerestory. The original mapped
// wall remains the walking boundary, including the shallow closed recess.
const ink='#353938',metal='#52524c',ash='#c8c8bd',lead='#818382';
function downpipe(d,x,top,bottom,z){
 const h=top-bottom;
 d.block(x,(top+bottom)/2,z,.085,h,.086,metal,'paper','post');
 d.block(x,top-.103,z+.046,.154,.243,.187,'#463f39');
 d.block(x,top-.266,z,.113,.141,.115,'#635e54');
 for(const dy of [.31,h*.48,h-.51])d.block(x,bottom+dy,z-.021,.121,.04,.158,'#8d8b80');
}

function southEntrance(d,width,door,entry,wing,sill){
 const n=13,bay=(width-.12)/n;
 d.panel(width/2,4.34,.071,width-.019,1.309,'paper',ink);
 for(let i=0;i<n;i++){
  const u=.06+bay*(i+.5);
  d.panel(u,4.328,.083,bay-.061,1.045,i%5===1?'window':'glass',i%3===2?'#bec5cf':'#c1cbe3');
  d.block(u-bay/2,4.331,.119,.066,1.103,.093,'#384344','paper','post');
 }
 d.block(width-.061,4.33,.121,.084,1.113,.116,ink,'paper','post');
 d.block(width/2,3.782,.123,width,.132,.136,ash,'paper','rail');
 d.block(width/2,4.868,.138,width,.141,.148,ink,'board','rail');
 d.block(width/2,4.907,.275,width+.46,.103,.543,'#4b4640','board');
 d.block(width/2,4.916,.504,width+.54,.112,.129,'#666660');
 d.block(width/2,4.868,.555,width+.526,.026,.047,'#c0bfb1');
 // White outer leaf, narrow dark reveals and a separate low ceramic coping.
 d.block(wing/2,2.989,.161,wing,1.25,.186,'#e6e5dd','linen');
 d.block(wing/2,3.548,.201,wing+.164,.12,.36,ash);
 d.block(wing/2,3.604,.294,wing+.233,.072,.267,'#5e6263');
 for(const [x0,x1]of [[.035,door-entry/2-.019],[door+entry/2+.019,wing]]){
  d.block((x0+x1)/2,1.748,.153,x1-x0,1.281,.186,'#ebeae1','linen','post');
  d.block((x0+x1)/2,1.016,.172,x1-x0,.178,.195,'#d1d0c7','paper','rail');
 }
 for(const x of [5.572,6.491,9.094,11.281,12.187,13.093]){
  const z=x<wing?.252:.079;
  d.block(x,1.89,z,.453,1.649,.064,ink,'paper','post');
  d.panel(x,1.895,z+.036,.328,1.559,'glass','#d7dfed');
  for(const side of [-1,1])d.block(x+side*.195,1.89,z+.041,.065,1.646,.071,'#4c4d48','board','post');
  d.block(x-.117,1.874,z+.047,.024,1.548,.021,'#9c9e99','paper','post');
  d.block(x,1.098,z+.039,.514,.063,.098,metal);
 }
 for(const x of [.339,wing-.274])downpipe(d,x,3.256,-.271,.334);
 downpipe(d,width-.317,4.863,.212,.177);
 // The closed panel and lintel have real reveals. Keep the approach outside
 // the recess clear, including the final bend of way/1133052437.
 const l=door-entry/2,r=door+entry/2;
 // A shallow stone threshold fits under the diagonally cut last strip.
 // Its exposed edge rests 18 mm below the end of the mapped lane.
 d.quad([l,sill,.994],[r,sill,.994],[r,sill,-.376],[l,sill,-.376],'#c5c5bd','paving');
 d.quad([l,sill-.287,.994],[r,sill-.287,.994],[r,sill,.994],[l,sill,.994],'#adafa9');
 for(const u of [l,r])d.quad([u,sill-.28,-.376],[u,sill-.28,.994],[u,sill,.994],[u,sill,-.376],'#9d9e96');
 d.quad([l,2.378,-.378],[r,2.378,-.378],[r,2.378,.235],[l,2.378,.235],'#8d8e83');
 d.panel(door,1.156,-.384,entry,2.565,'paper','#302e2b');
 for(const side of [-1,1]){
  const edge=door+side*entry/2,x=door+side*(entry/4);
  d.panel(x,1.16,-.373,entry/2-.042,2.312,'board',side>0?'#898982':'#72736f');
  d.block(x-side*.274,1.118,-.322,.041,.321,.075,'#393930');
  d.panel(x,.148,-.359,entry/2-.051,.243,'paper','#50504c');
  d.quad([edge,-.121,-.398],[edge,-.121,.295],[edge,2.425,.295],[edge,2.425,-.398],'#998f7e','board',.42,1.12);
  d.block(edge+side*.027,1.14,.13,.126,2.633,.371,'#a6a69e','paper','post');
  const light=edge+side*.222;
  d.block(light,2.252,.301,.255,.286,.16,'#423f39');
  d.panel(light,2.252,.39,.193,.226,'lantern','#fff3d1');
 }
 d.block(door,2.41,.171,entry+.21,.142,.336,lead);
 d.block(door,2.517,.56,2.23,.147,.963,ash);
 for(const s of [-1,1]){
  const x=door+s*1.114;
  d.triangle([x,2.56,.17],[x,2.568,1.047],[x,3.042,.17],'#625f56');
 }
 d.block(door,2.544,.973,2.565,.137,.165,'#51504b');
 d.block(door,2.483,1.019,2.626,.049,.149,'#45423c');
}

function plasterReturn(d,depth,ridge,roofY){
 // The gable faces the approach. Unobserved sides have no inferred openings.
 // The rake, cap and downpipes follow the same pitches as the roof.
 d.block(-depth/2,4.953,.114,depth+.143,.133,.209,'#514c41','board');
 for(const x of [-depth+.249,-.216])downpipe(d,x,4.917,-.267,.201);
 for(const x of [-depth+.542,-ridge,-.525]){
  const h=roofY(-x)-4.965;
  d.block(x,4.943+h/2,.086,.12,h,.166,'#979489','board','post');
 }
 for(const [a,b]of [[-depth,-ridge],[-ridge,.468]]){
  const edge=(x,dy,z)=>[x,roofY(-x)+dy,z];
  d.quad(edge(a,-.162,.242),edge(b,-.162,.242),edge(b,.009,.242),edge(a,.009,.242),'#6e6a60','board');
  d.quad(edge(a,-.162,0),edge(b,-.162,0),edge(b,-.162,.242),edge(a,-.162,.242),'#554937');
  d.quad(edge(a,0,.262),edge(b,0,.262),edge(b,.074,.262),edge(a,.074,.262),'#828784');
 }
 d.block(-ridge,roofY(ridge)+.031,.116,.279,.186,.339,'#787a73');
 d.block(-ridge,roofY(ridge)+.049,.308,.17,.121,.061,'#84887e');
 // A scored drip belt and corner flashing return around the service wing.
 d.block(-depth/2,3.541,.093,depth-.053,.121,.104,ash);
 d.block(-depth/2,3.616,.129,depth,.049,.096,'#737771');
 d.block(.103,1.687,.074,.287,3.712,.133,'#d8d9ce','linen');
 d.block(.103,1.032,.124,.316,.101,.125,'#afaca2');
}

export function buildEntranceGuardhouseDetails(root,features,surfaces,materials,colliders){
 const feature=features.buildings.find(b=>b.id===entranceGuardhouseId);if(!feature)return null;
 const points=feature.points.slice(0,-1),group=new THREE.Group();group.name='Photo-registered guardhouse and public toilet facade';
 const plaster=new THREE.MeshStandardMaterial({map:limePlaster(),color:'#e4e4dc',roughness:.96});
 const stone=new THREE.MeshStandardMaterial({map:plinthStone(),color:'#b1b0aa',roughness:1});
 const joinery=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,roughness:.73,side:THREE.DoubleSide});
 const roof=materials.roofMat?.clone()??new THREE.MeshStandardMaterial();roof.color.set('#b4bec6');roof.side=THREE.DoubleSide;roof.roughness=.83;
 if(roof.normalMap)roof.normalScale.set(.34,.34);
 const batches=new Map();
 const put=(geo,mat)=>{if(geo.index){const old=geo;geo=old.toNonIndexed();old.dispose();}if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(geo);};
 const box=(w,h,d,x,y,z,mat,angle)=>{
  const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*w/(mat===stone?1.654:4.19));
  put(g.rotateY(angle).translate(x,y,z),mat);
 };
 const a=points[11],b=points[8],length=Math.hypot(b[0]-a[0],b[2]-a[2]),ux=(b[0]-a[0])/length,uz=(b[2]-a[2])/length,yaw=-Math.atan2(uz,ux);
 const local=p=>[(p[0]-a[0])*ux+(p[2]-a[2])*uz,(p[0]-a[0])*uz-(p[2]-a[2])*ux];
 const world=(u,v)=>[a[0]+ux*u+uz*v,a[2]+uz*u-ux*v];
 const height=(x,z)=>{const y=surfaces.height(x,z);if(!Number.isFinite(y))throw Error('Nonfinite guardhouse surface');return y;};
 const frontFloor=height(...world(length*.55,-.10)),eave=frontFloor+5.08;
 const plan=points.map(local),wing=plan[9][0],entry=1.86,door=4.012;
 const casing=(len,floor,stop,mid,angle)=>{
  box(len,stop-floor,.12,mid[0],(floor+stop)/2,mid[1],plaster,angle);
  const cap=frontFloor+1.062;
  box(len,cap-floor,.181,mid[0],(floor+cap)/2,mid[1],stone,angle);
  box(len,.079,.214,mid[0],cap-.031,mid[1],stone,angle);
 };
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz),mid=[(p[0]+q[0])/2,(p[2]+q[2])/2],floor=Math.min(height(p[0],p[2]),height(q[0],q[2]),height(...mid))-.05,angle=-Math.atan2(dz,dx);
  if(i<8||i===11)casing(len,floor,eave,mid,angle);
  if(i<8)box(len,.139,.266,mid[0],eave-.03,mid[1],roof,angle);
  colliders.push({type:'box',args:[mid[0],mid[1],len/2,.12,angle,floor,eave,'guardhouse_mapped_wall']});
 }
 for(const [l,r]of [[0,door-entry/2],[door+entry/2,wing],[wing,length]]){
  const floor=Math.min(height(...world(l,0)),height(...world(r,0)),frontFloor)-.173;
  casing(r-l,floor,frontFloor+2.406,world((l+r)/2,0),yaw);
 }
 // No aperture at pedestrian height leads through the old wall. A 38 cm
 // setback gives the closed service panels a deep granite reveal.
 const [x,z]=world(length/2,0);
 box(length,5.08-2.406,.12,x,frontFloor+(5.08+2.406)/2,z,plaster,yaw);
 const minV=Math.min(...plan.map(p=>p[1])),maxV=Math.max(...plan.map(p=>p[1])),ridge=(minV+maxV)/2,rise=1.03;
 const roofY=v=>eave+rise*(1-Math.abs(v-ridge)/((maxV-minV)/2));
 const front=merchantDisplay(world(0,0),[-uz,ux],frontFloor),end=merchantDisplay(world(0,0),[-ux,-uz],frontFloor);
 southEntrance(front,length,door,entry,wing,height(points[10][0],points[10][2])-frontFloor-.018);
 plasterReturn(end,plan[0][1],ridge,v=>roofY(v)-frontFloor);
 put(front.finish(),joinery);put(end.finish(),joinery);
 const surface=(verts,mat)=>{
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(verts.flatMap((_,i)=>i%3===0?[verts[i]/2,mat===plaster?(verts[i+1]-eave)/rise:verts[i+2]/2]:[]),2));
  geo.computeVertexNormals();put(geo,mat);
 };
 const clip=(ring,less)=>{const out=[];for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length],pin=less?p[1]<=ridge:p[1]>=ridge,qin=less?q[1]<=ridge:q[1]>=ridge;if(pin)out.push(p);if(pin!==qin){const t=(ridge-p[1])/(q[1]-p[1]);out.push([p[0]+t*(q[0]-p[0]),ridge]);}}return out;};
 for(const less of [true,false]){const ring=clip(plan,less),verts=[];for(const tri of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]))for(const index of tri){const p=ring[index],w=world(...p);verts.push(w[0],roofY(p[1]),w[1]);}surface(verts,roof);}
 const gableFill=[];
 for(let i=0;i<plan.length;i++){
  const p=plan[i],q=plan[(i+1)%plan.length],segments=[p];
  if((p[1]-ridge)*(q[1]-ridge)<0){const t=(ridge-p[1])/(q[1]-p[1]);segments.push([p[0]+t*(q[0]-p[0]),ridge]);}segments.push(q);
  for(let j=1;j<segments.length;j++){
   const a=segments[j-1],b=segments[j],wa=world(...a),wb=world(...b);
   const h=roofY(a[1]),t=roofY(b[1]);
   if(h-eave>1e-5)gableFill.push(wa[0],eave,wa[1],wa[0],h,wa[1],wb[0],eave,wb[1]);
   if(t-eave>1e-5)gableFill.push(wb[0],eave,wb[1],wa[0],h,wa[1],wb[0],t,wb[1]);
  }
 }
 surface(gableFill,plaster);
 const tile=[],addQuad=(a,b,c,d)=>tile.push(...a,...b,...c,...c,...d,...a);
 const vertex=(u,v,y)=>{const [x,z]=world(u,v);return [x,y,z];};
 // Only the exposed arc is visible above the tiles. Accumulate the three
 // facets per roll directly, without the buried half of each cylinder.
 function roll(u,v,w,y,t,r){
  for(const [l,a,h,b]of [[-1,-.09,-.56,1],[-.56,1,.56,1],[.56,1,1,-.09]]){
   const x=u+l*r,z=u+h*r;
   addQuad(vertex(x,v,y+a*r),vertex(z,v,y+b*r),vertex(z,w,t+b*r),vertex(x,w,t+a*r));
  }
 }
 const umin=Math.min(...plan.map(p=>p[0])),umax=Math.max(...plan.map(p=>p[0]));
 for(let u=umin+.12;u<umax;u+=.25){
  const cuts=[];
  for(let i=0;i<plan.length;i++){
   const p=plan[i],q=plan[(i+1)%plan.length];
   if((p[0]<=u&&q[0]>u)||(q[0]<=u&&p[0]>u)){const t=(u-p[0])/(q[0]-p[0]);cuts.push(p[1]+t*(q[1]-p[1]));}
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i+1<cuts.length;i+=2){
   const low=u<length&&Math.abs(cuts[i])<.01?-.493:cuts[i];
   const breaks=[low,...(low<ridge&&cuts[i+1]>ridge?[ridge]:[]),cuts[i+1]];
   for(let j=1;j<breaks.length;j++){
    const v=breaks[j-1],w=breaks[j];
    roll(u,v,w,roofY(v),roofY(w),.04);
   }
  }
 }
 // Project narrow strips from the two photographed eaves only. The roof
 // above the original courtyard notches remains clipped to the polygon.
 const rake=(u,v)=>vertex(u,v,roofY(v));
 addQuad(rake(-.242,-.51),rake(length+.204,-.51),rake(length+.204,minV),rake(-.242,minV));
 for(const [l,r]of [[minV,ridge],[ridge,plan[0][1]]]){
  addQuad(rake(-.242,l),rake(0,l),rake(0,r),rake(-.242,r));
  roll(-.188,l,r,roofY(l),roofY(r),.056);
 }
 const [rx,rz]=world(umax/2,ridge);
 box(umax+.35,.106,.149,rx,eave+rise+.038,rz,roof,yaw);
 // Low service roof and the independent little tiled hood over the door.
 const shelter=(l,r,v,w,y,t,n,radius)=>{
  y+=frontFloor;t+=frontFloor;
  addQuad(vertex(l,v,y),vertex(r,v,y),vertex(r,w,t),vertex(l,w,t));
  for(let i=0;i<n;i++)roll(l+(i+.5)*(r-l)/n,v,w,y,t,radius);
 };
 shelter(-.114,wing+.103,-.457,-.094,3.635,3.796,33,.037);
 shelter(door-1.239,door+1.239,-1.049,-.19,2.601,3.057,13,.051);
 surface(tile,roof);
 const garden=guardhousePines(features).length>0;
 if(garden){
  const {bed,sign,lamp}=guardhouseGarden(surfaces.terrainHeight??height,colliders);
  group.add(bed);put(sign,joinery);put(lamp,joinery);
 }
 for(const [mat,parts]of batches){const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());if(!geo)throw Error('Guardhouse merge failed');const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);}
 group.userData={sourceId:entranceGuardhouseId,sourcePhotos:['https://fushimiinari-guide.com/wp-content/uploads/IMG_7599_20210405.jpg','https://info.jp.toto.com/com-et/jirei/1723/pdf/KS5lohHlBNea.pdf','https://www.goriluckey.com/wp-content/uploads/fc472b8e.jpg'],
  provenance:'Mapped walls and clipped roof. TOTO identifies the south lower wing. Closed panels, recess, roof overhangs, pitches, service returns and planting positions estimated. Existing wall ends the public lane.',
  estimatedEaveHeight:5.08,estimatedRoofRise:rise,garden};
 root.add(group);return {group,id:entranceGuardhouseId};
}
export const builder=buildEntranceGuardhouseDetails;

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
