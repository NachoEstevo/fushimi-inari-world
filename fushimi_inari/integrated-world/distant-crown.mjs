import * as THREE from 'three';

// The far cell already carries each crown's half-extents and centre in
// its instance transform. A small whorl of textured sprays lives in
// the same unit box. Ten quads replace the old twenty solid triangles.
export function distantCrown(maple){
 const pos=[],norm=[],color=[],uv=[],idx=[];
 const n=new THREE.Vector3();
 for(let i=0;i<10;i++){
  const level=i/9,azimuth=2.399963*i;
  const s=Math.sin(azimuth),c=Math.cos(azimuth);
  const width=maple?.557+.272*Math.sin(Math.PI*level):.882-.359*level;
  const y=level*1.086-.991;
  for(const [u,v]of [[-1,0],[1,0],[1,1],[-1,1]]){
   const w=u*width*(v?1:.646);
   const out=v?.382-.186*level:-.162;
   const x=c*w+s*out,z=c*out-s*w;
   const h=Math.min(1,y+v*(.773+.135*level)+u*.04*Math.sin(i));
   const shade=.474+.211*level+.291*v;
   n.set(x,.375+.37*h,z).normalize();
   norm.push(n.x,n.y,n.z);
   pos.push(x,h,z);
   color.push(.954*shade,shade,shade*1.025);
   uv.push(u<0?0:1,v);
  }
  const a=i*4;
  idx.push(a,a+1,a+2,a,a+2,a+3);
 }
 const g=new THREE.BufferGeometry();
 g.name='Preserved forest · distant sprays';
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 // Preserve conservative culling and canopy bounds across the three levels.
 g.boundingBox=new THREE.Box3(new THREE.Vector3(-1,-1,-1),new THREE.Vector3(1,1,1));
 g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());
 return g;
}
