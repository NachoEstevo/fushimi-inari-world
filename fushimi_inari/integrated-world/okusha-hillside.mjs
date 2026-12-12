import * as THREE from 'three';
import {forestFloor,segmentDistance} from './forest-floor.mjs';
import {forestLeafMaterial,woodlandCrownGeometry} from './forest-leaves.mjs';
import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {omokaruCobbleLayoutR96,okushaCobbles} from './okusha-cobbles.mjs';

// Tree cover is visible throughout the hillside in GSI's vertical photo.
// https://maps.gsi.go.jp/#18/34.96648/135.77563/&ls=seamlessphoto&disp=1
// OpenStreetMap and PLATEAU 2025 CityGML 52353652 agree on these two small
// footprints. Neither resolves the use or elevations below the tree cover.
// The solid heights of 19 and 28 m would put towers above the tree line.
const roofs=[
 ['way/305214605',255.867,95.27,4.25,2.14,-.01],
 ['way/305214612',294.715,92.55,3.36,2.83,-.49]
];
function hillBuildings(features,face,ground,nearRoute){
 const ids=[];
 for(const [id,x,z,w,d,yaw] of roofs){
  const b=features.buildings.find(b=>b.id===id);
  if(b?.tags?.building!=='yes'||b.points?.length!==5||nearRoute(x,z,.5*Math.hypot(w,d)))continue;
  const ring=b.points.slice(0,4).map(([u,,v])=>[u,v]);
  if(ring.some(([u,v],i)=>!Number.isFinite(u+v)||Math.hypot(u-x,v-z)>2.05||Math.hypot(u-ring[(i+1)%4][0],v-ring[(i+1)%4][1])<.5))continue;
  const y=ring.map(p=>ground(...p)).sort((a,b)=>a-b);
  if(!y.every(Number.isFinite)||y[3]-y[0]>1.35)continue;
  const floor=y[2]+.055;
  timberWalls(face,ring,y[0]-.26,floor,2.23,'annex');
  ochayaRoof(face,floor,[x,z,w,d,yaw,2.32,.53]);
  ids.push(id);
 }
 return ids;
}

// The registered north chain stays in front of the low bank. The open end
// faces the break in the mapped paling and leaves that crossing unobstructed.
function northBank(group,materials,ground,nearRoute){
 const run=[[265.32,59.88],[274.95,59.78],[276.68,64.02]],segments=[];
 for(let i=1;i<run.length;i++){
  const a=run[i-1],b=run[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const seats=[ground(...a),ground(...b)];
  if(!seats.every(Number.isFinite))return 0;
  const count=Math.ceil(length/.21);
  for(let j=0;j<=count;j++){
   const t=j/count,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]),y=ground(x,z);
   if(!Number.isFinite(y)||Math.abs(y-seats[0]*(1-t)-seats[1]*t)>.13||nearRoute(x,z,.33))return 0;
  }
  segments.push({a,b,seats,stones:omokaruCobbleLayoutR96(length,5),rows:5,sides:6,rise:1.2});
 }
 const bank=okushaCobbles(segments,materials);
 const mesh=new THREE.Mesh(bank.geometry,bank.material);
 mesh.name='Okusha · north cobble return';mesh.castShadow=mesh.receiveShadow=true;
 group.add(mesh);
 return bank.triangles;
}

