import {distantYard} from './kyoto-railyard-distance.mjs';
import {signal} from './kyoto-railyard-edges.mjs';

// The Shinkansen deck is also the soffit over the southern end of the
// public walkway. Keep the strip from x=−1321 to −1301 entirely clear.
const zinc='#9ca39e',bone='#dedbcf',girder='#586365',iron='#3c484a';
export function highSpeedDeck(p){
 const {box,panel}=p;
 box(-1234,42.76,-1944.5,400,.72,45,'#8e8980');
 for(const side of [-1,1]){
  const z=side>0?-1922.4:-1966.6,yaw=side>0?0:Math.PI;
  box(-1234,46.35,z,400,7.7,.72,'#c1c1b8');
  for(const [y,h,tint]of [[43.12,1.32,bone],[44.3,.92,iron],[44.95,.22,zinc],
   [45.77,1.28,'#466063'],[47.28,1.51,'#dfdfd5'],[48.63,1.06,'#b5b8ae'],[49.64,.86,bone]]){
   panel(-1234,y,z+side*.41,400,h,'paper',tint,yaw);
  }
  for(const y of [43.72,45.02,46.49,48.04,49.17,50.19]){
   box(-1234,y,z+side*.426,400,.09,.2,girder);
  }
  for(let j=0;j<64;j++){
   const x=-1430.875+j*6.25;
   if(j%4||Math.abs(x+1311)>54)panel(x,46.29,z+side*.47,.135,7.56,'paper',zinc,yaw);
   else box(x,46.29,z+side*.44,.19,7.56,.12,bone);
   if(j%3){
    panel(x+1.51,45.95,z+side*.45,2.8,.67,'beacon',j%2?'#917958':'#738687',yaw);
   }
  }
 }
 for(let j=0;j<22;j++){
  const x=-1428+j*18.5;
  if(x> -1323.1&&x< -1298.9)continue;
  for(const z of [-1964,-1946,-1932]){
   box(x,36.05,z,1.21,12.7,1.22,'#908d83');
   box(x,41.94,z,4.12,.9,1.45,girder);
  }
 }
 box(-1234,50.23,-1944.5,400,.24,45,zinc);
 for(let i=0;i<7;i++)box(-1234,50.42,-1963.5+i*6.23,400,.21,1.72,i%3?'#afb6ae':'#7f9799');
}

// Find the two sides at the same cross section, including platform 0
// whose outline was split between two survey tiles. End tapers are kept.
function section(rings,x,ref){
 let l=Infinity,r=-Infinity;
 for(const ring of rings)for(let j=1;j<ring.length;j++){
  const [a,,b]=ring[j-1],[u,,v]=ring[j];
  if((x<a)===(x<u))continue;
  const z=b+(v-b)*(x-a)/(u-a);
  l=Math.min(l,z);r=Math.max(r,z);
 }
 if(r-l<2.9)return;
 // Leave the dynamic consist clear of the low-precision survey edge.
 l+=ref==='8;9'?.84:ref==='4;5'?.16:ref==='2;3'?.77:.36;
 r-=ref==='2;3'?.67:.38;
 return {x,z:(l+r)/2,w:(r-l)/2};
}

function deck(p,a,b){
 const y=31.394;
 function at({x,z,w},sign,inset=0,h=0){return [x,y+h,z+sign*(w-inset)];}
 for(const s of [-1,1]){
  // Baked occlusion below the canopy. The open margin gets the sky.
  p.quad(at(a,0),at(b,0),at(b,s),at(a,s),'#878680','grit',.36,.94);
  const strip=(inner,tint,h,pad=0)=>p.quad(at(a,s,pad,h),at(b,s,pad,h),at(b,s,inner,h),at(a,s,inner,h),tint);
  p.quad(at(a,s,0,-1.38),at(b,s,0,-1.38),at(b,s),at(a,s),'#777670','masonry',.4,.75);
  strip(.18,'#ddd9c5',.012);
  strip(.59,'#d6a340',.015,.26);
 }
}

function endWall(p,{x,z,w},terminal){
 const a=z-w,b=z+w;
 p.quad([x,30,a],[x,30,b],[x,31.394,b],[x,31.394,a],'#716e65','paper',.41,.87);
 if(!terminal)return;
 for(const y of [31.94,32.41])p.box(x+.18,y,z,.074,.072,2*w-.41,girder);
 const count=Math.ceil(w/1.18);
 for(let i=0;i<=count;i++)p.box(x+.18,31.92,a+.2+(2*w-.4)*i/count,.087,1.06,.085,iron);
}

