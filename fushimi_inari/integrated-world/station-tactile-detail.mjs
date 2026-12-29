import * as THREE from 'three';

// Appearance estimates on the existing warning strips, not surveyed dimensions.
// A fixed 24 m window around the selected doorway avoids full-platform geometry.
export function warningRuns(spec){
 const door=spec?.train?.doorPosition,east=spec?.track?.east;
 if(!Number.isFinite(spec?.platformFloor)||
  !Array.isArray(door)||door.length!==3||!door.every(Number.isFinite)||
  !Array.isArray(east)||east.length!==2||!east.every(Number.isFinite))return null;
 const runs=[];
 for(const [platform,side]of [[spec.platform2,1],[spec.platform1,-1]]){
  const a=platform?.points?.[side===1?0:1],b=platform?.points?.[side===1?1:2];
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(Number.isFinite))return null;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);if(length<.06)return null;
  const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length,span=Math.min(24,length);
  const center=THREE.MathUtils.clamp((door[0]-a[0])*dx+(door[2]-a[1])*dz,span/2,length-span/2);
  runs.push({a,b,side,dx,dz,start:center-span/2,columns:Math.floor(span/.06)});
 }
 return runs;
}

export function warningTileUV(geometry,run,east){
 const {position:p,uv}=geometry.attributes;
 const {a,side,dx,dz,start}=run;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)-a[0]-east[0]*.46*side,z=p.getZ(i)-a[1]-east[1]*.46*side;
  // The albedo and relief tile five times per 1.50 m. The bumps and
  // physical High caps must agree at the actual oblique track angle.
  uv.setXY(i,(x*dz-z*dx+.15)/1.5,(x*dx+z*dz-start)/1.5);
 }
}

export function createStationTactileDetail(station){
 const spec=station?.spec,east=spec?.track?.east;
 const runs=warningRuns(spec);
 if(!station?.group?.isObject3D||!runs)return null;
 const count=runs.reduce((n,run)=>n+run.columns*5,0);
 if(!count||count>5000)return null;
 const group=new THREE.Group();group.name='Keihan central tactile relief · High';group.visible=false;
 // Omit the sealed underside and triangulate the flat top as a fan
 // from its rim. The six bevels retain their original smooth normals.
 const geometry=new THREE.CylinderGeometry(.010,.012,.004,6,1);
 const indices=geometry.index.array,top=geometry.groups[1].start;
 const ring=Array.from({length:6},(_,i)=>indices[top+3*i]);
 const cap=[];
 for(let i=1;i<5;i++)cap.push(ring[0],ring[i],ring[i+1]);
 geometry.clearGroups();
 geometry.setIndex([...indices.slice(0,top),...cap]);
 const material=new THREE.MeshStandardMaterial({name:'Keihan tactile cap',color:'#d7ae35',roughness:.72,metalness:0,envMapIntensity:.35});
 const mesh=new THREE.InstancedMesh(geometry,material,count);mesh.name='Keihan central warning studs';
 mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=true;
 mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
 const matrix=new THREE.Matrix4();let index=0;
 for(const run of runs)for(let column=0;column<run.columns;column++)for(let row=0;row<5;row++){
  const along=run.start+(column+.5)*.06,across=(row-2)*.06;
  // Match keihan-station's strip centre: edge + track.east * .46 * side.
  // Its base is floor+.002 and height .016; the cap bottom starts at .018.
  matrix.makeTranslation(run.a[0]+run.dx*along+east[0]*.46*run.side+run.dz*across,
   spec.platformFloor+.020,run.a[1]+run.dz*along+east[1]*.46*run.side-run.dx*across);
  mesh.setMatrixAt(index++,matrix);
 }
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
 mesh.matrixAutoUpdate=false;group.add(mesh);station.group.add(group);
 const stats={instances:count,triangles:count*geometry.index.count/3,draws:0,extraLights:0,spanMetres:24,rows:5,estimated:true};
 let disposed=false;
 return {group,mesh,stats,setEnabled(value){if(disposed)return;group.visible=Boolean(value);stats.draws=Number(group.visible);},
  dispose(){if(disposed)return;disposed=true;group.visible=false;stats.draws=0;group.removeFromParent();geometry.dispose();material.dispose();mesh.dispose();}};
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
