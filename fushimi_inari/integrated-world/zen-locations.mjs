export function zenJourneyLocations(assembly,shop,streetCommerce){
 const by=assembly.spatial.byId,station=assembly.keihanStation??assembly.inariStation;
 const point=id=>by[id]?.checkpoint??by[id]?.target;
 const result={station:[station?.spec.publicExit?.position,station?.spec.route?.platformDoor,point('keihan_drinks')].filter(Boolean),yotsu:point('yotsu'),summit:point('summit'),senbon:point('senbon'),canal:point('inari_bridge'),drink:(streetCommerce?.machines??[]).map(machine=>machine.spec.position)};
 if(assembly.spatial.twins?.[0])result.senbon={point:assembly.spatial.twins[0].at(.04).point,target:assembly.spatial.twins[0].at(.14).point};
 const bridge=assembly.keihanApproach?.bridge,canalPoint=point('inari_bridge');
 if(canalPoint&&bridge?.west&&bridge?.east){
  const dx=bridge.east[0]-bridge.west[0],dz=bridge.east[1]-bridge.west[1],length=Math.hypot(dx,dz);
  if(length>1){const x=(bridge.east[0]+bridge.west[0])/2,z=(bridge.east[1]+bridge.west[1])/2;
   result.canal=[-1,1].map(side=>({point:canalPoint,target:[x-side*dz/length*10,canalPoint[1],z+side*dx/length*10]}));}
 }
 result.tea=[point('chaya_n'),point('chaya_s'),point('yotsu')].filter(Boolean);
 if(shop?.stats.built){const {a,b}=shop.stats.front;result.tea.push([(a[0]+b[0])/2,shop.stats.floor,(a[2]+b[2])/2]);}
 // Explicit public approach checkpoints, not arbitrary building centres.
 result.postcard=[point('keihan_food'),point('inari_bridge'),...result.station].filter(Boolean);return result;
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
