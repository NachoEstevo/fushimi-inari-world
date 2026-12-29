import * as THREE from 'three';

export function gourd(parts,stone,ink){
 // One continuous profile: broad foot, pinched shoulder, smaller round
 // upper bulb and short stopper. The waist binding is carved into the stone.
 const profile=[
  [0,1.07],[.19,1.07],[.30,1.12],[.36,1.24],[.365,1.35],
  [.33,1.46],[.26,1.55],[.17,1.60],[.168,1.64],[.20,1.66],
  [.167,1.69],[.209,1.73],[.25,1.81],[.264,1.92],[.242,2.02],
  [.182,2.10],[.092,2.15],[.062,2.155],[.065,2.23],[.048,2.26],[0,2.27]
 ];
 const geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),18);
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),s=1+.018*Math.sin(y*8+p.getX(i)*12);
  p.setXYZ(i,p.getX(i)*s+.024*(y-1.58),y,p.getZ(i)*s*.91-.85);
 }
 if(ink){
  // Copy the actual front facets so the four carved characters follow both
  // bulbs and the narrow belt; a flat decal would detach at oblique angles.
  const vertices=[],uv=[],raw=geometry.attributes.uv,index=geometry.index;
  for(let t=0;t<index.count;t+=3){
   const ids=[index.getX(t),index.getX(t+1),index.getX(t+2)];
   const turns=ids.map(i=>raw.getX(i)>.5?raw.getX(i)-1:raw.getX(i));
   if(turns.some(v=>Math.abs(v)>2/18+.00001))continue;
   for(let j=0;j<3;j++){
    const i=ids[j],a=turns[j]*2*Math.PI;
    vertices.push(p.getX(i)+.0015*Math.sin(a),p.getY(i),p.getZ(i)+.0015*Math.cos(a));
    uv.push(.53+turns[j]*1.56,.318+.668*(p.getY(i)-1.07)/1.20);
   }
  }
  const face=new THREE.BufferGeometry();face.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  face.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));face.computeVertexNormals();parts.put(face,ink,false);
 }
 geometry.computeVertexNormals();
 parts.put(geometry,stone,false);
 // Carved rope cinching the gourd at the waist. One continuous ridged ring.
 const tie=new THREE.TorusGeometry(.177,.047,5,24);
 const q=tie.attributes.position;
 for(let i=0;i<q.count;i++){
  const a=Math.atan2(q.getY(i),q.getX(i)),t=2*Math.PI*tie.attributes.uv.getY(i);
  const r=.047+.009*Math.cos(12*a-2*t);
  q.setXYZ(i,.001+Math.cos(a)*(.177+r*Math.cos(t)),1.644+r*Math.sin(t),-.85+.91*Math.sin(a)*(.177+r*Math.cos(t)));
 }
 tie.computeVertexNormals();parts.put(tie,stone,false);
 for(const side of [-1,1]){
  const marker=new THREE.BoxGeometry(.39,.70,.19,2,1,1),p=marker.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0&&Math.abs(p.getX(i))<.01)p.setY(i,.448);
  marker.computeVertexNormals();parts.put(marker.translate(side*.61,1.47,-.942),stone);
 }
}

