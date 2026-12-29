import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {refineRomonExport} from './romon-export-detail.mjs';
import {romonAtlas,reliefTile} from './romon-decoration.mjs';
import {romonLanterns} from './romon-lanterns.mjs';
import {romonGuardians} from './romon-guardians.mjs';

function hengaku({put,box},m,enamel){
  // Stand the inscribed face just beyond the two overhanging bracket ends.
  // Keep the low edge above the gilt balcony finials and follow the slight
  // tilt of the source panel. The old blue core stays behind the new surround.
  const angle=-.044;
  const place=(g,depth=0)=>g.rotateX(angle).translate(0,8.416,3.412+depth);
  put(place(new THREE.BoxGeometry(1.39,2.044,.117),-.056),m.blackNemakiMat);
  put(place(reliefTile('hengaku',1.387,2.028),.006),enamel,false);
  for(const side of [-1,1]){
    box(.083,1.75,.34,.493*side,8.33,3.17,m.vermilionMat);
    for(const y of [-.97,.97]){
      put(place(new THREE.BoxGeometry(.197,.09,.056).translate(.593*side,y,0),.014),m.goldMat);
    }
    for(const y of [-.7,-.29,.16,.65]){
      put(place(new THREE.BoxGeometry(.074,.133,.046).translate(.664*side,y,0),.022),m.goldMat);
    }
  }
}

// The two leaves fold back against the passage walls. Keep all furniture
// behind the inner tangent of the original 31 cm piers at x=±1.9.
function doors(parts,m,enamel){
  const red=m.vermilionMat,black=m.blackNemakiMat;
  for(const side of [-1,1]){
    const x=side*1.78;
    const face=(tile,offset,y,z)=>parts.put(tile.rotateY(-side*Math.PI/2).translate(x-side*offset,y,z),enamel,false);
    // The five boards meet at shallow V-shaped seams. Keep the grooves in
    // the wood batch so the normal map and baked contact shadows continue
    // from the framing to the leaves.
    for(let i=-2;i<=2;i++){
      const z=-.987+i*.334;
      const board=new THREE.BoxGeometry(.126,2.88,.334,1,1,3);
      const p=board.attributes.position;
      for(let k=0;k<p.count;k++){
        if(Math.abs(p.getZ(k))>.14)continue;
        p.setZ(k,Math.sign(p.getZ(k))*.158);
        if(side*p.getX(k)<0)p.setX(k,-side*.069);
      }
      board.computeVertexNormals();parts.put(board.translate(x,3.625,z),red);
      for(const y of [2.77,3.61,4.42]){
        face(reliefTile('stud',.112,.112,.014).rotateZ(Math.PI/4),.071,y,z);
      }
    }
    for(const y of [2.35,4.88]){
      parts.box(.035,.111,1.52,x-side*.071,y,-.987,black);
      face(reliefTile('hinge',1.471,.108),.091,y,-.987);
      for(const z of [-.25,-1.73]){
        const cap=new THREE.BoxGeometry(.042,.145,.145).rotateX(Math.PI/4);
        parts.put(cap.translate(x-side*.071,y,z),black);
        face(reliefTile('gilt',.115,.115,.009).rotateZ(Math.PI/4),.094,y,z);
      }
    }
    for(const z of [-1.833,-.14]){
      parts.box(.139,2.89,.053,x,3.626,z,red);
    }
    // The shallow ceiling coffers and their exposed beam ends are visible
    // from inside, especially while descending from the prayer hall.
    parts.box(.189,.231,5.61,side*1.556,5.04,0,red);
    for(const z of [-2.61,0,2.61]){
      parts.box(.25,.15,.75,side*1.704,4.865,z,red);
    }
  }
  for(let i=-4;i<=4;i++)parts.box(3.06,.077,.061,0,5.084,i*.574,red);
  for(let i=-2;i<=2;i++)parts.box(.072,.074,5.24,i*.535,5.028,0,red);
}

