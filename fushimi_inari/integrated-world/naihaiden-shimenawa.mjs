import * as THREE from 'three';

// Height along the span, rising sharply over the two side beams. Folded
// paper and the tassels must attach to the same three-ply bundle.
const z=-22.703;
const level=x=>6.682+.104*Math.pow(Math.abs(x)/2.27,3)+.37*Math.pow(Math.abs(x)/2.58,18);

function paperStreamers(sheet,x,y,paper){
  const faces=[];
  for(const side of [-1,1]){
    // Continuous zigzag fold: share each diagonal hinge between adjacent
    // legs, with a slight rotation between the two sides of each strip.
    function row(i){
      const phase=i%2===0?1:-1;
      const u=x+side*(.049+.001*i)+.029*phase;
      const v=y-.081*i,w=z+.071+.011*phase-.003*i;
      return [[u-.039,v+.022,w+.009*side],[u+.039,v-.022,w-.009*side]];
    }
    for(let i=0;i<8;i++){
      const [a,b]=row(i),[c,d]=row(i+1);
      faces.push(...a,...c,...d,...a,...d,...b,...a,...d,...c,...a,...b,...d);
    }
  }
  sheet(faces,paper);
}

function strawFringe(parts,x,y,straw){
  const points=[];
  for(let j=-7;j<=7;j++){
    const spread=j/7;
    const start=x+spread*.031,tip=x+spread*.097;
    const bottom=y-.558-.018*Math.cos(j*8+x);
    const depth=z+.068-spread*spread*.044;
    const a=[start-.006,y,z+.016],b=[start+.006,y,z+.016];
    const c=[tip-.006,bottom,depth],d=[tip+.006,bottom,depth+.002];
    points.push(...a,...c,...b,...c,...d,...b);
  }
  parts.sheet(points,straw);
  parts.beam([x,y-.50,z],[x,y-.007,z],.068,straw,.031,7);
  parts.beam([x,y-.116,z+.008],[x,y-.068,z+.008],.043,straw,.045,8);
}

export function* hangShimenawa(parts){
  const straw=new THREE.MeshStandardMaterial({name:'Naihaiden · woven straw',color:'#c49e5e',roughness:.97,side:THREE.DoubleSide});
  const paper=new THREE.MeshStandardMaterial({name:'Naihaiden · folded paper',color:'#fffcf2',roughness:.95});
  for(let n=0;n<3;n++){
    const points=[];
    for(let j=0;j<=180;j++){
      const x=(j/180-.5)*5.176,a=x*22+n*2*Math.PI/3;
      points.push(new THREE.Vector3(x,level(x)+.039*Math.sin(a),z+.038*Math.cos(a)));
    }
    const path=new THREE.CatmullRomCurve3(points);
    parts.put(new THREE.TubeGeometry(path,169,.033,5,false),straw);
    yield 'naihaiden:shimenawa';
  }
  for(let i=-5;i<=5;i++){
    const x=i*.414;
    strawFringe(parts,x,level(x)-.033,straw);
    if(i<5)paperStreamers(parts.sheet,x+.207,level(x+.207)-.017,paper);
  }
  for(const side of [-1,1]){
    const x=side*2.57;
    parts.beam([x,6.969,z],[x,7.242,z-.036],.089,straw,.081,10);
    // Tie ends wrap over the head of each bracket.
    for(let i=0;i<3;i++)parts.put(new THREE.TorusGeometry(.096,.014,4,10)
      .rotateX(Math.PI/2).translate(x,7.101+i*.029,z-.01),straw);
  }
  return {tassels:11,shide:10};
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
