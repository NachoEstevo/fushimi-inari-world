import {myobuBanks} from './myobu-banks.mjs';
import {myobuSpur,spurClosure} from './myobu-spur.mjs';
import {myobuTurn} from './myobu-turn.mjs';
import * as THREE from 'three';
import {pavedEdge} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// The approach continues between two fenced shoulders. At 06:25–06:32
// in iqK2tg-TxbY the two stone lanterns share a tall rectangular dais.
// The coping on the opposite side retains the steep bank at the fox case.
export function okumiyaThreshold(network,apron,foot,level){
  const turn=network.segments.filter(s=>s.id==='way/105449724');
  if(turn.length<10||network.upperThreshold)return;
  const left=pavedEdge(turn,-1).filter(p=>p[2]>=foot[2]&&p[2]< -5);
  const right=pavedEdge(turn,1).filter(p=>p[2]>=-10.847&&p[2]< -4.7);
  if(left.length<6||right.length<6||left[0][2]!==foot[2])return;
  const gravel=[],returns=apron.returns;
  const toe=120.075,west=114.986,east=121.554;
  function fill(rim,x,dir){
    const face=(a,b,c,d)=>{
      if(dir===1)gravel.push(...a,...b,...c,...a,...c,...d);
      else gravel.push(...a,...c,...b,...a,...d,...c);
    };
    function wall(a,b){
      const c=[b[0],b[1]-.97,b[2]],d=[a[0],a[1]-.97,a[2]];
      if(dir===1)returns.push(...a,...d,...b,...b,...d,...c);
      else returns.push(...a,...b,...d,...b,...c,...d);
    }
    const outer=([,y,z],i)=>{
      // At the top of the stair, match the last clipped edge of the
      // Okumiya infill before easing the shoulder out to the lamp dais.
      const t=dir===1?THREE.MathUtils.smoothstep(z,foot[2],-10.695):1;
      const h=dir===1?level+(y+.017-level)*t:y-.023;
      return [!i&&dir===1?toe:x,h,z];
    };
    let a=outer(rim[0],0);
    for(let i=1;i<rim.length;i++){
      const b=outer(rim[i],i);
      face(rim[i-1],rim[i],b,a);
      wall(a,b);a=b;
    }
    wall(a,rim.at(-1));wall(rim[0],outer(rim[0],0));
  }
  fill(left,east,1);fill(right,west,-1);
  const cover=makeShoulderTriangleHeight(gravel);
  const {height,sample,terrainHeight}=network;
  const lane={...turn[6],kind:'gravel'};
  const side=(x,z)=>x>=west&&x<=east&&z>=foot[2]&&z<=-4.7?cover(x,z):null;
  network.height=(x,z)=>side(x,z)??height(x,z);
  network.sample=(x,z)=>{
    const y=side(x,z);
    return y===null?sample(x,z):{height:y,segment:lane,distance:Math.abs(x-118)};
  };
  network.terrainHeight=(x,z)=>{
    const ground=terrainHeight(x,z);
    if(x<west-.8||x>east+.84||z<foot[2]||z> -4.78)return ground;
    const y=side(THREE.MathUtils.clamp(x,west,east),z);
    return y===null?ground:y-.061;
  };
  for(const s of turn)if(s.a[2]<=-5.3&&s.b[2]>-11.6)s.flushApron=true;
  apron.gravel.push(...gravel);
  network.upperThreshold={west,east,level,side};
  myobuTurn(network,apron,turn);
  myobuSpur(network,apron);
}

