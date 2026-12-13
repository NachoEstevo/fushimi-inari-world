import {Color,LatheGeometry,Uint8BufferAttribute,Vector2} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A gathered cotton crown sits behind the tied headband on the café rig.
// Keep the same Head joint, four-byte colour and apron material. The source
// also dresses the dango seller and must retain its original red scarf.
export function fitTeaApron(mesh,owned){
 const joint=mesh.skeleton.bones.findIndex(bone=>bone.name==='Head');
 if(joint<0)return;
 const profile=[[.257,2.49],[.264,2.523],[.31,2.531],[.314,2.582],[.295,2.644],[.23,2.693],[.082,2.721],[0,2.709]];
 const cap=new LatheGeometry(profile.map(p=>new Vector2(...p)),24);
 const {position}=cap.attributes,n=position.count;
 cap.deleteAttribute('uv');
 const color=new Uint8BufferAttribute(new Uint8Array(n*4),4,true);
 const joints=new Uint8BufferAttribute(new Uint8Array(n*4),4);
 const weights=new Uint8BufferAttribute(new Uint8Array(n*4),4,true);
 const green=new Color('#4e7756');
 for(let i=0;i<n;i++){
  const ripple=Math.cos(Math.floor(i/profile.length)*Math.PI),y=position.getY(i);
  const fold=1+(y<2.54 ? .005 : .017)*ripple;
  position.setXYZ(i,position.getX(i)*fold,y,position.getZ(i)*1.101*fold-.006);
  const k=1+.108*ripple+(y-2.64)*2.55;
  color.setXYZW(i,green.r*k,green.g*k,green.b*k,1);
  joints.setX(i,joint);weights.setX(i,1);
 }
 cap.computeVertexNormals();
 cap.setAttribute('color',color);cap.setAttribute('skinIndex',joints);cap.setAttribute('skinWeight',weights);
 const original=mesh.geometry,uniform=mergeGeometries([original,cap],false);
 cap.dispose();
 const tint=uniform.attributes.color,bib=new Color('#31533f');
 for(let i=0;i<original.attributes.color.count;i++){
  const r=tint.getX(i),g=tint.getY(i);
  if(r>.45)continue; // cream piping and brass rivets
  const head=original.attributes.skinIndex.getX(i)===joint;
  if(!head&&r>g*2.1)continue;
  const v=head?green:bib,k=head?r/.318:r/.053;
  tint.setXYZ(i,v.r*k,v.g*k,v.b*k);
 }
 mesh.geometry=uniform;
 owned.add(uniform);
}
