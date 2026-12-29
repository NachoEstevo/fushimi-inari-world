import * as THREE from 'three';
import {toriiCrossbeamGeometry} from './torii-crossbeam-geometry.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

const offeringId='way/305214598';
const rearId='way/305214601';
const name='Tamayama offering house and rear enclosure';

// The short offering approach ends at the west wall; fit the local +Z front
// and both roof axes to the surveyed rings, including the split west edge.
function footprint(feature,surfaces){
  const ring=feature.points?.slice(0,-1);
  if(!ring||ring.length<3)return;
  const heights=ring.map(([x,,z])=>surfaces.height(x,z));
  const contact=ring.map(([x,,z])=>surfaces.terrainHeight?.(x,z)??surfaces.height(x,z));
  if(!heights.every(Number.isFinite)||!contact.every(Number.isFinite))return;
  let best=0,fx,fz;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[2]-a[2];
    if(Math.abs(dx)<=best)continue;
    const length=Math.hypot(dx,dz);
    best=Math.abs(dx);fx=-best/length;fz=-Math.sign(dx)*dz/length;
  }
  if(!best)return;
  const xs=ring.map(([x,,z])=>fz*x-fx*z),zs=ring.map(([x,,z])=>fx*x+fz*z);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
  const u=(minX+maxX)/2,v=(minZ+maxZ)/2;
  return {x:u*fz+v*fx,z:-u*fx+v*fz,yaw:Math.atan2(fx,fz),w:maxX-minX,d:maxZ-minZ,
    floor:Math.max(...heights),toe:Math.min(...heights,...contact)-.14};
}

function fascia(parts,a,b,width,depth,mat){
  const line=new THREE.Vector3().subVectors(b,a);
  const box=new THREE.BoxGeometry(line.length(),width,depth);
  box.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),line.normalize()));
  parts.put(box.translate(...new THREE.Vector3().addVectors(a,b).multiplyScalar(.5).toArray()),mat);
}
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function quad(parts,a,b,c,d,mat){
  parts.sheet([...a,...b,...d,...b,...c,...d],mat);
}

function roofPanel(parts,corners,cap,soffit){
  quad(parts,...corners,cap);
  const underside=corners.map(([x,y,z])=>[x,y-.06,z]).reverse();
  quad(parts,...underside,soffit);
}

// Tsumairi copper roof. The lower section sweeps out on all four sides, the
// smaller gable sits back above it. See the dated building sign reproduced at
// https://jun-yu-roku.com/yamashiro-kii-inari-fushimiinari/ .
function world(s,u,v){
  return [s.x+u*Math.cos(s.yaw)+v*Math.sin(s.yaw),s.z-u*Math.sin(s.yaw)+v*Math.cos(s.yaw)];
}

