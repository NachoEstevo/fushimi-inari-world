import {Color,Vector3,BufferGeometry,Float32BufferAttribute} from 'three';

const tau=Math.PI*2;
const tint=c=>new Color(c).toArray();
const colorData=(c,v)=>typeof c==='function'?c(...v):c;

// Loft measured cross sections directly into the indexed, skinned mesh. The
// tools run at export only. All strokes of one finish share a single draw.
export function createSculpture(){
 const draws=new Map();let draw;
 function finish(name,base='#ffffff'){
  if(!draws.has(name))draws.set(name,{position:[],color:[],weights:[],joints:[],index:[],base:tint(base)});
  draw=draws.get(name);
 }
 function vertex(v,c,b,normal){
  const id=draw.position.length/3;
  draw.position.push(...v);
  if(normal)(draw.normals??=[]).push([id,normal]);
  const rgb=colorData(c,v);
  for(const value of Array.isArray(rgb)?rgb:tint(rgb))draw.color.push(Math.round(Math.max(0,Math.min(1,value))*255));
  draw.color.push(255);
  const [first,second,blend]=typeof b==='string'?[b,b,0]:b,share=Math.round(255*blend);
  draw.joints.push(first,second,first,first);draw.weights.push(255-share,share,0,0);
  return id;
 }
 // Looking down the positive axis, rows run counterclockwise.
 function grid(rows,n,make,closed=true,flip=false){
  let last;
  for(let i=0;i<rows;i++){
   const row=[];
   for(let j=0;j<n;j++){
    const sample=make(i,j,tau*j/n),a=row[0];
    const pole=j>0&&sample[0].every((v,k)=>Math.abs(v-draw.position[a*3+k])<1e-7);
    row.push(pole?a:vertex(...sample));
   }
   if(last)for(let j=0;j<n-(closed?0:1);j++){
    const k=(j+1)%n,a=last[j],b=last[k],c=row[k],d=row[j];
    if(a!==b)draw.index.push(a,flip?d:b,flip?b:d);
    if(c!==d)draw.index.push(b,flip?d:c,flip?c:d);
   }
   last=row;
  }
 }
 // [height, radius X, radius Z, center Z, bone, tint, center X]
 function rings(b,color,rows,n=12){
  grid(rows.length,n,(i,j,t)=>{
   const [y,w,d,z=0,bone=b,c=color,x=0]=rows[i];
   return [[x+Math.sin(t)*w,y,z+Math.cos(t)*d],c,bone];
  });
 }
 function oval(b,color,[x,y,z],[w,h,d],n=10,steps=6){
  grid(steps+1,n,(i,j,t)=>{
   const a=(i/steps-.5)*Math.PI,s=Math.cos(a);
   return [[x+Math.sin(t)*w*s,y+h*Math.sin(a),z+Math.cos(t)*d*s],color,b];
  });
 }
 function stroke(b,color,points,radius,depth=radius,n=7,normal=[0,0,1]){
  const up=new Vector3(...normal),p=new Vector3(),v=new Vector3(),right=new Vector3(),front=new Vector3();
  grid(points.length,n,(i,j,t)=>{
   const [x,y,z,w=radius,d=depth,bone=b,c=color]=points[i];
   p.fromArray(points[Math.max(0,i-1)]);v.fromArray(points[Math.min(points.length-1,i+1)]).sub(p).normalize();
   right.crossVectors(v,up).normalize();front.crossVectors(right,v);
   p.set(x,y,z).addScaledVector(right,Math.sin(t)*w).addScaledVector(front,Math.cos(t)*d);
   return [p.toArray(),c,bone];
  });
 }
 function batches(){
  for(const d of draws.values()){
   const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(d.position,3));g.setIndex(d.index);g.computeVertexNormals();
   d.normal=g.attributes.normal.array;
   for(const [i,n] of d.normals??[])d.normal.set(n,i*3);
  }
  return draws;
 }
 return {finish,grid,rings,oval,stroke,batches};
}

export function shade(color,factor){return tint(color).map(v=>v*factor);}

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