function slopeLeaves(group,face,ground,nearRoute){
 const clusters=[],plants=[],pose=new THREE.Object3D();
 function crown(x,y,z,w,h,angle){
  pose.position.set(x,y,z);pose.scale.set(w,h,w*.81);pose.rotation.y=angle;
  pose.updateMatrix();clusters.push(pose.matrix.clone());
 }
 function plant(x,z,height){
  const tree=height>3.7,r=tree ? .23 : .52*height;
  // The broadest layer projects 53% of tree height, offset by at most
  // 36 cm from the trunk. Include the lower layer and its wider lean.
  const reach=tree ? Math.max(.53*height+.36,.41*height+.68) : .8*height;
  if(nearRoute(x,z,reach+.14))return;
  const levels=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([u,v])=>ground(x+u,z+v));
  if(!levels.every(Number.isFinite))return;
  const base=Math.min(...levels)-.11,y=levels[0],a=x+z*.61;
  if(tree){
   const limb=[x+.25*Math.sin(a),y+.75*height,z+.36*Math.cos(a)];
   const ring=(j,u,v,h,r)=>[u+r*Math.cos(j*Math.PI/3),h,v+r*Math.sin(j*Math.PI/3)];
   for(let i=0;i<6;i++){
    const low=j=>ring(j,x,z,base,.17),high=j=>ring(j,limb[0],limb[2],limb[1],.084);
    face([low(i),low(i+1),high(i+1),high(i)],0x5b4936);
   }
   crown(...limb,height*.53,height*.42,a);
   crown(x+.68*Math.sin(a),y+.49*height,z+.67*Math.cos(a),height*.41,height*.31,a+2);
  }else{
   crown(x,y+height*.20,z,height*.8,height*.76,a);
  }
  plants.push({x,z,y,height});
 }
 // Low crowns behind the wood screens, higher lateral branches on the
 // eastern slope. The opening to the upper footway remains free.
 for(const p of [
  [250.6,55.1,4.5],[249.48,52.3,6.5],[261.18,53.96,6.16],[266.61,55.28,6.88],
  [270.1,54.55,7.93],[274.66,56.34,5.75],[279.4,60.24,7.37],[281.18,67.08,6.88],
  [281.62,72.91,8.08],[281.43,78.95,6.67],[283.52,83.45,6.07],[267.08,86.28,5.3],
  [248.1,96.5,6.8],[251.07,95.6,3.3],[244.1,92.65,2.63],[243.8,95.09,5.56],
  [250,56.57,2.21],[259.92,55.21,2.4],[266.67,56.99,2.12],[267.73,58.3,2.41],
  [270.9,57.41,3.58],[273.7,57.54,2.33],[277.15,59.66,3.16],[279.37,62.1,2.76],
  [279.56,68.61,3.7],[279.98,73.26,2.36],[278.95,75.76,2.28],[280.06,78.9,3.35],
  [280.35,81.64,2.37],[278.82,83.28,1.95],[283.42,85.51,2.72],
  [271.62,86.27,2.1],[269.48,85.23,2.68],[265.39,84.51,3.4],[261.31,85.06,2.8],
  [277.08,83.94,1.95],[254.14,98.49,3.4],[259.86,97.73,2.9]
 ])plant(...p);
 if(!clusters.length)return {plants,triangles:0};
 const geometry=woodlandCrownGeometry();
 const leaves=new THREE.InstancedMesh(geometry,forestLeafMaterial(),clusters.length);
 leaves.userData.nearForest=true;leaves.name='Okusha · lower woodland';
 for(const [i,matrix]of clusters.entries()){
  leaves.setMatrixAt(i,matrix);
  const shade=.89+.23*Math.sin(i*1.61),tone=.27*Math.cos(i*2.32);
  leaves.setColorAt(i,new THREE.Color(shade*(1+tone),shade,shade*(1-tone)));
 }
 leaves.computeBoundingSphere();leaves.computeBoundingBox();
 leaves.castShadow=leaves.receiveShadow=true;group.add(leaves);
 return {plants,triangles:geometry.attributes.position.count/3*clusters.length};
}

export function buildOkushaHillside(root,features,surfaces,materials,terrainPositions){
 if(!root.children.some(o=>o.userData.okushaNorthBoundaryR103)||root.children.some(o=>o.userData.okushaHillside))return null;
 if(!terrainPositions?.length||terrainPositions.length%9||!surfaces?.segments?.length||!features.buildings?.some(b=>b.id==='way/301527734'))return null;
 const ground=forestFloor(terrainPositions),group=new THREE.Group();
 const routes=surfaces.segments
  .filter(({a,b})=>Math.max(a[0],b[0])>238&&Math.min(a[0],b[0])<304&&Math.max(a[2],b[2])>42&&Math.min(a[2],b[2])<104)
  .map(({a,b,width})=>({a:[a[0],a[2]],b:[b[0],b[2]],radius:(width??2)*.5}));
 const nearRoute=(x,z,r)=>routes.some(s=>segmentDistance(x,z,s.a,s.b)<r+s.radius);
 const {face,finish}=precinctPanels();
 const bank=northBank(group,materials,ground,nearRoute);
 const {plants,triangles:foliage}=slopeLeaves(group,face,ground,nearRoute);
 const builtIds=hillBuildings(features,face,ground,nearRoute);
 if(!builtIds.length&&!plants.length&&!bank)return null;
 const timber=builtIds.length||plants.some(p=>p.height>3.7);
 const architecture=timber?finish(group,materials,'Okusha · hillside timber and branches'):0;
 group.name='Okusha · woodland and north retaining bank';
 const report={builtIds,plants,bank,foliage,architecture,triangles:bank+foliage+architecture,batches:group.children.length};
 group.userData={okushaHillside:true,report};root.add(group);
 return report;
}