function offeringHouse(parts,s,p,surfaces){
  const hw=s.w/2,hd=s.d/2,wall=2.04;
  const front=hd*.86,top=2.90;
  const bodyY=.29;
  parts.box(s.w,.18+s.floor-s.toe,s.d,0,.09-(s.floor-s.toe)/2,0,p.stone);
  parts.box(s.w*.94,.11,s.d*.92,0,.235,0,p.stone);
  parts.box(s.w*.91,wall-bodyY,s.d*.86,0,(bodyY+wall)/2,0,p.white);
  for(const side of [-1,1]){
    const x=side*(hw*.94-.045);
    for(const z of [-front,-hd*.12,front])parts.box(.105,1.82,.10,x,1.19,z,p.red);
    for(const y of [.38,.96,1.83,2.01])parts.box(.09,.085,s.d*.90,x,y,-.01,p.red);
  }
  // The photographed door has three upper lattice panels and a small hanging
  // latch on the slatted offering hatch. Model it facing the spur's last step.
  const glassZ=front+.028;
  parts.box(s.w*.84,1.76,.034,0,1.17,front,p.white);
  for(const x of [-.48,-.26,.26,.48])parts.box(s.w*.05,1.82,.08,x*s.w,1.19,glassZ,p.red);
  for(const y of [.32,.99,1.1,1.79,2.02])parts.box(s.w*.95,.075,.08,0,y,glassZ,p.red);
  for(const x of [-.38,0,.38]){
    const w=(x===0?.46:.15)*s.w;
    const columns=x===0?4:2;
    for(let i=0;i<=columns;i++)parts.box(.023,.61,.035,x*s.w+w*(i/columns-.5),1.44,glassZ+.035,p.dark);
    for(let i=0;i<=4;i++)parts.box(w,.023,.037,x*s.w,1.135+i*.152,glassZ+.036,p.dark);
  }
  for(let i=-2;i<=2;i++)parts.box(.053,.55,.035,i*s.w*.095,.65,glassZ+.04,p.red);
  parts.box(.095,.11,.033,.10*s.w,.70,glassZ+.078,p.dark);
  const innerX=hw*.78,innerZ=hd*.83,outerX=hw+.33,outerZ=hd+.27;
  for(const sign of [-1,1]){
    const x=sign*innerX,e=sign*outerX;
    const a=[x,2.28,-innerZ],b=[x,2.28,innerZ],c=[e,wall,outerZ],d=[e,wall,-outerZ];
    roofPanel(parts,sign===1?[a,b,c,d]:[d,c,b,a],p.copper,p.red);
    parts.box(.085,.085,2*outerZ,e,wall-.035,0,p.dark);
    for(const zSign of [-1,1]){
      const z=zSign*innerZ,out=zSign*outerZ;
      const corner=[0,2.28,z],mid=[0,wall,out];
      roofPanel(parts,sign*zSign===1?[corner,mid,[e,wall,out],[x,2.28,z]]:[[x,2.28,z],[e,wall,out],mid,corner],p.copper,p.red);
    }
    // The upper gable ridge runs down the full depth.
    const ra=[0,top,-innerZ],rb=[0,top,innerZ],rc=[x,2.28,innerZ],rd=[x,2.28,-innerZ];
    roofPanel(parts,sign===1?[ra,rb,rc,rd]:[rd,rc,rb,ra],p.copper,p.red);
    for(const dir of [-1,1]){
      const z=dir*(innerZ-.035),a=[0,top-.035,z],b=[0,2.23,z],c=[x,2.23,z];
      parts.sheet((sign*dir===1?[a,b,c]:[c,b,a]).flat(),p.white);
      fascia(parts,v(0,top-.04,dir*innerZ),v(x,2.25,dir*innerZ),.09,.095,p.red);
    }
  }
  for(const side of [-1,1]){
    parts.box(2*outerX,.09,.09,0,wall-.045,side*outerZ,p.dark);
    parts.box(innerX*2,.085,.085,0,2.27,side*innerZ,p.red);
    parts.box(.09,.60,.08,0,2.55,side*innerZ,p.red);
  }
  parts.box(.13,.095,2*innerZ+.07,0,top+.015,0,p.dark);
  // Short lateral tamagaki panels frame the surviving public approach.
  for(const side of [-1,1]){
    const start=hw+.14,len=.88;
    const support=[];
    for(const u of [start-.06,start+len+.06])for(const z of [front-.15,front+.035]){
      const point=world(s,side*u,z);
      support.push(surfaces.terrainHeight?.(...point)??surfaces.height(...point));
    }
    const toe=Math.min(.10,...support.map(y=>y-s.floor))-.18;
    parts.box(len+.12,.235-toe,.18,side*(start+len/2),(.235+toe)/2,front-.06,p.stone);
    parts.box(len+.06,.10,.12,side*(start+len/2),.35,front-.06,p.red);
    parts.box(len+.10,.075,.17,side*(start+len/2),1.28,front-.06,p.dark);
    for(let i=0;i<7;i++)parts.box(.073,1.01,.08,side*(start+i*len/6),.77,front-.06,p.red);
  }
}

// In the frontal photograph, a separate plain vermilion gate frames the five
// steps at the end of the gravel spur. The two feet stay on opposite margins.
function offeringGate(parts,s,p,features,surfaces,colliders){
  const path=features.paths?.find(path=>path.id==='way/1133055116');
  if(!path||path.points.length<2)return;
  const a=path.points[0],b=path.points.at(-1);
  const x=a[0]+.57*(b[0]-a[0]),z=a[2]+.57*(b[2]-a[2]);
  if(colliders.some(c=>c.type==='cylinder'&&String(c.args.at(-1)).includes('torii')&&Math.hypot(c.args[0]-x,c.args[1]-z)<1.7))return;
  const cos=Math.cos(s.yaw),sin=Math.sin(s.yaw);
  const u=(x-s.x)*cos-(z-s.z)*sin,v=(x-s.x)*sin+(z-s.z)*cos;
  const height=surfaces.height(x,z);
  if(!Number.isFinite(height))return;
  const datum=height-s.floor,halfSpan=1.39;
  for(const side of [-1,1]){
    const [px,pz]=world(s,u+side*halfSpan,v);
    const bottom=Math.min(height,surfaces.terrainHeight?.(px,pz)??height)-.13;
    parts.beam([u+side*halfSpan,bottom-s.floor,v],[u+side*(halfSpan-.085),datum+2.78,v],.122,p.red,.103,16);
    colliders.push({type:'cylinder',args:[px,pz,.13,bottom,height+2.75,'tamayama_offering_torii']});
  }
  parts.box(3.15,.155,.125,u,datum+2.13,v,p.red);
  parts.box(.17,.46,.15,u,datum+2.42,v,p.red);
  for(const [y,h,w,depth,mat] of [[2.76,.19,3.68,.24,p.red],[2.89,.075,3.79,.31,p.dark]]){
    const beam=toriiCrossbeamGeometry({width:w,height:h,depth,centerY:datum+y,endRise:.11,curveWidth:3.79});
    parts.put(beam.translate(u,0,v),mat);
  }
  return [x,height,z];
}

