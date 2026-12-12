import * as THREE from 'three';
import {visitorClearance} from './visitor-navigation.mjs';

// Keihan east exit. The front, floor and working space are owned by the
// market. Without its fitted opening, leave the original patrol in place.
export function yataiSite(assembly){
 const {x,y,z,width,depth,height}=assembly.keihanStreetContext?.grill??{};
 if(![x,y,z,width,depth,height].every(Number.isFinite)||width<2||depth<.62||height<.88||height>.97)return null;
 // The market excludes the public with one parcel collider. Only the
 // staff member may use its clear mat. Keep fixtures in reach, including
 // rotated boxes whose centres lie outside the stall.
 const behind=z+depth+.29;
 const fixtures=(assembly.colliders??[]).filter(({args,type})=>{
  const radius=args[2]+(type==='box'?args[3]:0)+.20;
  return Math.abs(x-args[0])<=radius&&Math.abs(behind-args[1])<=radius&&args.at(-1)!=='yataimura_terrace';
 });
 if(!visitorClearance({colliders:fixtures},()=>true)(x,behind,.20,y))return null;
 return {id:'keihan-yatai-grill',kind:'yatai',name:'Yatai · Beef skewers',
  // Keep the sight line on the public face of the terrace collider.
  focus:{x,y:y+1.4,z:z-.02,nx:0,nz:-1,halfWidth:width*.42,halfHeight:.52},
  position:[x,y,z-.70],vendorPosition:[x,y,behind],
  counterPosition:[x-.082,y+height,z+depth-.22],
  stockPosition:[x-.338,y+height+.04,z+depth-.074]};
}

// A staggered cut of meat with bevelled ends, a seam of fat and darker
// caramelised bands. Display pieces share the profile, with fewer slices.
function steak(index,packaged,variant){
 const corner=packaged?
  [[-1,-.6],[-.64,-1],[.08,-1.04],[.65,-1],[1,-.62],[1,.04],[1,.57],[.66,1],[.13,1.03],[-.32,1],[-.59,1],[-1,.62]]:
  [[-1,-.65],[-.26,-1],[.95,-.63],[1,.60],[.11,1],[-.95,.58]];
 const sides=corner.length;
 const rings=packaged?[-1,-.79,-.48,-.32,.06,.51,.76,1]:[-1,0,1];
 const colors=[],pos=[],uv=[],faces=[],phase=2.17*index+.85*variant;
 const tint=new THREE.Color(),meat=new THREE.Color(variant>0?0xb0322b:0x893323);
 const golden=new THREE.Color(variant>0?0xf4614c:0xd35a2b),brown=new THREE.Color(0x2b1614);
 const seam=new THREE.Color(variant>0?0xffccb0:0xffbd75);
 for(const [j,h]of rings.entries())for(const [i,[a,b]]of corner.entries()){
  const edge=Math.abs(h)===1,k=(edge?.75:1)+(packaged?.09*Math.sin(phase+i*1.6):0);
  const ripple=Math.cos(phase+i*2.34+j*(packaged?1.38:.61));
  const x=.025*a*k+.0023*ripple+.002*h;
  const z=.021*b*k+.002*Math.sin(i*.5+phase+h);
  const diagonal=packaged?.0033*Math.sin(index*2.6+a*2+b*.78):.002*a;
  const y=.094+index*.045+h*.022+diagonal-.001*b+.0014*ripple;
  pos.push(x,y,z);uv.push((a+1)/2,h*.5+.5);
  tint.copy(meat).lerp(golden,.16+(edge?.27:.15)*(.75+ripple));
  if(packaged&&(j===2||j===3||j===5)){
   const char=Math.sin(i*2.9+phase+(j===5?1.45:0));
   tint.lerp(brown,char<-.11?.13:.995);
  }else if((j===(packaged?4:1)||edge)&&ripple>.52)tint.lerp(seam,.07+.72*ripple);
  colors.push(tint.r,tint.g,tint.b);
  const n=j*sides+i,next=j*sides+(i+1)%sides;
  if(j)faces.push(n-sides,n,next,next,next-sides,n-sides);
 }
 const last=(rings.length-1)*sides;
 for(let i=1;i<sides-1;i++)faces.push(0,i,i+1,last,last+i+1,last+i);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setIndex(faces);g.computeVertexNormals();g.rotateY((packaged?.54:.18)*Math.cos(phase));return g;
}

