import * as THREE from 'three';

// One moving mesh. Paper and ribs pivot together about the brass pin.
// Only the position buffer changes during the fold. Crease shading, UVs,
// wood and the painted branches stay attached to their original panels.
const colors={
 vermilion:['#9c241d','#e85331','#f1ac62'],
 jade:['#154141','#206b64','#77afa0'],
 indigo:['#192949','#324674','#7699b6']
};
export const fanMenu=Object.keys(colors).map(id=>({id,name:id[0].toUpperCase()+id.slice(1)+' fan'}));
const edges=48,angle=1.135,radius=.217;
function paper(id){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 const w=768,h=448,c=canvas.getContext('2d');
 canvas.width=w;canvas.height=h;
 const [base,mid,high]=colors[id],gradient=c.createLinearGradient(0,7,0,439);
 gradient.addColorStop(0,base);gradient.addColorStop(.58,mid);gradient.addColorStop(1,high);
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 let seed=90213;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function arc(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
 }
 // Kintsugi-coloured mist, a few flecks of gold, cherry twigs in ink.
 for(let i=0;i<33;i++){
  c.fillStyle=i%3?'#ffe49828':'#d392441c';
  c.fillRect(rand()*710,rand()*320,rand()*164+12,rand()*4+1);
 }
 for(let i=0;i<1800;i++){
  c.fillStyle=i%9?'#fff4cd24':'#f7c966b0';
  c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*1.9);
 }
 arc(530,128,47,'#ffe3a1');
 function flower(x,y,r){
  c.save();c.translate(x,y);c.rotate(rand()*6.28);c.fillStyle=rand()<.4?'#ffd6cb':'#ffeedc';
  for(let i=0;i<5;i++){
   c.rotate(Math.PI*.4);c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(-r*.56,-r*.25,-r*.57,-r*.79,-r*.21,-r);
   c.lineTo(0,-r*.79);c.lineTo(r*.21,-r);
   c.bezierCurveTo(r*.57,-r*.79,r*.56,-r*.25,0,0);c.fill();
  }
  arc(0,0,r*.284,'#da674e');arc(0,0,r*.134,'#ffda85');c.restore();
 }
 function bough(x,y,u,v,s,n){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)*.5,y+s*2,u,v);
  c.strokeStyle='#422c24';c.lineWidth=s;c.stroke();
  for(let i=0;i<n;i++){
   const t=(i+.58)/n;
   const a=x+(u-x)*t,b=y+(v-y)*t*t;
   const px=a+(rand()-.37)*44,py=b+rand()*64-32;
   c.beginPath();c.moveTo(a,b);c.lineTo(px,py);c.strokeStyle='#6c422a';c.lineWidth=2.8;c.stroke();
   for(let j=0;j<3;j++)flower(px+rand()*29-15,py+rand()*29-15,7+rand()*11);
  }
 }
 bough(28,273,294,132,9,5);bough(209,210,376,64,4,4);bough(720,278,562,188,6,4);
 for(let i=0;i<17;i++)flower(230+rand()*401,34+rand()*177,3.5+rand()*4);
 c.strokeStyle='#f4c35c';
 for(const [r,s]of [[379,11],[362,2.4],[182,5]]){
  c.beginPath();c.arc(384,407,r,0,Math.PI*2);c.lineWidth=s;c.stroke();
 }
 c.fillStyle='#fff';c.fillRect(0,422,28,26);
 const map=new THREE.CanvasTexture(canvas);map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
 return map;
}

