import * as THREE from 'three';
import {batch,finish,sculpt,headProfile} from './romon-kitsune.mjs';
import {seatedBody,votiveBib} from './naihaiden-kitsune.mjs';

// The stone pair faces across the lane. The tall tails, heads turned
// towards the approach and square red bibs follow iqK2tg-TxbY 07:50–07:56.
function tail(body,side){
  body('y',10,0xbdbcb0,[
    [0,.008,-.307,.073,.067,.61],[0,.063,-.385,.076,.109,.82],
    [side*.014,.128,-.455,.072,.087],[side*.034,.224,-.509,.065,.069],
    [side*.047,.322,-.516,.056,.064,.88],[side*.054,.427,-.493,.064,.085],
    [side*.068,.54,-.472,.093,.108],[side*.058,.688,-.47,.106,.119],
    [side*.043,.819,-.472,.098,.111],[side*.03,.928,-.469,.066,.078],
    [side*.018,1.019,-.448,.038,.041],[side*.006,1.093,-.411,.005,.006,1.15]
  ]);
}

function jaw(head,open){
  const gap=open?.041:.009;
  head('z',10,0x484637,[
    [0,-.104,.063,.084,.036],[0,-.094-gap/2,.158,.057,.012+gap/2],
    [0,-.098-gap/2,.208,.024,.007+gap/2]
  ]);
  head('z',9,0xbab6a3,[
    [0,-.082,.022,.081,.043,.71],[0,-.112,.101,.063,.031,.82],
    [0,-.113-gap,.178,.053,.023],[0,-.11-gap,.218,.036,.018],[0,-.108-gap,.229,.022,.011]
  ]);
  if(open)for(const s of [-1,1]){
    head('y',5,0xece7d8,[[s*.037,-.131,.185,.004,.004],[s*.046,-.094,.191,.011,.013]]);
  }
}

function stone(target,...pose){
  const part=sculpt(target,...pose);
  return (axis,n,paint,...args)=>{
    const pale=paint==='#617676'||paint==='#5f7576';
    const tone=typeof paint!=='string'?paint:pale?0xc1beab:paint==='#172b2c'?0x393627:0x6c695b;
    part(axis,n,tone,...args);
  };
}

export function senbonCarvings(offset,seat){
  const pairs=batch(),cloth=batch();
  for(const side of [-1,1]){
    const x=side*offset,yaw=-side*1.438,z=.012;
    const body=stone(pairs,x,seat,z,yaw);
    seatedBody(body);
    tail(body,side);
    const first=pairs.position.length;
    const head=stone(pairs,x+.157*Math.sin(yaw),seat+1.326,z+.157*Math.cos(yaw),-side*.751,side>0?.114:.056);
    headProfile(head);jaw(head,side<0);
    const sin=Math.sin(-side*.751),cos=Math.cos(-side*.751);
    const ox=x+.157*Math.sin(yaw),oz=z+.157*Math.cos(yaw);
    // Lengthen the carved muzzle without moving the socket at the neck.
    for(let i=first;i<pairs.position.length;i+=3){
      const p=pairs.position,d=(p[i]-ox)*sin+(p[i+2]-oz)*cos;
      const tip=.34*Math.max(0,d-.074);
      p[i]+=sin*tip;p[i+2]+=cos*tip;
    }
    const bib=sculpt(cloth,x,seat,z,yaw);
    votiveBib((axis,n,paint,...args)=>bib(axis,n,paint==='#ec8633'?0xc32a38:0xea3141,...args));
  }
  const carving=finish(pairs),p=carving.attributes.position;
  const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    // A shallow oblique cut avoids a seam on either side of the muzzle.
    uv[i*2]=.93*p.getX(i)+.72*p.getZ(i);
    uv[i*2+1]=.77*p.getY(i)-.38*p.getZ(i);
  }
  carving.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const fabric=new THREE.Mesh(finish(cloth),new THREE.MeshStandardMaterial({
    name:'Senbon · votive cloth',vertexColors:true,roughness:.94,side:THREE.DoubleSide
  }));
  return {carving,fabric};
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
