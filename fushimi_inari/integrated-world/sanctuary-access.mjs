import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {buildNaihaidenKitsune} from './naihaiden-kitsune.mjs';
import {cutGraniteSteps,slopingBorders} from './granite-steps.mjs';
import {rigidPoint} from './spatial.mjs';

// The legacy generator exposes its shared *templates* separately from the
// gates it placed on a compressed illustrative walk. All its mountain and
// Senbon placements have mapped owners. Of the remaining nineteen, nine
// crossed the prayer steps/altar and ten ran along the two Honden fences.
// See the open forecourt at iqK2tg-TxbY 3:49–4:26. Individually authored
// gates (Gonden, Azumamaro, Omotesando etc.) are outside these three meshes.
export function retireIllustrativeGates(legacy){
  const count=legacy.toriiMeshes.reduce((n,m)=>n+m.count,0);
  const old=legacy.colliders.length;
  for(const mesh of legacy.toriiMeshes){
    mesh.removeFromParent();mesh.dispose();
  }
  legacy.toriiMeshes=[];
  legacy.colliders=legacy.colliders.filter(c=>c.args.at(-1)!=='torii');
  return {components:count,postColliders:old-legacy.colliders.length};
}

const stair={count:9,width:8.6,start:-19.6,end:-22.2,bottom:1.6,rise:1.6};
export const offeringFace=-22.92;

// The terrain grid samples a metre at a time. Its sloping cell straddles
// the first riser, cutting diagonally up through the apron. Hold that cell
// below the masonry. The actual floor and collision use the steps above.
export function prayerStairBed(anchor,terrainHeight){
  const c=Math.cos(anchor.yaw),s=Math.sin(anchor.yaw);
  const [cx,cy,cz]=anchor.target,[ox,oy,oz]=anchor.source;
  const base=cy-oy+stair.bottom;
  return (x,z)=>{
    const old=terrainHeight(x,z);
    const dx=x-cx,dz=z-cz;
    if(Math.abs(dx)>10||Math.abs(dz)>10)return old;
    const u=ox+c*dx-s*dz,depth=stair.start-(oz+s*dx+c*dz);
    if(Math.abs(u)>stair.width/2+1.08||depth< -1.19||depth>2.6)return old;
    return Math.min(old,base+Math.max(0,depth-1.07)*stair.rise/1.53);
  };
}

// The mapped cross-path ends short of the GLB flight. Its apron sits 10.5 cm
// above the court. Bridge only the visible gap, entirely in front of the hall.
// Keep this geometry available during deferred loading of the shrine itself.
export function buildPrayerApproach(root,anchor,materials,colliders){
  const group=new THREE.Group();
  group.name='Naihaiden · nine granite steps';
  cutGraniteSteps(group,materials.entryStoneMat,[stair],group.name);
  slopingBorders(group,materials.entryStoneMat,[stair],'Naihaiden · inclined stone cheeks');
  const a=[-4.3,1.682,-17.49],b=[4.3,1.682,-17.49];
  const c=[4.3,1.605,stair.start-.005],d=[-4.3,1.605,stair.start-.005];
  const vertices=[a,b,c,a,c,d],geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(vertices.flatMap(([x,,z])=>[x/2,z/2]),2));
  geo.computeVertexNormals();
  const apron=new THREE.Mesh(geo,materials.precinctPaving);apron.receiveShadow=true;
  apron.name='Naihaiden · junction with the cross-path';group.add(apron);

  const point=(x,y,z)=>rigidPoint([x,y,z],anchor.source,anchor.target,anchor.yaw);
  group.position.set(...point(0,0,0));group.rotation.y=anchor.yaw;root.add(group);
  function block(u,v,w,d,base,h,tag){
    const [x,y,z]=point(u,base,v);
    colliders.push({type:'box',args:[x,z,w/2,d/2,anchor.yaw,y,y+h,tag]});
  }
  // The legacy combined box travelled with Honden, a separate anchor.
  // Leave it in place there. The front edge and the two fox plinths
  // keep independent extents so both outer walks and the landing stay open.
  block(0,-26.2,11.6,6.2,3.18,7.3,'naihaiden');
  block(0,offeringFace-.10,9.92,.20,3.20,.97,'saisen');
  const {put,box,beam,flush}=staticParts(group);
  const bronze=new THREE.MeshStandardMaterial({name:'Naihaiden · cast bronze plinths',
    color:'#47524a',metalness:.39,roughness:.71,bumpMap:materials.entryStoneMat.map,bumpScale:.0016});
  for(const side of [-1,1]){
    const x=5.2*side,z=-19.8;
    block(x,z,1.504,1.58,1.6,3.87,'naihaiden_kitsune');
    block(side*4.288,-20.9,.31,2.6,1.6,2,'prayer_step_border');
    // The sides of the cast bases are rounded, with a recessed face.
    // Leave the inscription blank where the reference cannot be read.
    let y=1.569;
    const stone=materials.entryStoneMat;
    for(const [w,h,r,m] of [[1.504,.212,.136,stone],[1.406,.104,.155,stone],
      [1.242,1.172,.121,stone],[1.34,.077,.171,stone],[1.477,.213,.267,stone],
      [1.346,.038,.236,bronze],[1.314,.181,.282,bronze],
      [1.44,.043,.302,bronze],[1.44,.029,.305,bronze]]){
      const a=w*.5,b=a-r,profile=new THREE.Shape();
      profile.moveTo(-b,-a);profile.lineTo(b,-a);profile.quadraticCurveTo(a,-a,a,-b);
      profile.lineTo(a,b);profile.quadraticCurveTo(a,a,b,a);
      profile.lineTo(-b,a);profile.quadraticCurveTo(-a,a,-a,b);
      profile.lineTo(-a,-b);profile.quadraticCurveTo(-a,-a,-b,-a);
      const g=new THREE.ExtrudeGeometry(profile,{depth:h-.009,curveSegments:3,bevelSegments:1,bevelThickness:.0045,bevelSize:.005});
      put(g.rotateX(-Math.PI/2).translate(x,y+.0045,z),m);
      y+=h;
    }
    for(const dx of [-.438,.438]){
      box(.037,1.116,.026,x+dx,2.47,z+.617,stone);
      box(.026,1.116,.037,x-.617*side,2.47,z+dx,stone);
    }
    for(const h of [1.924,3.013]){
      box(.847,.036,.024,x,h,z+.617,stone);
      box(.024,.036,.847,x-.617*side,h,z,stone);
    }
    for(const h of [3.394,3.543])box(.73,.015,.012,x,h,z+.66,bronze);
    for(const dx of [-.352,.352]){
      box(.015,.156,.012,x+dx,3.468,z+.66,bronze);
      for(const h of [3.418,3.521])beam([x+dx,h,z+.661],[x+dx,h,z+.669],.011,materials.goldMat??bronze,.008,7);
    }
  }
  flush();
  buildNaihaidenKitsune(group,{x:5.2,y:3.638,z:-19.8});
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
