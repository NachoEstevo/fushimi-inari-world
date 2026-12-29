import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {shinmeGable} from './shinme-gable.mjs';
import {markGlazing} from './glazing-mark.mjs';

const red=0xf15826,edge=0xef733e,oxide=0x97331e,green=0x226754;
const white=0xfef9ed,dark=0x33231f,ochre=0xcbaa68,stamp=0xf0bc66;

function pane(group,z){
  // One clear pane behind the real grid. The mirrored sky and tree line come
  // from the shared glass response instead of a picture on the window.
  const g=new THREE.PlaneGeometry(2.466,2.473).rotateY(Math.PI);
  const m=markGlazing(new THREE.MeshStandardMaterial({name:'Shinme · glazing',color:'#8fb0a8',transparent:true,opacity:.11,
    roughness:.09,depthWrite:false}),'clear');
  const window=new THREE.Mesh(g,m);
  window.position.set(0,1.785,z+.035);window.receiveShadow=true;group.add(window);
}

function knots({face,box},front){
  // A tied cord, open lightning folds and the short white valance behind it.
  for(let i=-2;i<=2;i++){
    box(i*.49,2.897,front-.008,.48,.331,.036,white);
    box(i*.49,2.752,front-.029,.47,.016,.012,0xe6dcbd);
  }
  for(let i=-3;i<3;i++){
    const root=t=>[.543*t,3.12+.011*t*t,front-.104];
    const p=root(i),q=root(i+1);
    face([p,q,[q[0],q[1]-.034,q[2]],[p[0],p[1]-.034,p[2]]],ochre);
  }
  for(const x of [-1.42,-.67,.67,1.42]){
    const top=3.1+.03*x*x;
    if(Math.abs(x)>1){
      for(let i=-1;i<=1;i++){
        const a=x+i*.017,h=top-.269+.031*i,z=front-.095;
        face([[a,top,z],[a+.008,top,z],[a+.014,h,z],[a+.004,h,z]],ochre);
      }
      continue;
    }
    for(let i=0;i<6;i++){
      const a=front-.115-(i%2)*.043,b=front-.115-((i+1)%2)*.043;
      const y=top-.081*i,u=x+(i%2)*.059,v=x+((i+1)%2)*.059;
      face([[u-.055,y,a],[u+.053,y,a],[v+.052,y-.081,b],[v-.054,y-.081,b]],white,i%2?.87:1.13);
    }
  }
}

export function shinmeFrame(group,out,p,materials,depth,width){
  const boards=precinctPanels(),{box,face}=boards,front=-depth/2,back=depth/2-.341,half=width*.387;
  const opening=1.235,sideGap=half-opening;
  // Stone floor and horse stay independent of the shell and glass.
  out.box(2*half-.26,2.826,.095,0,1.761,1.7,p.dark);
  box(0,1.872,back,half*2,3.046,.14,white);
  for(const side of [-1,1]){
    const x=side*(half-.086),mid=(back+front)/2;
    box(x,1.926,mid,.124,3.152,back-front,white);
    for(const z of [front,mid,back])box(x,1.93,z,.208,3.161,.193,red);
    for(const y of [.495,3.119,3.464])box(x,y,mid,.182,.171,back-front+.18,y<1?oxide:red);
    // Full-height plaster infill is set behind the outer posts.
    box(side*(opening+.5*sideGap),1.875,front+.071,sideGap,3.08,.12,white);
    box(side*1.308,1.817,front-.023,.164,2.918,.163,red);
    box(side*1.397,1.807,front-.105,.022,2.913,.019,edge);
    box(side*1.306,3.075,front-.022,.268,.118,.274,oxide);
    box(side*(half-.086),3.206,front-.173,.229,.117,.429,red);
    for(const z of [front,back])for(const y of [.47,3.127]){
      const u=side*(half-.194),v=y+.039;
      face([[u,y-.048,z-.104],[u+.074,y-.048,z-.104],[u+.074,v,z-.104],[u,v,z-.104]],stamp);
    }
    // Recessed sides and inner corridor above the dark baseboard.
    box(side*1.39,1.7,front+.36,.128,2.74,.66,dark);
    box(side*1.233,1.778,front-.048,.078,2.54,.115,green);
    box(side*1.156,.601,front-.104,.154,.068,.035,ochre);
  }
  for(const y of [.48,3.058])box(0,y,front-.048,2*half,.175,.147,red);
  for(const y of [.585,2.977])box(0,y,front-.046,2.511,.078,.099,green);
  for(let i=-3;i<=3;i++)box(i*.303,1.786,front-.045,i===0?.068:.036,2.398,.056,green);
  for(let i=1;i<7;i++){
    const y=.585+2.392*i/7,z=front-.069;
    face([[-1.206,y-.02,z],[1.206,y-.02,z],[1.206,y+.02,z],[-1.206,y+.02,z]],green);
    face([[-1.206,y+.02,z],[1.206,y+.02,z],[1.206,y+.02,z+.039],[-1.206,y+.02,z+.039]],0x35866e);
  }
  knots(boards,front-.075);
  shinmeGable(boards,out,p,front,back,half);
  const tris=boards.finish(group,materials,'Shinme · copper trim, plaster and green lattice');
  pane(group,front);
  return {triangles:tris+2,batches:2};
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