function waiting(p,x,z,d,seed){
 const coat=['#5a7681','#b2a485','#7b413b','#d0c7af','#324350','#556264','#3c444b'][seed%7];
 const scale=.89+.018*(seed%8),y=31.394;
 const at=(u,h,w)=>[x+u*scale,y+h*scale,z+w*d*scale];
 const dark=seed%4?'#283344':'#635441';
 // Beyond the second row of columns the figure subtends under 2°.
 // The two sightlines are fixed by the concourse, including for oblique
 // views from the stairs. Keep a profile, a shadow and a bag at this scale.
 if(Math.abs(x+1311)>29){
  const q=(u,h)=>at((seed%2?.4:-.3)*u,h,u);
  const band=(l,r,b,t,tint,k=0)=>p.quad(q(l,b),q(r,b),q(r-k,t),q(l+k,t),tint);
  band(-.18,-.04,.01,.87,dark);band(.014,.16,.01,.87,dark);
  band(-.227,.201,.71,1.37,coat,.048);
  band(-.084,.16,1.359,1.683,'#be936f',.02);
  // Keep the sleeve and the phone just in front of the coat.
  const arm=(u,h)=>{const pos=q(u,h);pos[0]+=x< -1311?.09:-.09;return pos;};
  p.quad(arm(.03,1.336),arm(.16,1.29),arm(.32,1.023),arm(.205,.96),coat,'paper',.85,.59);
  band(-.123,.165,1.525,1.765,'#353032',.063);
  if(seed%3)band(-.352,-.14,.79,1.24,seed%2?'#46576c':'#927354',.034);
  return;
 }
 p.quad(at(-.24,.02,-.26),at(.24,.02,-.26),at(.24,.02,.23),at(-.24,.02,.23),'#393937');
 for(const s of [-1,1]){
  p.beam(at(.11*s,.01,s*.07),at(.09*s,.83,0),.103,dark,4);
  p.beam(at(.165*s,1.34,0),at(.216*s,.86,s>0?.07:.18),.084,coat,3);
 }
 p.beam(at(0,.72,0),at(0,1.39,0),.24,coat,4,true);
 p.beam(at(0,1.375,.04),at(0,1.63,.069),.134,'#b88669',5);
 p.beam(at(0,1.501,0),at(0,1.71,.037),.156,seed%4?'#29282a':'#4f3d34',5,true);
 if(seed%5===4){
  p.box(x+.36,y+.341,z-.32*d,.325,.653,.339,'#9a764e');
  p.box(x+.36,y+.81,z-.195*d,.041,.325,.042,'#999990');
  p.box(x+.36,y+.954,z-.195*d,.179,.052,.066,'#524742');
 }else if(seed%3===1){
  p.box(x+.248,y+.727*scale,z+.12*d,.13,.31,.44,'#806447');
 }else if(seed%3===0)p.box(x,y+1.088*scale,z-.22*d,.32,.43,.2,'#4b6675');
}

function passengers(p,a,b,i,ref){
 const x=(a.x+b.x)/2,w=(a.w+b.w)/2,z=(a.z+b.z)/2;
 if(w<2.8||Math.abs(x+1311)>90||Math.abs(x+1311)<16)return;
 const seed=i*5+Number(ref[0]);
 if(seed%4===1&&Math.abs(x+1311)>42)return;
 const side=ref==='4;5'||ref==='8;9'?-1:1;
 const edge=z+side*(w-1.46);
 const c=x+(seed%3)*1.29-1.67;
 waiting(p,c,edge,side,seed);
 if(seed%3!==0)waiting(p,c+.71,edge-side*.53,side,seed+1);
 if(seed%3===2)waiting(p,c-.51,edge-side*.71,side,seed+5);
 if(seed%2===0){
  // Queue marker beside the yellow tactile strip.
  const q=(dx,dz)=>[c+dx,31.418,edge+side*dz];
  p.quad(q(-.56,.63),q(.56,.63),q(.56,.83),q(-.56,.83),ref==='8;9'?'#407863':'#3c7392');
 }
}

