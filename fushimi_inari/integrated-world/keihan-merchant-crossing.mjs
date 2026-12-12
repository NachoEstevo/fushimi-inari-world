import {merchantDisplay} from './keihan-merchant-display.mjs';

// Two existing three-storey shells across the tracks. Dimensions of the
// punched openings, service runs and rooftop enclosure are photo estimates.
// All positions stay on their own side of the railway and inherited street.
const steel='#727678',zinc='#adb2b3',pearl='#dedfd8',sash='#333935',rust='#b4302b';

function ribbon(d,x,y,w,h,n,blind=false){
 d.block(x,y,.108,w+.103,h+.114,.119,sash,'paper','post');
 d.block(x,y-h/2-.066,.15,w+.209,.085,.237,steel,'paper','rail');
 const step=w/n;
 for(let i=0;i<n;i++){
  const u=x-w/2+(i+.5)*step;
  d.panel(u,y,.171,step-.047,h,blind&&i%3!==1?'blinds':i%2?'glass':'window',i%3===0?'#b4c5cc':'#d4dadd');
  if(i)d.block(u-step/2,y,.187,.057,h+.053,.054,zinc,'paper','post');
 }
}

function serviceRun(d,x,y){
 d.block(x,y/2,.146,.088,y,.11,steel,'paper','post');
 for(let i=1;i<y;i+=1.65)d.block(x,i,.202,.135,.058,.061,'#474242');
 d.block(x-.553,2.755,.158,.838,.562,.231,'#aaa79a','paper');
 d.panel(x-.553,2.755,.278,.698,.408,'blinds');
 d.block(x-.543,2.438,.151,.936,.068,.32,sash,'paper','rail');
}

// Japan Post, node 11771313438. The north wall faces the numbered
// crossing. The red box and green blade appear at 00:14 in pzqrZKD0eR8.
function postalEntrance(d,w){
 d.panel(0,4.465,.067,w-.01,8.94,'shutter','#919ba6');
 d.block(0,7.633,.092,w,2.31,.098,'#c1c3c8','paper','post');
 d.block(0,1.302,.125,w-.82,2.525,.081,sash,'paper','post');
 for(const x of [-2.633,-.793,.793,2.633]){
  d.panel(x,1.302,.171,Math.abs(x)>1?1.991:1.49,2.267,'glass','#ced8de');
  d.block(x,1.297,.187,.038,2.252,.039,steel,'paper','post');
  d.panel(x,.948,.212,Math.abs(x)>1?1.96:1.454,.076,'paper','#ece7d8');
 }
 for(const x of [-.11,.11])d.block(x,1.042,.211,.036,.531,.077,zinc);
 for(const side of [-1,1]){
  d.block(side*(w/2-.102),4.44,.126,.181,8.94,.162,steel,'paper','post');
  d.block(side*3.864,1.323,.141,.299,2.609,.182,zinc,'paper','post');
 }
 d.block(0,2.946,.249,w-.712,.722,.434,steel,'paper','post');
 d.block(0,2.946,.466,w-.88,.648,.088,'#eeeae3','paper','post');
 d.panel(.673,2.956,.515,3.396,.523,'postOffice');
 d.block(-2.799,2.968,.564,.816,.489,.185,'#416240','paper');
 for(const y of [2.902,3.026])d.panel(-2.799,y,.661,.549,.033,'paper',pearl);
 ribbon(d,0,4.801,w-1.418,1.774,5);
 d.block(0,6.431,.123,w,.108,.225,steel,'paper','rail');
 d.block(-3.279,.481,.204,.202,.901,.219,rust,'paper','post');
 d.block(-3.279,1.238,.229,.775,.747,.332,rust,'paper');
 for(const side of [-1,1]){
  d.block(-3.279+side*.175,1.416,.399,.278,.086,.035,'#282622');
  d.panel(-3.279+side*.175,1.249,.401,.257,.144,'paper',pearl);
 }
}

