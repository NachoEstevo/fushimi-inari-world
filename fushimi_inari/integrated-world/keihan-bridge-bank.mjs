import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';

// A small, unlabelled wooden roadside enclosure appears to the left of the
// control cabinets at 03:57. Keep it separate from the mapped Jizō on the
// far bank, with its own raised base, shadowed doors and curved roof edge.
function enclosure(parts,ground){
 const x=-196.863,z=-77.871;
 const d=merchantDisplay([x,z],[-.28,-.96],ground(x,z));
 const dark='#514135',stone='#89887e',steel='#4c514f';
 d.block(0,.24,0,1.168,.64,.744,stone,'tile');
 d.block(0,.546,.033,1.231,.123,.88,'#777467','board');
 d.block(0,1.137,.016,1.072,1.077,.672,dark,'wall');
 d.block(0,1.136,.366,.999,1.063,.056,'#3d3029','slats');
 for(const i of [-1,1]){
  d.block(i*.233,1.333,.419,.434,.534,.043,'#a66340','wall');
  d.block(i*.451,1.127,.416,.066,1.033,.075,dark,'board','post');
  d.block(i*.216,.907,.436,.39,.078,.073,'#694229','board');
 }
 d.block(0,1.703,.04,1.468,.139,.971,dark,'board');
 const levels=[[-.50,1.885],[-.296,2.106],[.136,1.899],[.433,1.818],[.632,1.866]];
 for(let i=1;i<levels.length;i++){
  const [a,y]=levels[i-1],[b,t]=levels[i];
  d.quad([-.794,t,b],[.794,t,b],[.794,y,a],[-.794,y,a],steel,'shutter');
  d.quad([-.791,y-.064,a],[.791,y-.064,a],[.791,t-.064,b],[-.791,t-.064,b],dark);
  for(const s of [-1,1]){
   const u=s*.797,p=[u,y,a],q=[u,t,b],l=[u,y-.114,a],r=[u,t-.114,b];
   if(s>0)d.quad(r,l,p,q,steel);else d.quad(l,r,q,p,steel);
  }
 }
 d.block(0,1.833,.628,1.661,.097,.081,steel,'board');
 d.block(0,2.127,-.301,1.666,.116,.121,steel);
 parts.push(d.finish());
}

// OSM node 9661162315. This low, inclined diagram is scenery. It does not
// define destinations or open a second path across the tracks.
function mapBoard(parts,ground){
 const x=-211.54,z=-78.831;
 const d=merchantDisplay([x,z],[-.60,-.80],ground(x,z));
 for(const s of [-1,1]){
  d.block(.764*s,.626,0,.083,1.52,.105,'#584e42','board','post');
  d.block(.764*s,.073,.0,.22,.251,.23,'#8c8a80');
 }
 d.block(0,.953,.059,1.972,1.09,.142,'#554c44','board');
 d.panel(0,.956,.137,1.911,1.034,'paper','#e4e1c8');
 d.panel(-.678,.964,.144,.532,.911,'guide');
 for(let j=0;j<4;j++){
  d.panel(.235,.737+.18*j,.143,1.229,.138,'paper',j%2?'#afc6ad':'#cbd3ad');
  d.panel(.226,.737+.18*j,.148,.949,.015,'paper','#e8f0dc');
 }
 for(const i of [-1,0,1]){
  d.panel(.128+i*.291,.961,.151,.021,.666,'paper',i?'#e9eddf':'#789eb4');
  d.panel(.128+i*.291,.912+i*.187,.156,.104,.089,'paper','#b35b48');
 }
 d.panel(.24,.551,.144,1.227,.135,'wrappers');
 d.quad([.99,.405,-.017],[-.99,.405,-.017],[-.99,1.50,-.017],[.99,1.50,-.017],'#777975','board');
 parts.push(d.finish());
}

function vergeFence(parts,ground,[x,z],[u,v],count){
 const w=Math.hypot(x-u,z-v),normal=[(z-v)/w,(u-x)/w];
 const y=ground(x,z),grade=(ground(u,v)-y)/w;
 const d=merchantDisplay([(x+u)/2,(z+v)/2],normal,y);
 for(let j=0;j<=count;j++){
  const t=w*j/count;
  d.block(t-w*.5,.387+t*grade,0,.048,1.449,.058,'#777c79','paper','post');
 }
 for(const k of [.214,.55,.912,1.064]){
  const a=[-w/2,k,0],b=[w/2,k+grade*w,0],c=[w/2,k+grade*w+.031,0],e=[-w/2,k+.031,0];
  d.quad(a,b,c,e,'#81837e');d.quad(b,a,e,c,'#7f837d');
 }
 parts.push(d.finish());
}

export const lowerBankPines=[[-211.97,-74.03,7.88],[-211.54,-70.28,9.02],[-210.87,-66.8,7.63],
  [-210.25,-62.477,7.42],[-209.676,-56.57,6.242],[-208.953,-49.31,7.236]];

// Reuse the gate garden's alpha-cut needles and crown geometry in a *local*
// instanced draw. Appending to the original instances would span the whole
// station-to-temple distance and defeat both frustum bounds.
function bankPines(root,group,parts,ground){
 const source=root.getObjectByName('Irregular open pine tiers with fine radial needle fans');
 if(!source?.isInstancedMesh)return null;
 const trees=lowerBankPines;
 const crowns=new THREE.InstancedMesh(source.geometry,source.material,trees.length*5);
 const m=new THREE.Object3D();let count=0;
 for(const [j,[x,z,h]]of trees.entries()){
  const y=ground(x,z);
  const d=merchantDisplay([x,z],[0,-1],y);
  d.block(0,h*.28,0,.357,h*.60,.38,'#604c38','board','post');
  d.quad([.178,0,-.189],[-.178,0,-.189],[-.178,h*.579,-.189],[.178,h*.579,-.189],'#554336','board');
  for(let k=0;k<5;k++){
   const a=j*1.806+k*2.39;
   const px=Math.cos(a)*(k===4?.28:.738),pz=Math.sin(a)*(k===4?.31:.812);
   const level=h*(.403+.086*k),size=k===4?1.566:2.037;
   m.position.set(x+px,y+level,z+pz);
   m.scale.set(size,h*(k===4?.58:.547),size*1.179);
   m.rotation.set(.14*Math.cos(a),a,.158*Math.sin(a));m.updateMatrix();crowns.setMatrixAt(count++,m.matrix);
   if(k<4)d.quad([0,level-.838,0],[-px*1.49,level,-pz*1.49],[-px*1.49,level+.073,-pz*1.49],[0,level-.654,0],'#604834');
  }
  parts.push(d.finish());
 }
 crowns.name='Inari bridge · lower bank needles';crowns.receiveShadow=true;crowns.computeBoundingSphere();
 group.add(crowns);return crowns;
}

export function bridgeBank(root,group,records,features,surfaces,parts){
 if(!records.some(r=>r.bridgeFinish==='hut')||!records.some(r=>r.bridgeFinish==='honke'))return null;
 const street=features.paths?.find(s=>s.id==='way/79699849');
 if(!street?.points.some(p=>Math.hypot(p[0]+203.649,p[2]+85.382)<.01))return null;
 const ground=(x,z)=>surfaces.terrainHeight(x,z);
 enclosure(parts,ground);
 mapBoard(parts,ground);
 vergeFence(parts,ground,[-209.825,-75.128],[-206.58,-43.295],12);
 vergeFence(parts,ground,[-198.994,-73.102],[-196.302,-52.83],9);
 vergeFence(parts,ground,[-211.439,-94.315],[-214.117,-131.164],14);
 return bankPines(root,group,parts,ground);
}
