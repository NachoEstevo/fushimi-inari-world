import {belt,fascia,endWidth,doorSeam} from './jr-parked-vehicles-shell.mjs';

const signs=[-1,1],black='#181c21',silver='#d6d9da',rubber='#2e3035';

function numberPlate(p,car,e){
 const small=car.kind==='kei',x=e===1&&small?-.134:0,z=e*(car.l-.005);
 const y=e===1?.366:car.kind==='sedan'?.55:.65;
 function decal(at,w,h,v,depth,tile){
  const point=(sx,sy)=>[e*(x+at+sx*w/2),y+v+sy*h/2,z+e*depth];
  p.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),small?'#ffda49':'#ffffff',tile);
 }
 const frame=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
 const edge=d=>frame.map(([u,v])=>[e*(x+u*.17),y+v*.087,z-e*d]);
 p.grid([edge(0),edge(.062)],'#42464b');
 decal(0,.34,.174,0,0,small?'small':'plate');
 const n=1000+(car.seed*1714+(small?1691:car.kind==='van'?3697:6834))%9000;
 const text=String(n);
 for(let i=0;i<4;i++)decal([-.079,-.042,.047,.084][i],.036,.069,-.024,.00165,text[i]);
}

function lamps(p,car,e,s,toe,low,high,key){
 const rear=e===-1;
 function row(t){
  const heights=low.map((h,i)=>h+t*(high[i]-h));
  const u=rear?[.71,.83,.932,1]:car.kind==='kei'?[.462,.752,.924,1]:[.536,.756,.934,1];
  const edge=[...fascia(car,e,s*toe,heights[0],.011),1,1,0,t];
  const corners=u.map((v,i)=>[...fascia(car,e,s,heights[i+1],.011,i),1,1,v,t]);
  return [edge,...corners];
 }
 p.grid(key==='head'?[row(0),row(.58),row(.825),row(1)]:[row(0),row(.5),row(1)],'#fff',key);
}
function front(p,car){
 const {kind,w,l}=car,k=kind==='kei',v=kind==='van';
 function vent(a,b,y,h,tile,depth=.016,tint='#fff'){
  const z=l-depth;
  const row=(x,y)=>[[-x,y,z],[x,y,z]];
  if(tile==='mesh'&&h>.16){
   const r=.031;
   const rim=[[-a+r,y,z,1,1,.05,0],[a-r,y,z,1,1,.95,0],[a,y+r,z,1,1,1,.13],
    [b,y+h-r,z,1,1,1,.87],[b-r,y+h,z,1,1,.95,1],[-b+r,y+h,z,1,1,.05,1],
    [-b,y+h-r,z,1,1,0,.87],[-a,y+r,z,1,1,0,.13]];
   p.polygon(rim,tint,tile);
   const edge=[...rim,rim[0]];
   p.grid([edge,edge.map(([x,v])=>[x,v,z-.083])],rubber);
  }else p.grid([row(a,y),row(b,y+h)],tint,tile);
 }
 if(k){
  vent(.397,.397,.661,.215,'mesh',.017);vent(.383,.385,.67,.19,'perforated',.015,car.color);
  vent(.389,.391,.514,.069,'mesh',.011);vent(.552,.548,.239,.214,'mesh',.016);
 }else if(v){
  vent(.57,.36,.223,.628,'mesh',.012);vent(.546,.352,.247,.577,'bars',.01);
  vent(.649,.643,.819,.049,'chrome',.014);
 }else{
  vent(.486,.566,.239,.206,'mesh',.012);vent(.566,.369,.42,.123,'mesh',.011);
  vent(.342,.341,.54,.079,'mesh',.021);vent(.338,.341,.54,.023,'chrome',.019);
 }
 for(const s of signs){
  if(k)lamps(p,car,1,s,.4,[.657,.65,.656,.663,.672],[.862,.87,.87,.873,.868],'round');
  else if(v)lamps(p,car,1,s,.414,[.694,.683,.704,.737,.762],[.815,.818,.827,.851,.86],'projector');
  else lamps(p,car,1,s,.344,[.552,.498,.51,.539,.575],[.617,.623,.631,.646,.638],'head');
  if(!k){
   const x=v?.589:.575,r=endWidth(car)+.044;
   const row=(y,u=.01)=>[x,endWidth(car),r].map(d=>fascia(car,1,s*d,y,u));
   p.grid([row(.255),row(.347),row(.431)],'#fff','mesh');
   p.grid([row(.297,.014),row(.323,.014)],silver,'chrome');
  }
 }
 const lip=(y,x)=>signs.map(s=>fascia(car,1,s*x,y,.003));
 p.grid([lip(.164,w-.287),lip(.211,w-.238)],rubber,'chrome');
}