// No second public entrance on the rail side. The metal cladding, limited
// openings and pipework are inferred from the street and the older return.
function postalReturn(d,w){
 const length=w/2;
 d.panel(0,4.443,.067,w,8.9,'shutter','#a9b2b9');
 d.block(0,.213,.084,w,.567,.112,'#767877','tile','post');
 d.block(0,7.796,.101,w,2.278,.107,'#c2c7c7','paper','post');
 for(const y of [3.031,6.609,8.796])d.block(0,y,.106,w+.066,.107,.232,steel,'paper','rail');
 for(const x of [-length+.08,-4.79,3.722,length-.084]){
  d.block(x,4.492,.112,.152,8.943,.139,'#929999','paper','post');
 }
 for(const x of [-7.03,-.196,6.693])ribbon(d,x,4.823,x< -5?2.329:4.042,1.488,x< -5?2:4,true);
 for(const x of [-7.11,-5.9,.421,1.572,5.604,6.81])ribbon(d,x,1.791,.784,.842,1,true);
 for(const x of [-4.015,8.904])serviceRun(d,x,6.462);
 d.block(-2.143,1.108,.109,1.412,2.173,.094,steel,'paper','post');
 d.panel(-2.143,1.108,.161,1.323,2.016,'shutter','#b7b5ae');
 d.block(-2.631,1.078,.184,.047,.283,.048,pearl);
 d.block(-2.142,2.278,.185,1.686,.081,.371,'#505457','paper','rail');
}

// The MLIT crossing survey shows a stair enclosure, cream bands, broad
// upper windows and a pair of contrasting fascias on the opposite block.
function takeuchi(d,w){
 const half=w/2;
 d.panel(0,4.454,.067,w,8.945,'tile',pearl);
 for(const side of [-1,1]){
  const x=side*w/4;
  d.panel(x,1.333,.082,half-.327,2.44,'glass','#ced7d0');
  for(const k of [-2,-1,0,1,2])d.block(x+k*half*.16,1.328,.118,.059,2.392,.114,'#8d908b','paper','post');
  d.block(x,2.941,.148,half-.102,.767,.246,side===1?'#728e7d':'#765149','paper','post');
  if(side===1)d.panel(x,2.947,.277,4.22,.582,'takeuchi');
  else d.panel(x,2.963,.278,half-.496,.119,'paper','#cab79f');
  ribbon(d,x,4.685,half-.321,1.762,4,true);
  ribbon(d,x,7.339,half-.516,1.682,5);
 }
 for(const y of [.214,2.55,3.39,5.965,8.632])d.block(0,y,.129,w+.083,.14,.285,'#b3b4a8','paper','rail');
 for(const x of [-half+.079,0,half-.079])d.block(x,4.476,.146,.167,8.922,.18,pearl,'paper','post');
 const x=w*.164;
 d.block(x,10.221,-1.947,3.637,2.529,3.441,'#c9c9bb','tile');
 d.panel(x,10.221,-3.669,3.637,2.529,'tile','#a7ada9');
 d.block(x,11.531,-1.947,3.881,.158,3.696,steel,'paper','post');
 d.quad([x-1.938,11.613,-.1],[x+1.938,11.613,-.1],[x+1.938,11.613,-3.792],[x-1.938,11.613,-3.792],steel);
 d.panel(x,10.251,-.219,1.629,1.376,'glass');
 d.block(x,10.245,-.192,.053,1.418,.081,sash,'paper','post');
}

function clinicReturn(d,w,corner){
 d.panel(0,4.437,.067,w,8.893,'tile',pearl);
 for(const y of [3.341,5.968,8.641])d.block(0,y,.126,w,.118,.19,'#b8b9b0','paper','rail');
 for(const y of [4.703,7.356])ribbon(d,0,y,w-.484,1.64,corner?2:4,true);
 d.panel(0,1.634,.079,w-.201,3.134,'wall','#a29e91');
 if(!corner)serviceRun(d,w*.389,8.612);
 else ribbon(d,0,1.432,w-.864,.999,2,true);
}