function canopy(p,a,b,i){
 const midX=(a.x+b.x)/2,midZ=(a.z+b.z)/2;
 if(midX> -1324&&midX< -1298)return;
 const y=35.61,tint=i%3?'#eff1ee':'#dae1de';
 const span=q=>Math.max(1.04,q.w-.47);
 for(const s of [-1,1]){
  const rim=(q,d=0)=>[q.x,y+.46+d,q.z+s*span(q)];
  p.quad([a.x,y,a.z],[b.x,y,b.z],rim(b),rim(a),tint,'shutter',.57,1);
  p.quad(rim(a,-.23),rim(b,-.23),rim(b),rim(a),bone);
  const [x,h,z]=rim(a,.026);
  p.quad([x,y+.026,a.z],[x,h,z],[x+.068,h,z],[x+.068,y+.026,a.z],girder);
 }
 p.quad([a.x,y-.29,a.z],[b.x,y-.29,b.z],[b.x,y+.03,b.z],[a.x,y+.03,a.z],girder);
 if(midX< -1415||midX> -1207)return;
 const far=Math.abs(midX+1311)>51;
 if(far)p.panel(midX,33.44,midZ,.27,4.16,'paper',girder,Math.PI/2);
 else p.box(midX,33.44,midZ,.26,4.16,.27,i%2?girder:zinc);
 if(Math.abs(midX+1311)<60)p.box(midX,31.74,midZ,.43,.68,.44,'#908e81');
 for(const s of [-1,1]){
  const edge=midZ+s*(span(a)+span(b))*.49;
  if(far)p.quad([midX,34.7,midZ],[midX,y+.26,edge],[midX,y+.43,edge],[midX,34.88,midZ],girder);
  else p.beam([midX,34.8,midZ],[midX,y+.35,edge],.085,girder,3);
  const lampZ=(midZ+edge)*.5;
  p.quad([a.x+.24,35.34,lampZ-.09],[b.x-.24,35.34,lampZ-.09],
   [b.x-.24,35.34,lampZ+.09],[a.x+.24,35.34,lampZ+.09],'#dcd7c2','beacon');
 }
 if(Math.abs(midX+1311)>60)return;
 if(i%3===0){
  p.box(midX+1.87,33.86,midZ,.094,.66,2.25,iron);
  for(const s of [-1,1])p.panel(midX+1.87+s*.063,33.86,midZ,2.16,.601,'jr','#fff',s*Math.PI*.5);
  p.box(midX+1.87,34.89,midZ,.065,1.46,.11,girder);
 }else{
  p.box(midX+2.51,31.798,midZ,.72,.19,1.91,'#63767d');
  p.panel(midX+2.51,31.597,midZ,1.54,.42,'paper','#4c5657',Math.PI/2);
  p.panel(midX+2.51,32.129,midZ,1.91,.61,'paper',i%2?'#476275':'#88928b',Math.PI/2);
 }
}

export function jrPlatforms(p,rail){
 p.box(-1285,30.048,-2018,382,.19,92,'#695f53');
 for(const ref of ['0','2;3','4;5','6;7','8;9','10']){
  const rings=rail.filter(r=>r.tags.railway==='platform'&&r.tags.ref===ref).map(r=>r.points);
  if(!rings.length)continue;
  const xs=rings.flat().map(point=>point[0]);
  const x0=Math.max(-1471,Math.min(...xs)+.05),x1=Math.min(-1098,Math.max(...xs)-.05);
  const marks=[x0,x1];
  for(let x=-1467;x<x1;x+=12)if(x>x0+.5&&x<x1-.5)marks.push(x);
  marks.sort((a,b)=>a-b);
  let a;
  for(const [i,x] of marks.entries()){
   const b=section(rings,x,ref);
   if(a&&!b)endWall(p,a,false);
   if(!a&&b)endWall(p,b,ref==='8;9'||ref==='10');
   if(a&&b){deck(p,a,b);canopy(p,a,b,i);passengers(p,a,b,i,ref);}
   a=b;
  }
  if(a)endWall(p,a,false);
 }
}