// The rear ring has no independent name or published drawing. Preserve it
// as a small closed volume in the same precinct, subordinate to the oratory.
// The precinct plaque identifies a one-bay, cypress-bark nagare roof.
function rearEnclosure(parts,s,p){
  const hw=s.w*.34,hd=s.d*.31;
  const base=.22,wallTop=1.66;
  parts.box(s.w*.87,base+s.floor-s.toe,s.d*.90,0,(base+s.toe-s.floor)/2,0,p.stone);
  parts.box(hw*2,wallTop-base,hd*2,0,(base+wallTop)/2,-.17,p.wood);
  for(const x of [-hw,hw])for(const side of [-1,1])parts.box(.115,1.50,.115,x,.96,-.17+side*hd,p.red);
  for(const y of [.30,1.50]){
    for(const side of [-1,1]){
      parts.box(hw*2+.12,.09,.09,0,y,-.17+side*hd,p.red);
      parts.box(.09,.09,hd*2+.12,side*hw,y,-.17,p.red);
    }
  }
  const eave=s.w/2+.08,ridge=-.39;
  const ends=[-s.d/2,s.d/2+.12];
  const profile=t=>2.83-1.10*(1-(1-t)**2)+.055*t**6;
  for(const end of ends){
    for(let i=0;i<8;i++){
      const t=i/8,q=(i+1)/8,z=ridge+(end-ridge)*t,zz=ridge+(end-ridge)*q;
      const a=[-eave,profile(t),z],b=[-eave,profile(q),zz],c=[eave,profile(q),zz],d=[eave,profile(t),z];
      roofPanel(parts,end>ridge?[a,b,c,d]:[d,c,b,a],p.bark,p.wood);
      for(const side of [-1,1]){
        const x=side*eave;
        fascia(parts,v(x,profile(t)-.04,z),v(x,profile(q)-.04,zz),.10,.09,p.dark);
        const wallX=side*hw;
        if(z<-.17-hd||z>-.17+hd)continue;
        const clipped=THREE.MathUtils.clamp(zz,-.17-hd,-.17+hd);
        const y=profile((clipped-ridge)/(end-ridge));
        const points=[[wallX,profile(t)-.06,z],[wallX,wallTop-.01,z],[wallX,wallTop-.01,clipped],[wallX,y-.06,clipped]];
        quad(parts,...(side*(clipped-z)>0?points.reverse():points),p.wood);
      }
    }
    const wallZ=-.17+Math.sign(end-ridge)*hd;
    const closeHeight=profile((wallZ-ridge)/(end-ridge))-.055-wallTop;
    parts.box(hw*2,closeHeight,.045,0,wallTop+closeHeight/2,wallZ,p.wood);
    parts.box(eave*2,.095,.12,0,profile(1)-.045,end,p.dark);
  }
  parts.box(eave*2+.10,.105,.16,0,2.85,ridge,p.dark);
}

export function buildTamayamaAuxiliaries(root,features,surfaces,materials,colliders){
  const previous=root.getObjectByName(name);
  if(previous)return previous.userData;
  const p={red:materials.vermilionMat,white:materials.plasterMat,wood:materials.architecturalSurfaceLibrary?.get('timber')??materials.woodMat,
    dark:materials.blackNemakiMat,copper:materials.copperRoofMat,bark:materials.roofMat,
    stone:materials.entryStoneMat??materials.stoneMat};
  const result={builtIds:[],records:[]};
  if(Object.values(p).some(m=>!m)||!surfaces?.height)return result;
  const group=new THREE.Group();group.name=name;
  for(const id of [offeringId,rearId]){
    const feature=features.buildings.find(b=>b.id===id);
    const s=feature&&footprint(feature,surfaces);
    if(!s||s.w<=0||s.d<=0)continue;
    const unit=new THREE.Group();unit.userData.sourceFeature=id;
    unit.name=id===offeringId?'Kumotsusho offering house':'Tamayama rear enclosure';
    unit.position.set(s.x,s.floor,s.z);unit.rotation.y=s.yaw;
    const parts=staticParts(unit);
    let gate;
    if(id===offeringId){
      const copper=p.copper.clone();
      copper.color.set('#8b6859');copper.roughness=.88;copper.metalness=.23;
      offeringHouse(parts,s,{...p,copper},surfaces);
      gate=offeringGate(parts,s,p,features,surfaces,colliders);
    }else rearEnclosure(parts,s,p);
    const stats=parts.flush();
    group.add(unit);
    const w=id===offeringId?s.w*.49:s.w*.37,d=id===offeringId?s.d*.44:s.d*.33;
    colliders.push({type:'box',args:[s.x,s.z,w,d,s.yaw,s.toe,s.floor+(id===offeringId?2.04:1.66),'tamayama_enclosure_'+id]});
    result.builtIds.push(id);result.records.push({id,...s,...stats,...(gate?{gate}: {})});
  }
  group.userData=result;
  if(result.builtIds.length)root.add(group);
  return result;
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