// Short end walls seen past the two named parcels. These carry no guessed
// signs, shop interiors or gate cuts. The clay-coloured canopy and pale
// plaster on the western return follow the older Townphoto street view.
function communityHall(d,w,side){
 d.panel(0,2.94,.068,w,5.89,'tile','#dbcdb8');
 for(const y of [.238,2.945,5.732])d.block(0,y,.127,w+.045,.174,.26,'#695e56','paper','rail');
 const count=side?3:2,step=w/count;
 for(let i=0;i<count;i++){
  const x=(i-(count-1)/2)*step;
  ribbon(d,x,4.341,step-.772,1.307,3,true);
  if(!side&&i===1){
   d.block(x,1.27,.076,2.23,2.32,.108,'#604b3a','wall','post');
   d.panel(x,1.679,.135,2.084,1.016,'screen','#e3d9b5');
   d.block(x,1.22,.143,.062,2.245,.082,sash,'paper','post');
   d.block(x,2.619,.225,2.802,.148,.527,'#514439','paper','rail');
  }else ribbon(d,x,1.607,step-1.072,1.122,2,true);
  d.block(x-step/2+.068,2.956,.115,.136,5.79,.163,'#b7a890','paper','post');
 }
 d.block(0,5.86,.169,w+.271,.173,.421,'#625950','paper','rail');
}

function railSide(d,record,edge,w){
 const house=record.id==='way/792897575'||record.id==='way/295577544',older=record.id==='way/295577547';
 const height=record.height,count=w>11?3:2,step=w/count,frame=house?'#624637':older?'#77574a':'#6b675a';
 d.panel(0,height/2-.031,.068,w,height-.031,house?'wall':'tile',house?'#b7a07f':older?'#eadfd0':'#c8ccca');
 for(const y of [.149,2.7,height-.233])d.block(0,y,.13,w+.076,.155,.268,frame,'paper','rail');
 for(let i=0;i<count;i++){
  const x=-w/2+(i+.5)*step;
  ribbon(d,x,4.24,step-.901,1.31,3,house||i%2===0);
  if(height>7)ribbon(d,x,7.236,step-1.18,1.282,2,true);
  if(house||older&&edge===0){
   d.panel(x,1.292,.081,step-.455,2.193,house?'lattice':'shutter',house?'#cfb697':'#bdb4aa');
  }else{
   d.panel(x,1.302,.081,step-.226,2.262,i%2?'glass':'shutter',i%2?'#d1c6ba':'#b8b2aa');
   d.block(x,1.297,.102,.089,2.209,.081,frame,'paper','post');
  }
  d.block(x-step/2+.069,height/2,.126,.105,height-.214,.098,frame,'paper','post');
 }
 if(older||house){
  const roof=house?'#554841':'#78655f';
  d.quad([-w/2,2.618,.432],[w/2,2.618,.432],[w/2,2.844,.066],[-w/2,2.844,.066],roof,'board');
  d.block(0,2.594,.421,w,.132,.092,roof,'paper','rail');
 }else serviceRun(d,w/2-.264,height-.516);
}

const sideFaces={
 'way/162036111':[[0,3],-322.222,-98.329],
 'way/792897574':[[0],-331.70,-169.907],
 'way/792897575':[[2],-344.463,-178.323],
 'way/295577547':[[0,6],-344.399,-131.09],
 'way/295577544':[[5],-333.999,-103.104],
 'way/295577536':[[2],-343.112,-114.136]
};

export function crossingFacade(record,edge,mid,n,w){
 const {id,points,height,floor}=record;
 if(record.finishOnly)return null;
 const wall=sideFaces[id];
 if(wall){
  const [edges,x,z]=wall;
  if(!edges.includes(edge)||Math.hypot(points[0][0]-x,points[0][2]-z)>.026||w<4.8||w>15)return null;
  if((mid[0]-record.center[0])*n[0]+(mid[1]-record.center[1])*n[1]<0)n=n.map(q=>-q);
  const d=merchantDisplay(mid,n,floor);
  if(id==='way/162036111')communityHall(d,w,edge===0);
  else railSide(d,record,edge,w);
  return d.finish();
 }
 if(height!==9)return null;
 const post=id==='way/295577531',clinic=id==='way/296201566';
 if(!post&&!clinic)return null;
 const [x,z]=post?[-329.438,-129.353]:[-345.475,-159.476];
 if(points.length!==(post?4:5)||Math.hypot(points[0][0]-x,points[0][2]-z)>.025)return null;
 const d=merchantDisplay(mid,n,floor);
 if(post&&edge===0)postalEntrance(d,w);
 else if(post&&edge===1)postalReturn(d,w);
 else if(clinic&&edge===3)takeuchi(d,w);
 else if(clinic&&(edge===1||edge===2))clinicReturn(d,w,edge===2);
 else return null;
 return d.finish();
}