// The trusses stand beyond the parapet. Low wire runs dip below the
// walkway while the high-speed line on the south side is on the next level.
export function wirework(p,rail,line){
 const trusses=[-1435,-1387,-1339,-1283,-1235,-1187];
 const stagger=i=>i%2?.205:-.205;
 const ties=['#938b7c','#888074','#7d776b','#736d64','#6a645f'];
 for(const x of trusses){
  p.box(x,40.13,-2016.5,.26,.25,96,iron);
  p.box(x,41.13,-2016.5,.26,.21,96,girder);
  for(let j=0;j<32;j++){
   const a=j%2?41.13:40.13,b=j%2?40.13:41.13,z=-2064.5+j*3;
   p.quad([x,a-.058,z],[x,b-.058,z+3],[x,b+.058,z+3],[x,a+.058,z],girder);
  }
  for(const z of [-2064,-2013.8,-1969.4]){
   if(Math.abs(x+1311)>65){
    p.panel(x,35.4,z,.36,11.51,'paper',girder,Math.PI/2);
    p.panel(x,32.13,z,.58,1.85,'paper','#848780',Math.PI/2);
    continue;
   }
   p.box(x,35.4,z,.36,11.51,.35,girder);
   p.box(x,32.13,z,.54,1.85,.58,'#848780');
   for(const s of [-1,1])p.beam([x+s*1.2,31,z],[x,36.3,z],.075,iron);
  }
 }
 for(const {tags,points} of rail){
  if(tags.railway!=='rail'||tags.gauge!=='1067'||tags.tunnel)continue;
  for(let i=1;i<points.length;i++){
   const [a,,b]=points[i-1],[u,,v]=points[i];
   const l=Math.max(-1435,Math.min(a,u)),r=Math.min(-1187,Math.max(a,u));
   if(l>=r||b< -2060||b> -1977)continue;
   const z=x=>b+(v-b)*(x-a)/(u-a);
   // A slight deliberate stagger across the pantograph's contact strip
   // avoids cutting one groove in the shoe.
   for(let k=1;k<trusses.length;k++){
    const from=trusses[k-1],to=trusses[k],start=Math.max(l,from),end=Math.min(r,to);
    if(end-start<.02)continue;
    const wire=x=>[x,35.51,z(x)+stagger(k)*(2*(x-from)/(to-from)-1)];
    p.beam(wire(start),wire(end),.019,'#647070',3);
   }
   const range=b> -2036&&b< -2016?42:34;
   const n=Math.max(-1311-range,l),end=Math.min(-1311+range,r);
   // Break the long strip into short repeats so the shared dry aggregate
   // reads at the size of ballast, between the rail bed and the sleepers.
   for(let x=n;x<end-.02;x+=7){
    const q=Math.min(end,x+7);
    p.quad([x,30.197,z(x)+1.54],[q,30.197,z(q)+1.54],[q,30.197,z(q)-1.54],[x,30.197,z(x)-1.54],
     '#6d6963','grit',.96,1);
   }
   for(let j=Math.ceil(n/.79);j*.79<end-.22;j++){
    const x=j*.79,w=z(x);
    const fade=Math.floor((Math.abs(x+1311)-22)/4);
    const tint=fade<=0&&j%3===0?'#888274':ties[Math.max(0,Math.min(fade,4))];
    p.quad([x,30.226,w+1.08],[x+.21,30.226,z(x+.21)+1.08],[x+.21,30.226,z(x+.21)-1.08],[x,30.226,w-1.08],tint);
   }
  }
 }
 if(!line)return;
 distantYard(p,line);
 for(let i=1;i<trusses.length-1;i++){
  const x=trusses[i],z=line(x)+stagger(i),hanger=z+stagger(i)*4;
  // Other contact wires drop from the same beam. They are nearly
  // edge-on here, so two tapered faces suffice for each support.
  const shift=(x+1311)*-.017;
  for(const t of [-2055.9,-2052.2,-2047.6,-2032.2,-2028,-2023.6,-2007,-2003.2,-1990.5,-1981.8]){
   const w=t+shift+stagger(i),u=w+.88;
   p.quad([x,40,u-.045],[x,40,u+.045],[x,35.84,u+.045],[x,35.84,u-.045],girder);
   p.quad([x,36.08,u],[x,35.96,u],[x,35.52,w],[x,35.61,w],girder);
   p.panel(x,39.25,u,.231,.56,'vent','#967654',Math.PI/2);
  }
  p.beam([x,40.09,hanger],[x,36.04,hanger],.042,girder);
  p.beam([x,36.04,hanger],[x,35.52,z],.039,girder);
  for(let k=0;k<4;k++)p.box(x,39.45-.125*k,hanger,.28,.065,.26,'#947a55');
 }
 for(const [x,z,aspect] of [[-1360,-2017.24,2],[-1340,-2034.68,0],[-1278,-2018.44,1],
   [-1259,-2035.2,0],[-1279,-1980.4,0],[-1361,-1999.6,2]])signal(p,x,z,aspect);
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
