import * as THREE from 'three';

// Both handles share one small strip. The inscription reads from the bowl
// towards the visitor. Keep the top third of each lane clear for the sides.
function gripMaterial(){
  const c=document.createElement('canvas');c.width=128;c.height=1024;
  const ctx=c.getContext('2d');
  for(const [i,wood] of ['#534032','#dfc091'].entries()){
    const x=i*64;
    ctx.fillStyle=wood;ctx.fillRect(x,0,64,1024);
    for(let j=0;j<184;j++){
      ctx.fillStyle=j%3?'#fff8e322':'#44221224';
      ctx.fillRect(x+(j*13)%64,(j*91)%1103-180,.8,42+(j*41)%294);
    }
    ctx.fillStyle='#40200d52';ctx.fillRect(x,0,64,64);
    ctx.fillStyle=i?'#382413':'#e4c689';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 41px "Yu Mincho", "Hiragino Mincho ProN", serif';
    ctx.fillText('奉',x+32,422);ctx.fillText('納',x+32,470);
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshStandardMaterial({map,roughness:.55});
}

function grip(lane){
  // Keep the authored grip datum and clear the bamboo by the same amount
  // as the animation. The two slender bevels catch light while pouring.
  const g=new THREE.BoxGeometry(.035,.025,.85,3,1,1);
  const {position:p,normal:n,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),edge=Math.abs(x)>.01;
    if(!edge)p.setX(i,Math.sign(x)*.0148);
    p.setY(i,p.getY(i)<0?-.0115:edge?.0098:.0125);
    if(p.getZ(i)<0)p.setZ(i,.03-.34);
    const u=n.getY(i)>0?p.getX(i)/.035+.5:uv.getX(i);
    const v=n.getY(i)>0?uv.getY(i):.70+uv.getY(i)*.23;
    uv.setXY(i,(64*lane+8+48*u)/128,v);
  }
  g.computeVertexNormals();
  return g;
}

// A spun wall with the shading of the recessed foot and the rolled edge
// baked into the profile. One continuous surface includes both faces and
// the base. The interior taper follows the water line in temizuya-pour.
function bowl(){
  const profile=[
    [0,-.075,'#887458'],[.092,-.075,'#785e49'],[.099,-.072,'#ac9471'],
    [.1008,-.069,'#f9eed1'],[.109,-.0075,'#ddd4c0'],[.113,-.004,'#826247'],
    [.114,.001,'#e7c480'],[.111,.0055,'#fff9e7'],[.105,.0055,'#fff7dc'],
    [.1014,0,'#d7cbb0'],[.096,-.069,'#baad91'],[.09,-.072,'#73684d'],
    [.081,-.072,'#e1d2ae'],[0,-.072,'#eee1c9']
  ];
  const sides=24;
  const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),sides);
  const colours=profile.map(([, ,c])=>new THREE.Color(c));
  const tint=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
  for(let i=0;i<=sides;i++){
    // Warm/cool variation from the openings around the basin. Leave the
    // rolled edge and the foot even so that they pick up the live sky.
    const a=i*Math.PI*2/sides,opening=Math.cos(4*a+.4);
    const light=1+.25*opening+.13*Math.sin(7*a);
    for(const [j,c] of colours.entries()){
      const wall=j===3||j===4||j===9||j===10;
      const k=wall?light:1;
      tint.setXYZ(i*profile.length+j,c.r*k,c.g*k,c.b*(wall?k+.09*opening:k));
    }
  }
  return g.setAttribute('color',tint);
}

function socket(){
  const profile=[[.022,-.03],[.024,.003],[.0265,.005],[.0265,.01],[.024,.012],
    [.024,.036],[.026,.037],[.026,.043],[.024,.046],[0,.046]];
  const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),12);
  const p=g.attributes.position;
  // The socket sits on the taper instead of projecting through the bowl.
  for(let i=0;i<p.count;i+=profile.length){
    const radius=.1008+(.0165-p.getZ(i))*(.0082/.0615);
    p.setY(i,-.12+Math.sqrt(radius*radius-p.getX(i)**2)-.018-.0008);
  }
  return g;
}

export function addHishaku(group){
  const wood=gripMaterial(),cup=bowl(),ferrule=socket();
  const metal=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.22});
  const brass=new THREE.MeshStandardMaterial({color:'#d7b365',metalness:.39,roughness:.26});
  for(const [i,x] of [-.58,.50].entries()){
    const ladle=new THREE.Group();ladle.userData.ladle=true;ladle.position.set(x,1.2215,.06);ladle.rotation.y=i?-.22:.25;
    const handle=new THREE.Mesh(grip(i),wood);handle.position.z=.34;
    const rim=new THREE.Mesh(cup,metal);rim.name='rolled-ladle-rim';rim.position.set(0,.0525,-.12);
    const collar=new THREE.Mesh(ferrule,brass);collar.name='ladle-handle-ferrule';
    collar.rotation.x=Math.PI/2;collar.position.z=.018;
    for(const mesh of [handle,rim,collar])mesh.receiveShadow=true;
    ladle.add(handle,rim,collar);group.add(ladle);
  }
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
