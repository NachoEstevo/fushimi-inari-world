// North-facing Noh stage. Locations within the OSM outline are estimates.
// https://cooljapan-videos.com/jp/user/epj1yvjv/posts/illg0oim
// https://kyoto-goriyaku.com/spot/fushimi-inari/
export function kaguradenStage(parts,floor,ground){
 const {face,box}=parts,cedar=0x845539,shadow=0x4c3025,brass=0xe5b666;
 const pt=(x,y,z)=>[44.02+x,floor+y,17.47+z];
 const block=(x,y,z,w,h,d,c)=>box(...pt(x,y,z),w,h,d,c);
 const panel=(z,l,r,b,t,c)=>face([pt(l,b,z),pt(r,b,z),pt(r,t,z),pt(l,t,z)],c);
 const stroke=(z,x,y,u,v,w,c)=>{
  const d=w/Math.hypot(u-x,v-y),a=(y-v)*d,b=(u-x)*d;
  face([pt(x-a,y-b,z),pt(u-a,v-b,z),pt(u+a,v+b,z),pt(x+a,y+b,z)],c);
 };
 const disk=(z,x,y,w,h,n,c,irregular=0)=>{
  function edge(i){
   const a=i*Math.PI*2/n,k=1+irregular*Math.sin(i*13.75+x);
   return pt(x+w*k*Math.cos(a),y+h*k*Math.sin(a),z);
  }
  for(let i=0;i<n;i++)face([pt(x,y,z),edge(i),edge(i+1)],c);
 };
 // Raised boards, stone pads, shutters at the two returns and black lattice.
 block(-.36,.53,4.14,10.62,.53,8.34,shadow);
 block(-.36,.847,4.14,10.62,.125,8.34,0xc59a70);
 for(let i=-12;i<=12;i++)block(.39*i,.909,3.37,.011,.004,6.53,cedar);
 for(let i=-5;i<=4;i++){
  const x=i-.26;
  block(x,.48,-.11,.071,.83,.071,0x413732);
  for(const t of [-1,1])stroke(-.126,x+.05,.48+t*.31,x+.95,.48-t*.31,.025,0x504943);
 }
 for(const y of [.148,.83])block(-.3,y,-.12,10.71,.072,.08,0x60564e);
 // Closed stage threshold. The dressed plinth reaches the sloping forecourt.
 const base=Math.min(ground(43.04,16.96),ground(44.61,16.96))-floor-.143;
 block(-.2,(base+.429)/2,-.23,1.606,.429-base,.51,0x939184);
 for(let i=0;i<=3;i++)block(-.2,.879-i*.163,.073-.126*i,1.47,.171,.167,0x916f52);
 for(const side of [-1,1])block(side*.745-.2,.671,-.185,.079,.59,.638,0x664737);
 for(const side of [-1,1]){
  const x=side*3.78;
  for(const z of [.98,6.62]){
   block(x,2.51,z,.23,3.35,.24,cedar);
   block(x,1.024,z,.26,.21,.26,brass);
   block(x,4.05,z,.33,.24,.33,0xded3b8);
  }
  block(x,1.329,3.95,.09,.097,5.89,shadow);
  for(let i=0;i<7;i++)block(x,1.13,1.73+.734*i,.072,.43,.075,0x997550);
  for(let i=0;i<4;i++){
   block(x-side*i*.065,3.95+.12*i,.98,.55+.28*i,.13,.44,cedar);
   block(x-side*(.235+.192*i),3.95+.12*i,.737,.073,.076,.04,brass);
  }
  for(let i=0;i<3;i++){
   const u=x-side*.42*i;
   stroke(.941,u,3.57+.21*i,u-side*.53,3.94+.14*i,.081,0x614133);
  }
 }
 block(0,4.26,.98,9.77,.195,.27,shadow);
 // Deep soffit, collar ties and exposed ends. The small gold caps share
 // their cross section with the rafters, even in a view from below.
 for(let i=-16;i<=16;i++){
  const x=i*.326;
  block(x,4.08,3.18,.108,.139,8.09,0x643f29);
  block(x,4.08,-.869,.106,.136,.026,brass);
 }
 for(const z of [.32,2.88,5.44,6.59])block(0,3.958,z,10.24,.16,.157,0x53311e);
 for(const side of [-1,1]){
  const x=side>0?5.109:-5.509;
  const end=side>0?6.42:7.17;
  const at=(z,y,out=0)=>pt(x+.018*z+side*out,y,z);
  const pane=(a,b,lo,hi,out,tint)=>face([at(a,lo,out),at(b,lo,out),at(b,hi,out),at(a,hi,out)],tint);
  pane(-.084,end,.753,4.235,0,0x684936);
  pane(.08,end-.05,1.32,3.28,-.036,0x77543c);
  for(const v of [1.37,2.96,3.39,3.88])pane(.02,end-.018,v,v+.108,-.077,shadow);
  for(let z=.17;z<end;z+=.269)pane(z,z+.041,1.41,3.41,-.068,0x553a29);
  for(let j=0;j<=3;j++){
   const z=.044+j*(end-.12)/3;
   block(x+.018*z,2.53,z,.185,3.32,.14,cedar);
  }
 }

 // Backdrop in the photo has a pine on the cedar wall behind the taiko.
 panel(7.17,-5.56,5.02,.39,4.41,0x77523f);
 panel(7.12,-5.56,5.02,3.68,4.3,0xe7decd);
 for(let j=-7;j<=7;j++)panel(7.11,.67*j-.014,.67*j+.014,.91,3.67,shadow);
 for(const y of [.98,3.61,4.28])block(-.18,y,7.045,10.41,.12,.17,shadow);
 const boughs=[[-2.31,1.68],[-2.37,2.68],[-.81,2.39],[.02,3.12],[1.86,2.7],[2.73,1.96],[.59,2.24]];
 for(const [x,y]of boughs){
  stroke(7.024,-.34,1.58,x,y,.079,0x573929);
  disk(6.992,x,y,.86,.35,15,0x307560,.21);
  disk(6.972,x-.26,y+.107,.55,.237,15,0x54845f,.18);
  for(let i=-4;i<=4;i++){
   const u=x+.193*i,v=y+.09*Math.sin(i*3+x);
   disk(6.93,u,v+.061,.184,.138,6,i%2?0x4a7955:0x629157,.28);
   stroke(6.874,x,y-.18,u,v-.052,.013,0x392c23);
  }
 }
 for(const s of [-1,1])stroke(6.49,.71*s,1.01,-.32*s,2.28,.047,shadow);
 for(const [i,r,tint]of [[0,.745,shadow],[1,.658,brass],[2,.59,0xaa4640],[3,.51,0x8a683c],[4,.44,0x554435]]){
  disk(6.41-i*.01,0,2.06,r,r,25,tint);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  disk(6.32,.6*Math.cos(a),2.06+.6*Math.sin(a),.026,.026,6,brass);
 }
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3;
  disk(6.297,.158*Math.cos(a),2.06+.158*Math.sin(a),.127,.122,9,0xc49a60);
 }
 for(const x of [-.91,.91]){
  block(x,1.245,3.89,.095,.72,.153,0x9b321d);
  block(x,.959,3.89,.24,.109,.31,brass);
 }
 block(0,1.626,3.89,2.32,.083,.45,0xad3b25);
 block(0,1.662,3.89,2.41,.047,.49,0xeac594);
 for(const x of [-.15,.15]){
  block(x,1.787,3.89,.152,.183,.15,0xf5f0db);
  block(x,1.918,3.89,.086,.11,.085,0xf5f0db);
 }
 // Ridge fitting, curved bargeboard trim and gilded tail ends.
 for(const side of [-1,1]){
  stroke(1.146,0,6.19,side*1.28,5.691,.066,brass);
  stroke(1.146,side*1.28,5.691,side*2.46,5.29,.049,0xa57442);
  for(let i=0;i<4;i++)disk(1.142,side*(.75+.112*i),5.84-.043*i,.049,.048,7,0xf1d683);
 }
 disk(1.12,0,5.97,.306,.307,10,brass);
 disk(1.1,0,5.97,.197,.193,10,shadow);
 disk(1.08,0,5.97,.104,.103,8,brass);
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
