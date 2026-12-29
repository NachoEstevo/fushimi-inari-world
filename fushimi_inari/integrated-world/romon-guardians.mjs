import {seatedFigures} from './romon-figures.mjs';
import * as THREE from 'three';
import {reliefTile} from './romon-decoration.mjs';

// The two recessed bays have a barred outer face, side-facing returns and
// lowered yellow screens. See the reverse walk pzqrZKD0eR8 at 11:36–11:43.
export function romonGuardians(parts,m,enamel,source){
  const jade=new THREE.MeshStandardMaterial({color:'#52977d',roughness:.72});
  const red=m.vermilionMat;
  for(const sign of [-1,1]){
    const x=3.55*sign;
    const box=(w,h,d,y,z,mat)=>parts.box(w,h,d,x,y,z,mat);
    for(const y of [2.229,2.893,3.244]){
      box(3.084,.108,.101,y,2.691,red);
      parts.box(.13,.108,2.05,2.083*sign,y,1.572,red);
    }
    if(source.lattice)for(let i=-9;i<=9;i++){
      const a=x+i*.1535;
      parts.box(.064,.704,.058,a,3.276,2.583,jade);
      parts.put(new THREE.BoxGeometry(.076,.076,.067).rotateZ(Math.PI/4).translate(a,3.616,2.583),jade);
    }
    for(let i=0;i<13;i++){
      parts.box(.059,1.382,.059,2.105*sign,2.938,.715+i*.149,jade);
    }
    box(2.962,.071,.091,3.359,2.587,red);
    box(2.949,.077,.058,4.533,2.577,m.blackNemakiMat);
    parts.put(reliefTile('blind',2.89,.46).translate(x,4.297,2.585),enamel,false);
    parts.put(reliefTile('blind',1.86,.46).rotateY(-sign*Math.PI/2).translate(sign*2.071,4.297,1.558),enamel,false);
    // Adjacent lacquered platform, turned feet and braided tassels.
    box(1.84,.17,1.26,2.883,1.254,m.blackNemakiMat);
    box(1.82,.058,1.245,2.998,1.254,red);
    for(const side of [-1,1]){
      const px=x+.709*side;
      for(const z of [.78,1.657])parts.box(.16,.68,.16,px,2.469,z,m.blackNemakiMat);
      parts.beam([px,3.974,2.49],[px,4.15,2.49],.044,red,.018,7);
      parts.beam([px,3.855,2.49],[px,4.005,2.49],.063,m.blackNemakiMat,.031,8);
    }
  }
  if(source.guardians)seatedFigures(parts);
  return {screens:4,figures:source.guardians?2:0};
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