const granite=0x867f6d,light=0xc5bca2,reed=0x686958,dark=0x463e33;
function lantern(boards,out,m,x,y,z){
  const {box,face}=boards;
  const stone=m.entryStoneMat??m.stoneMat;
  const step=(side,h,d)=>out.box(side,h,side,x,y+d,z,stone);
  step(.743,.109,.045);step(.659,.072,.132);
  const profile=(pairs,count=8)=>{
    const shape=pairs.map(p=>new THREE.Vector2(...p));
    out.put(new THREE.LatheGeometry(shape,count).rotateY(Math.PI/count).translate(x,y,z),stone);
  };
  profile([[.336,.159],[.319,.202],[.237,.238],[.236,.29],[.211,.307],
    [.189,.347],[.171,1.136],[.231,1.161],[.233,1.212],[.342,1.254],[.396,1.327]],8);
  step(.795,.087,1.369);step(.675,.055,1.436);
  const h=y+1.666;
  for(const sign of [-1,1]){
    for(const dx of [-1,1])box(x+.239*dx,h,z+.239*sign,.113,.465,.113,granite);
    for(let j=-2;j<=2;j++){
      const p=x+.267*sign,q=z+.073*j;
      face([[p,h-.213,q-.018],[p,h-.213,q+.018],[p,h+.213,q+.018],[p,h+.213,q-.018]],reed);
    }
    // Two rectangular apertures with a recessed bronze grid.
    for(const b of [-1,1])box(x,h+b*.171,z+.246*sign,.416,.089,.087,granite);
    for(const b of [-1,0,1]){
      const p=x+b*.081,q=z+.219*sign;
      face([[p-.011,h-.142,q],[p+.011,h-.142,q],[p+.011,h+.142,q],[p-.011,h+.142,q]],dark);
    }
  }
  out.box(.391,.452,.389,x,h,z,m.lanternGlowMat);
  step(.686,.081,1.92);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const point=(u,v,d)=>[x+Math.cos(a)*u+Math.sin(a)*d,y+v,z+Math.cos(a)*d-Math.sin(a)*u];
    for(let j=0;j<6;j++){
      const l=j/3-1,r=l+1/3;
      const cap=(u,t)=>point(u*(.54-.456*t),2.029+.194*t*t+.067*(1-t)*u**4,.54-.456*t);
      const edge=u=>point(u*.54,1.942+.067*u**4,.54);
      face([edge(l),edge(r),cap(r,0),cap(l,0)],granite);
      face([edge(l),edge(r),point(.299*r,1.932,.299),point(.299*l,1.932,.299)],reed);
      for(const t of [0,.5])face([cap(l,t),cap(r,t),cap(r,t+.5),cap(l,t+.5)],t===0?granite:light);
    }
  }
  profile([[.133,2.198],[.133,2.25],[.108,2.283],[.134,2.344],[.123,2.415],[.047,2.49],[0,2.567]]);
  return h;
}

function redRail(boards,network,colliders,x,z0,z1){
  const {box}=boards,span=z1-z0,z=(z0+z1)/2;
  const y=network.height(x,z);
  const red=0xdf491d,orange=0xf06020,wood=0x5a2e1d;
  box(x,y-.085,z,.239,.304,span,reed);
  box(x,y+.159,z,.076,.081,span,red);
  box(x,y+1.167,z,.076,.108,span,red);
  box(x,y+1.261,z,.235,.064,span+.096,wood);
  box(x,y+1.296,z,.268,.036,span+.113,0x364a42);
  const count=Math.ceil(span/.125);
  for(let i=0;i<count;i++){
    const v=z0+span*(i+.5)/count;
    const end=!i||i===count-1;
    if(end){
      box(x,y+.654,v,.128,1.201,.119,orange);
      box(x,y+.106,v,.138,.125,.131,wood);
    }else{
      // The two rails hide the ends. Share the two long edges with
      // their returns, preserving depth through the narrow slots.
      for(const s of [-1,1]){
        const u=x+s*.042,w=v+s*.034;
        boards.face([[u,y+.159,w],[u,y+.159,2*v-w],[u,y+1.167,2*v-w],[u,y+1.167,w]],red);
        boards.face([[u,y+.159,w],[2*x-u,y+.159,w],[2*x-u,y+1.167,w],[u,y+1.167,w]],0xb03a19);
      }
    }
  }
  colliders.push({type:'box',args:[x,z,.142,span/2,0,y-.239,y+1.315,'upper_return']});
}

export function thresholdFittings(boards,out,m,network,colliders,lights){
  if(!network.upperThreshold)return;
  spurClosure(boards,out,m,network,colliders);
  myobuBanks(boards,network);
  const x=121.329,z=-9.735;
  const y=network.height(x,z),stone=m.entryStoneMat??m.stoneMat;
  out.box(2.647,.653,1.082,x,y+.235,z,stone);
  out.box(2.702,.083,1.109,x,y+.047,z,stone);
  out.box(2.775,.168,1.153,x,y+.608,z,stone);
  for(const d of [-.692,.692])lights.push([x+d,lantern(boards,out,m,x+d,y+.692,z),z]);
  colliders.push({type:'box',args:[x,z,1.394,.582,0,y-.1,y+3.27,'okumiya_stone_lights']});
  for(const q of [[115.168,-10.553,-8.462],[115.157,-7.198,-4.864],[120.939,-7.805,-5.285]])
    redRail(boards,network,colliders,...q);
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
