import * as THREE from 'three';
import {createActivity} from './activity-state.mjs';
import {prefersReducedMotion} from './walk-settings.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {turnedBands} from './peak-worship.mjs';
import {shide} from './mountain-landmarks-geometry.mjs';
import {TAMAYAMA_LAYOUT as L,tamayamaKarahafuHeight} from './tamayama-compound-layout.mjs';

export function curvedStrip(parts,profile,start,end,z,width,depth,mat,segments=40){
  const vertices=[];
  for(let i=0;i<segments;i++){
    const a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments;
    const ya=profile(a),yb=profile(b);
    for(const front of [z-depth/2,z+depth/2]){
      const p=[a,ya,front],q=[a,ya-width,front],r=[b,yb,front],s=[b,yb-width,front];
      for(const point of front<z?[p,r,q,r,s,q]:[p,q,r,r,q,s])vertices.push(...point);
    }
    const a0=[a,ya,z-depth/2],a1=[a,ya,z+depth/2],b0=[b,yb,z-depth/2],b1=[b,yb,z+depth/2];
    vertices.push(...a0,...a1,...b0,...b0,...a1,...b1);
    vertices.push(a,ya-width,z-depth/2,b,yb-width,z-depth/2,a,ya-width,z+depth/2,
      b,yb-width,z-depth/2,b,yb-width,z+depth/2,a,ya-width,z+depth/2);
  }
  parts.sheet(vertices,mat);
}


// The original texture is unique to this plaque. Retain its calligraphy
// and gilt outline, lifting only the black lacquer to indigo.
const angle=.15;
export function hangTamayamaPlaque(plaque){
  plaque.position.set(0,3.064,2.307);plaque.scale.set(.778,.778,1);plaque.rotation.x=angle;
  const map=plaque.material.map,ctx=map?.image?.getContext?.('2d');
  if(!ctx)return;
  ctx.save();ctx.globalCompositeOperation='lighten';ctx.fillStyle='#183a75';
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
  map.needsUpdate=true;
}

function frame(parts,p){
  const piece=(x,y,z,w,h,d,mat)=>parts.put(new THREE.BoxGeometry(w,h,d)
    .translate(x,y,z).rotateX(angle).translate(0,3.064,2.307),mat);
  piece(0,0,-.078,.472,.829,.077,p.green);
  for(const s of [-1,1]){
    piece(s*.211,0,.038,.019,.75,.049,p.gold);
    piece(0,s*.373,.038,.443,.026,.049,p.gold);
    for(const y of [-.321,0,.321])piece(s*.236,y,.002,.039,.07,.107,p.gold);
  }
  parts.box(.26,.135,.437,0,3.47,2.103,p.wood);
  parts.box(.396,.106,.331,0,3.516,2.167,p.green);
  parts.box(.123,.112,.326,0,3.593,2.137,p.red);
}

function brackets(parts,p,s){
  // Bracket blocks tie the projecting gable to the two columns.
  parts.box(.255,.252,.574,s*1.463,2.835,2.13,p.red);
  parts.box(.137,.138,.107,s*1.462,2.833,2.421,p.gold);
  parts.box(.236,.104,.315,s*1.46,2.641,1.973,p.red);
  parts.box(.264,.038,.259,s*1.46,2.553,1.978,p.gold);
  for(const x of [1.21,1.726]){
    parts.put(new THREE.BoxGeometry(.351,.105,.235).rotateZ(s*(x>1.5?.548:-.548)).translate(x*s,2.689,1.961),p.red);
    parts.put(new THREE.CylinderGeometry(.041,.041,.039,8).rotateX(Math.PI/2).translate(x*s,2.686,2.093),p.gold);
  }
  const scroll=[[.886,3.039],[.989,3.079],[1.052,3.025],[1.019,2.997],[1.129,3.081],[1.232,3.041],[1.186,2.982]];
  for(let j=1;j<scroll.length;j++){
    const [x,y]=scroll[j-1],[u,v]=scroll[j];
    parts.put(new THREE.BoxGeometry(Math.hypot(u-x,v-y)+.009,.027,.056)
      .rotateZ(s*Math.atan2(v-y,u-x)).translate(s*(x+u)/2,(y+v)/2,2.237),p.wood);
  }
  for(let j=0;j<3;j++)parts.put(new THREE.BoxGeometry(.116,.046,.029)
   .rotateZ(s*(.34+j*.035)).translate(s*(.105+.083*j),3.839-.024*j,2.526),p.green);
}

