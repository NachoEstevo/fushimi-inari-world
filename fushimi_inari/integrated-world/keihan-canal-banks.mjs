import * as THREE from 'three';
import {canalBankX} from './keihan-canal.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';

// The walking edge above the maintenance ledge has a low green-painted
// guard. Stop on each side of the three spans. The top of each post is
// sampled separately so the rail follows the walk, not the level water.
function ironwork(d,start,end,ground,continues){
 const postCount=Math.ceil((end-start)/2.622),step=(end-start)/postCount;
 const green=start>0?'#777769':'#769b96',dark='#516663';
 const row=[];
 for(let j=0;j<=postCount;j++){
  const z=start+j*step,x=canalBankX(-1,z)+.076,y=ground(x,z);
  const p=(a,b,h)=>[x+a,y+h,z+b];
  row.push(p);
  if(j===0&&continues)continue;
  const a=.032;
  for(const [u,v]of [[a,a],[a,-a],[-a,-a],[-a,a]]){
   d.quad(p(u,v,-.094),p(v,-u,-.094),p(v,-u,1.03),p(u,v,1.03),green,'paper',.38,1);
  }
 }
 for(let j=0;j<postCount;j+=2){
  const a=row[j],b=row[Math.min(postCount,j+2)];
  d.quad(a(-.21,0,.079),b(-.21,0,.079),b(.143,0,.079),a(.143,0,.079),'#aba89a','board');
  d.quad(a(-.21,0,-.258),b(-.21,0,-.258),b(-.21,0,.079),a(-.21,0,.079),'#8f9089','wall');
  d.quad(b(.143,0,-.33),a(.143,0,-.33),a(.143,0,.079),b(.143,0,.079),'#84857d','wall');
  for(const [y,h]of [[.143,.052],[.598,.037],[.977,.069]]){
   const v=y+h,r=h*.49;
   d.quad(a(-r,0,y),b(-r,0,y),b(-r,0,v),a(-r,0,v),green);
   d.quad(b(r,0,y),a(r,0,y),a(r,0,v),b(r,0,v),dark);
   d.quad(a(-r,0,v),b(-r,0,v),b(r,0,v),a(r,0,v),green);
  }
 }
}

// Continuous masonry toes along both faces, with more room below the
// pedestrian guard on the west. The exposed vertical strip darkens below
// the waterline. These are recessed details outside the path surface.
function stoneLedge(d,side,start,end,y){
 const zList=[start];
 for(let z=start+8;z<end-1;z+=8)zList.push(z);
 zList.push(end);
 const width=side<0?.801:.582;
 for(let j=1;j<zList.length;j++){
  const p=(z,u,h)=>[canalBankX(side,z)-side*u,y+h,z];
  const a=zList[j+(side<0?-1:0)],b=zList[j+(side<0?0:-1)];
  d.quad(p(a,-.11,.36),p(b,-.11,.36),p(b,width,.36),p(a,width,.36),'#9eaaac','tile',.42,.94);
  d.quad(p(b,width,-.14),p(a,width,-.14),p(a,width,.36),p(b,width,.36),'#635e55','brick',.28,.91);
 }
}

export function canalFittings(parts,start,end,ground,waterY){
 const d=merchantDisplay([0,0],[0,1],0);
 for(const [a,b]of [[-486,-341.75],[-336.78,-94.77],[-84.74,145.7],[150,283.82]]){
  const lo=Math.max(a,start),hi=Math.min(b,end);
  if(lo<hi)ironwork(d,lo,hi,ground,lo>a);
 }
 for(const side of [-1,1])stoneLedge(d,side,start,end,waterY);
 parts.push(d.finish());
}

// Railway-side fringe. Reuse the open evergreen sprays and material in
// bounded clusters. The middle break leaves the coloured
// crossing and the group of six pines on the lower bank unobstructed.
const groves=[
 [-432,7.9],[-424,9.3],[-414,8.6],[-405,7.7],[-398,8.1],[-390,6.6],[-379,7.6],[-367,8.4],[-358,7.1],
 [-323,6.2],[-316,7.3],[-309,6.8],[-303,8.7],[-296,9.2],[-290,7.7],
 [-283,6.4],[-277,8.7],[-271,8.1],[-264,6.1],[-258,8.4],[-252,7.8],
 [-243,8.3],[-236,6.7],[-229,7.6],[-219,8.2],[-212,6.1],[-205,7.4],[-198,6.9],
 [-188,6.2],[-184,6.8],[-175,7.3],[-168,5.4],[-150,4.8],[-139,5.4],[-122,5.1],
 [-41,6.7],[-35,7.6],[-28,8.2],[-20,7.1],[-14,6.9],[-8,7.7],
 [1,8.1],[10,6.5],[17,7.8],[25,7.2],[32,8.8],[41,6.9],[47,8.1],
 [62,5.4],[81,6.8],[109,6.5],[115,5.4],
 [192,6.6],[207,6.2],[217,7.1],[225,6.3],[232,7.8],[242,8.2],[249,7.6]
];

export function canalTrees(root,group,parts,start,end,ground){
 const source=root.getObjectByName('Irregular open pine tiers with fine radial needle fans');
 if(!source?.isInstancedMesh)return 0;
 const trees=groves.filter(([z])=>z>=start&&z<end);
 if(!trees.length)return 0;
 const d=merchantDisplay([0,0],[0,1],0),m=new THREE.Object3D();
 const crowns=new THREE.InstancedMesh(source.geometry,source.material,trees.length*3);
 let count=0;
 function branch(a,b,r){
  const point=(p,u,v)=>[p[0]+u,p[1],p[2]+v];
  for(const [u,v]of [[r,0],[0,-r],[-r,0],[0,r]]){
   d.quad(point(a,u,v),point(a,v,-u),point(b,v*.63,-u*.63),point(b,u*.63,v*.63),'#6b5542','board',.53,.9);
  }
 }
 for(const [z,height]of trees){
  const x=canalBankX(1,z)+1.136+.574*Math.sin(z*2.17),y=ground(x,z);
  const fork=[x+.164*Math.sin(z),y+height*.452,z+.22*Math.cos(z)];
  branch([x,y-.33,z],fork,.267);
  for(let i=0;i<3;i++){
   const a=i*2.235+z*.675,r=i===2?.846:1.379;
   const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,k=y+height*(.638+i*.119);
   branch(fork,[u,k,v],.125);
   m.position.set(u,k,v);
   m.scale.set(height*.397,height*(.465-.023*i),height*.481);
   m.rotation.set(.226*Math.sin(a),a,.302*Math.cos(a));m.updateMatrix();
   crowns.setMatrixAt(count++,m.matrix);
  }
 }
 parts.push(d.finish());
 crowns.name='Kamo Canal · wooded bank '+start;
 crowns.receiveShadow=true;crowns.computeBoundingSphere();group.add(crowns);
 return (source.geometry.index??source.geometry.attributes.position).count*count/3;
}
