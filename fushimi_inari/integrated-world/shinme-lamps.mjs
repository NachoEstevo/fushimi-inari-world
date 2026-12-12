import {tamayamaLandingRail} from './tamayama-landing-rail.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';

import {graniteLantern,timberLantern} from './standing-lanterns.mjs';
import {upperCourtFittings} from './upper-court-fittings.mjs';
const red=0xe85629,carmine=0x9d311d,wood=0x382e24,green=0x244742,rock=0x8b8a76;

function westRail({box,face},side,colliders){
  const bound=side.filter(q=>q[2]> -16.45);
  const start=bound[0],end=bound.at(-1);
  // Follow the edge of the graded infill. Posts extend into the coping,
  // so even the two changes of slope have a continuous rail.
  const rail=(a,b)=>{
    const [x,y,z]=a,[xx,yy,zz]=b;
    const length=Math.hypot(xx-x,zz-z),dx=(xx-x)/length,dz=(zz-z)/length;
    const xy=(u,h,v)=>[x+dx*u+dz*v,y+(yy-y)*u/length+h,z+dz*u-dx*v];
    const n=Math.max(1,Math.ceil(length/1.52));
    for(let i=0;i<=n;i++){
      const [u,v,w]=xy(i/n*length,.424,.128);
      box(u,v,w,.124,1.04,.124,red);
      box(u,v-.403,w,.147,.064,.147,wood);
      box(u,v+.536,w,.163,.056,.163,green);
    }
    const beam=(lo,hi,width,tint)=>{
      const ring=[[lo,.128-width],[hi,.128-width],[hi,.128+width],[lo,.128+width]];
      ring.forEach(([h,v],i)=>{
        const [H,V]=ring[(i+1)%4];
        face([xy(0,h,v),xy(length,h,v),xy(length,H,V),xy(0,H,V)],tint);
      });
    };
    beam(-.094,.067,.124,rock);beam(.207,.271,.038,carmine);
    beam(.702,.795,.053,red);beam(.789,.816,.059,wood);
    for(let i=0;i<n;i++)for(let j=1;j<7;j++){
      const u=(i+j/7)*length/n;
      face([xy(u-.031,.266,.144),xy(u+.031,.266,.144),
        xy(u+.031,.728,.144),xy(u-.031,.728,.144)],red);
    }
    const [u,v,w]=xy(length/2,0,.128);
    colliders.push({type:'box',args:[u,w,.084,length/2+.058,Math.atan2(dx,dz),v-.27,v+1.12,'shinme_rail']});
  };
  const bend=bound.find(q=>q[0]<=90.6);
  rail(start,bend);rail(bend,end);
}

export function shinmeLamps(group,out,m,court,network,colliders,lights){
  const boards=precinctPanels();
  for(const [x,z,tall] of [[91.82,-13.71,false],[100.44,-8.89,true]]){
    const y=network.height(x,z);
    const h=graniteLantern(boards,out,m,x,y,z,tall);
    colliders.push({type:'cylinder',args:[x,z,tall?.48:.274,y-.12,h+.36,'shinme_stone_light']});
    lights.push([x,h,z]);
  }
  const x=91.53,z=-11.787,y=court.base(x,z);
  lights.push([x,timberLantern(boards,out,m,x,y,z),z]);
  colliders.push({type:'box',args:[x,z,.191,.191,0,y-.083,y+3.08,'shinme_red_light']});
  upperCourtFittings(boards,out,m,network,colliders,lights);
  westRail(boards,court.side,colliders);
  tamayamaLandingRail(boards,court.side,network,colliders);
  return boards.finish(group,m,'Shinme · openwork granite, lantern and railing');
}