export function tamayamaPorch(parts,p){
  const {karahafu,porch}=L;
  const canopy=[];
  for(let i=0;i<48;i++){
    const x0=-karahafu.halfWidth+i*2*karahafu.halfWidth/48,x1=-karahafu.halfWidth+(i+1)*2*karahafu.halfWidth/48;
    for(const [x,z]of [[x0,karahafu.back],[x0,karahafu.front],[x1,karahafu.back],[x1,karahafu.back],[x0,karahafu.front],[x1,karahafu.front]])canopy.push(x,tamayamaKarahafuHeight(x,z),z);
  }
  parts.sheet(canopy,p.roof);
  // Deep dark fascia and two continuous vermilion sweeps, not individual
  // straight segments floating above or cutting through the roof curve.
  curvedStrip(parts,x=>tamayamaKarahafuHeight(x),-2.4,2.4,2.49,.17,.09,p.dark,48);
  curvedStrip(parts,x=>tamayamaKarahafuHeight(x)-.17,-2.31,2.31,2.455,.17,.12,p.red,48);
  curvedStrip(parts,x=>tamayamaKarahafuHeight(x)-.34,-1.75,1.75,2.40,.055,.085,p.wood,36);
  // The white soffit turns back into the canopy. The red arches follow
  // the same section in depth, rather than sitting flat on the gable.
  const underside=[],profile=(x,z)=>Math.max(2.935,tamayamaKarahafuHeight(x,z)-.384);
  for(let i=0;i<32;i++){
    const a=-1.572+3.144*i/32,b=-1.572+3.144*(i+1)/32;
    const u=[a,profile(a,2.418),2.418],v=[b,profile(b,2.418),2.418];
    const t=[a,profile(a,karahafu.soffit),karahafu.soffit],w=[b,profile(b,karahafu.soffit),karahafu.soffit];
    underside.push(...u,...v,...t,...v,...w,...t,
     t[0],2.86,t[2],w[0],2.86,w[2],...t,...t,w[0],2.86,w[2],...w);
  }
  parts.sheet(underside,p.paper);
  for(const z of [1.902,2.151,2.38]){
    curvedStrip(parts,x=>profile(x,z)+.013,-1.56,1.56,z,.064,.057,p.red,24);
  }
  for(let i=0;i<25;i++){
    const x=-2.24+4.48*i/24;
    const geo=new THREE.BoxGeometry(.055,.065,1.46).rotateX(Math.atan(.10));
    geo.translate(x,tamayamaKarahafuHeight(x,1.77)-.22,1.77);parts.put(geo,p.red);
    // The pale rafter ends sit underneath/behind the curved front fascia;
    // they must not read as white dots painted across its vermilion face.
    parts.box(.055,.045,.035,x,tamayamaKarahafuHeight(x)-.24,2.355,p.paper);
  }
  // Layered finial and the three gilt bosses on the fascia.
  parts.box(.726,.124,.876,0,4.214,2.083,p.roof);
  parts.box(.656,.156,.337,0,4.337,2.27,p.wood);
  parts.box(.732,.056,.427,0,4.429,2.254,p.tiles);
  for(const s of [-1,1]){
    parts.put(new THREE.BoxGeometry(.339,.071,.363).rotateZ(-s*.42).translate(s*.148,4.519,2.265),p.tiles);
    parts.put(new THREE.CylinderGeometry(.058,.058,.336,8).rotateX(Math.PI/2).translate(s*.284,4.497,2.298),p.roof);
    for(let j=0;j<3;j++)parts.put(new THREE.BoxGeometry(.05,.05,.027).rotateZ(.785).translate(s*(.045+.093*j),4.334,2.446),p.red);
  }
  for(const x of [-1.54,0,1.54])parts.put(new THREE.CylinderGeometry(.044,.044,.018,12).rotateX(Math.PI/2).translate(x,tamayamaKarahafuHeight(x)-.255,2.521),p.gold);
  for(const side of [-1,1]){
    const x=side*porch.postX;
    parts.box(.31,.13,.31,x,.285,porch.postZ,p.stone);
    parts.box(porch.postWidth,porch.postTop-.30,porch.postWidth,x,(porch.postTop+.30)/2,porch.postZ,p.red);
    parts.box(.40,.12,.38,x,2.71,porch.postZ,p.red);
    parts.box(.50,.11,.35,x,2.85,porch.postZ,p.red);
    parts.box(.37,.07,.48,x,2.97,porch.postZ,p.red);
    parts.box(.10,.12,1.30,x,2.88,1.60,p.red);
  }
  parts.box(3.40,.16,.25,0,2.85,porch.postZ,p.red);
  curvedStrip(parts,x=>Math.min(profile(x,2.093),3.108+.06*(1-(x/1.36)**2)),-1.36,1.36,2.093,.233,.279,p.red,20);
  curvedStrip(parts,x=>3.032+.051*(1-(x/.911)**2),-.911,.911,2.238,.067,.056,p.green,14);
  for(const s of [-1,1])brackets(parts,p,s);
  frame(parts,p);

  const ropeZ=2.137,ropeY=x=>2.718-.106*(1-(x/1.47)**2);
  for(let i=0;i<16;i++){
    const a=-1.47+2.94*i/16,b=-1.47+2.94*(i+1)/16;
    parts.beam([a,ropeY(a),ropeZ],[b,ropeY(b),ropeZ],.047,p.straw,.047,6);
  }
  for(const x of [-.68,.68]){
    const mirrored={sheet:(vertices,mat)=>parts.sheet(vertices.map((value,index)=>index%3===0?2*x-value:value),mat)};
    shide(parts,x-.105,2.666,ropeZ+.038,.762,p.paper);
    shide(mirrored,x-.105,2.666,ropeZ+.038,.762,p.paper);
  }
  parts.box(.123,.124,.91,0,2.742,1.522,p.wood);
  parts.box(.157,.046,.142,0,2.677,1.339,p.gold);
  for(const x of [-1.14,-.42,.42,1.14]){
    const h=ropeY(x),bottom=2.148-.062*Math.cos(x*4);
    parts.beam([x,h,ropeZ],[x,bottom,ropeZ+.05],.018,p.straw,.078,7);
    for(const offset of [-.079,-.04,0,.04,.079]){
      parts.beam([x,h-.012,ropeZ+.008],[x+offset,bottom-.042,ropeZ+.093],.009,p.straw,.006,4);
    }
  }
  // Narrow shelf and slotted chest share the existing approach clearance.
  const o=L.offering;
  parts.box(o.width,o.height-.198,o.depth,0,.712,o.center[2],p.wood);
  parts.box(o.tableWidth-.006,.069,o.tableDepth-.006,0,1.012,o.center[2],p.wood);
  parts.box(o.tableWidth,.022,o.tableDepth,0,1.056,o.center[2],p.roof);
  for(const x of [-.577,.577]){
    parts.box(.087,.817,.18,x,.611,1.101,p.wood);
    parts.box(.126,.047,.213,x,.248,1.103,p.roof);
  }
  parts.box(1.127,.068,.12,0,.384,1.072,p.wood);
  for(let j=-4;j<=4;j++)parts.box(.025,.023,.166,j*.096,1.07,1.099,p.dark);
  parts.put(new THREE.CylinderGeometry(.053,.053,.021,12).rotateX(Math.PI/2).translate(0,.731,1.199),p.gold);
}

