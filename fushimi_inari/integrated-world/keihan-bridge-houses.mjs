import {ribbon} from './keihan-merchant-crossing.mjs';

const iron='#525150',clay='#8c6857',tile='#565f64',light='#d7d5c9';

const faces={
  305213532:[5],305218188:[0,1],305218196:[1,2],305218198:[4],305218193:[1,2],
  776230251:[2,3],777222943:[1],831207431:[0,1],831207432:[1],
  831207433:[4],831207434:[2],952687117:[3],952687124:[0]
 };

// In the return view the gables on the canal bank are higher than the
// small square windows in the survey shell. Give the two roof pitches a
// shared ridge. All depth is behind the registered edge except the drip.
export function gable(d,w,h,depth,rise,tint){
 const side=w/2+.074,y=h+.079,z=.171,back=-depth,top=y+rise;
 d.triangle([-side,y,.083],[side,y,.083],[0,top,.083],tint);
 d.triangle([side,y,back],[-side,y,back],[0,top,back],tint);
 for(const i of [-1,1]){
  const l=i<0?-side:0,r=i<0?0:side,a=i<0?y:top,b=i<0?top:y;
  d.quad([l,a+.103,z],[r,b+.103,z],[r,b+.103,back],[l,a+.103,back],tile,'shutter');
  d.quad([l,a,z],[r,b,z],[r,b+.104,z],[l,a+.104,z],iron);
  d.quad([l,a,back],[r,b,back],[r,b,z],[l,a,z],iron);
 }
 d.block(0,top+.113,-(depth-z)/2,.176,.127,depth+z,tile,'board');
}

function canalHouse(d,w,h,serial){
 const tint=['#d0c2b1','#d1b49a','#c2998a','#e5d9c2'][serial%4];
 gable(d,w,h,serial===0?9.86:8.12,1.065+(serial%3)*.165,tint);
 d.panel(0,1.069,.067,w-.011,2.68,'wall','#7b6459');
 d.panel(0,(h+2.51)/2,.067,w-.011,h-2.51,'paper',tint);
 d.block(0,2.466,.168,w-.073,.175,.342,iron,'board','rail');
 const sign=serial%2?-1:1,bay=w*.23;
 d.panel(-bay*sign,1.074,.082,w*.352,2.181,'lattice');
 d.panel(bay*sign,1.53,.083,w*.443,1.136,serial%3?'glass':'blinds');
 for(const i of [-1,1]){
  const x=bay*i;
  d.panel(x,h-1.394,.078,w*.317,1.386,'window');
  d.panel(x,h-1.394,.082,.045,1.39,'paper',iron);
 }
 d.block(0,h-2.094,.147,w*.844,.087,.211,clay,'paper','rail');
 if(serial%3!==1)for(let j=0;j<=2;j++)d.panel(0,h-1.938+j*.166,.209,w*.87,.041,'paper',iron);
 for(const side of [-1,1])d.block(side*(w/2-.065),1.216,.092,.072,2.603,.066,clay,'board','post');
 d.panel(0,-.093,.082,w,.335,'tile','#878581');
}

// Anonymous upper panes for the short visible sides of the back streets.
// Longer blind walls receive a shade line, return gable or service balcony.
export function bridgeHouse(d,s,i,w){
 const h=s.height,way=Number(s.id.slice(4)),edge=s.frontage?.edge;
 if(s.bridgeFinish==='canal'&&i===edge){
  canalHouse(d,w,h,way-952687117);
  return;
 }
 if(s.bridgeFinish==='south'){
  if(i===1)gable(d,w,h,13.21,1.19,'#cbc5b9');
  if(i>2)return;
  d.block(0,h-.135,.218,w+.157,.149,.439,'#565659','board');
  d.panel(0,1.08,.067,w,2.369,'slats','#998d79');
  const bays=i===1?4:3,step=w/bays;
  for(let j=0;j<bays;j++){
   const x=step*(j-(bays-1)/2);
   ribbon(d,x,3.565,1.622,.944,2,true);
   if(i===1)d.panel(x,1.278,.08,step-.32,1.803,j===0?'slats':'window');
  }
  if(i!==1)d.block(-3.73,1.228,.126,1.515,2.221,.12,'#675b4f','slats');
  d.block(0,2.509,.334,w+.084,.108,.678,'#4b4741','board');
  return;
 }
 if(!faces[way]?.includes(i))return;
 if(way===305218193&&i===2)gable(d,w,h,13.97,1.138,'#c4b9ae');
 if(way===776230251&&i===3)gable(d,w,h,5.605,.82,'#c4bdaf');
 const bands=h>7.34?3:2,bays=Math.max(1,Math.round(w/3.82)),bay=w/bays;
 for(let j=0;j<bands;j++){
  const y=1.532+(h-3.03)*j/(bands-1);
  d.block(0,y-1.057,.116,w-.033,.081,.193,j===0?iron:light,'paper','rail');
  for(let k=0;k<bays;k++){
   const x=(k-(bays-1)/2)*bay,width=Math.min(2.138,bay*.685);
   d.panel(x,y,.07,width,1.21,(k+j)%3===2?'window':'glass',j?'#cad5d5':'#b59f8d');
   d.panel(x,y,.074,.053,1.214,'paper',iron);
   d.block(x,y-.627,.112,width+.136,.072,.127,iron,'board','rail');
   if(bands===3&&j>0)d.block(x,y-.75,.19,width+.374,.581,.376,'#9e9587','shutter');
  }
 }
 d.block(0,h-.178,.162,w+.047,.174,.25,tile,'board','rail');
 d.block(w/2-.133,h*.5,.115,.062,h,.071,iron,'paper','post');
}