function rear(p,car){
 const {kind,w,l,height:H}=car,k=kind==='kei',sedan=kind==='sedan';
 const bar=sedan?.74:.866;
 function strip(a,b,y,h,tint,tile,z=.014){
  p.quad([b,y,z-l],[a,y,z-l],[a,y+h,z-l],[b,y+h,z-l],tint,tile);
 }
 const panel=(x,y)=>fascia(car,-1,x,y,.006);
 if(sedan){
  const row=(outer,inner)=>[panel(-w+.124,outer),panel(-w+.22,inner),panel(w-.22,inner),panel(w-.124,outer)];
  p.grid([row(.182,.169),row(.291,.322)],rubber,'mesh');
 }
 const bridge=sedan?.324:k?.358:.208;
 strip(-bridge,bridge,bar-.043,.046,sedan?silver:black,'chrome',.027);
 strip(-.131,.131,bar-.066,.021,black,'chrome',.023);
 for(const s of signs){
  const edge=endWidth(car);
  if(sedan)lamps(p,car,-1,s,.325,[.719,.681,.688,.697,.716],[.791,.813,.809,.793,.768],'tail');
  else lamps(p,car,-1,s,k?.359:.209,[.831,.835,.841,.869,.894],[.913,.933,.938,.924,.932],'tail');
  const a=s*(edge-.114),d=s*(edge+.023);
  const reflector=sedan?.331:.271;
  p.quad(panel(a,reflector),panel(d,reflector+.011),panel(d,reflector+.044),panel(a,reflector+.037),'#fff','marker');
  if(!sedan){
   const [b,y,t,h]=car.rear,r=k?.747:.454;
   const v=(x,f)=>[s*(w-.044-.053*f-x),y+f*(h-y),b+f*(t-b)-.051];
   const base=[fascia(car,-1,s,.933,.011,0),fascia(car,-1,s,.938,.011,1)];
   const bend=[[s*(w-.194),.953,.026-l],[s*(w-.073),.96,.045-l]];
   p.grid([base,bend,[v(.134,.015),v(-.003,.015)],[v(.106,r),v(.003,r)]],'#fff','tail');
  }
  const path=[[.46,.389],[edge-.064,.46],[edge-.065,car.caps[-1][2][0][1]],[edge-.075,bar-.025]];
  const seam=u=>path.map(([x,y])=>panel(s*(x+u),y));
  p.grid([seam(0),seam(.004)],'#393f42');
 }
 const waist=.389;
 p.quad(panel(-.461,waist),panel(.461,waist),panel(.461,waist+.004),panel(-.461,waist+.004),'#373d46');
 if(!sedan){
  const z=car.rear[4]-.089;
  p.box(0,H-.061,z,2*w-.285,.061,.253,car.roofColor);
  strip(-.202,.202,H-.082,.033,'#fff','marker',l+z-.131);
 }
}