// The narrow red pull in 08_tamayama_inari.jpg hangs directly above the
// chest, behind the public endpoint. Its pivot lives on the retained body
// so static batching cannot detach the animated mesh from the interaction.
export function tamayamaBell(body,materials,now=()=>performance.now()){
  const data=body.userData.interactable;
  if(typeof data?.onTrigger!=='function'||data.directAction)return null;
  const panels=precinctPanels(),gold=0xe4aa45,brass=0x99703a,ink=0x413329,red=0xba2d1f;
  turnedBands(panels.face,0,0,[
    [-.419,.049,ink],[-.409,.117,brass],[-.372,.127,gold],[-.348,.116,brass],
    [-.327,.128,gold],[-.301,.116,brass],[-.227,.09,gold],[-.196,.042,ink],
    [-.166,.037,brass],[-.101,.019,ink],[.012,.019]
  ],10);
  for(let j=0;j<6;j++){
    const point=(k,h)=>[.018*Math.sin(k*Math.PI/3),h,.018*Math.cos(k*Math.PI/3)];
    panels.face([point(j,-1.556),point(j+1,-1.556),point(j+1,-.36),point(j,-.36)],j===1?0xe6ac64:red);
  }
  turnedBands(panels.face,0,0,[[-1.593,.027,ink],[-1.521,.034,red],
    [-1.414,.026,gold],[-1.378,.023]],7);
  const triangles=panels.finish(body,materials,'Tamayama · suzu and red cord');
  const object=body.children.at(-1),activity=createActivity(1800);
  object.position.set(0,2.684,1.339).sub(body.position);
  let moving=false;
  data.prompt='Ring the bell';
  data.directAction=()=>{
    if(!activity.start(now()))return 'The bell is still ringing.';
    moving=!prefersReducedMotion();
    object.rotation.z=0;
    data.onTrigger();
    return 'The bell rings gently.';
  };
  return {object,triangles,run(){
    if(!moving)return;
    const t=activity.progress(now());
    if(t===1){moving=false;object.rotation.z=0;return;}
    object.rotation.z=.112*Math.sin(t*6*Math.PI)*(1-t)**2;
  }};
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
