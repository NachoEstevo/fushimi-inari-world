import {Color,Vector3} from 'three';
import {shade} from './sculpture.mjs';
import {drawHair} from './hair.mjs';

const profile=[
 [2.102,.012,.024,.124],[2.115,.073,.109,.08],[2.146,.118,.161,.045],
 [2.187,.167,.191,.026],[2.247,.199,.212,.014],[2.295,.207,.217,.007],
 [2.355,.209,.214,.002],[2.422,.213,.216,0],[2.5,.2,.204,-.01],
 [2.565,.16,.174,-.016],[2.6,.1,.122,-.019],[2.619,.001,.001,-.02]
];
function faceZ(x,y){
 const i=profile.findIndex(([h])=>h>y);
 const [a,w,d,z]=profile[i-1],[b,W,D,Z]=profile[i],f=(y-a)/(b-a);
 return z+(Z-z)*f+(d+(D-d)*f)*Math.sqrt(1-(x/(w+(W-w)*f))**2);
}

export function drawPortrait(pen,{male,robe,joint}){
 const {finish,oval,rings,stroke,grid}=pen;
 const skin=male?'#efb48d':'#ffccab',blush=male?'#ef916c':'#f68778',ink='#36212a';
 const tone=(x,y,z)=>{
  const rosy=Math.exp(-(((Math.abs(x)-.127)/.054)**2+((y-2.266)/.038)**2));
  const warmth=.58*rosy+.12*Math.min(1,Math.abs(x)/.2);
  return new Color(skin).lerp(new Color(blush),warmth).multiplyScalar(y<2.13?.8:y>2.42?.82:1).toArray();
 };
 // The same mesh can carry a longer jaw or a wider cheek line. Leave
 // the crown under the hairstyle, and keep the lips and eyes registered
 // to the face when the portrait changes shape.
 joint('Face','Head',[0,2.329,.018]);
 finish('Skin');
 rings('Face',tone,profile.map(([h,w,d,z],i)=>{
  const width=male?w*(1+.08*Math.max(0,1-i*i/25)):w;
  return [h,width,d,z,h>2.47?'Head':'Face'];
 }),24);
 rings('Neck',skin,[[1.914,.092,.095,0,'Torso'],[2.024,.089,.088,0,'Neck',shade(skin,.86)],[2.115,.082,.083,-.005,['Neck','Head',.38],shade(skin,.66)],[2.195,.083,.074,.001,'Face',shade(skin,.72)]]);
 for(const sign of [-1,1]){
  oval('Face',skin,[sign*.205,2.269,-.013],[.034,.062,.039]);
  oval('Face','#e89078',[sign*.218,2.267,.012],[.017,.035,.018],8,4);
  if(!male)oval('Face',robe?'#ffcb72':'#ffe8c6',[sign*.216,2.221,.009],[.012,.014,.012],8,4);
 }
 // Tapered nose with a warm underside.
 rings('Face',skin,[[2.225,.004,.005,.222],[2.232,male?.019:.016,.012,.224,'Face','#e59579'],[2.243,male?.021:.018,.017,.226,'Face','#ffbf9d'],[2.255,.015,.015,.224],[2.279,.01,.009,.218],[2.305,.003,.003,.209]],8);
 const eyeY=2.329;
 joint('Blink','Face',[0,eyeY-.005,.2]);joint('Brows','Face',[0,eyeY+.076,.2]);joint('Smile','Face',[0,2.18,.213]);
 for(const sign of [-1,1]){
  const eyeX=(male?.091:.089)*sign;
  function lens(x,y,w,h,offset,c,n=14,bone='Gaze'){
   grid(bone==='Blink'?3:2,n,(i,j,t)=>{
    const r=i===2?1.04:i,u=x+Math.cos(t)*r*w,v=y+Math.sin(t)*r*h;
    if(i===2)return [[u,v,faceZ(u,v)-.009],tone,bone];
    return [[u,v,faceZ(u,v)+offset+(i===0?.00078:0)],c,bone];
   },true,true);
  }
  lens(eyeX,eyeY,.053,.034,.0022,'#fff5e6',16,'Blink');
  lens(eyeX,eyeY+.002,.032,.032,.0039,ink);
  lens(eyeX,eyeY-.002,.026,.028,.0054,(_x,y)=>y>eyeY?'#43292a':'#9b6139');
  lens(eyeX,eyeY+.004,.017,.022,.0069,'#231823',10);
  lens(eyeX-.011,eyeY+.014,.009,.009,.0085,'#fffcf5',9);
  lens(eyeX+.014,eyeY-.017,.0045,.0045,.0085,'#ffe3ad',7);
  const arc=(bone,c,points)=>stroke(bone,c,points.map(([x,y,w])=>[x*sign,y,faceZ(x,y)+(bone==='Blink'?.0125:.004),w,w*.72]),.005,.004,5);
  // The irises remain round as the lids slide over them. The backing
  // edges sink into the head, and the upper lash keeps its thickness.
  const lid=(top,j,outer=false)=>{
   const t=j*Math.PI/8-Math.PI/2;
   const x=eyeX+sign*Math.sin(t)*.055;
   const open=Math.cos(t),y=eyeY+(top?.03:-.032)*open;
   const edge=faceZ(x,eyeY-.006)+.0042+.0125*open;
   const h=y+.009*open;
   return [[x,outer?h:y,edge],ink,outer?['Face','Blink',.833]:'Blink'];
  };
  grid(2,9,(i,j)=>lid(true,j,i===1),false,sign<0);
  for(const top of [true,false]){
   grid(2,9,(i,j)=>{
    const [[x,y,z],,bone]=lid(top,j,top);
    const h=eyeY+(top?.076:-.066);
    const normal=height=>new Vector3(x*1.035,.017-.17*Math.abs(height-eyeY),faceZ(x,height)-.006).normalize().toArray();
    if(i===1)return [[x,h,faceZ(x,h)-.001],tone,'Face',normal(h)];
    return [[x,y,z-.0003],tone,bone,normal(y)];
   },false,(sign<0)===top);
  }
  if(!male)arc('Blink',ink,[[.126,2.353,.005],[.145,2.349,.006],[.162,2.359,.001]]);
  const lift=male?0:.009;
  arc('Brows',ink,[[.041,2.395,.003],[.058,2.397+lift,male?.011:.007],[.092,2.402+lift,male?.012:.008],[.119,2.401+lift,.006],[.144,2.394+lift,.001]]);
 }
 joint('Gaze','Face',[0,eyeY,0]);
 joint('Speech','Smile',[0,2.18,.213]);
 // The lower lip drops and recedes slightly. The corners stay anchored
 // to the smile; a narrow warm band appears inside the opening.
 const lip=male?'#965241':'#b34d52';
 const rows=[[-.007,1,lip,-.009],[-.0045,1,lip],[-.001,.96,'#d86e61'],[0,.55,'#68303a'],[.001,0,'#482029'],[.004,0,lip],[.005,0,lip,-.008]];
 grid(rows.length,9,(i,j)=>{
  const t=(j-4)/4,w=1-t*t,x=t*.049;
  const [height,drop,c,d=.0049]=rows[i],y=2.19-.012*w+height*(.17+.83*w);
  return [[x,y,faceZ(x,y)+d],c,['Smile','Speech',drop*w]];
 },false);
 drawHair(pen,{male,robe,joint});
 if(!robe){
  joint('Maturity','Face',[0,2.324,.018]);
  for(const sign of [-1,1]){
   const line=(points)=>stroke('Maturity','#c3846a',points.map(([x,y,w])=>[sign*x,y,faceZ(x,y)+.005,w,.003]),.003,.003,5);
   line([[.128,2.292,.001],[.104,2.279,.003],[.083,2.279,.001]]);
   line([[.038,2.22,.001],[.062,2.189,.004],[.07,2.157,.001]]);
   line([[.147,2.322,.002],[.161,2.318,.003],[.177,2.319,.001]]);
   if(male)stroke('Maturity','#a7998d',[[0,2.21,.225,.004,.005],[sign*.024,2.207,.225,.012,.008],[sign*.052,2.201,.214,.008,.006],[sign*.059,2.188,.208,.002,.003]],.012,.01,7);
  }
 }
}