function fanGeometry(){
 const uv=[],inks=[],indices=[],layout=[],tint=new THREE.Color();
 // Side steps alternate mountain and valley folds. Across a rib, u is
 // a signed distance from its centreline in the plane of the fan.
 function node(i,r,u,z,painted=false){return [i,r,u,z,painted];}
 function quad(a,b,c,d,color,shade=1){
  const j=layout.length;
  indices.push(j,j+1,j+2);
  if(d)indices.push(j,j+2,j+3);
  tint.set(color).multiplyScalar(shade);
  for(const pt of d?[a,b,c,d]:[a,b,c]){
   layout.push(pt);inks.push(tint.r,tint.g,tint.b);
   const [i,r,,,painted]=pt;
   if(!painted){uv.push(.017,.03);continue;}
   const t=angle*(2*i/edges-1),v=380*r/radius;
   uv.push((384+Math.sin(t)*v)/768,1-(407-Math.cos(t)*v)/448);
  }
 }
 const leaf=(i,r)=>node(i,r,0,0,true);
 for(let i=0;i<edges;i++){
  const j=i+1;
  quad(leaf(i,.102),leaf(j,.102),leaf(j,radius),leaf(i,radius),0xfff5df,i%2?.74:1);
 }
 function strip(i,a,b,w,u,z,col){
  quad(node(i,a,-w,z),node(i,a,w,z),node(i,b,u,z),node(i,b,-u,z),col);
 }
 for(let i=0;i<=edges;i+=2){
  strip(i,-.007,.105,.0031,.00177,.00014,i%4?0xcd964f:0xe4b875);
  if(i>0&&i<edges)continue;
  strip(i,-.009,.219,.006,.0048,.0023,0x673a25);
  strip(i,.006,.203,.0035,.0019,.00244,0xbb7d3d);
  strip(i,-.009,.219,.006,.0048,-.0023,0x774423);
 }
 // A small pin extends in front of the outer guards.
 for(let i=0;i<8;i++){
  const v=j=>node(edges/2,Math.cos(j*Math.PI/4)*.006,Math.sin(j*Math.PI/4)*.006,.0081);
  const o=node(edges/2,0,0,.009);
  quad(v(i),v(i+1),o,null,0xefbc56,i%2?.89:1.19);
 }
 const geometry=new THREE.BufferGeometry();
 const position=new THREE.Float32BufferAttribute(new Float32Array(layout.length*3),3);
 position.setUsage(THREE.DynamicDrawUsage);geometry.setIndex(indices);
 geometry.setAttribute('position',position);
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(inks,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.105,0),.226);
 const cs=new Float32Array(edges+1),sn=cs.slice();
 function unfold(t){
  const spread=.022+(angle-.022)*t;
  const depth=Math.sqrt(.052**2-(spread*2/edges)**2)*.5;
  for(let i=0;i<=edges;i++){
   const a=(2*i/edges-1)*spread;
   cs[i]=Math.cos(a);sn[i]=Math.sin(a);
  }
  for(let j=0;j<layout.length;j++){
   const [i,r,u,z]=layout[j];
   position.setXYZ(j,r*sn[i]+u*cs[i],r*cs[i]-u*sn[i],z+(i%2?-1:1)*r*depth);
  }
  position.needsUpdate=true;geometry.computeVertexNormals();
 }
 unfold(0);
 return {geometry,unfold};
}

export function createFan(id){
 if(!Object.hasOwn(colors,id))return;
 const group=new THREE.Group(),{geometry,unfold}=fanGeometry();
 const map=paper(id);
 const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true,
  map:map??null,emissiveMap:map??null,emissive:map?0xffeddb:0,emissiveIntensity:.195});
 const mesh=new THREE.Mesh(geometry,material);
 group.name='Kyoto · '+id;mesh.name='Folding fan';group.add(mesh);
 // Laid across the counter at first. The held model has its own copy.
 mesh.rotation.set(1.35,0,-Math.PI/2);mesh.position.set(-.105,.024,0);
 let open=false,t=0,time=0,disposed=false;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const fan={
  get open(){return open;},
  toggle(){open=!open;return open?'Fold fan':'Open fan';},
  update(dt,aspect=1.78){
   const d=Number.isFinite(dt)?THREE.MathUtils.clamp(dt,0,.1):0;
   time+=d;
   const target=open?1:0;
   if(t!==target){
    const k=open?1:-1;
    t=reduced?.matches?target:THREE.MathUtils.clamp(t+k*d/.43,0,1);
    unfold(THREE.MathUtils.smoothstep(t,0,1));
   }
   const wave=reduced?.matches?0:t*Math.sin(time*4.5);
   mesh.scale.setScalar(aspect<1?.59:.715);
   mesh.position.set(.002,-.024,0);
   mesh.rotation.set(.076+.21*wave,-.24+.08*wave,.46-.24*t+.028*wave);
  }
 };
 group.userData={fan,radius:.11,verb:'Open fan',grip:{width:.13,height:.056},dispose(){
  if(disposed)return;disposed=true;
  geometry.dispose();material.dispose();map?.dispose();
 }};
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
