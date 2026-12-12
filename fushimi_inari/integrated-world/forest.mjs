import * as THREE from 'three';
import {forestFloor,woodlandExclusion} from './forest-floor.mjs';
import {refineForestTrunks} from './forest-bark.mjs';
import {forestLeafMaterial} from './forest-leaves.mjs';
import {routeSpec} from './route-spec.mjs';
import {locateDenboikeGrove} from './denboike-grove.mjs';
import {mountainEvergreen,reshapeWoodlandCards} from './forest-crowns.mjs';
import {outlookOpening} from './panorama-policy.mjs?v=33';
import {refineBamboo} from './bamboo-details.mjs';
import {preservedForestLOD,createForestLODResources,trunkLOD,trunkProxyGeometry} from './forest-lod.mjs';
import {understoryGeometry,createUnderstoryPlacement,understoryGround,understoryLOD,understoryBudget} from './forest-understory.mjs';

// Mixed evergreen woodland follows the paths. Tree positions and plant
// silhouettes are interpretive, not an inventory of surveyed trees.
export function extendForest(root,legacy,features,anchors,ground,pathDistance,colliders,{terrainPositions}={}){
  const work=forestWork(root,legacy,features,anchors,ground,pathDistance,colliders,terrainPositions);let next=work.next();
  while(!next.done)next=work.next();return next.value;
}
export async function extendForestAsync(root,legacy,features,anchors,ground,pathDistance,colliders,{terrainPositions,yieldWork,now=()=>performance.now(),budgetMs=32}={}){
  if(typeof yieldWork!=='function')throw new TypeError('Forest preparation requires yieldWork');
  if(!(budgetMs>0&&budgetMs<=32))throw new RangeError('Forest preparation budget must be between 0 and 32 ms');
  const work=forestWork(root,legacy,features,anchors,ground,pathDistance,colliders,terrainPositions);let start=now(),next=work.next();
  while(!next.done){
    if(now()-start>=budgetMs){await yieldWork();start=now();}
    next=work.next();
  }
  return next.value;
}
// Preserve the random sequence and ownership order while the async caller
// checks its budget between candidates and completed tree/bucket work.
function* forestWork(root,legacy,features,anchors,ground,pathDistance,colliders,terrainPositions){
  const bamboo=refineBamboo(legacy);
  let seed=routeSpec.forest.seed;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const blocked=woodlandExclusion([...features.buildings,...features.water.filter(w=>w.tags.natural==='water')],2);
  const buckets=new Map(),spacing=routeSpec.forest.nearSpacing;
  for(let x=110;x<1430;x+=spacing)for(let z=-580;z<330;z+=spacing){
    yield;
    const px=x+(random()-.5)*spacing*.85,pz=z+(random()-.5)*spacing*.85,y=ground(px,pz);
    if(y<53||anchors.some(a=>a.radius&&Math.hypot(px-a.target[0],pz-a.target[2])<a.radius+2))continue;
    if(blocked(px,pz))continue;
    const nearest=pathDistance(px,pz),distance=nearest?.distance??100;
    if(distance<2.9)continue;
    // Dense near paths, coarser distant cover; no rigid visible orchard grid.
    if(distance>27&&random()>.20)continue;
    const key=`${Math.floor(px/80)},${Math.floor(pz/80)}`;
    const tree={x:px,y,z:pz,scale:.85+random()*.65,yaw:random()*Math.PI*2,broad:random()<.76,under:distance<22,edge:distance<11?nearest:null};
    if(outlookOpening(px,pz))continue;
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(tree);
  }
  yield;
  const denboike=locateDenboikeGrove(buckets,features,pathDistance);
  const floor=forestFloor(terrainPositions,ground);
  const branchMaterial=legacy.foliage[0].material;
  refineForestTrunks(legacy.foliage[0]);
  reshapeWoodlandCards(legacy.foliage[1]);
  reshapeWoodlandCards(legacy.foliage[3],true);
  yield;
  const crownMat=legacy.foliage[1].material.clone();crownMat.color.set('#a2b398');crownMat.roughness=.9;
  const understoryMaterial=forestLeafMaterial();
  const understoryNear=understoryGeometry(),understoryFar=understoryGeometry('far');
  const placeUnderstory=createUnderstoryPlacement(features.paths??[],anchors);
  const evergreen=mountainEvergreen(296);
  const distantEvergreen=mountainEvergreen(48);
  const horizonEvergreen=mountainEvergreen(12);
  const branchGeo=new THREE.CylinderGeometry(.03,.118,1,5,2,true);branchGeo.translate(0,.5,0);
  const limb=branchGeo.attributes.position;
  for(let i=6;i<12;i++)limb.setX(i,limb.getX(i)+.14);
  branchGeo.computeVertexNormals();
  const crownLOD=createForestLODResources(),trunkProxy=trunkProxyGeometry(legacy.foliage[0].geometry);
  let total=0,understory=0,broadleaf=0;
  for(const trees of buckets.values()){
    yield;
    const matrices=[[],[],[],[],[]],dummy=new THREE.Object3D();
    const put=(bucket,x,y,z,sx,sy,sz,yaw)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();matrices[bucket].push(dummy.matrix.clone());};
    const plant=(x,z,sx,sy,sz,yaw)=>{
      if(blocked(x,z)||outlookOpening(x,z))return;
      const radius=understoryBudget.radius*Math.max(sx,sz);
      const height=understoryGround(floor,x,z,radius);
      if(height===null||!placeUnderstory(x,z,radius))return;
      put(3,x,height-.049,z,sx,sy,sz,yaw);understory++;
    };
    for(const tree of trees){
      const {x,y,z,yaw,broad,under,edge}=tree;
      // The photographed gap above the west descent has low foliage, with
      // tall conifers framing the sides. Limit just the procedurally placed
      // central cedars, retaining all roots and the random draw sequence.
      const outlook=!broad&&x>771&&x<784&&Math.abs(z+217.96-(800.7-x)*35/65)<4;
      const scale=outlook?Math.min(tree.scale,Math.max(.46,(163.35-y)/13)):tree.scale;
      put(0,x,y-.2,z,scale*.70,scale*(broad?.68:1),scale*.70,yaw);
      if(broad){
        broadleaf++;
        const clusters=3+Math.floor(random()*3),spread=1+random()*1.2;
        for(let layer=0;layer<clusters;layer++){
          const angle=yaw+layer*2.4+(random()-.5)*.8;
          // Reposition two existing sprays on the photographed trees. Keep the
          // same draws, instance slots, upper canopy, trunk, collider and LODs.
          const low=tree.denboike&&layer<2, height=low?tree.denboike.height:1;
          const targetX=low?(tree.denboike.x-x)*.36:0,targetZ=low?(tree.denboike.z-z)*.36:0;
          const bx=x+Math.sin(angle)*spread+targetX,by=y+(6.8+random()*2.8)*scale*height,bz=z+Math.cos(angle)*spread+targetZ;
          const width=low?1.26:1;
          put(2,bx,by,bz,(1.8+random())*scale*width,(1.1+random()*1.1)*scale,(1.7+random())*scale*width,angle);
          const start=new THREE.Vector3(x,y+5.8*scale*height,z),delta=new THREE.Vector3(bx,by,bz).sub(start);
          dummy.position.copy(start);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
          dummy.scale.set(scale,delta.length(),scale);dummy.updateMatrix();matrices[4].push(dummy.matrix.clone());
        }
      }else for(let layer=0;layer<3;layer++)put(1,x,y+(7.8+layer*1.75)*scale,z,(1.65-layer*.32)*scale,(1.05-layer*.10)*scale,(1.65-layer*.32)*scale,yaw+layer*.8);
      if(under)for(let n=0;n<3;n++){
        const ux=x+(random()-.5)*6,uz=z+(random()-.5)*6;
        const near=pathDistance(ux,uz);if(near&&near.distance<2.1)continue;
        // Consume the same random values before filtering new placements
        // so unrelated trees, branches and colliders stay fixed.
        const sx=.6+random()*.65,sy=.45+random()*.75,sz=.6+random()*.65,yaw=random()*6.28;
        // Low at the walk edge, broader evergreen groups beyond. Protect
        // the whole spread on intersecting paths, not just the root.
        const patch=.5+.5*Math.sin(ux*.37+Math.sin(uz*.41)*2.8);
        const low=(near?.distance??12)<3.8;
        const spread=low?1.08:1.35+.24*patch;
        const growth=low?.86+.44*patch:1.27+1.43*patch;
        plant(ux,uz,sx*spread,sy*growth,sz*spread,yaw);
      }
      // Stagger low fans and larger shrubs across the fall of the bank.
      // Use the existing tree angle for variation, so the random sequence
      // of every tree, branch and collider stays unchanged.
      if(edge&&Math.abs(y-(floor(edge.x,edge.z)??y))>.17){
        const nx=(x-edge.x)/edge.distance,nz=(z-edge.z)/edge.distance;
        for(let i=0;i<5;i++){
          const angle=yaw+i*2.4,offset=3.74+1.29*Math.sin(angle);
          const along=(i-2)*1.35+.64*Math.cos(angle);
          const spread=(offset<3.35?.89:1.47)+.24*Math.cos(angle*2);
          const growth=offset<3.35?.63+.19*Math.sin(yaw):1.73+.68*Math.cos(angle);
          plant(edge.x+nx*offset-nz*along,edge.z+nz*offset+nx*along,spread,growth,spread*.95,angle);
        }
      }
      colliders.push({type:'cylinder',args:[x,z,.40*scale,y,y+9*scale,'forest_tree']});
      yield;
    }
    const assets=[[legacy.foliage[0].geometry,legacy.foliage[0].material],[legacy.foliage[1].geometry,crownMat],[evergreen.geometry,evergreen.material],[understoryNear,understoryMaterial],[branchGeo,branchMaterial]];
    matrices.forEach((list,index)=>{
      if(!list.length)return;
      const mesh=new THREE.InstancedMesh(...assets[index],list.length);
      if(index===1||index===2)mesh.userData.precinctCanopy=true;
      list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.castShadow=index!==3;mesh.receiveShadow=true;mesh.computeBoundingSphere();
      if(index===3){
        const tint=new THREE.Color(),position=new THREE.Vector3();
        list.forEach((matrix,i)=>{
          position.setFromMatrixPosition(matrix);
          const patch=.5+.5*Math.sin(position.x*.13+Math.sin(position.z*.11));
          tint.setRGB(.67+patch*.49,.82+patch*.28,1.08-patch*.47);mesh.setColorAt(i,tint);
        });
        root.add(understoryLOD(mesh,understoryFar));
      }else if(index===2){
        const tint=new THREE.Color();
        const tintLeaves=target=>list.forEach((_,i)=>{
          const n=(Math.sin(i*12.9898+trees[0].x*.13)*43758.5453)%1;
          tint.setHSL(.198+Math.abs(n)*.139,.26,.68+Math.abs(n)*.235);target.setColorAt(i,tint);
        });
        tintLeaves(mesh);
        // Per-cell LOD keeps nearby leaves dense without drawing the full
        // botanical geometry for the entire mountain in the overview.
        const center=mesh.boundingSphere.center.clone(),lod=new THREE.LOD();lod.position.copy(center);
        mesh.position.copy(center).negate();
        const far=new THREE.InstancedMesh(distantEvergreen.geometry,distantEvergreen.material,list.length);
        list.forEach((matrix,i)=>far.setMatrixAt(i,matrix));far.position.copy(mesh.position);far.receiveShadow=true;far.computeBoundingSphere();
        const horizon=new THREE.InstancedMesh(horizonEvergreen.geometry,horizonEvergreen.material,list.length);
        tintLeaves(far);tintLeaves(horizon);
        list.forEach((matrix,i)=>horizon.setMatrixAt(i,matrix));horizon.position.copy(mesh.position);horizon.computeBoundingSphere();
        lod.addLevel(mesh,0);lod.addLevel(far,85,.12);lod.addLevel(horizon,200,.15);lod.userData.nearForest=true;root.add(lod);
      }else if(index===1){
        // Conifer crowns follow the preserved forest: textured cards, then a
        // solid proxy, outside the foreground. The near crown alone feeds
        // canopy sampling.
        const cell=new THREE.Group();cell.add(mesh);
        preservedForestLOD(cell,false,{resources:crownLOD,canopyProxy:false});
        const lod=cell.children.find(child=>child.isLOD);lod.userData.nearForest=true;
        for(const level of lod.levels.slice(1))level.object.userData.forestProxy=true;
        root.add(lod);
      }else if(index===0){
        const lod=trunkLOD(mesh,trunkProxy);lod.userData.nearForest=true;root.add(lod);
      }else {mesh.userData.nearForest=true;root.add(mesh);}
    });
    total+=trees.length;
    yield;
  }
  return {trees:total,broadleaf,understory,bamboo,denboike,seed:routeSpec.forest.seed,provenance:routeSpec.forest.provenance};
}