// The same atlas holds the carved name on the gourd, the framed plaque,
// red cloth and votive crosspieces. The only lettering is the shrine name.
export function omatsuInscriptions(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.scale(1.5,1.5);
 ctx.fillStyle='#312519';ctx.fillRect(0,0,82,179);
 for(const [line,color] of [[3,'#ae8949'],[7,'#5c472c'],[10,'#b09662']]){
  ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.strokeRect(line,line,82-2*line,179-2*line);
 }
 ctx.textBaseline='middle';ctx.textAlign='center';
 for(const [i,letter] of [...'大松大神'].entries()){
  ctx.font='bold 34px serif';
  const y=34+i*37;
  ctx.fillStyle='#171611';ctx.fillText(letter,42,y+1.5);
  ctx.fillStyle='#dec186';ctx.fillText(letter,41,y);
  const position=[30,67,111,148][i];
  ctx.fillStyle='#d8d2b9';ctx.fillText(letter,136,position+1.6);
  ctx.fillStyle='#484940';ctx.fillText(letter,135,position);
  ctx.font='bold 26px serif';ctx.fillStyle='#532b1b';
  ctx.fillText(letter,163-i*43,210);
 }
 for(let i=0;i<56;i++){
  const fold=Math.round(188+26*Math.sin(i*.42)+12*Math.cos(i*.97));
  ctx.fillStyle='rgb('+fold+',19,31)';ctx.fillRect(200+i,195,1.1,61);
 }
 ctx.fillStyle='#d82d3e';ctx.fillRect(202,196,52,10);
 ctx.fillStyle='#840d1e';ctx.fillRect(201,245,52,2);
 // A narrow spray shares the cutout atlas with the inscriptions.
 const line=(x,y,u,v)=>{
  ctx.strokeStyle='#625337';ctx.lineWidth=1.4;ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
 };
 line(222,181,222,13);
 for(let i=0;i<15;i++){
  const y=165-i*9.5,side=i%2?-1:1,w=17+5*Math.sin(i*.87);
  line(222,y,222+side*w,y-19);
  for(let j=0;j<7;j++){
   const u=j/6,along=side*(w*u+4*Math.cos(j*3));
   ctx.fillStyle=['#495526','#728542','#425420','#374624','#879953','#57612d'][(i+j*5)%6];
   ctx.beginPath();ctx.ellipse(222+along,y-u*19-3,3.8,7.1,side*(.76+.65*Math.cos(j*3)),0,Math.PI*2);ctx.fill();
  }
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map,roughness:.94,alphaTest:.36,side:THREE.DoubleSide});
}

export function omatsuShrub(parts,seat,ink,dark){
 const x=-1.055,z=.632;
 parts.beam([x,seat-.069,z],[x,seat+.83,z],.024,dark,.017,6);
 const positions=[],uv=[],indices=[];
 for(let i=0;i<34;i++){
  const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a),layer=i/33;
  for(let j=0;j<=2;j++){
   const t=j/2,bend=Math.sin(Math.PI*t);
   const r=.034+t*(.118+.034*Math.cos(i*1.38))+.055*bend;
   const y=seat+.048+layer*.824+t*(.417+.081*Math.sin(i*8));
   for(const side of [-1,1]){
    const w=side*(.084+.043*t+.029*bend);
    positions.push(x+dx*r+dz*w,y+.068*bend+.029*side*dx,z+dz*r-dx*w);
    uv.push(side<0?.744:.994,.292+.701*t);
   }
   if(j){
    const k=positions.length/3-4;
    indices.push(k,k+1,k+2,k+2,k+1,k+3);
   }
  }
 }
 const leaves=new THREE.BufferGeometry();
 leaves.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 leaves.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 leaves.setIndex(indices);leaves.computeVertexNormals();parts.put(leaves,ink,false);
}

// Real offerings differ in size and tilt. Feet are bedded on the same
// dressed-stone ledges, with black sockets and brushed crosspiece names.
export function omatsuOffering(parts,x,y,z,width,h,red,dark,ink){
 const socket=h*.16,bar=y+h*.745;
 for(const side of [-1,1]){
  const u=x+width*.32*side;
  for(const [base,top,mat] of [[0,socket,dark],[socket,h,red]]){
   const r=width*(base?.052:.062);
   const leg=new THREE.CylinderGeometry(r*.92,r,top-base,6,1,true);
   leg.translate(u,y+(base+top)/2,z);
   const p=leg.attributes.position;
   for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-side*(p.getY(i)-y)*.048);
   parts.put(leg,mat);
  }
 }
 const rail=width*.89,thick=h*.105;
 parts.box(rail,thick,.042,x,bar,z,red);
 parts.box(.038,h*.25,.04,x,y+h*.862,z,red);
 const roof=new THREE.BoxGeometry(width,.036,.061,3,1,1),p=roof.attributes.position;
 for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>width*.4)p.setY(i,p.getY(i)+.014);
 roof.computeVertexNormals();parts.put(roof.translate(x,y+h,z),dark);
 if(ink){
  const label=new THREE.PlaneGeometry(rail*.55,thick*.96).translate(x,bar,z+.0219),uv=label.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.052+.65*uv.getX(i),.12+.125*uv.getY(i));
  parts.put(label,ink,false);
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