function flank(p,car,s){
 const {kind,w,front,rear,pillar:b}=car,sedan=kind==='sedan',x=s*(w-.009);
 function handle(z){
  const y=belt(car,z)-.126;
  p.quad([x,y-.022,z-.093],[x,y-.022,z+.093],[x,y+.022,z+.093],[x,y+.022,z-.093],'#fff','handle');
 }
 handle(b+.174);handle(sedan?b-.558:b-.17);
 if(!sedan){
  const a=rear[0]+.072,u=b-.858,y=belt(car,a)-.14;
  p.quad([x,y,a],[x,y,u],[x,y+.026,u],[x,y+.026,a],rubber,'chrome');
 }
 for(const z of [b,front[0]-.22,sedan?-.945:b-.862]){
  const seam=doorSeam(car,s,z);
  p.grid([seam,seam.map(([x,y,z])=>[x,y,z+.005])],'#393e45');
 }
 // The folded mirror sits on the A pillar inside the reserved width.
 const y=front[1]+.123,z=front[0]-(sedan?.311:.225);
 p.box(s*(w-.09),y-.03,z+.026,.104,.062,.118,black);
 const row=(u,size,y)=>[[s*(w-.082),y,z-size],[s*(w-u),y,z-size+.035],
  [s*(w-u),y,z+size-.021],[s*(w-.067),y,z+size]];
 const a=row(.017,.103,y-.063),brow=row(.001,.115,y-.021),c=row(.01,.102,y+.032),d=row(.039,.088,y+.06);
 p.grid([a,brow],kind==='kei'?rubber:black);p.grid([c,d],car.color);
 for(let i=0;i<3;i++){
  p.quad(brow[i],brow[i+1],c[i+1],c[i],i===1?silver:car.color,i===1?'chrome':'blank');
 }
 p.polygon([...a].reverse(),black);p.polygon(d,car.color);
}

function seat(p,car,x,z,front){
 const {height:h,kind}=car;
 const top=Math.min(1.259,h-.429),color=kind==='kei'&&car.seed%2?'#6f675d':'#333941';
 const row=(w,y,z)=>[[x-w,y,z-.053],[x-w,y,z+.063],[x+w,y,z+.063],[x+w,y,z-.053],[x-w,y,z-.053]];
 const shoulders=row(.151,top,z-.054);
 p.grid([row(.212,.674,z+.032),row(.21,top-.085,z-.038),shoulders],color);
 p.polygon(shoulders.slice(0,4),color);
 const end=top+(front?.253:.218),upper=row(.101,end,z-.073);
 p.grid([row(.121,top,z-.056),row(.119,end-.036,z-.071),upper],color);
 p.polygon(upper.slice(0,4),color);
}
function cabin(p,car){
 const {w,kind,rear,front,pillar:b}=car,x=w-.123;
 const rowA=b+.173,rowB=rowA-(kind==='kei'?.782:.903);
 for(const s of signs){
  const offset=s*(w-.422);
  seat(p,car,offset,rowA,true);seat(p,car,offset,rowB,false);
  p.quad([s*x,.52,rear[0]],[s*x,.52,front[0]],[s*x,front[1]-.055,front[0]],[s*x,rear[1]-.055,rear[0]],black);
 }
 p.quad([-x,.62,rear[0]],[x,.62,rear[0]],[x,.62,front[0]],[-x,.62,front[0]],black);
 const dash=front[1]-.022,base=front[0]-.312;
 p.quad([-x,dash,base],[x,dash,base],[x,dash,front[0]],[-x,dash,front[0]],'#313640');
 p.quad([-x,.684,base],[x,.684,base],[x,dash,base],[-x,dash,base],black);
 const deck=rear[1]-.058;
 p.quad([-x,deck,rear[0]],[x,deck,rear[0]],[x,deck,rowB],[-x,deck,rowB],black);
 const y=front[3],z=front[2]-.067;
 p.box(0,y-.12,z,.243,.076,.033,black);
 p.quad([-.012,y-.082,z],[.012,y-.082,z],[.012,y+.052,z],[-.012,y+.052,z],black);
 // Right-hand-drive steering wheel, behind the dark cowl.
 const cx=.422-w,cy=front[1]-.012,cz=front[0]-.386;
 const circle=r=>Array.from({length:13},(_,i)=>{
  const a=i*Math.PI/6;return [cx+r*Math.cos(a),cy+r*Math.sin(a),cz+.32*r*Math.sin(a)];
 });
 p.grid([circle(.188),circle(.153)],black);
 p.quad([cx-.162,cy-.029,cz],[cx+.162,cy-.029,cz],[cx+.162,cy+.016,cz],[cx-.162,cy+.016,cz],rubber);
}

export function dressVehicle(p,car){
 front(p,car);rear(p,car);cabin(p,car);
 for(const s of signs){numberPlate(p,car,s);flank(p,car,s);}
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
