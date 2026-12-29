import * as THREE from 'three';
import {basinSurface} from './temizuya-basin.mjs';
import {basinGranite} from './temizuya-textures.mjs';
import {createBasinWaterAppearance} from './water-appearance.mjs';
import {foldedPaperPair,tintJoinery as paint} from './temizuya-joinery.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

export const okushaTemizuyaIdR102='way/1267862163';
export const okushaTemizuyaPhotoR102='https://stat.ameba.jp/user_images/20200601/23/shouta09/1a/b8/j/o0800045014767795377.jpg';
// Primary OSM node is filtered out of features.json (man_made=water_tap).
export const okushaTemizuyaTapR102=Object.freeze({id:'node/11775043282',point:Object.freeze([253.977,0,66.658]),source:'https://api.openstreetmap.org/api/0.6/node/11775043282.json'});

/** Exact mapped roof only. Caller must exclude returned builtIds from generic
 * context extrusion, and supply the final walk/terrain triangle height callback.
 * No exclusion is authorized when construction fails its support contract.
 */
export function buildOkushaMappedSheltersR102(root,features,materials,ground,colliders){
  if(root.children.some(o=>o.userData.okushaMappedSheltersR102))return null;
  const roof=features.buildings?.find(o=>o.id===okushaTemizuyaIdR102);
  const tap=features.pois?.find(o=>o.id===okushaTemizuyaTapR102.id)??okushaTemizuyaTapR102;
  if(roof?.points?.length!==5||typeof ground!=='function'||!Array.isArray(colliders))return null;
  const ring=roof.points.slice(0,-1),a=ring[0],b=ring[1],dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
  if(!ring.every(p=>p.every(Number.isFinite))||w<2||w>3)return null;
  const ux=dx/w,uz=dz/w,vx=-uz,vz=ux;
  const local=p=>[(p[0]-a[0])*ux+(p[2]-a[2])*uz,(p[0]-a[0])*vx+(p[2]-a[2])*vz];
  const d=local(ring[2])[1],center=[w/2,d/2],tp=local(tap.point);
  if(d<1||d>2||tp[0]<0||tp[0]>w||tp[1]<0||tp[1]>d)return null;
  const world=(x,z)=>[a[0]+ux*x+vx*z,a[2]+uz*x+vz*z];
  const support=(x,z)=>ground(...world(x,z));
  const stations=[[.15,.15],[w-.15,.15],[w-.15,d-.15],[.15,d-.15]];
  const seats=stations.map(p=>support(...p));
  const basinPoints=[[-.72,-.49],[.72,-.49],[.72,.49],[-.72,.49]].map(p=>[center[0]+p[0],center[1]+p[1]]);
  const basinSeats=basinPoints.map(p=>support(...p));
  if([...seats,...basinSeats].some(y=>!Number.isFinite(y))||Math.max(...seats)-Math.min(...seats)>.6||Math.max(...basinSeats)-Math.min(...basinSeats)>.25)return null;
  const base=Math.min(...basinSeats)-.04,deck=Math.max(...basinSeats)+.06,eave=Math.max(...seats)+2.30,ridge=eave+.42;
  const group=new THREE.Group();group.name='Mapped Okusha hand-washing shelter R102';
  group.position.set(a[0],0,a[2]);group.rotation.y=-Math.atan2(uz,ux);
  group.userData={okushaMappedSheltersR102:true,osm:roof.id,source:okushaTemizuyaPhotoR102,
    provenance:'Exact mapped roof/tap; observed green gable, four timber posts and rounded basin. Heights/sections inferred; supports use final surface rays.'};
  const p=staticParts(group),maps=materials.architecturalSurfaceLibrary?.getMaps('timber');
  const wood=new THREE.MeshStandardMaterial({color:maps?'#dfcbc0':'#745c49',...maps,bumpScale:.003,roughness:.91});
  const copper=new THREE.MeshStandardMaterial({color:'#749387',roughness:.63,metalness:.20,side:THREE.DoubleSide});
  const stone=materials.entryStoneMat;
  const trim=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.81});
  // The signed strips are represented by paper and ink blocks only.
  for(let i=0;i<stations.length;i++){
    const [x,z]=stations[i],y=seats[i],side=i<2?-1:1;
    // Chamfered granite shoes retain the original bearing level at +9 cm.
    const shoe=new THREE.BoxGeometry(.20,.12,.20,1,3,1),pos=shoe.attributes.position;
    for(let j=0;j<pos.count;j++){
      const v=pos.getY(j),rise=v>.04?.06:v>0?.045:v>-.04?-.044:-.06;
      const scale=v>.04?.84:v<-.04?.91:1;
      pos.setXYZ(j,pos.getX(j)*scale,rise,pos.getZ(j)*scale);
    }
    shoe.computeVertexNormals();p.put(shoe.translate(x,y+.03,z),stone);
    p.box(.12,eave-y-.08,.12,x,(eave+y)/2-.04,z,wood);
    for(const h of [.107,.32])paint(p.put(new THREE.CylinderGeometry(.095,.095,.027,4,1,true).rotateY(Math.PI/4).translate(x,y+h,z),trim),'#513e37');
    for(const sign of [-1,1]){
      const x2=x+sign*.245;if(x2<.1||x2>w-.1)continue;
      p.beam([x,eave-.34,z],[x2,eave-.06,z],.063,wood,.055,4);
    }
    const slips=i===2?4:i===1?2:3;
    for(let j=0;j<slips;j++){
      const xx=x-.034+.033*(j%3),yy=eave-.28-.086*j;
      paint(p.box(.041,.136,.003,xx,yy,z+side*.061,trim),j===1?'#a09782':'#d1c6ae');
      for(let k=0;k<3;k++)paint(p.box(.021-k*.003,.012,.002,xx,yy-.038+k*.036,z+side*.063,trim),'#49453c');
    }
  }
  for(const z of [.15,d-.15])p.box(w-.12,.12,.13,w/2,eave-.04,z,wood);
  for(const x of [.15,w-.15])p.box(.12,.13,d-.15,x,eave-.1,d/2,wood);
  for(const sign of [-1,1]){
    const z=sign<0?0:d;
    // Overlapping horizontal copper sheets follow the mapped ridge and eave.
    for(let k=0;k<13;k++){
      const z0=d/2+sign*d*k/26,z1=d/2+sign*d*(k+1)/26;
      const y0=ridge-.42*k/13,y1=ridge-.42*(k+1)/13+.012;
      p.sheet([0,y0,z0,0,y1,z1,w,y0,z0, w,y0,z0,0,y1,z1,w,y1,z1],copper);
      p.sheet([0,y1,z1,0,y1-.014,z1,w,y1,z1, w,y1,z1,0,y1-.014,z1,w,y1-.014,z1],copper);
    }
    p.box(w,.045,.05,w/2,eave-.022,z-sign*.025,copper);
    p.box(w-.048,.081,.065,w/2,eave-.082,z-sign*.047,wood);
    for(let k=0;k<=10;k++){
      const x=.039+k*(w-.078)/10;
      const rafter=new THREE.BoxGeometry(.051,.089,Math.hypot(d/2,.42)-.052);
      rafter.rotateX(sign*Math.atan2(.42,d/2)).translate(x,(eave+ridge)/2-.055,(z+d/2)/2);
      p.put(rafter,wood);
    }
    // Straw line suspended between the columns and two pairs of folded paper.
    const zc=z-sign*.074;
    for(const s of [-1,1]){
      paint(p.beam([w/2,eave-.155,zc],[w/2+s*(w/2-.15),eave-.095,zc],.007,trim,.009,5),'#a38c60');
      const xx=w/2+s*w*.17;
      paint(p.put(foldedPaperPair(xx,eave-.125,zc,sign,.343),trim),'#f8f5e5');
    }
  }
  p.box(w-.36,.105,.109,w/2,ridge+.025,d/2,copper);
  p.box(w-.31,.022,.136,w/2,ridge+.082,d/2,copper);
  for(const x of [.164,w-.164])p.box(.052,.13,.125,x,ridge+.046,d/2,copper);

  const [cx,cz]=center;
  p.box(1.48,deck-base,1.04,cx,(deck+base)/2,cz,stone);
  for(const z of [cz-.49,cz+.49]){
    for(const sign of [-1,1])p.box(.738,.174,.07,cx+sign*.37,deck+.087,z,stone);
  }
  for(const x of [cx-.705,cx+.705])p.box(.07,.174,.91,x,deck+.087,cz,stone);
  paint(p.box(1.37,.007,.93,cx,deck+.002,cz,trim),'#3e3b32');
  const map=basinGranite();
  const basin=new THREE.MeshStandardMaterial({color:'#876c57',map,bumpMap:map,bumpScale:.013,roughnessMap:map,roughness:.91});
  const profile=[[0,0],[.48,0],[.60,.073],[.645,.21],[.655,.33],[.62,.408],[.553,.465],[.464,.454],[.45,.357],[.40,.119],[0,.104]];
  const bowl=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),32);
  const points=bowl.attributes.position;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i),y=points.getY(i);
    const irregular=Math.hypot(x,z)>.47?1+.014*Math.sin(x*29+z*7)+.012*Math.sin(z*39-y*5):1;
    points.setXYZ(i,x*irregular,y,z*irregular*.61);
    bowl.attributes.uv.setY(i,y/.47);
  }
  bowl.computeVertexNormals();
  p.put(bowl.translate(cx,deck,cz),basin,false);

  // The hand-washing spout sits in a single upright, beside the timber rests.
  for(const side of [-1,1])paint(p.box(.578,.033,.088,cx+side*.348,deck+.478,cz,trim),'#c4a575');
  p.box(.132,.359,.132,cx,deck+.286,cz,stone);
  p.box(.152,.035,.153,cx,deck+.517,cz,stone);
  const capProfile=[[0,.532],[.058,.532],[.058,.564],[.082,.574],[.072,.591],[.072,.692],[.086,.703],[.064,.723],[.05,.749],[0,.76]];
  const cap=new THREE.LatheGeometry(capProfile.map(q=>new THREE.Vector2(...q)),14);
  paint(p.put(cap.translate(cx,deck,cz),trim),'#797c72');
  for(const y of [.557,.607,.682])paint(p.beam([cx,deck+y,cz],[cx,deck+y+.012,cz],.076,trim,.078,12),'#524b38');
  paint(p.beam([cx,deck+.64,cz+.06],[cx,deck+.64,cz+.148],.025,trim,.021,10),'#9c834d');
  paint(p.put(new THREE.CircleGeometry(.015,10).translate(cx,deck+.64,cz+.149),trim),'#302e26');

  const stats=p.flush();
  const impact=[0,-.192],pool=new THREE.CircleGeometry(.466,32).scale(1,.61,1);
  const surface=basinSurface(pool,impact,.044,.238,.008);
  const water=new THREE.Mesh(surface,createBasinWaterAppearance(null,{impact,wood:true}));
  water.name='Okusha spring';water.position.set(cx,deck+.405,cz);water.rotation.x=-Math.PI/2;water.receiveShadow=true;
  group.add(water);stats.triangles+=surface.index.count/3;stats.batches++;stats.primitives+=2;
  root.add(group);
  for(let i=0;i<stations.length;i++){
    const q=world(...stations[i]);colliders.push({type:'cylinder',args:[...q,.085,seats[i],eave,'okusha_temizuya_post_r102']});
  }
  const c=world(cx,cz);colliders.push({type:'box',args:[...c,.74,.52,group.rotation.y,base,deck+.82,'okusha_temizuya_basin_r102']});
  group.userData.stats=stats;
  return {group,builtIds:[roof.id],stats,posts:4,base,deck,eave,ridge,roofPoints:ring,postSeats:seats};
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
