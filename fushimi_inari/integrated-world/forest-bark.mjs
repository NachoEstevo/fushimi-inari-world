import * as THREE from 'three';

// Keep the existing 9.8 m reference shaft, pivot and collision cylinder.
// The lobed collar continues below grade: a horizontal cut at y=0 left
// floating triangular feet on the downhill side of a tree.
export function mountainTrunk(){
  const sides=14,positions=[],colors=[],uv=[],indices=[];
  // height, core radius, buttress projection, bark UV, ambient factor
  const rings=[[-1.65,.39,.49,-.46,.34],[-.44,.44,.55,.012,.44],[.09,.465,.47,.206,.60],
    [.48,.475,.305,.358,.76],[1.52,.435,.096,.568,.9],[3.48,.374,.031,.966,.96],
    [6.49,.29,.014,.531,.95],[9.8,.212,.008,.957,.82]];
  for(let row=0;row<rings.length;row++){
    const [y,core,flare,v,ambient]=rings[row];
    for(let i=0;i<=sides;i++){
      const a=i*2*Math.PI/sides,ridge=(.5+.5*Math.sin(a*5+Math.cos(a*3)*.53))**1.9;
      const twist=a+Math.sin(a*2.0+v*2)*.068;
      const radius=core*(1+.042*Math.cos(a*3)) + flare*ridge;
      const bend=.058*Math.sin(y*1.1);
      positions.push(Math.sin(twist)*radius+bend,y,Math.cos(twist)*radius+.029*Math.sin(y*.8));
      // Legacy bark and normal maps have repeat.y=3. Confine the root
      // section to the collar and use the vertical grain up the shaft.
      uv.push(i/sides,v/3);
      const light=ambient*(.82+.28*ridge);
      colors.push(light,light*(1.02-.24*v),light*(.87+.04*v));
      if(!row||i===sides)continue;
      const curr=row*(sides+1)+i,prev=curr-sides-1;
      indices.push(prev,prev+1,curr,curr,prev+1,curr+1);
    }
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
