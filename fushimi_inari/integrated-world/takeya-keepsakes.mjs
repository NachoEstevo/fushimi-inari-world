import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {appendMochi} from './heritage-goods.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';
import {atlasRegion,sweetPacket,scoopHeight,wovenScoop,servingPlate,coffeeService,halfGofukumochi} from './takeya-counter-goods.mjs';

const NAME='Takeya photographed keepsake counter';
const SOURCE='https://fushimiinari-guide.com/takeya/';
const PRODUCT_SOURCE='https://fushimiinari-guide.com/wp-content/uploads/P3600474_20190219.jpg';

function woodGrain(){
 const w=128,h=256,data=new Uint8Array(w*h*4);
 // Factor both sinusoidal grain patterns by row/column, outside the pixel loop.
 const columns=Array.from({length:w},(_,x)=>[Math.sin(x*.9)*3,Math.cos(x*.9)*3,Math.sin(x*2.1)*2,Math.cos(x*2.1)*2]);
 for(let y=0;y<h;y++){
  const ripple=Math.sin(y*.035)*1.7,c0=Math.cos(ripple),s0=Math.sin(ripple),c1=Math.cos(y*.08),s1=Math.sin(y*.08);
  for(let x=0;x<w;x++){
   const [a,b,c,d]=columns[x],grain=a*c0+b*s0+c*c1+d*s1-(x%32===0?22:0),i=(y*w+x)*4;
   data[i]=244+grain;data[i+1]=233+grain;data[i+2]=211+grain;data[i+3]=255;
  }
 }
 const map=new THREE.DataTexture(data,w,h);map.name='Takeya shared fine timber grain';map.colorSpace=THREE.SRGBColorSpace;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;
}
// Firsthand photographs show woven sweet baskets and packaged torii magnets.
// Product arrangement and display dimensions are inferred inside the existing
// mapped shop recess. The public path, its grade and its colliders stay owned
// by the original frontage builder; no public shop interior is invented.
export function buildTakeyaKeepsakes(root,frontage,materials,interactables){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 const front=frontage?.frontage,floor=frontage?.floor;
 if(!front||!Number.isFinite(floor)||front.openingWidth<2.8)return {built:false,reason:'Registered Takeya frontage required'};
 const {a,b,length,inward:[nx,nz],openingCenter,openingWidth}=front;
 const ux=(b[0]-a[0])/length,uz=(b[2]-a[2])/length,yaw=-Math.atan2(uz,ux),handed=ux*nz-uz*nx;
 const left=openingCenter-openingWidth/2,center=left+.79;
 const group=new THREE.Group();group.name=NAME;group.position.set(a[0]+ux*center+nx*.61,floor,a[2]+uz*center+nz*.61);
 const at=(s,d,y)=>[a[0]+ux*s+nx*d-group.position.x,y,a[2]+uz*s+nz*d-group.position.z];
 const parts=staticParts(group);
 const sharedCedar=materials.architecturalSurfaceLibrary?.getMaps('timber')?.map;
 const grain=sharedCedar??woodGrain();
 const atlas=textureStreaming.load(new URL('../assets/textures/takeya-counter-v1.webp',import.meta.url).href);
 atlas.name='Takeya woven bamboo, printed wrappers, powdered sweets and glazed plate';atlas.colorSpace=THREE.SRGBColorSpace;
 const wood=new THREE.MeshStandardMaterial({name:'Takeya oiled counter boards',color:sharedCedar?'#ffe1bb':'#d8b98a',map:grain,roughness:.66});
 const basket=new THREE.MeshStandardMaterial({name:'Takeya split bamboo weave',map:atlas,roughness:.9,side:THREE.DoubleSide});
 const packets=new THREE.MeshStandardMaterial({name:'Takeya printed packets',map:atlas,roughness:.64,side:THREE.DoubleSide});
 const powder=new THREE.MeshStandardMaterial({name:'Takeya powdered and cut mochi',map:atlas,roughness:.98});
 const ceramic=new THREE.MeshStandardMaterial({name:'Takeya wheel-thrown saucers',map:atlas,roughness:.33});
 const paper=new THREE.MeshStandardMaterial({name:'Takeya backing cards',color:'#e4dfd0',roughness:.97});
 const red=materials.vermilionMat??new THREE.MeshStandardMaterial({color:'#b84629',roughness:.7});
 const black=materials.blackNemakiMat??new THREE.MeshStandardMaterial({color:'#292e28',roughness:.65});
 const box=(w,h,d,s,y,inset,material)=>{
  const g=new THREE.BoxGeometry(w,h,d);
  if(material===wood){
   // The cedar image runs along V. Lay the grain lengthwise before the
   // counter turns to face the path, including the narrow upright battens.
   const {position:p,normal:n,uv}=g.attributes,vertical=h>w;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),py=p.getY(i);
    const top=Math.abs(n.getY(i))>.5,end=Math.abs(n.getX(i))>.5;
    const across=top?z:end?z:vertical?x:py;
    const along=top?x:end||vertical?py:x;
    uv.setXY(i,across/.68+inset,along/.68+s);
   }
  }
  parts.put(g.rotateY(yaw).translate(...at(s,inset,y)),material,material!==wood);
 };
 const faceYaw=Math.atan2(-nx,-nz),right=handed>0?-1:1,top=.79;
 const put=(g,s,d,y,m,turn=0)=>parts.put(g.rotateY(faceYaw+turn).translate(...at(s,d,y)),m,false);
 // The old magnet display extended past the timber top by half a metre.
 // Join the remaining recess to the original counter at its far end.
 const width=openingWidth-.96,counter=left+.08+width/2;
 const bodyHeight=top-.055;
 box(width-.03,bodyHeight,.53,counter,bodyHeight/2,.64,wood);box(width,.055,.64,counter,top-.0275,.63,wood);
 for(let i=0;i<5;i++)box(.025,.65,.018,left+.15+i*.31,.365,.367,wood);
 // Display stock on the existing back shelves. The print and pinched seals
 // are part of each packet, including where it tilts against the shelf back.
 for(const h of [.94,1.64]){
  box(openingWidth-.22,.18,.016,openingCenter,h+.12,1.049,wood);
  for(let i=0;i<8;i++){
  const w=i%3===0?.118:.135,height=i%3===0?.15:.165,s=left+.25+i*(openingWidth-.5)/7;
  const packet=sweetPacket(w,height,[0,1,3,2][i%4]).rotateX(-.14);
  put(packet,s,1.029,h+.0325+height*.5*Math.cos(.14),packets);
  }
 }
 for(let tray=0;tray<3;tray++){
  const s=left+.29+tray*.47,d=.48;
  put(wovenScoop(),s,d,top,basket);
  for(const side of [-1,1]){
   const edge=[];
   for(let j=0;j<=5;j++){
    const z=.128-.256*j/5,x=side*.18*(1-.12*(j/5)**2);
    edge.push(new THREE.Vector3(x,scoopHeight(.18,z),z));
   }
   const cane=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),8,.006,5,false);
   put(atlasRegion(cane,4,.89,1),s,d,top,basket);
  }
  for(let i=0;i<5;i++){
   const x=(i%3-1)*.088+(i>2?.026:0),z=.044-Math.floor(i/3)*.073+(i%2)*.009;
   const tilt=Math.atan((.128-z)*1.74),turn=Math.sin(i*7+tray*3)*.14;
   const packet=sweetPacket(.091,.103,tray).rotateX(-Math.PI/2+tilt);
   put(packet,s+right*x,d-z,top+scoopHeight(x,z)+.003+(i>2?.004:0),packets,turn);
  }
 }
 // Serving reference P3600474: two pieces expose a low layer of bean paste
 // under a dusting of kinako. The matcha sample alongside is shown whole.
 const trayCenter=left+.38;
 box(.445,.009,.235,trayCenter,top+.0045,.79,black);
 for(const side of [-1,1]){
  box(.445,.009,.005,trayCenter,top+.011,.79+side*.115,red);
  box(.005,.009,.232,trayCenter+side*.22,top+.011,.79,red);
 }
 const service=coffeeService();
 for(const g of service.porcelain)put(g,left+.255,.79,top+.009,ceramic,-.36);
 put(service.coffee,left+.255,.79,top+.009,ceramic);
 for(let plate=0;plate<2;plate++){
  const s=left+.48+plate*.52,d=.79,seat=top+(plate===0?.009:0);
  put(servingPlate(),s,d,seat,ceramic);
  const liner=atlasRegion(new THREE.PlaneGeometry(.115,.11),7,.50,1).rotateX(-Math.PI/2);
  put(liner,s,d,seat+.011,powder,.13);
  if(plate===1){
   appendMochi(parts,{position:at(s,d,seat+.012),yaw:faceYaw,width:.077,height:.033,depth:.073,
    material:powder,uvRect:[.378,.013,.497,.488]});
   continue;
  }
  for(const side of [-1,1]){
   const {body,section}=halfGofukumochi();
   const turn=side===1?2.28:-.68;
   for(const g of [body,section])put(g,s+right*side*.015,d-side*.005,seat+.012,powder,turn);
  }
 }
 // Six small red magnets on pale backing cards, within a black display tray.
 const display=openingCenter+.28;
 const trayTop=top+.025,cardTop=trayTop+.006;
 box(.70,.025,.39,display,top+.0125,.71,black);
 for(let row=0;row<2;row++)for(let col=0;col<3;col++){
  const s=display+(col-1)*.205,d=.62+row*.17;
  box(.175,.006,.145,s,trayTop+.003,d,paper);
  for(const side of [-1,1])box(.014,.009,.079,s+side*.038,cardTop+.0045,d,red);
  box(.125,.012,.018,s,cardTop+.006,d-.035,red);
  box(.101,.010,.011,s,cardTop+.005,d+.010,red);
 }

 const stats=parts.flush();
 group.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 const shop=root.getObjectByName('Takeya mapped timber and open frontage R89');
 const reused=new Set();shop?.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material))return;
  const m=o.material;if([0x554331,0x36352c].includes(m.color?.getHex())&&!m.map){m.map=grain;m.needsUpdate=true;reused.add(m);}
 });
 const record={built:true,batches:stats.batches,triangles:stats.triangles,mochi:2,cutHalves:2,coffeeServices:1,basketPackets:15,servingPlates:2,shelfParcels:16,toriiMagnets:6,baskets:3,
  sourceFeature:'way/301527736',source:SOURCE,productSource:PRODUCT_SOURCE,extraLights:0,extraColliders:0,textures:2,retexturedMaterials:reused.size,
  limits:'Bamboo scoops and packet colours follow the photographed shop display. The kinako cut, cup and tray follow two serving photographs. Counter arrangement, matcha serving and dimensions are inferred.'};
 group.userData={...record,interactable:{language:'en',title:'Takeya · keepsakes',proximity:true,reach:2.5,cooldownMs:1200,
  prompt:'Browse the keepsakes',directAction:()=>'Kinako coats the rice cake. Inside, a thin layer of sweet red bean.'}};
 root.add(group);interactables.push(group);return group.userData;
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
