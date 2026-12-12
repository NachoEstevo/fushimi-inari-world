import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Both the stream and its receiving surface use basin XY, with Z pointing up.
// A thin jet accelerates and narrows as it falls. End it just inside the pool.
export function basinSurface(pool,[x,y],reach,height,radius){
 const sides=8,bands=10,points=[],uv=[],indices=[];
 for(let j=0;j<=bands;j++){
  const t=j/bands,r=radius/Math.sqrt(1+1.48*t),h=height*(1-t*t)-.003;
  for(let i=0;i<sides;i++){
   const a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a);
   const pitch=Math.atan2(2*t*height,reach);
   points.push(x+c*r,y+reach*(1-t)+s*r*Math.sin(pitch),h-s*r*Math.cos(pitch));
   uv.push(i/sides,t);
   if(!j)continue;
   const u=j*sides+i,v=j*sides+(i+1)%sides;
   indices.push(u-sides,u,v,v-sides,u-sides,v);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();
 // Merge before the scene's spatial batches. The ripple shader and projected
 // ceiling need the original basin frame, including its local Z-up axis.
 const surface=mergeGeometries([pool,geo]);pool.dispose();geo.dispose();
 return surface;
}

// One hollow shell with continuous chamfers. These are inherited half extents
// measured in the interacting basin mesh, centred 65 cm above the local datum.
export function graniteTrough(){
 const rows=[[1.075,.6,-.43],[1.1,.625,-.397],[1.1,.625,.399],[1.079,.604,.43],[.961,.486,.43],[.94,.465,.407],[.94,.465,-.22],[.90,.425,-.25]];
 const points=[],uv=[];
 function ring([w,d,y]){
  const bevel=.042;
  return [[-w+bevel,y,d],[w-bevel,y,d],[w,y,d-bevel],[w,y,-d+bevel],[w-bevel,y,-d],[-w+bevel,y,-d],[-w,y,-d+bevel],[-w,y,d-bevel]];
 }
 const face=(a,b,c,planar)=>{
  const alongX=Math.abs(b[0]-a[0])>=Math.abs(b[2]-a[2]);
  for(const p of [a,b,c]){
   points.push(...p);
   if(planar)uv.push(p[0]/2.2+.5,.76+p[2]*.34);
   else uv.push((alongX?p[0]:p[2])/2.2+.5,(p[1]+.43)/.86);
  }
 };
 const rings=rows.map(ring);
 for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%8;
  face(a[j],a[k],b[j],i===4);
  face(b[k],b[j],a[k],i===4);
 }
 for(let j=0;j<8;j++){
  const end=rings.at(-1),k=(j+1)%8;
  face(end[j],end[k],[0,-.25,0],true);
  face(rings[0][k],rings[0][j],[0,-.43,0],true);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();return geometry;
}
