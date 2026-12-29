import {pathFootprint} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {myobuWay} from './myobu-layout.mjs';

const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);

// The last two mitres of 105449724 fold back 71 mm on the inside of
// this elbow. The 1.3 m spur from the south also overlaps the first gate.
// Fit the four boundaries once and retain every centreline elevation.
export function myobuTurn(network,apron,turn){
  if(network.myobuTurn)return;
  const {segments,sample,height,terrainHeight}=network;
  const entry=turn.slice(-6),gate=segments.find(s=>s.id===myobuWay);
  const south=segments.filter(s=>s.id==='way/626313773').slice(-6);
  const side=south.slice(-2),west=segments.filter(s=>s.id==='way/1385037576').slice(-3);
  const joint=entry.at(-1)?.b;
  if(!gate||side.length!==2||entry.length!==6||entry.some(s=>s.width!==3||s.stair)||
    Math.hypot(entry[0].a[0]-118.436,entry[0].a[2]+4.96,joint[0]-123.636,joint[2]+2.282)>.01||
    [side[1].b,gate.a].some(p=>Math.hypot(p[0]-joint[0],p[2]-joint[2])>.001))return;
  function row(s,end=false){
    const p=pathFootprint(segments,segments.indexOf(s));
    const y=end?s.yb:s.ya,edge=([x,z])=>[x,y,z],[x,,z]=end?s.b:s.a;
    return [edge(p[end?1:0]),[x,y,z],edge(p[end?2:3])];
  }
  const rows=[row(entry[0]),...entry.map(s=>row(s,true)),row(gate,true)];
  const [start,mid,bend,after,next,last,join,exit]=rows;
  // Grade the inner kerb continuously around the bend. Avoid concentrating
  // the 61 mm rise into the last 16 mm on the approach to the corner.
  bend[0][1]+=.064;
  after[0]=mix(bend[0],next[0],.5);
  const stone=[],gravel=[],iron=[],grates=[],walls=apron.returns;
  function face(bucket,a,b,c,d){
    bucket.push(...a,...c,...b,...a,...d,...c);
  }
  function wall(a,b){
    face(walls,b,a,[a[0],a[1]-.91,a[2]],[b[0],b[1]-.91,b[2]]);
  }
  // Actual iron slot at the end of the red fence, iqK2tg-TxbY 06:32.
  // One hole through the pavement. Walk sampling includes the iron itself.
  const across=t=>{
    const strip=start.map((p,i)=>mix(p,mid[i],t/Math.hypot(p[0]-mid[i][0],p[2]-mid[i][2])));
    strip[0][1]=strip[2][1]=strip[1][1];
    return strip;
  };
  const first=across(.224),second=across(.421);
  mid[0]=mix(second[0],bend[0],.50);
  rows.splice(1,0,first,second);
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],drain=a===first;
    for(let k=0;k<2;k++){
      const corners=[a[k],b[k],b[k+1],a[k+1]];
      face(drain?iron:stone,...corners);
      if(drain)grates.push(corners.map((p,j)=>[...p,(k+(j>1?1:0))*1.5,j===1||j===2?1:0]));
    }
  }
  const service=stone.length,kerbs=[];
  // Open the south kerb exactly as far as the transverse lane, keeping
  // both of its original corners at the seam with the remaining ribbon.
  const [left,,right]=row(side[0]);
  face(stone,left,join[2],exit[2],right);
  // Two paths south of the turn converge at an acute angle. Their
  // imported last quads overlap for another 3.2 m beyond the shared node.
  // Taper the stone to their separate, unaltered sections at the fork.
  if(west.length===3&&south.length===6&&Math.hypot(west[2].b[0]-125.105,west[2].b[2]-2.405)<.005){
    const [a,,b]=row(west[2],true),[c]=row(west[2]),[e,,f]=row(west[1]);
    const [g,,h]=row(west[0]),[i,,j]=row(south[0]),[k,,l]=row(south[1]),[,,o]=row(south[2]);
    // Centre of the two inside edges where the stone diverges.
    const nose=mix(k,f,.5);
    face(stone,left,right,b,a);
    face(stone,a,b,o,c);
    face(stone,c,o,l,nose);stone.push(...c,...e,...nose);
    face(stone,e,nose,h,g);face(stone,nose,l,j,i);
    // Join the original 13 cm kerbs exactly where the two unchanged
    // paths resume. The short inside mitre tapers to the fork nose.
    const margin=(p,q,w=.13)=>{
      const f=w/Math.hypot(q[0]-p[0],q[2]-p[2]);
      return [p[0]+(p[0]-q[0])*f,p[1]+.025,p[2]+(p[2]-q[2])*f];
    };
    function kerb(line){
      for(let k=1;k<line.length;k++){
        const [p,u]=line[k-1],[q,v]=line[k];
        const high=([x,y,z])=>[x,y+.025,z],low=([x,y,z])=>[x,y-.12,z];
        kerbs.push([high(p),high(q),v,u],[low(p),low(q),high(q),high(p)]);
        wall(u,v);
      }
    }
    const split=[nose[0],nose[1]+.025,nose[2]+.207];
    kerb([[right,margin(right,left)],[b,margin(b,a)],[o,margin(o,c)],[l,margin(l,k)],[j,margin(j,i)]]);
    kerb([[i,margin(i,j)],[nose,split],[h,margin(h,g)]]);
    kerb([[g,margin(g,h)],[e,margin(e,f)],[c,margin(c,o)],[a,margin(a,b)],[left,margin(left,right)]]);
    for(const [p,q] of [[left,right],[right,left]]){
      const edge=margin(p,q);
      kerbs.push([[p[0],p[1]-.32,p[2]],[p[0],p[1]+.025,p[2]],edge,[edge[0],edge[1]-.345,edge[2]]]);
    }
    for(const s of [...west,...south])s.crossing=true;
  }
  const inner=[121.554,start[0][1]+.017,start[0][2]];
  const outer=[114.986,start[2][1]-.023,start[2][2]];
  const tip=[125.025,exit[0][1]-.095,-5.208];
  // Carry the inner margin continuously around the elbow. The outer
  // run has a shallow shoulder extending to the tall lantern pedestal.
  const elbow=rows.indexOf(bend);
  let p=inner;
  for(let i=1;i<=elbow;i++)gravel.push(...rows[i-1][0],...rows[i][0],...inner);
  for(const [r,s] of [[bend,next],[next,last],[last,join],[join,exit]]){
    const q=s===exit?tip:mix(inner,tip,s===join?.73:s===last?.44:.21);
    face(gravel,r[0],p,q,s[0]);wall(p,q);p=q;
  }
  wall(p,exit[0]);wall(exit[2],right);
  const corner=[114.972,bend[1][1]-.125,.55];
  p=[117.442,bend[1][1]-.064,.602];
  gravel.push(...outer,...corner,...start[2]);
  for(let i=1;i<=elbow;i++)gravel.push(...corner,...rows[i][2],...rows[i-1][2]);
  gravel.push(...corner,...p,...bend[2]);
  wall(p,corner);wall(corner,outer);
  for(const [r,s] of [[bend,after],[after,next],[next,last],[last,join]]){
    const q=s===join?left:[s[2][0],s[2][1]-.04,.622];
    face(gravel,r[2],s[2],q,p);wall(q,p);p=q;
  }
  const cover=makeShoulderTriangleHeight([...stone,...iron,...gravel]);
  const at=(x,z)=>x>=114.95&&x<=126.94&&z>=-5.22&&z<=6.96?cover(x,z):null;
  network.height=(x,z)=>at(x,z)??height(x,z);
  network.sample=(x,z)=>{
    const hit=sample(x,z);
    if(!hit)return hit;
    const y=at(x,z);
    return y===null?hit:{...hit,height:y};
  };
  network.terrainHeight=(x,z)=>{
    const ground=terrainHeight(x,z);
    const y=at(x,z);
    return y===null?ground:Math.min(ground,y-.094);
  };
  for(const s of [...entry,...side,gate])s.crossing=true;
  const setts=stone.splice(service);
  apron.gravel.push(...gravel);apron.stone.push(...stone);
  // Reuse the same draw groups and projected UVs as the adjoining setts.
  function emit(buckets,quad,fork){
    for(const grate of grates)quad(fork?buckets.senbonDrain:buckets.precinct,...grate);
    for(const cap of kerbs)quad(buckets.edge,...cap);
    for(let j=0;j<setts.length;j+=9)quad(buckets.stone,setts.slice(j,j+3),setts.slice(j+6,j+9),setts.slice(j+3,j+6));
  }
  network.myobuTurn={grates,setts,emit};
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