export function beefSkewer(add,packaged,variant=0){
 add(new THREE.BoxGeometry(.006,.214,.004).translate(0,.107,0),'color','#dfb576',0);
 for(let j=0;j<3;j++)add(steak(j,packaged,variant),packaged?'glaze':'color',undefined,j+1);
 if(packaged){
  add(new THREE.CylinderGeometry(.021,.015,.045,8).translate(0,.0225,0),'color','#f6e7c9',0);
  add(new THREE.CylinderGeometry(.0208,.020,.006,8).translate(0,.039,0),'color','#bd4833',0);
 }
}

// Arranged as in the March 2026 walk, with a dark plate, a low tray of
// brighter skewers and a clear pickup area. One opaque vertex-colour batch.
export function yataiWorktop(batch){
 const box=(w,h,d,x,y,z,tint)=>batch.box(w,h,d,x,y,z,'color',tint);
 const metal='#938879',rim='#4a4041';
 // Shallow griddle, squaring off a clear strip beside the handle.
 box(.59,.055,.424,.468,.0275,.358,rim);
 box(.55,.01,.395,.46,.06,.358,'#332d30');
 for(const x of [.186,.75])box(.022,.033,.416,x,.07,.358,metal);
 for(const z of [.16,.555])box(.59,.032,.02,.468,.071,z,metal);
 for(let j=0;j<9;j++)box(.037,.008,.003,.242+j*.057,.033,.145,j%3?'#db6335':'#f2ab54');
 for(let j=0;j<4;j++)box(.024,.001,.37,.24+j*.142,.0651,.357,rim);
 // Serving plate and two seasoning bottles on the other side.
 box(.665,.054,.337,-.58,.027,.234,'#432b28');
 box(.678,.015,.348,-.58,.058,.234,'#a74b30');
 box(.655,.009,.33,-.58,.068,.234,'#302830');
 for(const x of [-.82,-.714]){
  batch.cylinder(.033,.041,.147,x,.0735,.504,'color',x<-.8?'#a03925':'#d29356',8);
  batch.cylinder(.025,.028,.034,x,.164,.504,'color','#342b2b',8);
  batch.cylinder(.006,.014,.031,x,.196,.504,'color','#ded1ae',6);
 }
 for(let row=0;row<3;row++){
  for(const [x,y,z,variant] of [[-.777,.0725,.301-row*.091,row+1],[-.481,.0725,.301-row*.091,row+4],[.41,.065,.26+row*.086,0]]){
   beefSkewer((g,key,tint,stage)=>{
    g.rotateX(.38).rotateZ(-Math.PI/2);
    if(stage)g.computeBoundingBox();
    g.translate(x,y+(stage?-g.boundingBox.min.y:.027),z);
    batch.put(g,key,tint);
   },false,variant);
  }
 }
}

// The working edge is the local origin. The cook can skim the bare strip
// of the griddle with the blade flat and the handle above its raised rim.
export function grillTurner(b){
 b.box(.085,.004,.085,0,.002,-.0425,'color','#b9bdba');
 b.box(.081,.003,.006,0,.005,-.004,'color','#ece1bc');
 const bar=(w,h,d,y,z,color)=>{
  const g=new THREE.BoxGeometry(w,h,d);
  g.rotateX(.56);g.translate(0,y,z);b.put(g,'color',color);
 };
 bar(.027,.007,.102,.031,-.118,'#838484');
 bar(.03,.027,.153,.092,-.213,'#501f14');
 for(const z of [-.168,-.261])bar(.031,.028,.009,.092-(z+.213)*.627,z,'#ddaa65');
}
