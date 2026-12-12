import {merchantDisplay} from './keihan-merchant-display.mjs';

// The chamfer is the thing a pedestrian sees head-on at the Hommachi turn.
// Wrap its existing plaster, matching the shutters and eaves of the returns.
function nezameya(d,w){
 d.panel(0,1.25,.072,w-.1,2.48,'lattice','#c99462');
 d.panel(0,4.387,.072,w-.08,2.92,'slats','#90603c');
 for(const side of [-1,1]){
  d.block(side*(w*.5-.065),1.25,.096,.12,2.39,.105,'#7a4835','board','post');
  d.panel(side*w*.238,4.255,.108,w*.425,1.321,'lattice','#b48858');
  for(let i=0;i<5;i++)d.block(side*(.18+i*.322),4.27,.134,.045,1.41,.097,'#775439','board','post');
  for(const y of [3.55,5.015])d.block(side*w*.24,y,.147,w*.46,.082,.198,'#453731','board','rail');
  d.block(side*(w*.5-.22),2.00,.102,.335,.78,.076,'#392922','board');
  d.panel(side*(w*.5-.22),2,.145,.275,.721,side===1?'rice':'nezameSide');
 }
 d.block(0,2.637,.245,w+.35,.148,.48,'#304a3a','board','rail');
 d.block(0,2.793,.237,w+.39,.118,.59,'#40554e','board','rail');
 d.block(0,3.19,.184,2.09,.617,.188,'#694021','board');
 d.panel(0,3.19,.286,2.02,.555,'nezameya');
 d.noren(0,2.504,.178,w*.65,.495,4,'#f2e4c7');
 d.panel(0,1.18,.085,2.25,2.06,'glass');
 for(const s of [-1,0,1])d.block(s*1.127,1.241,.114,.064,2.272,.084,'#653a2a','board','post');
 d.block(0,.187,.101,w-.11,.305,.081,'#603e2b','wall');
 for(const x of [-.145,.145])d.block(x,1,.151,.033,.341,.047,'#c49756');
}

function oicyCourt(d,w,edge){
 const rear=edge===3,bays=rear?3:4,bw=(w-.24)/bays;
 d.panel(0,2.946,.066,w-.06,5.87,'wall',rear?'#e4cfab':'#a56543');
 if(edge===5){
  d.panel(0,1.48,.073,w-.19,2.13,'lattice','#ba8d68');
  d.block(0,2.808,.238,w+.095,.167,.506,'#4b3229','board','rail');
  d.panel(0,4.324,.073,w-.21,1.936,'slats','#dda578');
  d.panel(0,3.726,.085,w-.361,.66,'oicy');
  d.block(0,.21,.092,w-.04,.412,.117,'#514238','tile');
  return;
 }
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bw;
  d.panel(x,1.438,.074,bw-.16,2.53,rear?'glass':i%2?'screen':'lattice');
  d.panel(x,4.456,.074,bw-.185,1.622,rear?'screen':'glass',rear?'#f7b96e':'#dccbac');
  d.block(x,1.44,.106,.041,2.416,.045,'#4d3529','board','post');
  d.block(x,4.466,.107,.062,1.616,.07,'#7a4c33','board','post');
  for(const s of [-1,1])d.block(x+s*bw/2,2.839,.116,.132,5.55,.106,'#73412e','board','post');
 }
 for(const y of [.19,2.658,3.555,5.58])d.block(0,y,.102,w-.095,.136,.176,'#472e26','board','rail');
 d.block(0,2.776,.244,w+.05,.13,.468,'#413837','board','rail');
 if(rear){
  d.block(0,3.179,.212,2.58,.68,.19,'#bd8456','board');
  d.panel(0,3.18,.311,2.5,.61,'oicy');
  d.panel(-2.145,1.64,.134,.52,1.32,'giftSide');
  d.noren(.022,2.55,.163,2.02,.411,4,'#982f22');
  for(const x of [-1.33,1.33])d.lantern(x,2.111,.203,'#f3ab62',.113,2.7);
  // The walkthrough shows freestanding printed food boards. Keep our
  // interpretation against the return where it cannot obstruct the lane.
  const x=2.18;
  for(const sign of [-1,1])d.block(x+sign*.427,.87,.156,.062,1.61,.104,'#2d251e','board','post');
  d.block(x,1.033,.139,.826,1.125,.078,'#342620');
  d.panel(x,1.374,.193,.761,.306,'meal');
  d.panel(x,1.022,.207,.761,.348,'berries');
  d.panel(x,.71,.218,.761,.246,'sushi');
 }else if(edge===4){
  d.panel(w*.25,1.557,.146,bw-.221,1.78,'bottles');
  d.block(w*.25,.542,.161,bw-.146,.174,.203,'#453027','board');
  d.noren(w*.25,2.568,.219,bw-.064,.475,3,'#4f5d3e');
 }
}

export function streetReturn(s,i,mid,n,w){
 if(s.id!=='way/305214374'&&s.id!=='way/1494164552'&&s.id!=='way/305213551')return null;
 if(s.id==='way/1494164552')n=n.map(v=>-v);
 const d=merchantDisplay(mid,n,s.floor);
 if(s.id==='way/305214374'&&i===3&&Math.hypot(mid[0]+162.68,mid[1]+79.31)<.09)nezameya(d,w);
 else if(s.id==='way/1494164552'&&i>=2&&i<=5&&s.points.length===8)oicyCourt(d,w,i);
 else if(s.id==='way/305213551'&&i===4&&Math.hypot(mid[0]+196.85,mid[1]+91.28)<.095){
  d.panel(0,1.32,.071,w-.12,2.46,'brick','#bdb5ab');
  d.panel(w*.28,1.35,.083,1.58,2.30,'glass');
  d.block(w*.28,2.631,.272,2.27,.114,.435,'#be8855','linen','rail');
  for(let j=-3;j<=3;j++)d.panel(w*.28+j*.308,2.62,.494,.153,.134,'linen','#fff0d9');
  d.panel(-w*.093,3.466,.076,1.6,.658,'takeout');
  d.panel(-w*.093,1.779,.077,1.17,.58,'glass');
  d.panel(-w*.093,.973,.077,1.109,.683,'matcha');
  d.panel(w*.25,4.393,.072,1.59,1.26,'window');
 }else return null;
 return d.finish();
}
