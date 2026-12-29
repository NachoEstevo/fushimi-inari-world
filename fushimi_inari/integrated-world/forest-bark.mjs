import * as THREE from 'three';

// Keep the existing 9.8 m reference shaft, pivot and collision cylinder.
// The lobed collar continues below grade: a horizontal cut at y=0 left
// floating triangular feet on the downhill side of a tree.
export function mountainTrunk(){
  const sides=14,positions=[],colors=[],uv=[],indices=[];
  // Height, core, projection, grain V, ambient, vertical relief, twist phase. Both
  // streamed maps repeat three times. Stay inside a single tile so the
  // roots never reappear on the shaft or reverse the normal map.
  const rings=[[-1.65,.39,.49,.008,.34,0,-.92],[-.44,.44,.55,.062,.44,0,.024],[.09,.465,.47,.186,.62,0,.412],
    [.48,.475,.305,.312,.79,.15,.716],[1.52,.435,.096,.592,.91,.24,1.136],[3.48,.374,.031,.791,.96,.13,1.62],
    [6.49,.29,.014,.905,.95,.08,1.78],[9.8,.212,.008,.987,.82,0,1.914]];
  const lobes=Array.from({length:sides},(_,i)=>{
    const a=i*2*Math.PI/sides;
    return (.5+.5*Math.sin(a*5+Math.cos(a*3)*.53))**1.9;
  });
  for(let row=0;row<rings.length;row++){
    const [y,core,flare,v,ambient,relief,phase]=rings[row];
    const arc=[0];
    for(let i=0;i<=sides;i++){
      const k=i%sides,a=k*2*Math.PI/sides,ridge=lobes[k];
      // Vary the height of each root shoulder, keeping the buried skirt
      // and its lateral bounds intact for the shared distant taper.
      const rise=.55*Math.sin(a*3+.7)+.45*Math.cos(a*4-y*.28);
      const twist=a+Math.sin(a*2+phase)*.068;
      const radius=core*(1+.042*Math.cos(a*3))+flare*ridge*(1-relief*(1-rise));
      const bend=.058*Math.sin(y*1.1);
      const x=Math.sin(twist)*radius+bend,z=Math.cos(twist)*radius+.029*Math.sin(y*.8);
      if(i)arc.push(arc[i-1]+Math.hypot(x-positions.at(-3),z-positions.at(-1)));
      positions.push(x,y+rise*relief,z);
      // Bake damp recesses into the existing vertex tint. The forest's
      // individual trunk rotations expose different faces to each path.
      const valley=Math.max(0,(lobes[(k+sides-1)%sides]+lobes[(k+1)%sides])*.5-ridge);
      const damp=valley*Math.min(1,flare*3.4)*(.77+.23*Math.sin(2*a+y));
      const light=ambient*(.85+.23*ridge+.048*rise)*(1-.24*damp);
      colors.push(light*(1-.22*damp),light*(1.02-.24*v+.14*damp),light*(.87+.04*v-.12*damp));
      if(!row||i===sides)continue;
      const curr=row*(sides+1)+i,prev=curr-sides-1;
      indices.push(prev,prev+1,curr,curr,prev+1,curr+1);
    }
    // Weight the grain by arc length to prevent stretching on long facets.
    for(let i=0;i<=sides;i++)uv.push(.072+.72*arc[i]/arc[sides]+.28*i/sides,v/3);
  }
  const top=positions.length/3;
  for(let i=0;i<sides;i++){
    const offset=(top-sides-1+i)*3,x=positions[offset],z=positions[offset+2];
    positions.push(x,9.8,z);uv.push(.5+x*.3,.25+z*.1);colors.push(.52,.44,.4);
  }
  for(let i=1;i<sides-1;i++)indices.push(top,top+i,top+i+1);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const normal=geometry.attributes.normal,a=new THREE.Vector3(),b=a.clone();
  for(let row=0;row<rings.length;row++){
    const i=row*(sides+1);
    a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,i+sides)).normalize();
    normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(i+sides,a.x,a.y,a.z);
  }
  return geometry;
}

export function refineForestTrunks(mesh){
  const {parameters}=mesh.geometry;
  // Only the authored tapered cedar has the matching scale, UVs and pivot.
  if(parameters?.height!==9.8||parameters.radiusTop!==.22||parameters.radiusBottom!==.52)return;
  mesh.geometry=mountainTrunk();
  mesh.material=mesh.material.clone();
  mesh.material.vertexColors=true;
  mesh.material.normalScale?.set(.58,.58);
  mesh.material.color.set('#d2c5b3');
  if(mesh.isInstancedMesh){mesh.computeBoundingBox();mesh.computeBoundingSphere();}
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
