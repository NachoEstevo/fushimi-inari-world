import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {sakakiVase,sakeBottle,fruitStand,friedTofu,waterJar,saltDish,cupSake} from './shrine-offering-set.mjs';

// The inherited altar was three black blocks with six bare cones. The frame
// keeps its place and size; joinery and offerings are drawn at true scale
// inside the horizontally compressed compound.
// Run it once the compound has its final horizontal scale.
export function dressMitsurugiAltar(compound,materials={}){
 if(!compound)return null;
 const near=(a,b)=>Math.abs(a-b)<.012,bounds=new Map();
 compound.updateWorldMatrix(true,true);const inverse=compound.matrixWorld.clone().invert(),matrix=new THREE.Matrix4();
 compound.traverse(mesh=>{if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
  mesh.geometry.computeBoundingBox();bounds.set(mesh,mesh.geometry.boundingBox.clone().applyMatrix4(matrix.multiplyMatrices(inverse,mesh.matrixWorld)));});
 const find=(w,h,d)=>[...bounds].filter(([,b])=>near(b.max.x-b.min.x,w)&&near(b.max.y-b.min.y,h)&&near(b.max.z-b.min.z,d));
 const tables=find(1.15,.88,.65),box=find(1.45,.68,.82),flasks=find(.16,.26,.16);
 if(tables.length!==2||box.length!==1||flasks.length!==6)return null;
 const dark=tables[0][0].material,{x:sx,z:sz}=compound.scale;
 // The bark map over a nearly black tint swallowed every edge in the shade.
 const frame=dark.clone();frame.name='Mitsurugi aged timber';frame.map=null;frame.color.set('#5f4331');frame.roughness=.88;
 for(const [mesh]of bounds)if(mesh.material===dark)mesh.material=frame;
 for(const [mesh]of [...tables,...box,...flasks])mesh.removeFromParent();
 const group=new THREE.Group();group.name='Mitsurugi altar';group.scale.set(1/sx,1,1/sz);compound.add(group);
 const panels=precinctPanels(),{face,box:put}=panels,light=0xb88b62,wood=0x926746,edge=0x5b3d2b;
 for(const [i,[,b]]of tables.entries()){
  const x=(b.min.x+b.max.x)/2*sx,z=(b.min.z+b.max.z)/2*sz,w=(b.max.x-b.min.x)*sx,d=(b.max.z-b.min.z)*sz,low=b.min.y,top=b.max.y;
  put(x,top-.022,z,w+.06,.044,d+.04,light);put(x,top-.085,z,w-.03,.075,d-.05,wood);
  put(x,low+.20,z,w-.05,.045,d-.07,wood);
  for(const s of [-1,1])for(const k of [-1,1])put(x+s*(w/2-.035),(low+top)/2-.05,z+k*(d/2-.04),.05,top-low-.10,.05,edge);
  const m=i?-1:1,back=z-d*.30,front=z+d*.30;
  // The tables are only 40 cm wide, so each holds half of the usual set.
  sakakiVase(face,x-m*w*.40,top,back,i,.85);
  if(i)fruitStand(face,x+m*w*.16,top,back+.01,true);else{sakeBottle(face,x-m*w*.06,top,back,true);sakeBottle(face,x+m*w*.24,top,back+.01,false);}
  if(i)friedTofu(face,x-m*w*.12,top,front-.005);else{waterJar(face,x-m*w*.24,top,front);saltDish(face,x+m*w*.04,top,front);}
  cupSake(face,x+m*w*.36,top,front);
 }
 {
  // Offering box: framed sides and a slatted top that coins fall through.
  const b=box[0][1],x=(b.min.x+b.max.x)/2*sx,z=(b.min.z+b.max.z)/2*sz,w=(b.max.x-b.min.x)*sx,d=(b.max.z-b.min.z)*sz,low=b.min.y,top=b.max.y,h=top-low;
  put(x,low+h/2-.02,z,w-.06,h-.08,d-.06,wood);put(x,low+.035,z,w,.07,d,edge);
  for(const s of [-1,1]){
   put(x+s*(w/2-.02),low+h/2,z,.045,h,d,edge);put(x,top-.04,z+s*(d/2-.02),w,.08,.045,light);
   for(const y of [.30,.72])put(x+s*(w/2-.06),low+h*y,z+d/2+.004,.075,.035,.012,0x3d3a34);
  }
  put(x,top-.075,z,w-.08,.012,d-.08,0x2b211b);
  for(let i=-3;i<=3;i++)put(x,top-.028,z+i*d*.125,w-.07,.036,.026,i%2?light:wood);
 }
 panels.finish(group,materials,'Mitsurugi altar and offerings');
 return {tables:2,offerings:9};
}