// Projecting, stepped timber arms seen from the foot of the stairs and from
// the rear court. Narrow head plates sit on the ends, never across a bay.
function brackets(parts,m,face,enamel){
  const gold=m.goldMat,red=m.vermilionMat;
  const box=(w,h,d,x,y,z,mat=red)=>parts.box(w,h,d,x,y,z*face,mat);
  const boss=(w,h,x,y,z,rise)=>parts.put(reliefTile('gilt',w,h,rise)
    .rotateY(face<0?Math.PI:0).translate(x,y,z*face),enamel,false);
  // Shikkui panels between the cross rails and short uprights. Match the
  // subdivisions in real_photos/09_romon_day_front.jpg on both elevations.
  for(const x of [-3.55,3.55]){
    box(3.09,.079,.138,x,5.054,2.61);
    box(.106,.63,.149,x,5.054,2.61);
    box(.107,1.42,.143,x,8.195,2.453);
  }
  for(const x of [-5.2,-1.9,1.9,5.2]){
    for(const [y,z,reach] of [[5.88,2.97,.63],[6.13,3.14,.88],[9.095,3.014,.70],[9.37,3.237,.96],[9.68,3.478,1.08]]){
      box(reach*2,.126,.248,x,y,z);
      box(reach*1.49,.103,.184,x,y-.115,z);
      for(const sign of [-1,1]){
        box(.185,.12,.211,x+sign*(reach-.10),y+.106,z);
        box(.179,.108,.211,x+sign*(reach-.14),y-.056,z+.127);
        box(.136,.094,.015,x+sign*(reach-.14),y-.056,z+.241,gold);
      }
    }
    for(const y of [3.13,4.84,7.624]){
      box(.125,.138,.029,x,y,2.909,gold);
      boss(.122,.129,x,y,2.926,.012);
    }
    box(.453,.205,.30,x,5.644,2.903);
    box(.216,.158,.02,x,5.639,3.057,gold);
    box(.66,.175,.42,x,8.818,2.83);
    box(.28,.13,.023,x,8.813,3.05,gold);
    box(.274,.211,.141,x,9.478,3.427,gold);
  }
  for(const [y,z] of [[5.611,2.605],[6.014,2.608],[8.554,2.551]]){
    box(10.38,.121,.187,0,y,z);
  }
  // Alternating front fascia tips and square decorative bearing plates.
  for(let i=-22;i<=22;i++){
    box(.219,.144,.064,i*.26,6.435,3.33,gold);
    boss(.143,.139,i*.26,6.435,3.365);
  }
  for(let i=-34;i<=34;i++){
    const x=i*.206;
    const height=9.81+.33*Math.pow(Math.abs(x)/7.15,3);
    box(.109,.113,.526,x,height,4.31);
    box(.097,.095,.022,x,height,4.581,m.plasterMat);
  }
}

export async function refineRomonGate(scene,m,yieldWork){
  if(scene.userData.romonGate)return scene.userData.romonGate;
  if(!scene.getObjectByName('MAT_Vermilion_ShuIro'))return {built:false};
  const source=refineRomonExport(scene,m);
  await yieldWork();
  const group=new THREE.Group();group.name='Rōmon · portal, rear doors and painted joinery';
  const parts=staticParts(group),enamel=romonAtlas();
  hengaku(parts,m,enamel);
  doors(parts,m,enamel);
  await yieldWork();
  for(const face of [-1,1]){brackets(parts,m,face,enamel);await yieldWork();}
  romonLanterns(parts,m,source.wallLanterns);
  await yieldWork();
  const figures=romonGuardians(parts,m,enamel,source);
  await yieldWork();
  const stats=parts.flush();
  for(const o of group.children)if(o.material===m.lanternGlowMat)o.castShadow=false;
  scene.add(group);
  return scene.userData.romonGate={built:true,...source,...figures,...stats};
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
