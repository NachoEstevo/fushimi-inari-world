// Opaque fittings for the three shop fronts. Front faces and contact
// strips share an atlas with the surrounding joinery and carry no lights.
export function counterCase(d,x,y,z,w,h,id){
 d.block(x,y+h*.5,z-.126,w,h,.25,'#7f5436','timber');
 d.panel(x,y+h*.5,z+.004,w-.04,h-.06,id);
 for(const side of [-1,1]){
  d.block(x+side*(w/2-.033),y+h*.5,z+.009,.045,h,.04,'#987554','timber','post');
  d.block(x,y+h*.5+side*(h/2-.038),z+.008,w,.06,.04,'#d5b68a','timber','rail');
 }
 d.block(x,y+h+.017,z-.104,w+.08,.047,.31,'#b78455','timber');
}

export function wainscot(d,x,y,z,w,h){
 d.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],'#583827','boards',.32,.94,'#a57653');
 for(const dy of [.04,h-.04])d.block(x,y+dy,z+.021,w,.079,.058,'#926a43','timber','rail');
}

export function pottedPlant(d,x,y,z,s,clay){
 const p=(i,r,h)=>[x+Math.cos(i*Math.PI/3)*s*r,y+h*s,z+Math.sin(i*Math.PI/3)*s*r];
 for(let i=0;i<6;i++){
  d.quad(p(i,.72,0),p(i+1,.72,0),p(i+1,1,1.25),p(i,1,1.25),clay,'paper',.27,.99);
  d.quad(p(i,1,1.25),p(i+1,1,1.25),p(i+1,1,1.4),p(i,1,1.4),'#d7b88e');
  const h=2.64+.9*Math.cos(i*3+x);
  d.quad(p(i,.16,1.37),p(i-.29,.82,h),p(i,1.36,h+.18),p(i+.27,.82,h),i%2?'#59713a':'#8da247','paper',.4,1);
 }
 for(const i of [0,3])d.quad(p(i,.93,1.32),p(i+1,.93,1.32),p(i+2,.93,1.32),p(i+3,.93,1.32),'#362b21');
}

// Miniature offering gates visible on the side shelves. Sizes vary by
// shelf; the little open portals and black caps stay visible edge-on.
export function smallTorii(d,x,y,z,s){
 const red='#d74226',dark='#4d3021';
 for(const side of [-1,1]){
  const u=x+side*.31*s;
  d.block(u,y+.394*s,z,.088*s,.788*s,.079*s,red,'timber','post');
  d.block(u,y+.066*s,z,.097*s,.132*s,.10*s,dark);
 }
 d.block(x,y+.591*s,z,.866*s,.059*s,.054*s,red);
 d.block(x,y+.763*s,z,s,.088*s,.12*s,red);
 d.block(x,y+.826*s,z,1.065*s,.049*s,.141*s,'#2e2626');
}

export function returnJoinery(d,length,top,plaster){
 const w=length-.12,n=Math.max(1,Math.round(w/2.2));
 for(let i=0;i<n;i++){
  const x=((i+.5)/n-.5)*w;
  wainscot(d,x,0,.137,w/n,Math.min(1.02,top));
  d.panel(x,(top+1)/2,.137,w/n,top-1,plaster?'timber':'boards',plaster?'#e2d8bb':'#795744');
 }
 for(let j=0;j<=n;j++)d.block((j/n-.5)*w,top/2,.147,.112,top,.13,'#835b42','timber','post');
 d.block(0,top-.094,.145,w+.1,.17,.14,'#80533b','timber','rail');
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
