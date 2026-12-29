import {shade} from './sculpture.mjs';

const tau=2*Math.PI;
export function blossom({oval},bone,x,y,z,r){
 for(let i=0;i<5;i++){
  const t=tau*i/5;
  oval(bone,i%2?'#ffc4be':'#fff3d6',[x+r*.68*Math.sin(t),y+r*.68*Math.cos(t),z],[r*.49,r*.47,r*.32],5,3);
 }
 oval(bone,'#d58f41',[x,y,z+r*.25],[r*.36,r*.36,r*.29],7,4);
}

export function drawHair(pen,{male,robe,joint}){
 const {finish,grid,oval,stroke}=pen;
 finish('Hair',male?'#472f32':robe?'#342736':'#663938');
 // The lower edge tracks the hairline at the forehead, temples and nape.
 const bob=!male&&!robe;
 joint('Locks','Head',[0,bob?2.445:2.547,robe?-.12:0]);
 if(!male){
  joint('Pin','Head',[0,2.38,.012]);
  joint('Fringe','Head',[0,2.544,.19]);
 }
 const tiers=[
  [2.06,bob?.163:.113,.169,.94],[2.257,.219,.229,.85],[2.378,.237,.252,.85],[2.48,.243,.251,.93],
  [2.57,.211,.228,1],[2.642,.125,.153,.91],[2.671,.018,.018,.84],[2.673,.001,.001,.84]
 ];
 grid(tiers.length,32,(i,j,t)=>{
  const [h,w,d,shade]=tiers[i],forward=Math.cos(t),fringe=Math.min(1,Math.max(0,(forward-.12)/.58));
  const end=bob?.098:-.114;
  const y=h+(i===0?-.03-end+(.476+end)*fringe:i===1?-.035+(.337*fringe):i===2?.135*fringe:i===3?.048*fringe:0);
  const light=shade*(.89+.07*Math.cos(11*t+.3*i));
  const bone=bob&&i<2?['Head','Locks',(1-fringe)*(i?.36:1)]:'Head';
  return [[w*Math.sin(t),y,d*forward-.033],[light,.93*light,.90*light],bone];
 });
 // Front locks arc over the crown and taper to pointed tips. A lighter
 // streak and a darker edge along each section break up the large masses.
 const lock=(path,light=1,bone='Head',sides=8)=>{
  const sheen=(x,y)=>shade('#ffffff',light*(.63+.42*Math.exp(-(((y-2.536)/.068)**2))+.13*Math.sin(x*21)));
  const [x,y,z]=path[0];
  stroke(bone,sheen,[[x*.79,y-.023,z-.036,.001,.001],...path],.046,.03,sides);
 };
 for(const s of [-1,1]){
  const orient=points=>points.map(([x,...p])=>[s*x,...p]);
  const part=male?-.055:robe?.012:.062;
  lock(orient([[s*part,2.599,.056,.068,.063],[s*part+.025,2.59,.158,.073,.073],[.096+s*part*.48,2.545,.205,.074,.066],
   [.152,2.475,.176,.068,.057],[.181,2.408,.139,.042,.031],[.194,2.338,.09,.003,.003]]));
  const low=male?2.226:bob?2.108:2.25;
  lock(orient([[.09,2.582,.06,.062,.072],[.181,2.512,.093,.067,.087],[.201,2.408,.084,.046,.076],[.216,2.329,.048,.035,.057],[.209,low,.026,.002,.002]]),.88,bob?'Locks':'Head',7);
  // A separate tapered strand curls in toward the cheek. Its root is
  // tucked behind the part, and the tip keeps clear of the lashes.
  lock(orient([[.165,2.50,.135,.022,.014],[.189,2.441,.162,.021,.016],
   [.185,2.365,.14,.014,.009],[.177,2.319,.128,.008,.005],
   [.186,2.289+s*.016,.117,.0005,.0005]]),1.31,'Head',5);
  if(bob){
   lock(orient([[.163,2.52,-.092,.063,.072],[.211,2.364,-.077,.052,.098],[.221,2.159,-.086,.045,.105],[.198,2.036,-.086,.044,.107],[.163,1.971,-.042,.006,.012]]),.92,'Locks');
   lock(orient([[.21,2.366,-.044,.05,.057],[.212,2.152,.014,.049,.06],[.198,2.05,.067,.045,.05],[.135,1.992,.123,.004,.003]]),1,'Locks');
  }
 }
 if(male){
  lock([[-.124,2.565,.092,.075,.052],[-.026,2.578,.193,.08,.071],[.04,2.524,.233,.064,.053],[.101,2.466,.224,.04,.04],[.141,2.416,.163,.001,.001]],1,'Locks');
  lock([[-.081,2.608,.095,.076,.062],[-.034,2.541,.232,.057,.034],[-.011,2.471,.237,.039,.035],[.02,2.411,.218,.001,.001]],.92,'Locks');
  lock([[-.069,2.583,.139,.068,.081],[-.099,2.522,.203,.047,.048],[-.123,2.474,.202,.034,.028],[-.146,2.39,.162,.001,.001]],.86,'Locks');
 }else if(bob){
  for(let i=0;i<4;i++){
   const x=.059-.047*i;
   lock([[x+.024,2.58,.13,.059,.047],[x,2.512,.224,.058,.036],[x-.026,2.457,.234-Math.abs(x)*.23,.037,.033],[x-.045,2.425+.021*Math.cos(i*3.8),.228-Math.abs(x-.045)*.39,.001,.001]],1-i*.045,'Fringe');
  }
  lock([[.032,2.502,.235,.018,.023],[.034,2.452,.255,.014,.011],[.012,2.417,.24,.006,.008],[-.009,2.406,.226,.001,.001]],1.19,'Fringe',5);
 }else{
  oval('Locks',shade('#ffffff',.76),[0,2.545,-.225],[.175,.158,.15],13,7);
  lock([[.106,2.547,.162,.071,.05],[.017,2.527,.22,.076,.04],[-.076,2.497,.232,.05,.032],[-.178,2.463,.151,.03,.024],[-.193,2.416,.098,.001,.001]],1,'Fringe');
  lock([[.065,2.538,.211,.031,.025],[.011,2.486,.249,.021,.014],[-.041,2.451,.239,.011,.008],[-.098,2.413,.206,.001,.001]],1.2,'Fringe',5);
 }
 finish('Skin');
 if(robe){
  blossom(pen,'Pin',-.214,2.468,.137,.055);blossom(pen,'Pin',-.241,2.52,.073,.035);
  for(const x of [-.252,-.229])stroke('Pin','#edbe60',[[x,2.449,.126],[x,2.363,.117]],.005,.005,5);
 }else if(bob){
  stroke('Pin','#ebb857',[[.14,2.442,.219],[.168,2.43,.2],[.198,2.415,.166],[.219,2.392,.144]],.009,.009,6);
 }
 joint('Frames','Face',[0,2.324,0]);
 const frames='#543538';
 for(const s of [-1,1]){
  // Tortoiseshell across the brow, tapering to a finer bronze wire
  // under the eye. The end of each temple wraps around the ear.
  stroke('Frames',frames,Array.from({length:19},(_,i)=>{
   const t=tau*i/18,h=Math.sin(t),w=.005+.0017*h;
   return [(.098+.079*Math.cos(t))*s,2.326+.064*h,.239-.024*Math.cos(t),
    w,w,'Frames',h<-.1?'#ae7146':h>.7?'#744537':frames];
  }),.006,.006,4);
  stroke('Frames',frames,[[s*.17,2.343,.217],[s*.185,2.343,.206,.009,.009,'Frames','#ecb55d'],[s*.216,2.342,.168],[s*.222,2.339,.127],[s*.223,2.32,-.029]],.006,.006,4,[0,1,0]);
 }
 stroke('Frames',frames,[[-.022,2.337,.262],[0,2.344,.269],[.022,2.337,.262]],.006,.006,5);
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
