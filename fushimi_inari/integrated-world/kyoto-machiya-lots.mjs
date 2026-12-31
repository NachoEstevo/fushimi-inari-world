// Street edges follow the bends of the measured lanes. Signed offsets
// leave the full width of public passages, the temple wall, and garden
// access clear. Each character is a bay group, a dot a private dwelling
// and a dash an opening. Stock and individual shop fronts are illustrative.
export const hillRows=[
 // Yasaka-dōri west of the tower
 [423,-3512,451,-3508,4.61,'.6.5'],[423,-3512,451,-3508,-4.43,'1..9'],
 [458,-3508,506,-3502,4.2,'8.5d.2.'],[459,-3507,505,-3502,-4.35,'.1..0.'],
 [515,-3502,551,-3498,4.04,'b..59'],[516,-3501,551,-3498,-4.32,'..2.0'],
 [560,-3498,577,-3496,3.86,'4d'],[560,-3498,574,-3496,-4.12,'b.'],
 // Below the pagoda, around the dogleg and up to the stone steps
 [580,-3483.5,607.4,-3478.95,-3.2,'40b9'],
 [620.5,-3476.6,647,-3471.8,-3.62,'c.25'],[626,-3475.61,646,-3472,3.13,'.d2'],
 [651.65,-3469.58,683.86,-3448.7,-3.54,'.a09'],
 [656,-3465.7,684,-3448.1,4.3,'3..6'],
 [690.38,-3446.01,737.68,-3437.46,3.46,'84.d1c5'],
 [689.49,-3446.24,733.78,-3438.64,-4.01,'..2.9.'],
 // Ninenzaka and the small footpaths on both sides
 [743.57,-3440,746.41,-3453.32,2.91,'d2'],[743.57,-3440,746.41,-3453.32,-2.96,'4c'],
 [746.42,-3453.85,745.77,-3477.7,2.94,'8a15'],[746.39,-3453.75,745.8,-3477,-3.19,'ec2'],
 [745.57,-3482.3,744.56,-3500,2.88,'53.'],[745.57,-3482.3,744.56,-3500,-3.22,'672'],
 [744.14,-3504.65,743.12,-3516,2.93,'0d'],[744.05,-3504.65,743,-3515,-3.22,'42'],
 [742.21,-3520.42,734.94,-3550.54,3.06,'c52b8'],[742.21,-3520.42,734.94,-3550.54,-3.05,'.16.'],
 [730,-3553,679,-3548,2.58,'.a..d.0.'],[729,-3553,680,-3548,-2.71,'.9..c..'],
 // Sannenzaka. Keep the private green court on the west side and
 // Seiryūen on the east. Use shorter lots beside the stone treads.
 [743.64,-3238.87,749.452,-3252.099,2.81,'04b'],
 [749.452,-3252.099,754.844,-3265.457,2.81,'65.'],
 [743.64,-3238.87,749.452,-3252.099,-2.95,'1d.'],
 [749.452,-3252.099,754.844,-3265.457,-2.95,'52b'],
 [754.844,-3265.457,760.29,-3281.7,3.11,'a1.'],[754.844,-3265.457,759.01,-3277.95,-3.3,'24'],
 [761.92,-3288.96,762.41,-3315.73,3.17,'39.50'],[762,-3289,762.46,-3315,-3.21,'5.4c'],
 [762.66,-3321.82,765.43,-3374.7,3.42,'d2a9.6b.'],
 [764.92,-3366.65,765.46,-3377.02,-3.17,'82'],
 [765.55,-3381.68,763.86,-3407.88,3.02,'7.93'],[765.43,-3382,764.1,-3407.7,-3.1,'c158'],
 [763.02,-3413,753.2,-3427.65,-3.22,'46.'],[753.2,-3427.65,745,-3432.92,-3.27,'c'],
 // Kiyomizu-zaka, the long view towards Niōmon
 [744,-3231.16,787.3,-3212.1,4.16,'0c57.84'],[741.9,-3232,787.4,-3212,-4.24,'0b1d6.'],
 [787.3,-3212.1,832.06,-3183.91,4.31,'b9e7.51'],[787.3,-3212,831,-3185,-4.07,'24d5.7a'],
 [838.35,-3178.19,856.07,-3164.31,4.19,'4d0'],[839,-3178.19,857,-3164,-4.02,'39b6'],
 [856.71,-3163.94,878.05,-3157.41,4.1,'d75'],[857,-3164,878,-3157,-4.1,'4e6'],
 [879,-3157.3,923.6,-3158.24,4.35,'12b7.56'],[881,-3157.3,917,-3158.13,-4.18,'2b7.d']
];

// Group adjacent addresses in a short run for culling. A ridge has a
// constant height within a lot, even on the 46 steps down Sannenzaka.
export function machiyaPlan(rows,level){
 const lots=[],sections=new Map();
 for(const [a,b,u,v,offset,signs,details]of rows){
  const length=Math.hypot(u-a,v-b),width=length/signs.length,sign=Math.sign(offset);
  const tx=(u-a)/length*sign,tz=(v-b)/length*sign;
  for(let i=0;i<signs.length;i++){
   if(signs[i]==='-')continue;
   const t=(i+.5)/signs.length;
   const mx=a+(u-a)*t,mz=b+(v-b)*t;
   const x=mx+tz*Math.abs(offset),z=mz-tx*Math.abs(offset);
   const seed=(Math.imul((x*17)|0,1973)^Math.imul((z*89)|0,7919))>>>0;
   const shop=signs[i]!=='.',type=shop?parseInt(signs[i],16):seed%16;
   const w=width+.01,depth=7.7+seed%47*.06;
   const y=level(mx,mz);
   const high=seed%8!==0||!shop;
   const eaves=(high?5.18:3.44)+(seed>>>10)%9*.102;
   const lot={x,y,z,tx,tz,w,seed,shop,type,depth,eaves,high,...details};
   const key=Math.floor(x/68)*4096+Math.floor(z/68);
   if(!sections.has(key))sections.set(key,{x:Math.floor(x/68)*68+34,z:Math.floor(z/68)*68+34,w:35,d:35,r:171,lod:74,lots:[]});
   sections.get(key).lots.push(lot);
   lots.push(lot);
  }
 }
 // Replace only overlapping survey shells. Unrelated buildings on deep
 // parcels retain their measured footprints, heights and roof triangles.
 const bins=new Map();
 for(const lot of lots){
  if(lot.frontOnly)continue;
  const a=Math.floor(lot.x/24),b=Math.floor(lot.z/24);
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   const key=i*4096+j;
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(lot);
  }
 }
 function replaces(x,z,p){
  const rows=bins.get(Math.floor(x/24)*4096+Math.floor(z/24));
  if(!rows)return false;
  for(const lot of rows){
   const {tx,tz,w}=lot;
   const a=x-lot.x,b=z-lot.z,h=a*tz-b*tx;
   if(h<7.8&&h> -1.1&&Math.abs(a*tx+b*tz)<w*.53)return true;
   if(!p||Math.abs(a)+Math.abs(b)>26)continue;
   for(const [u,v]of p){
    const c=u-lot.x,d=v-lot.z,s=c*tz-d*tx;
    if(s<1.83&&s> -2.97&&Math.abs(c*tx+d*tz)<w*.51)return true;
   }
  }
  return false;
 }
 return {sections:Array.from(sections.values()),lots,replaces};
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
