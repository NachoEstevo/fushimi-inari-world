import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';

// Each tread is one continuous stone course, alternating lengths and joints.
// Chamfer the exposed lip in the cross section, preserving the top datum.
// Tint mortar, the recess below the lip and the damp lower edge separately.
export function cutGraniteSteps(group,material,flights,name){
  const positions=[],uv=[],colors=[];
  for(const {count,width,start,end,bottom,rise} of flights){
    const depth=(end-start)/count,front=depth<0;
    const strips=front?7:3;
    for(let i=0;i<count;i++){
      const y=bottom+(i+1)*rise/count,z=start+depth*i,d=Math.sign(depth);
      const section=[
        [z,y-rise/count-.003,.48],[z,y-.07,.865],[z,y-.022,.75],
        [z-.013*d,y-.016,.99],[z-.0015*d,y,1.2],[z+depth,y,.81]
      ];
      const at=j=>-width/2+j*width/strips+(j===0||j===strips?0:.214*Math.sin(i*3.15+j*1.2));
      for(let j=0;j<strips;j++){
        const a=at(j),b=at(j+1);
        const tone=.945+.103*Math.sin(j*13.52+i*3.79);
        function vertex(x,[z,y,t],face,edge){
          const value=t*tone*edge;
          positions.push(x,y,z);colors.push(value*1.06,value*1.005,value*.947);
          uv.push(x/1.26+i*.216,(face?y*1.27:z*1.44)+j*.574);
        }
        for(let k=1;k<section.length;k++){
          const prev=section[k-1],next=section[k],face=k<4;
          const cols=[[a,.43],[a+.012,1],[b-.012,1],[b,.45]];
          for(let c=1;c<cols.length;c++){
            const [l,g]=cols[c-1],[r,h]=cols[c];
            const first=front?prev:next,last=front?next:prev;
            vertex(l,first,face,g);vertex(r,first,face,h);vertex(r,last,face,h);
            vertex(l,first,face,g);vertex(r,last,face,h);vertex(l,last,face,g);
          }
        }
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  for(const [name,data,size]of [['position',positions,3],['uv',uv,2],['color',colors,3]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geometry.computeVertexNormals();
  const granite=material.clone();granite.vertexColors=true;granite.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(geometry,granite);
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
  mesh.userData.publicWalkSupport=true;group.add(mesh);
}

export function slopingBorders(group,stone,flights,name){
  const parts=[];
  for(const {width,start,end,bottom,rise,count} of flights){
    for(const side of [-1,1]){
      const x=(width/2-.012)*side;
      const angle=-Math.atan(rise/(end-start)),h=Math.hypot(end-start,rise);
      const depth=(end-start)/count;
      const head=bottom+rise;
      for(let i=0;i<count;i++){
        const y=rise*(i+1)/count;
        parts.push(new THREE.BoxGeometry(.213,y+.095,Math.abs(depth)+.002).translate(x,bottom+y/2-.011,start+depth*(i+.5)));
      }
      for(const [w,t,offset] of [[.26,.22,.182],[.304,.084,.346]]){
        parts.push(new THREE.BoxGeometry(w,t,h+.031).rotateX(angle).translate(x,(head+bottom)/2+offset,(start+end)/2));
      }
      parts.push(new THREE.BoxGeometry(.345,.469,.256).translate(x,bottom+.20,start));
    }
  }
  const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
  const material=stone.clone();material.color.set('#c5c3bd');
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
  group.add(mesh);
}
