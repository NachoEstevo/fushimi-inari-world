export function pathOffset(a,b,neighbor,atEnd=false){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  const normal=[-dz/len,dx/len];
  if(!neighbor)return normal;
  const joint=atEnd?b:a,other=atEnd?neighbor.b:neighbor.a;
  const nx=atEnd?other[0]-joint[0]:joint[0]-other[0];
  const nz=atEnd?other[2]-joint[2]:joint[2]-other[2];
  const nl=Math.hypot(nx,nz);if(nl<.001)return normal;
  const mx=normal[0]-nz/nl,mz=normal[1]+nx/nl;
  const denominator=mx*normal[0]+mz*normal[1];
  const magnitude=Math.hypot(mx,mz);
  if(magnitude<.00001)return normal; // A complete reversal needs its own landing.
  // Both incident segments must use the same bounded bisector. Returning each
  // segment's own normal at acute turns leaves a triangular hole between them.
  const divisor=Math.max(denominator,magnitude/2);
  return [mx/divisor,mz/divisor];
}

// Terrain and paving use the same bounded mitres, including disconnected
// fragments of a single mapped way.
export function pathFrame(segments,index){
  const s=segments[index];
  const adjacent=(candidate,end)=>{
    const p=end==='b'?s.a:s.b;
    return candidate?.id===s.id&&Math.hypot(candidate[end][0]-p[0],candidate[end][2]-p[2])<.001?candidate:null;
  };
  const prev=adjacent(segments[index-1],'b'),next=adjacent(segments[index+1],'a');
  return {prev,next,startNormal:s.startNormal??pathOffset(s.a,s.b,prev),endNormal:s.endNormal??pathOffset(s.a,s.b,next,true)};
}

export function pathFootprint(segments,index){
  const s=segments[index],{startNormal:a,endNormal:b}=pathFrame(segments,index);
  const edge=(p,n,sign)=>[p[0]+n[0]*sign*s.width/2,p[2]+n[1]*sign*s.width/2];
  return [edge(s.a,a,-1),edge(s.b,b,-1),edge(s.b,b,1),edge(s.a,a,1)];
}

// Follow one side of a monotone run of paving. In a junction, take
// the actual clipped vertices (including the intermediate elevations).
// axis = 0 for an east-west run, 2 for a north-south run.
export function pavedEdge(segments,sign,axis=2){
  const points=[];
  const other=2-axis;
  for(const [i,s] of segments.entries()){
    const {startNormal:n,endNormal:m}=pathFrame(segments,i);
    const edge=(p,h,v)=>[p[0]+v[0]*sign*s.width/2,h,p[2]+v[1]*sign*s.width/2];
    const a=edge(s.a,s.ya,n),b=edge(s.b,s.yb,m);
    const t=s.accessJunctionTriangles;
    if(!t){points.push(a,b);continue;}
    for(let j=0;j<t.length;j+=3){
      const k=(t[j+axis]-a[axis])/(b[axis]-a[axis]);
      if(Math.abs(a[other]+k*(b[other]-a[other])-t[j+other])<1e-6)
        points.push(t.slice(j,j+3));
    }
  }
  return points.sort((a,b)=>a[axis]-b[axis]).filter((p,i,v)=>!i||p[axis]-v[i-1][axis]>1e-6);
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
