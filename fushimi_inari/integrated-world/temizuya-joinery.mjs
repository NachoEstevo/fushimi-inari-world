import * as THREE from 'three';

// Small painted details share the existing material batches on each roof.
export function tintJoinery(geometry,tint){
 const color=new THREE.Color(tint);
 const values=new THREE.BufferAttribute(new Uint8Array(geometry.attributes.position.count*3),3,true);
 for(let i=0;i<values.count;i++)values.setXYZ(i,color.r,color.g,color.b);
 geometry.setAttribute('color',values);
}

// One pair of paper strips hangs from the same knot. Each return bends back
// to the previous edge, so oblique views catch light inside a continuous fold.
export function foldedPaperPair(x,top,z,sign,size){
 const vertices=[],uv=[];
 for(const dir of [-1,1]){
  for(let i=0;i<6;i++){
   for(const [side,row] of [[-1,0],[1,0],[-1,1],[-1,1],[1,0],[1,1]]){
    const k=i+row;
    vertices.push(x+(dir*(k%2?.25:.067)+side*.094)*size,top-k*size/6,z+sign*(k%2?.074:-.03)*size);
    uv.push(.5+side*.5,k/6);
   }
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 return g;
}
