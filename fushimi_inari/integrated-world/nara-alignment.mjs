// The frozen Inari station is rotated relative to the last mapped rail
// segment. Fitting those two endpoints with a straight line creates a kink
// just ahead of the platform. Keep the source nodes for reference. Fit the
// running alignment through the crossing and the station on their tangents.
const step=1.35;

function northApproach(nodes,startSlope){
 const slope=nodes.map((p,i)=>{
  if(i===nodes.length-1)return startSlope;
  const a=nodes[Math.max(0,i-1)],b=nodes[i+1];
  return (b[0]-a[0])/(b[1]-a[1]);
 });
 const points=[nodes[0]];
 for(let i=1;i<nodes.length;i++){
  const [x,z]=nodes[i-1],[X,Z]=nodes[i],dz=Z-z,n=Math.ceil(dz/step);
  for(let j=1;j<n;j++){
   const t=j/n,u=1-t;
   const v=x+(X-x)*t*t*(3-2*t)+dz*t*u*(u*slope[i-1]-t*slope[i]);
   points.push([v,z+t*dz]);
  }
  points.push(nodes[i]);
 }
 return points;
}

export function naraRailAlignment(trace,crossing,join,direction){
 const k=trace.findIndex(p=>Math.hypot(p[0]-crossing[0],p[1]-crossing[1])<.001);
 if(k<1||!direction||direction[1]<=0)return null;
 const [x,z]=trace[k],a=.079/.99687,b=direction[0]/direction[1];
 const dz=join[1]-z,dx=join[0]-x;
 // Intersection with the fixed station tangent determines the length over
 // which the slope has to grow. Its integral is the lateral displacement.
 const bend=2*(dx-a*dz)/(b-a),start=dz-bend;
 if(!(bend>25&&start>6))return null;
 const points=northApproach([...trace.slice(0,k),[x-.079*5,z-.99687*5]],a);
 points.push([x,z],[x+.079*5,z+.99687*5]);
 for(let u=6;u<dz-.2;u+=step){
  const v=Math.max(0,u-start);
  points.push([x+a*u+.5*(b-a)*v*v/bend,z+u]);
 }
 points.push(join);
 // An independent survey of P1 narrows the north throat. Ease both axes
 // together, returning to the registered centre before the boarding zone.
 const smooth=t=>t*t*(3-2*t);
 for(const p of points){
  const before=(join[0]-p[0])*direction[0]+(join[1]-p[1])*direction[1];
  if(before<=0||before>=85)continue;
  const offset=.54*smooth(before<31?before/31:(85-before)/54);
  p[0]+=direction[1]*offset;p[1]-=direction[0]*offset;
 }
 return points;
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
