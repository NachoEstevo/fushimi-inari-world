import {BoxGeometry,BufferAttribute,BufferGeometry,Color,MathUtils,Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';
import {directGlance,reducePersonMotion} from './person-presence.mjs';

// The cover and pages belong to the backpack's existing vertex-colour
// batch. Only this walker gets the private copy, bound to the left palm.
function addSketchbook(pack,hand){
 const joint=pack.skeleton.bones.indexOf(hand);
 const bind=pack.bindMatrix.clone().invert().multiply(pack.skeleton.boneInverses[joint].clone().invert());
 const source=pack.geometry,geometry=new BufferGeometry(),indices=Array.from(source.index.array);
 const {attributes}=source;
 const points=[],normals=[],colors=[];
 // Keep the spine just inside the thumb and clear of the jacket cuff.
 function point(x,y,z,nx,ny,nz,ink){
  const p=new Vector3(x+.001,z+.099,.218-y).applyMatrix4(bind),n=new Vector3(nx,nz,-ny).transformDirection(bind);
  points.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
  const c=new Color(ink);
  colors.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),255);
 }
 function block(w,h,d,x,y,z,ink){
  const box=new BoxGeometry(w,h,d),start=attributes.position.count+points.length/3;
  const {position:p,normal:n}=box.attributes;
  for(let i=0;i<p.count;i++)point(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z,n.getX(i),n.getY(i),n.getZ(i),ink);
  for(const i of box.index.array)indices.push(start+i);
  box.dispose();
 }
 const cloth=0xa63329;
 block(.025,.299,.205,.063,.093,.119,0xffe5bc);
 for(const x of [.047,.079])block(.007,.309,.216,x,.093,.119,cloth);
 block(.031,.309,.012,.063,.093,.014,0x68262a);
 block(.041,.312,.011,.063,.093,.202,0x462c47);
 // A tiny foil fox on the vermilion cover. Face the stamp away from the reader.
 function triangle(a,b,c,ink,x=.042){
  const i=attributes.position.count+points.length/3;
  for(const [z,y]of [a,b,c])point(x,y,z,-1,0,0,ink);
  const normal=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(normal>0)indices.push(i,i+1,i+2);else indices.push(i,i+2,i+1);
 }
 const gold=0xffdb96,left=[.069,.073],right=[.17,.073];
 triangle(left,right,[.119,.145],gold);
 triangle(left,[.070,.028],[.105,.074],gold);
 triangle(right,[.169,.028],[.134,.074],gold);
 triangle([.09,.089],[.11,.098],[.103,.104],cloth,.041);
 triangle([.148,.089],[.128,.098],[.135,.104],cloth,.041);
 const extra=points.length/3;
 for(const [name,a]of Object.entries(attributes)){
  const values=new a.array.constructor(a.array.length+extra*a.itemSize);
  values.set(a.array);
  if(name==='skinIndex'||name==='skinWeight'){
   for(let i=a.array.length;i<values.length;i+=a.itemSize)values[i]=name==='skinIndex'?joint:255;
  }else values.set({position:points,normal:normals,color:colors}[name],a.array.length);
  geometry.setAttribute(name,new BufferAttribute(values,a.itemSize,a.normalized));
 }
 geometry.setIndex(indices);
 pack.geometry=geometry;
 return geometry;
}

export function bindNotebook(person,model,owned){
 let pack;
 model.traverseVisible(m=>{if(m.isSkinnedMesh&&m.material.name==='Backpack')pack=m;});
 if(!pack)return;
 const rig=person.bones,hand=rig['Fist.L']?.bone;
 if(!hand||!pack.skeleton.bones.includes(hand))return;
 owned.add(addSketchbook(pack,hand));
 const hold=bindContactHand(rig,'L',new Vector3(.21,.32,-.94),new Vector3(-.97,.19,-.14),.4);
 const smooth=MathUtils.smoothstep;
 let lift=0,attention=0,velocity=0;
 return (dt,greeting,distance)=>{
  if(reducePersonMotion()||distance>20){lift=attention=velocity=0;return;}
  const quiet=distance<16&&person.rest!==undefined&&!person.aside&&Math.abs(person.state.turnRate)<.2;
  const pondering=quiet&&greeting===null&&(person.animationTime%13)<3.4;
  const sharing=greeting!==null&&greeting<.7&&person.interaction.gesture==='sketch';
  if(!lift&&!sharing&&!pondering)return;
  // Ease through a reversal if greeted halfway through lowering the book.
  velocity=MathUtils.damp(velocity,sharing?1.92:pondering?1.02:-1.52,17,dt);
  lift=MathUtils.clamp(lift+dt*velocity,0,1);
  if(lift===0||lift===1)velocity=0;
  attention=MathUtils.damp(attention,pondering?1:0,10,dt);
  if(!lift){attention=0;return;}
  const up=smooth(lift,0,1);
  const look=smooth(lift,.13,.94)*attention;
  const breath=.008*Math.sin(person.animationTime*1.42);
  hold(person.root,up,.247+.039*(1-up),1.171+breath-.012*look,.384-.02*look);
  hand.rotateY(.125*look);
  if(attention>.005){
   if(look>.4)directGlance(rig,.021*look,.014*look);
   rig.Head.bone.rotateX((.695-person.pitch)*look);
   rig.Head.bone.rotateY((.396-person.gaze-person.torsoTurn)*look);
  }
 };
}
