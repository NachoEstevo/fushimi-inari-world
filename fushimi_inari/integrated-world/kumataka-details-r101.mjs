import * as THREE from 'three';
import {staticParts,shide} from './mountain-landmarks-geometry.mjs';

export const kumatakaEntryDetailsSourceR101='https://fushimiinari-guide.com/wp-content/uploads/P3600730_20190210.jpg';

// The little temizuya has straight, tightly spaced boards, in contrast
// with the broad swept copper canopy of the shrine. Keep the mapped skin.
function entryEaves(parts,timber){
  parts.box(2.19,.036,.082,0,2.628,0,timber);
  for(const side of [-1,1]){
    parts.box(2.18,.082,.061,0,2.264,side*.861,timber);
    for(const x of [-.82,.82])parts.box(.21,.085,.19,x,2.103,side*.61,timber);
    for(let i=-3;i<=3;i++){
      const x=i*.295;
      parts.beam([x,2.601,0],[x,2.273,side*.871],.037,timber,.037,4);
      // Folded weather strips above each rafter. Embed the edges just
      // under the roof plane so the distant view has no coplanar faces.
      const edge=(z,dx,lift)=>[x+dx,2.64-.34*z/.9+lift,side*z];
      const a=edge(.038,0,.017),b=edge(.894,0,.017);
      for(const dx of [-.014,.014]){
        const c=edge(.038,dx,-.004),d=edge(.894,dx,-.004);
        parts.sheet([...a,...b,...c,...c,...b,...d],timber);
      }
    }
  }
}

function tintEntry(mesh,isRoof=false){
  const p=mesh.geometry.attributes.position;
  const colors=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=Math.abs(p.getZ(i));
    if(isRoof){
      // Cool slate with a darker, damp drip edge.
      colors.setXYZ(i,.93-.39*z,.99-.23*z,1.06-.15*z);
    }else if(y+.34*z/.9>=2.635){
      colors.setXYZ(i,.70,.91,1.02);
    }else{
      const foot=y<.05,shade=foot?.49:y>2.15&&z<.8?.72:.98;
      colors.setXYZ(i,shade,shade*(foot?1.05:.94),shade*(foot?.99:.85));
    }
  }
  mesh.geometry.setAttribute('color',colors);mesh.material.vertexColors=true;
}

/** After the mapped R97 owner, before global batching. No route/water mutation. */
export function buildKumatakaDetailsR101(root){
  const owner=root.children.find(g=>g.userData.kumatakaRegistrationR97);
  const entry=owner?.getObjectByName('Kumataka southwest entry temizuya source-relative bay R97');
  if(!entry||entry.getObjectByName('Kumataka photographed entry fittings R101'))return null;
  const basin=entry.children.find(o=>{const p=o.geometry?.parameters;return p?.width===1.5&&p.height===.82&&p.depth===1.1&&Math.abs(o.position.y-.43)<1e-5;});
  const roof=entry.children.find(o=>o.isMesh&&o.geometry?.attributes.position.count===12&&o.material?.color?.getHexString()==='666e65');
  if(!basin||!roof)return null;
  const group=new THREE.Group();group.name='Kumataka photographed entry fittings R101';
  const posts=entry.children.find(o=>o.material?.map?.name==='Architectural timber albedo');
  const timber=posts?.material.clone()??new THREE.MeshStandardMaterial({color:'#726754',roughness:.98});
  timber.side=THREE.DoubleSide;
  const p=staticParts(group),straw=new THREE.MeshStandardMaterial({color:'#b4a17a',roughness:1,side:THREE.DoubleSide}),paper=new THREE.MeshStandardMaterial({color:'#e8e3d6',roughness:1,side:THREE.DoubleSide});
  // Complete the photographed small gable under the accepted roof outline.
  p.box(.12,.14,1.70,.90,2.18,0,timber);
  p.box(.10,.36,.10,.99,2.42,0,timber);
  p.beam([-1.06,2.605,0],[1.06,2.605,0],.034,timber,.034,4);
  for(const side of [-1,1]){
    p.beam([1.06,2.275,side*.87],[1.06,2.605,0],.035,timber,.035,4);
    p.beam([-1.06,2.275,side*.87],[-1.06,2.605,0],.035,timber,.035,4);
    const path=[[.82,1.91,side*.61],[.82,2.045,side*.52],[.82,2.145,side*.31]];
    for(let i=1;i<path.length;i++)p.beam(path[i-1],path[i],.033,timber,.033,6);
  }
  entryEaves(p,timber);
  // Source shows rope, folded pale paper and long straw bundles. No new label,
  // instruction text, crest, basin contents or uncertain ritual tool is added.
  const ropeY=z=>2.12-.08*(1-(z/.64)**2);
  for(let i=0;i<16;i++){
    const a=-.64+1.28*i/16,b=-.64+1.28*(i+1)/16;
    p.beam([.93,ropeY(a),a],[.93,ropeY(b),b],.024,straw,.024,6);
  }
  for(const z of [-.43,.43])shide(p,.96,ropeY(z)-.015,z,.23,paper,'x');
  for(const center of [-.23,.23])for(let j=0;j<18;j++){
    const t=j/17,z=center+(t-.5)*.15,top=ropeY(center)-.025,bottom=1.69+.055*((j*7)%11)/10,bend=.018*Math.sin(j*1.7),w=.005;
    p.sheet([.948,top,z-w,.948,top,z+w,.96+bend,bottom,z-w,.96+bend,bottom,z-w,.948,top,z+w,.96+bend,bottom,z+w],straw);
  }
  const stats=p.flush();
  tintEntry(roof,true);
  if(posts)tintEntry(posts);
  tintEntry(group.children.find(o=>o.material===timber));
  group.userData={kumatakaDetailsR101:true,...stats,source:kumatakaEntryDetailsSourceR101,
    observed:'Small timber gable, front rope, pale folded paper and straw bundles in P3600730',
    inferred:'Joinery sections, hidden rear fascia, paper count, strand spacing and dimensions inside accepted entry roof',
    footprintOwner:'Existing R97 source-relative 2.2 x 1.8 m entry roof; no outer compound boundary inferred'};
  entry.add(group);return {group,...group.userData};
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
