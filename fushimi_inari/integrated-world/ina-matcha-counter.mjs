import {LatheGeometry,Shape,ShapeGeometry,Vector2,Vector3} from 'three';
import {visitorClearance} from './visitor-navigation.mjs';

// The counter belongs to the registered kiosk. Its solid closes the shop to
// walkers. Only the staff position is allowed inside that one collider.
export function inaSite(assembly){
 const {x,y,z,width,depth,height}=assembly.keihanStreetContext?.inaKiosk??{};
 if(![x,y,z,width,depth,height].every(Number.isFinite)||width<1.27||depth<.59||depth>.72||height<.88||height>.97)return null;
 const front=x-depth/2,staff=x+depth/2+.29;
 const nearby=(assembly.colliders??[]).filter(({type,args})=>{
  const r=args[2]+(type==='box'?args[3]:0)+.30;
  return Math.abs(args[1]-z)<r&&args[0]>=front-2.3-r&&args[0]<=staff+r;
 });
 const publicSide=visitorClearance({colliders:nearby},()=>true);
 const kitchen=visitorClearance({colliders:nearby.filter(c=>c.args.at(-1)!=='ina_kiosk')},()=>true);
 if(!kitchen(staff,z,.20,y))return null;
 // Select an existing piece of pavement. Never extend public access into
 // the parcel or allow pickup from behind the shop.
 for(const offset of [1.69,1.96,2.22]){
  const u=front-offset,base=assembly.walkHeight?.(u,z);
  if(!Number.isFinite(base)||Math.abs(base-y)>.26)continue;
  if(assembly.isWalkable&&!assembly.isWalkable(u,z)&&!assembly.isPublicWalkSupport?.(u,z))continue;
  if(!publicSide(u,z,.30,base))continue;
  return {id:'ina-matcha',name:'Inari no Īna',kind:'ina',
   prompt:'Order matcha soft serve',reach:1.92,
   focus:{x:front-.035,y:y+1.35,z,nx:-1,nz:0,halfWidth:.55,halfHeight:.51},
   position:[u,base,z],vendorPosition:[staff,y,z],
   counterPosition:[staff-.52,y+height+.016,z+.075],
   stockPosition:[staff-.364,y+height+.04,z+.338]};
 }
 return null;
}

// A dark lacquer coaster with a fine brass edge leaves the pale cup visible
// on the cream counter and identifies the spot where the server sets it down.
export function inaTray(b,owner,site){
 const {x,y,z}=owner.worldToLocal(new Vector3(...site.counterPosition));
 b.cylinder(.142,.144,.011,x,y-.0105,z,'color','#462f2d',20);
 b.cylinder(.139,.141,.003,x,y-.0035,z,'color','#d99c52',20);
 b.cylinder(.131,.131,.002,x,y-.001,z,'color','#68352c',20);
 // A small recessed brass socket cradles the tapered paper sleeve.
 const lip=[[.043,0],[.038,.005],[.021,.013],[.017,.013],[.013,0]];
 b.put(new LatheGeometry(lip.map(p=>new Vector2(...p)),16).translate(x,y,z),'color','#c89655');

 // Tea sprig embossed on the front of the matching sleeve holder.
 const stock=owner.worldToLocal(new Vector3(...site.stockPosition));
 const leaf=new Shape();
 leaf.moveTo(0,0);leaf.quadraticCurveTo(-.015,.028,0,.053);
 leaf.quadraticCurveTo(.014,.022,0,0);
 for(const side of [-1,1]){
  const size=side===1?1:.79;
  const blade=new ShapeGeometry(leaf,5).scale(size,size,1).rotateZ(side*.84).rotateY(Math.PI);
  b.put(blade.translate(stock.x,stock.y+.082,stock.z-.103),'color',side===1?'#28553b':'#457340');
 }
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
